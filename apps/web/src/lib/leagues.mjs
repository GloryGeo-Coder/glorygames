import { alphabet } from "./rooms.mjs";
export const seasonLimit = 8,
  matchLimit = 32,
  retention = 90 * 86400000;
export const crests = [
  "🦁",
  "🐬",
  "🦅",
  "🐉",
  "🦊",
  "🐺",
  "🦈",
  "🦉",
  "🐯",
  "🦏",
  "🦋",
  "🐢",
];
export const titles = [
  "Aurora League",
  "Sunset Cup",
  "Island League",
  "Galaxy Cup",
  "Summit League",
  "Ocean Cup",
  "Forest League",
  "Starlight Cup",
];
export const leagueCode = (s) =>
  typeof s === "string" && new RegExp("^L[" + alphabet + "]{11}$").test(s);
export const fixtureCode = (s) =>
  typeof s === "string" &&
  leagueCode(s.slice(0, 12)) &&
  new RegExp("^[" + alphabet + "]{6}$").test(s.slice(12));
export const displayCode = (s) => s.match(/.{1,4}/g)?.join("-") || "";
export function table(teams, matches) {
  const rows = teams.map((_, id) => ({
    id,
    w: 0,
    d: 0,
    l: 0,
    played: 0,
    points: 0,
    rank: 0,
  }));
  for (const m of matches) {
    if (!m.scores.some(Boolean)) continue;
    for (let i = 0; i < 2; i++) {
      const r = rows[m.pair[i]],
        diff = m.scores[i] - m.scores[1 - i];
      r.played++;
      if (diff > 0) {
        r.w++;
        r.points += 3;
      } else if (diff === 0) {
        r.d++;
        r.points++;
      } else r.l++;
    }
  }
  rows.sort(
    (a, b) =>
      b.points - a.points || b.w - a.w || b.played - a.played || a.id - b.id,
  );
  rows.forEach((r, i) => {
    const p = rows[i - 1];
    r.rank = !r.played
      ? 0
      : p && p.points === r.points && p.w === r.w
        ? p.rank
        : i + 1;
  });
  return rows;
}
export const medals = [
  ["🎟️", "First fixture", "Play a scoring match"],
  ["🏅", "Breakthrough", "Win a match"],
  ["🔥", "Hat trick", "Win three matches in one season"],
  [
    "🛡️",
    "Unbeaten",
    "Finish a season with at least three matches and no losses",
  ],
  ["🏆", "League champion", "Finish a season in first place"],
];
export function collection(teams, seasons, id) {
  const earned = medals.map(() => []);
  seasons.forEach(({ matches, closed }, i) => {
    const r = table(teams, matches).find((x) => x.id === id);
    [
      r.played > 0,
      r.w > 0,
      r.w >= 3,
      closed && r.played >= 3 && !r.l,
      closed && r.rank === 1,
    ].forEach((won, k) => {
      if (won) earned[k].push(i + 1);
    });
  });
  return earned;
}

export const palettes = {
  Lagoon: ["#082b39", "#007c78", "#57f3c0"],
  Ember: ["#411327", "#c63736", "#ffac52"],
  Galaxy: ["#22154a", "#6739be", "#ed93ff"],
  Glacier: ["#0b2356", "#1368af", "#78e8ff"],
  Solar: ["#402509", "#995114", "#ffdf67"],
  Rose: ["#410e35", "#b92068", "#ff98aa"],
};
export const patterns = ["Chevron", "Rays", "Sash", "Diamond"];
export function validBanner(palette, pattern) {
  return (
    typeof palette === "string" &&
    Object.hasOwn(palettes, palette) &&
    patterns.includes(pattern)
  );
}
export function noticeText(value) {
  if (typeof value !== "string" || /[\p{Cc}\p{Cf}]/u.test(value)) return "";
  const text = value.trim().replace(/\s+/g, " ");
  if (
    text.length > 180 ||
    /@|:\/\/|www\.|[\p{L}\d-]+\.[\p{L}]{2,}\b|(?:\d\D*){7}/iu.test(text)
  )
    return "";
  return text;
}
// Stored order is match completion order. An unranked game cannot break a streak.
export function form(matches, id, opponent = null) {
  let w = 0,
    d = 0,
    l = 0,
    current = 0,
    best = 0;
  const recent = [];
  for (const m of matches) {
    const side = m.pair.indexOf(id);
    if (
      side < 0 ||
      !m.scores.some(Boolean) ||
      (opponent !== null && m.pair[1 - side] !== opponent)
    )
      continue;
    const diff = m.scores[side] - m.scores[1 - side];
    if (diff > 0) {
      w++;
      current++;
      best = Math.max(best, current);
    } else {
      current = 0;
      if (diff < 0) l++;
      else d++;
    }
    recent.push(diff > 0 ? "Win" : diff < 0 ? "Loss" : "Draw");
  }
  return {
    w,
    d,
    l,
    current,
    best,
    played: w + d + l,
    recent: recent.slice(-5),
  };
}
export function winners(teams, season) {
  return season.closed
    ? table(teams, season.matches).filter((r) => r.rank === 1)
    : [];
}
