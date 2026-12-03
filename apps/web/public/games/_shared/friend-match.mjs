// Explicitly excludes Sky Temple: its existing campaign/launcher stays separate.
export const GAME_START_BUTTONS = {
  "brick-blaster": "btnStart",
  "bubble-pop-arena": "btnStart",
  "city-quest-rise-of-the-guardian": "playBtn",
  "climate-rescue-quest": "playBtn",
  "cyber-shield-academy": "overlayStartBtn",
  "fruit-slice": "btnStart",
  "high-spead-racer": "startBtn",
  "kasi-quest": "btnStart",
  "lost-jungle-3d-temple-of-the-sun": "playBtn",
  "map-master-africa": "startBtn",
  "math-sprint-arena": "startBtn",
  "neon-hover-runner": "btnStart",
  "neon-orb-defender": "startBtn",
  "physics-force-lab": "startBtn",
  "recycle-rush": "startNextBtn",
  "science-lab-dash": "overlayPrimary",
  "space-dodger": "startBtn",
  "space-pilot-platformer": "startBtn",
  "stack-tower": "btnStart",
  "swipe-racer": "btnStart",
  "word-dash": "btnStart",
};

// Friendly, editable score snapshots. Never use for rankings, purchases or rewards.
export const matchPrefix = "wga_friend_v1:";
export const validId = (id) =>
  typeof id === "string" && /^[a-f0-9]{32}$/.test(id);
const points = (n) => Number.isSafeInteger(n) && n > 0;
const player = (n) => Number.isInteger(n) && n >= 0 && n < 256;
const side = (x) =>
  x &&
  player(x.name) &&
  points(x.score) &&
  (x.ref === undefined || validId(x.ref));
const game = (slug) =>
  typeof slug === "string" && Object.hasOwn(GAME_START_BUTTONS, slug);
const clean = ({ name, score, ref }) =>
  ref ? { name, score, ref } : { name, score };
export function encodeMatch(slug, host, reply = null) {
  if (!game(slug) || !side(host) || (reply !== null && !side(reply))) return "";
  // Keep old invitations playable. Only v2 identifies the original attempt.
  const tagged = !!host.ref;
  if (tagged && reply && (!reply.ref || reply.ref === host.ref)) return "";
  const fields = (x) => (tagged ? [x.name, x.score, x.ref] : [x.name, x.score]);
  return [
    "#duel=" + (tagged ? 2 : 1),
    slug,
    ...fields(host),
    ...(reply ? fields(reply) : []),
  ].join(".");
}
export function decodeMatch(hash) {
  if (typeof hash !== "string" || !hash || hash.length > 200) return null;
  const [version, slug, ...parts] = hash.split(".");
  const tagged = version === "#duel=2";
  const parse = (i) => ({
    name: Number(parts[i]),
    score: Number(parts[i + 1]),
    ...(tagged ? { ref: parts[i + 2] } : {}),
  });
  const host = parse(0),
    width = tagged ? 3 : 2,
    reply = parts.length > width ? parse(width) : null;
  return encodeMatch(slug, host, reply) === hash ? { slug, host, reply } : null;
}
export function compare(host, reply) {
  const gap = Math.abs(host.score - reply.score);
  return {
    gap,
    winner: gap === 0 ? "tie" : host.score > reply.score ? "host" : "reply",
  };
}
export function readMatch(storage, id) {
  if (!validId(id)) return null;
  try {
    const m = JSON.parse(storage.getItem(matchPrefix + id));
    if (
      !m ||
      !game(m.slug) ||
      (m.ref !== undefined && !validId(m.ref)) ||
      !player(m.name) ||
      !Number.isSafeInteger(m.at) ||
      m.at <= 0 ||
      (m.target !== null && !side(m.target)) ||
      (m.score !== 0 && !points(m.score))
    )
      return null;
    return {
      id,
      slug: m.slug,
      name: m.name,
      at: m.at,
      score: m.score,
      ref: m.ref,
      target: m.target ? clean(m.target) : null,
    };
  } catch {
    return null;
  }
}
export function matches(storage) {
  const rows = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(matchPrefix)) {
      const row = readMatch(storage, key.slice(matchPrefix.length));
      if (row) rows.push(row);
    }
  }
  return rows.sort((a, b) => b.at - a.at || b.id.localeCompare(a.id));
}
export function startMatch(storage, id, slug, name, target, at = Date.now()) {
  if (
    !validId(id) ||
    !game(slug) ||
    !player(name) ||
    (target !== null && !side(target)) ||
    !Number.isSafeInteger(at) ||
    at <= 0 ||
    storage.getItem(matchPrefix + id) !== null
  )
    throw Error("Challenge unavailable");
  storage.setItem(
    matchPrefix + id,
    JSON.stringify({
      slug,
      name,
      at,
      ref: crypto.randomUUID().replaceAll("-", ""),
      target: target ? clean(target) : null,
      score: 0,
    }),
  );
  // Bound device history. An already shared snapshot remains usable.
  for (const old of matches(storage)
    .filter((row) => row.id !== id)
    .slice(11))
    storage.removeItem(matchPrefix + old.id);
}
export function recordMatch(storage, id, slug, score) {
  const row = readMatch(storage, id);
  if (!row || row.slug !== slug || !points(score) || score <= row.score)
    return false;
  try {
    storage.setItem(matchPrefix + id, JSON.stringify({ ...row, score }));
    if (row.target)
      saveResult(
        storage,
        {
          slug,
          host: row.target,
          reply: {
            name: row.name,
            score,
            ...(row.ref ? { ref: row.ref } : {}),
          },
        },
        "reply",
        id,
      );
    return true;
  } catch {
    return false;
  }
}

// Results are friendly snapshots. A nickname alone never establishes which
// side belongs to this browser. Local attempt IDs never travel in links.
export const arenaPrefix = "wga_arena_v1:";
const resultPrefix = arenaPrefix + "result:",
  issuedPrefix = arenaPrefix + "issued:";
const limit = 100;
function entries(storage, prefix) {
  const list = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    try {
      const value = JSON.parse(storage.getItem(key));
      if (
        Number.isSafeInteger(value?.at) &&
        value.at > 0 &&
        value.at <= 8640000000000000
      )
        list.push({ ...value, keyName: key });
    } catch {
      /* Ignore unreadable records. */
    }
  }
  return list.sort((a, b) => b.at - a.at || b.keyName.localeCompare(a.keyName));
}
function put(storage, prefix, key, value) {
  storage.setItem(key, JSON.stringify({ ...value, at: Date.now() }));
  for (const old of entries(storage, prefix)
    .filter((x) => x.keyName !== key)
    .slice(limit - 1))
    storage.removeItem(old.keyName);
}
// Remember the exact score displayed for sharing, even after a better run
// or eviction from the short list of playable attempts.
export function rememberScore(storage, slug, score) {
  if (!score?.ref || !encodeMatch(slug, score)) return;
  const key = issuedPrefix + encodeMatch(slug, score);
  if (!storage.getItem(key)) put(storage, issuedPrefix, key, {});
}
function keyFor(slug, host, reply, id) {
  return resultPrefix + encodeMatch(slug, host) + ":" + (reply.ref || id);
}
export function arenaHistory(storage) {
  return entries(storage, resultPrefix)
    .flatMap(({ slug, host, reply, mine, at, keyName }) => {
      if (
        !reply ||
        !encodeMatch(slug, host, reply) ||
        !["host", "reply"].includes(mine)
      )
        return [];
      const id = keyName.split(":").at(-1);
      if (!validId(id) || keyFor(slug, host, reply, id) !== keyName) return [];
      const winner = compare(host, reply).winner;
      return [
        {
          key: keyName,
          slug,
          host: clean(host),
          reply: clean(reply),
          mine,
          at,
          outcome: winner === "tie" ? "draw" : winner === mine ? "win" : "loss",
        },
      ];
    })
    .slice(0, limit);
}
function saveResult(storage, { slug, host, reply }, mine, id) {
  const key = keyFor(slug, host, reply, id);
  // Repeated scores in a running game only touch this match.
  let old;
  try {
    old = JSON.parse(storage.getItem(key));
  } catch {
    /* Replace unreadable entry. */
  }
  if (
    old?.reply &&
    (old.mine !== mine ||
      old.reply.name !== reply.name ||
      old.reply.score >= reply.score)
  )
    return false;
  const value = {
    slug,
    host: clean(host),
    reply: clean(reply),
    mine,
  };
  if (old) storage.setItem(key, JSON.stringify({ ...value, at: Date.now() }));
  else put(storage, resultPrefix, key, value);
  return true;
}
export function receiveResult(storage, match) {
  const { slug, host, reply } = match;
  if (!host?.ref || !reply?.ref || !encodeMatch(slug, host, reply))
    return false;
  const history = arenaHistory(storage);
  const existing = history.find((x) => x.key === keyFor(slug, host, reply));
  if (existing?.mine === "reply") return false;
  const issued = (x) =>
    storage.getItem(issuedPrefix + encodeMatch(slug, x)) !== null;
  // A reply can become the target of a rematch even if its game tab
  // finished while the Arena was closed and no share panel was displayed.
  const ownHistory = history.some(
    (row) =>
      row.slug === slug &&
      encodeMatch(slug, row[row.mine]) === encodeMatch(slug, host),
  );
  if (!existing && !issued(host) && !ownHistory) return false;
  if (issued(reply)) return false;
  return saveResult(storage, match, "host");
}
export function recordFor(rows) {
  const total = { win: 0, loss: 0, draw: 0 };
  for (const row of rows) total[row.outcome]++;
  return total;
}
export function opponent(row) {
  return row.mine === "host" ? row.reply : row.host;
}
export function rivalries(rows) {
  const groups = new Map();
  for (const row of rows) {
    const name = opponent(row).name;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(row);
  }
  return Array.from(groups, ([name, games]) => ({
    name,
    latest: games[0],
    count: games.length,
    ...recordFor(games),
  })).sort((a, b) => b.count - a.count);
}
