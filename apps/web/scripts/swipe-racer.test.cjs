const test = require('node:test'),
  assert = require('node:assert/strict');
const timing = require('../public/games/swipe-racer/timing.js');
const harbour = {
  recordKey: 'oldHarbour',
  sectors: ['Breakwater', 'Crane Row', 'Ferry Terminal'],
  gates: Array(8),
  ice: [],
};
const snow = {
  recordKey: 'oldSnow',
  sectors: ['Pine Hollow', 'Switchbacks', 'Summit Lodge'],
  gates: Array(3),
  ice: Array(6),
};
const store = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};
const run = () => ({
  splits: [11, 10, 9],
  hits: 0,
  skids: 0,
  cleanStrips: 0,
  gates: 8,
  trouble: [{}, {}, {}],
});
for (const hz of [20, 30, 60, 120])
  test('interpolates crossings at ' + hz + ' Hz', () => {
    const r = { dist: 0, speed: 47, lastCrossing: 0, splits: [] };
    for (let i = 0; r.dist < 1590; i++) {
      const prior = r.dist;
      r.dist += r.speed / hz;
      timing.cross(r, 1590, prior, i / hz);
    }
    assert.equal(r.splits.length, 3);
    for (const t of r.splits) assert.ok(Math.abs(t - 530 / 47) < 1e-8);
    assert.ok(Math.abs(r.lastCrossing - 1590 / 47) < 1e-8);
  });
test('split comparisons use displayed precision', () => {
  assert.equal(timing.compare(9.001, 9.003), 'Matched');
  assert.equal(timing.compare(8.5, 9), '0.50 s faster');
  assert.equal(timing.compare(10, 9), '1.00 s slower');
  assert.equal(timing.compare(10, null), 'First time');
});
test('independent sector records survive late slower writes and leave legacy totals alone', () => {
  const s = store(),
    blank = timing.records(s, harbour);
  s.setItem(harbour.recordKey, '29.2');
  timing.complete(s, harbour, run(), true, blank);
  const next = timing.complete(
    s,
    harbour,
    { ...run(), splits: [12, 9, 12], hits: 2, gates: 0 },
    false,
    blank,
  );
  assert.deepEqual(next.previous, [11, 10, 9]);
  assert.deepEqual(next.sectors, [11, 9, 9]);
  assert.deepEqual(timing.records(s, harbour).medals, [true, true, true]);
  assert.equal(s.getItem(harbour.recordKey), '29.2');
  assert.deepEqual(timing.records(s, snow), blank);
});
test('ice mastery requires all six in one finish and a skid prevents the clean medal', () => {
  const s = store(),
    first = timing.complete(s, snow, { ...run(), skids: 1, cleanStrips: 5 }, false, timing.records(s, snow));
  assert.deepEqual(first.medals, [false, false, false]);
  assert.deepEqual(timing.complete(s, snow, { ...run(), cleanStrips: 6 }, false, first).medals, [
    false,
    true,
    true,
  ]);
});
test('invalid data and denied storage degrade to session records', () => {
  const s = store();
  s.setItem('oldHarbour.sector0', '-1');
  s.setItem('oldHarbour.sector1', 'broken');
  const blank = timing.records(s, harbour);
  assert.deepEqual(blank.sectors, [null, null, null]);
  const r = timing.complete(null, harbour, run(), true, blank);
  assert.equal(r.saved, false);
  assert.deepEqual(
    timing.complete(null, harbour, { ...run(), splits: [13, 12, 11] }, false, r).sectors,
    run().splits,
  );
});
test('coach targets largest deficit and picks an action from that sector', () => {
  const r = run();
  r.trouble[1].hits = 1;
  r.trouble[2].skids = 1;
  assert.match(timing.coach(snow, r, [10, 7, 8]), /Switchbacks.*7.00 s.*traffic/);
  assert.match(timing.coach(snow, r, [11, 10, 7]), /Summit Lodge.*dry road/);
  assert.match(timing.coach(snow, r, [null, null, null]), /Switchbacks.*10.00 s/);
});
