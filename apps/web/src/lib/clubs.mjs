import { games } from "./rooms.mjs";
import { editionAt, edition } from "../../public/games/_shared/tournament.mjs";
export const colours = {
  Lagoon: "#43f0cb",
  Solar: "#ffd16b",
  Orchid: "#cfacff",
  Coral: "#ff917d",
  Glacier: "#8bd3ff",
  Lime: "#ccf877",
};
export const icons = {
  Bolt: "M28 2 8 27h13l-3 19 22-28H27Z",
  Star: "M24 3l6 14 15 1-11 10 4 16-14-8-14 8 4-16L3 18l15-1Z",
  Peak: "M1 39 17 12l6 10L31 7l16 32H33L23 25l-7 14Z",
  Crown: "M3 11l11 10L24 6l10 15 11-10-6 28H9Z",
  Wings: "M2 6l22 16L46 6l-5 16-17 20L7 22Z",
  Gem: "M12 5h24l10 14-22 25L2 19Zm3 5 9 26 9-26Z",
};
export const patterns = ["Split", "Stripes", "Halo"];
export const first = [
  "Emerald",
  "Midnight",
  "Cosmic",
  "Golden",
  "Solar",
  "Harbour",
  "Highveld",
  "Neon",
  "Storm",
  "Jade",
  "Frost",
  "Wild",
];
export const last = [
  "Falcons",
  "Otters",
  "Comets",
  "Lions",
  "Waves",
  "Owls",
  "Rockets",
  "Dragons",
  "Foxes",
  "Stars",
  "Panthers",
  "Pilots",
];
export const initial = { colour: "Lagoon", icon: "Bolt", pattern: "Split" };
export function round(now) {
  const n = editionAt(now),
    e = edition(n),
    pool = Object.keys(games),
    slug = pool[(n - 1) % pool.length];
  return { n, start: e.start, end: e.end, slug, game: games[slug] };
}
export const achievements = [
  ["Founders", "Create a club."],
  ["Squad up", "Bring three members together."],
  ["First spark", "Post a club score."],
  ["Triple threat", "Have three scorers in one week."],
  ["Rivals", "Play a championship against another club and post a score."],
  ["Cup holders", "Win a club championship."],
  ["Dynasty", "Win three championships."],
];
export const capacity = 24;
export function total(c) {
  return c.members
    .map((p) => p.score)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce((a, b) => a + b, 0);
}
