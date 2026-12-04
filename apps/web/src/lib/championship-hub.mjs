import { calendar, shift, start, monthOf } from "./world.mjs";
import { edition, editionAt } from "../../public/games/_shared/tournament.mjs";

export function fixtures(month, now) {
  const s = calendar(month),
    from = start(month),
    until = start(shift(month, 1));
  const list = [
    {
      kind: "World",
      title: "Monthly qualifiers",
      detail: s.rounds.map((g) => g.game).join(" · "),
      start: from,
      end: Math.min(until, s.cut),
      href: "/world-championships",
    },
  ];
  if (s.cut < until)
    list.push({
      kind: "Final",
      title: "Grand Finale",
      detail: s.final.game + " · Top eight",
      start: s.cut,
      end: s.end,
      href: "/world-championships",
    });
  for (let n = editionAt(from); ; n++) {
    const e = edition(n);
    if (e.start >= until) break;
    list.push({
      kind: "Weekly",
      title: e.cup,
      detail: e.game,
      start: e.start,
      end: e.end,
      href: "/tournaments",
    });
  }
  return list.filter((e) => e.end > now).sort((a, b) => a.start - b.start);
}
export function calendarFile(e, now) {
  const stamp = (t) =>
    new Date(t).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WebGameArena//Championships//EN",
    "BEGIN:VEVENT",
    "UID:" + e.kind + "-" + e.start + "@webgamearena.com",
    "DTSTAMP:" + stamp(now),
    "DTSTART:" + stamp(e.start),
    "DTEND:" + stamp(e.end),
    "SUMMARY:WebGameArena " + e.title,
    "URL:https://webgamearena.com" + e.href,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
// Only compare adjacent published positions. A tied score does not change official order.
export function races(b, final) {
  const players = (final ? b.finalists : b.ladder)
    .filter((p) => (final ? p.final > 0 : p.pos <= 25 && p.pts > 0))
    .map((p, i) => ({
      alias: p.alias,
      rank: final ? i + 1 : p.pos,
      value: final ? p.final : p.pts,
    }));
  const pairs = players.slice(1).map((p, i) => ({
    a: players[i],
    b: p,
    gap: players[i].value - p.value,
    label:
      i === 0
        ? final
          ? "Race for gold"
          : "Season lead"
        : !final && i === 7
          ? "Last qualifying place"
          : "Closest scores",
  }));
  const tight = [...pairs].sort((a, b) => a.gap - b.gap)[0];
  return [...new Set([pairs[0], final ? null : pairs[7], tight])].filter(
    Boolean,
  );
}
export function nextBoundary(now) {
  const month = monthOf(now),
    s = calendar(month);
  return Math.min(
    start(shift(month, 1)),
    now < s.cut ? s.cut : s.end,
    edition(editionAt(now)).end,
  );
}
