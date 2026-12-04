import test from "node:test";
import assert from "node:assert/strict";
import {
  fixtures,
  calendarFile,
  races,
  nextBoundary,
} from "../src/lib/championship-hub.mjs";
const day = 86400000,
  dec = Date.UTC(2026, 11, 1),
  cut = dec + 26 * day,
  end = dec + 31 * day;
test("calendar respects overlapping weeks and exclusive World deadlines", () => {
  const events = fixtures("2026-12", dec);
  assert.equal(events[0].start, dec - day);
  assert.equal(events.find((e) => e.kind === "Final").start, cut);
  assert(!fixtures("2026-12", cut).some((e) => e.kind === "World"));
  assert.deepEqual(
    fixtures("2026-12", end).map((e) => e.kind),
    ["Weekly"],
  );
  assert.equal(nextBoundary(cut - 1), cut);
  assert.equal(nextBoundary(end - 1), end);
  assert.equal(nextBoundary(dec), dec + 6 * day);
  assert(!fixtures("2027-01", end).some((e) => e.kind === "Final"));
  assert(fixtures("2027-03", end).some((e) => e.kind === "Final"));
});
test("calendar downloads use stable IDs and UTC start and finish", () => {
  const final = fixtures("2026-12", dec).find((e) => e.kind === "Final");
  const file = calendarFile(final, dec);
  assert.match(file, /DTSTART:20261227T000000Z\r\nDTEND:20270101T000000Z/);
  assert.equal(
    file.match(/UID:.*/)[0],
    calendarFile(final, cut).match(/UID:.*/)[0],
  );
  assert(file.endsWith("END:VCALENDAR\r\n"));
});
test("only scored, adjacent public places compete, with no duplicate features", () => {
  const ladder = Array.from({ length: 10 }, (_, i) => ({
    pos: i + 1,
    alias: "Player " + i,
    pts: i === 4 ? 97 : 100 - i,
  }));
  assert.deepEqual(
    races({ ladder }, false).map((x) => [x.a.rank, x.gap]),
    [
      [1, 1],
      [8, 1],
      [4, 0],
    ],
  );
  assert.deepEqual(
    races({ ladder: [ladder[0], { pts: 100, pos: 28 }] }, false),
    [],
  );
  assert.equal(races({ ladder: ladder.slice(0, 2) }, false).length, 1);
});
test("final switches to game scores, excludes unplayed seeds and preserves official ties", () => {
  const finalists = [
    { alias: "A", final: 20 },
    { alias: "B", final: 20 },
    { alias: "C", final: 0 },
  ];
  const rows = races({ finalists }, true);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].a.alias, "A");
  assert.equal(rows[0].gap, 0);
});
