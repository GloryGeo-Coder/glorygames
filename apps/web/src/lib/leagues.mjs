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
