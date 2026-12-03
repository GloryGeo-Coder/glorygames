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
const side = (x) => x && player(x.name) && points(x.score);
const game = (slug) =>
  typeof slug === "string" && Object.hasOwn(GAME_START_BUTTONS, slug);
export function encodeMatch(slug, host, reply = null) {
  if (!game(slug) || !side(host) || (reply !== null && !side(reply))) return "";
  return (
    "#duel=1." +
    slug +
    "." +
    host.name +
    "." +
    host.score +
    (reply ? "." + reply.name + "." + reply.score : "")
  );
}
export function decodeMatch(hash) {
  if (typeof hash !== "string" || hash.length > 160) return null;
  const [version, slug, a, x, b, y] = hash.split(".");
  if (version !== "#duel=1") return null;
  const host = { name: Number(a), score: Number(x) };
  const reply = b === undefined ? null : { name: Number(b), score: Number(y) };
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
      target: m.target ? { name: m.target.name, score: m.target.score } : null,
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
      target: target ? { name: target.name, score: target.score } : null,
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
    return true;
  } catch {
    return false;
  }
}
