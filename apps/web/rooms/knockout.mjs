import { games, cheers, cheerLife } from "../src/lib/rooms.mjs";
import { firstStage, cupLife, absenceWait } from "../src/lib/knockout.mjs";
const fail = (status, error) => ({ status, error });
const missing = () => fail(404, "Tournament closed, expired or unavailable.");
function fresh() {
  return {
    ready: [0, 0],
    scores: [0, 0],
    locked: [false, false],
    start: 0,
    end: 0,
  };
}
function finish(c, m, winner, reason, now) {
  m.winner = winner;
  m.reason = reason;
  if (m.stage === 2) {
    c.champion = winner;
    c.finishedAt = now;
  } else
    c.matches.find(
      (n) => n.stage === m.stage + 1 && n.slot === Math.floor(m.slot / 2),
    ).pair[m.slot % 2] = winner;
}
function draw(c, random) {
  const ids = c.keys.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const first = firstStage(ids.length),
    size = 2 ** (2 - first);
  for (let stage = first; stage <= 2; stage++)
    for (let slot = 0; slot < 2 ** (2 - stage); slot++) {
      c.matches.push({
        id: c.matches.length,
        stage,
        slot,
        pair: [null, null],
        attempt: 1,
        tied: null,
        winner: null,
        reason: "",
        ...fresh(),
      });
    }
  // Spread byes across opposite halves before filling adjacent slots.
  const order = size === 4 ? [0, 2, 1, 3] : size === 2 ? [0, 1] : [0];
  for (let i = 0; i < size; i++) c.matches[i].pair[0] = ids[i];
  ids.slice(size).forEach((id, i) => {
    c.matches[order[i]].pair[1] = id;
  });
  for (const m of c.matches.slice(0, size))
    if (m.pair[1] === null) finish(c, m, m.pair[0], "bye");
}
function settle(c, now) {
  let dirty = false;
  for (const m of c.matches) {
    if (
      m.winner !== null ||
      !m.start ||
      (!m.locked.every(Boolean) && now < m.end)
    )
      continue;
    dirty = true;
    const [a, b] = m.scores;
    if (a === b) {
      m.attempt++;
      m.tied = a;
      Object.assign(m, fresh());
    } else finish(c, m, m.pair[a > b ? 0 : 1], "score", Math.min(now, m.end));
  }
  return dirty;
}
export function cupChange(c, key, b, now, random = Math.random) {
  const a = b.action;
  let dirty = false;
  if (a === "cupCreate") {
    if (c) return fail(409, "Create a new tournament.");
    if (
      !Array.isArray(b.lineup) ||
      b.lineup.length !== 3 ||
      !b.lineup.every(
        (g) => typeof g === "string" && Object.hasOwn(games, g),
      ) ||
      ![60, 120, 180, 300].includes(b.seconds)
    )
      return fail(400, "Choose a game for each stage and a round length.");
    c = {
      keys: [key],
      lineup: b.lineup,
      seconds: b.seconds,
      expires: now + cupLife,
      revision: 1,
      matches: [],
      champion: null,
      cheers: [],
    };
    dirty = true;
  }
  if (!c || now >= c.expires) return missing();
  dirty = settle(c, now) || dirty;
  const out = (value) => ({ state: c, dirty, value });
  const error = (status, message) => out(fail(status, message));
  let me = b.audience ? -1 : c.keys.indexOf(key);
  if (b.audience && !["cupRead", "cupCheer"].includes(a))
    return error(403, "This link is for spectators.");
  if (a === "cupJoin" && me < 0) {
    if (c.matches.length || c.keys.length >= 8)
      return error(409, "Entries are closed. You can still watch.");
    me = c.keys.push(key) - 1;
    c.revision++;
    dirty = true;
  }
  if (a === "cupDelete") {
    if (me !== 0) return error(403, "Only the host can close the tournament.");
    return { remove: true, value: { done: true } };
  }
  if (a === "cupDraw") {
    if (
      me !== 0 ||
      c.matches.length ||
      c.keys.length < 2 ||
      b.revision !== c.revision
    )
      return error(409, "Check the player list before drawing.");
    draw(c, random);
    dirty = true;
  } else if (a === "cupCheer") {
    if (typeof b.emoji !== "string" || !Object.hasOwn(cheers, b.emoji))
      return error(400, "Choose a cheer.");
    const recent = c.cheers.filter((e) => e.at + cheerLife > now);
    if (recent.some((e) => e.by === key && now - e.at < 2000))
      return error(429, "Give your cheer a moment.");
    c.cheers = [...recent.slice(-31), { by: key, at: now, emoji: b.emoji }];
    dirty = true;
  } else if (!["cupRead", "cupCreate", "cupJoin"].includes(a)) {
    const m = Number.isInteger(b.id) ? c.matches[b.id] : null;
    if (
      !m ||
      m.winner !== null ||
      m.pair.includes(null) ||
      m.attempt !== b.attempt
    )
      return error(409, "This match has changed. Check the bracket.");
    const side = m.pair.indexOf(me);
    if (a === "cupWalkover") {
      const i = m.ready.findIndex((t) => t > 0 && now - t >= absenceWait);
      if (
        me !== 0 ||
        m.start ||
        i < 0 ||
        m.pair[1 - i] !== b.absent ||
        m.ready[i] !== b.since
      )
        return error(409, "A walkover is unavailable.");
      finish(c, m, m.pair[i], "walkover", now);
    } else {
      if (side < 0)
        return error(403, "Only the paired players can play this match.");
      if (a === "cupReady" && !m.start && typeof b.ready === "boolean") {
        m.ready[side] = b.ready ? m.ready[side] || now : 0;
        if (m.ready.every(Boolean)) {
          m.start = now + 3000;
          m.end = m.start + c.seconds * 1000;
          if (m.end > c.expires) {
            m.start = m.end = m.ready[side] = 0;
            return error(
              409,
              "There is too little time left. Start a new tournament.",
            );
          }
        }
      } else if (a === "cupConcede") {
        finish(c, m, m.pair[1 - side], "conceded", now);
      } else if (
        ["cupScore", "cupLock"].includes(a) &&
        m.start &&
        now >= m.start &&
        now < m.end &&
        !m.locked[side]
      ) {
        if (
          !Number.isSafeInteger(b.score) ||
          b.score < 0 ||
          b.score > 2000000000 ||
          b.slug !== c.lineup[m.stage]
        )
          return error(400, "Check the game and score.");
        m.scores[side] = Math.max(m.scores[side], b.score);
        if (a === "cupLock") m.locked[side] = true;
      } else return error(409, "That action is unavailable now.");
    }
    dirty = true;
    settle(c, now);
  }
  return out({
    now,
    expires: c.expires,
    revision: c.revision,
    me,
    count: c.keys.length,
    lineup: c.lineup,
    seconds: c.seconds,
    matches: c.matches,
    champion: c.champion,
    cheers: c.cheers
      .filter((e) => e.at + cheerLife > now)
      .map(({ at, emoji }) => ({ at, emoji })),
  });
}
