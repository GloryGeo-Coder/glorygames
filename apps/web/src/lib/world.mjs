import { edition, editionAt } from "../../public/games/_shared/tournament.mjs";
import { games } from "./rooms.mjs";
export const launch = "2026-12";
const day = 86400000;
export const monthOf = (t) => new Date(t).toISOString().slice(0, 7);
export const start = (m) => Date.parse(m + "-01T00:00:00Z");
export function shift(m, n) {
  const d = new Date(start(m));
  d.setUTCMonth(d.getUTCMonth() + n);
  return monthOf(d);
}
export const monthName = (m) =>
  new Date(start(m)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
export function calendar(month) {
  const first =
    month === launch
      ? launch
      : shift(month, -((Number(month.slice(5)) - 1) % 3));
  const months =
    first === launch ? [first] : [first, shift(first, 1), shift(first, 2)];
  const end = start(shift(months.at(-1), 1));
  const gamesFor = (m) => {
    const rows = [];
    const firstWeek = editionAt(start(m));
    for (let n = firstWeek; rows.length < 4 && n < firstWeek + 16; n++) {
      const e = edition(n);
      if (Object.hasOwn(games, e.slug) && !rows.some((g) => g.slug === e.slug))
        rows.push(e);
    }
    if (rows.length !== 4)
      throw Error("The weekly rotation needs four championship games.");
    return rows;
  };
  return {
    first,
    months,
    end,
    cut: end - 5 * day,
    label:
      first === launch
        ? "Founders’ Season"
        : first.slice(0, 4) +
          " · Season " +
          (1 + Math.floor((Number(first.slice(5)) - 1) / 3)),
    rounds: gamesFor(month).slice(0, 3),
    final: gamesFor(months.at(-1))[3],
  };
}
export const awardName = (p) =>
  ["", "World Champion", "World Silver", "World Bronze"][p] ||
  (p ? "World Finalist" : "");
export const phase = (c, now) =>
  now < c.cut ? "qualifying" : now < c.end ? "final" : "finished";
