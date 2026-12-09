// Drive the same keys on the simulator and in Chromium. Never write game state.
module.exports = async function drive({
  read,
  step,
  onCheckpoint = async () => {},
  onMelody = async () => {},
}) {
  let s = await read(),
    m = s.m;
  const tick = async (d = 0, j = false, p = false) => {
    s = await step(d, j, p);
    if (!s || s.failed) throw Error("Lost at " + JSON.stringify(s));
  };
  async function reach(x, jump = false, twice = false) {
    for (let n = 0; n < 100; n++) {
      if (s.finished) return;
      let dx = x - s.x;
      if (Math.abs(dx) < 0.39 && s.on && (!jump || n > 0)) return;
      await tick(
        Math.abs(dx) < 0.23 ? 0 : Math.sign(dx),
        jump && (n === 0 || (twice && n === 5)),
      );
    }
    throw Error("Missed " + x + " " + JSON.stringify(s));
  }
  async function bot(n) {
    for (let k = 0; k < 160; k++) {
      if (s.mask & (1 << n)) return;
      let b = s.b[n],
        dx = b.x - s.x;
      await tick(
        Math.abs(dx) > 2.42 ? Math.sign(dx) : dx < 1.4 ? -1 : 0,
        false,
        !b.closed && Math.abs(dx) < 2.87,
      );
    }
    throw Error("Bot " + n + " " + JSON.stringify(s));
  }
  await bot(0);
  await onCheckpoint();
  s = await read();
  await reach(9.45);
  await reach(11 + m.gap, true, true);
  await bot(1);
  await reach(m.mid + 5.32);
  await reach(m.mid + 10, true, true);
  await reach(m.mid + 14, true, true);
  await reach(m.far - 3.68);
  await reach(m.far + m.gap - 1, true, true);
  await reach(m.lane - 12);
  await reach(m.lane - 8, true, true);
  await bot(2);
  await reach(m.lane + 0.42);
  await onMelody();
  for (let k of m.order) {
    let [l, r] = m.shapes.at(-3 + k),
      target = (l + r) / 2;
    while (Math.abs(s.x - target) > 6.7)
      await reach(s.x + Math.sign(target - s.x) * 4.4, true, true);
    await reach(target, true, true);
  }
  if (s.keys !== 3) throw Error("Melody " + JSON.stringify(s));
  while (!s.finished && s.x < m.end - 6) await reach(s.x + 4.4, true, true);
  await reach(m.end + 0.25, true, true);
  await tick();
  if (!s.finished) throw Error("Finish " + JSON.stringify(s));
};
