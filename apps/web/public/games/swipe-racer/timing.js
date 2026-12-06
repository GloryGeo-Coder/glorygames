// Times are compared at the same hundredth shown on the timing board.
(function (root) {
  'use strict';
  const ticks = (s) => Math.round(s * 100);
  const seconds = (s) => (ticks(s) / 100).toFixed(2) + ' s';
  const valid = (v) => Number.isFinite(v) && v > 0;
  function read(storage, key) {
    try {
      return JSON.parse(storage.getItem(key));
    } catch {
      return null;
    }
  }
  function records(storage, course) {
    const prefix = course.recordKey + '.';
    return {
      sectors: course.sectors.map((_, i) => {
        const v = read(storage, prefix + 'sector' + i);
        return valid(v) ? v : null;
      }),
      medals: ['win', 'clean', 'line'].map((id) => read(storage, prefix + id) === true),
    };
  }
  function compare(time, old) {
    if (old === null) return 'First time';
    const diff = ticks(time) - ticks(old);
    if (!diff) return 'Matched';
    return seconds(Math.abs(diff) / 100) + (diff < 0 ? ' faster' : ' slower');
  }
  // Interpolate within the simulation step so a slow frame cannot move
  // time from one sector into the next. Keep raw times until display.
  function cross(r, finish, prior, priorTime) {
    if (r.dist <= prior) return;
    while (r.splits.length < 3) {
      const boundary = (finish * (r.splits.length + 1)) / 3;
      if (r.dist < boundary) break;
      const at = priorTime + (boundary - prior) / r.speed;
      r.splits.push(at - r.lastCrossing);
      r.lastCrossing = at;
    }
  }
  function complete(storage, course, r, won, session) {
    const old = records(storage, course),
      prefix = course.recordKey + '.';
    const earned = [
      won,
      r.hits === 0 && r.skids === 0,
      course.ice.length ? r.cleanStrips === course.ice.length : r.gates === course.gates.length,
    ];
    let saved = true;
    function put(key, value) {
      try {
        storage.setItem(prefix + key, JSON.stringify(value));
      } catch {
        saved = false;
      }
    }
    const previous = old.sectors.map((v, i) =>
      v === null ? session.sectors[i] : Math.min(v, session.sectors[i] ?? Infinity),
    );
    const sectors = r.splits.map((s, i) => {
      const best = Math.min(s, previous[i] ?? Infinity);
      if (old.sectors[i] !== best) put('sector' + i, best);
      return best;
    });
    const medals = earned.map((yes, i) => {
      const unlocked = yes || session.medals[i] || old.medals[i];
      if (unlocked && !old.medals[i]) put(['win', 'clean', 'line'][i], true);
      return unlocked;
    });
    return { previous, sectors, medals, earned, saved };
  }
  function coach(course, r, previous) {
    const losses = r.splits.map((s, i) => (previous[i] === null ? 0 : ticks(s) - ticks(previous[i])));
    let i = losses.indexOf(Math.max(...losses));
    if (losses[i] <= 0) {
      i = r.trouble.findIndex((t) => t.hits || t.skids);
      if (i < 0) i = r.trouble.findIndex((t) => t.missed);
      if (i < 0) i = r.splits.indexOf(Math.max(...r.splits));
    }
    const t = r.trouble[i];
    const tip = t.skids
      ? 'Save Boost for dry road.'
      : t.hits
        ? 'Change lanes earlier to clear traffic.'
        : t.missed
          ? 'Line up with the gold posts sooner.'
          : 'Spend a charge on a clear, dry stretch.';
    return (
      'Next run · ' +
      course.sectors[i] +
      ' · Beat ' +
      seconds(Math.min(previous[i] ?? Infinity, r.splits[i])) +
      '. ' +
      tip
    );
  }
  const api = { seconds, compare, records, cross, complete, coach };
  if (typeof module !== 'undefined') module.exports = api;
  else root.DuelTiming = api;
})(globalThis);
