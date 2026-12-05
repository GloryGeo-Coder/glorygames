const test = require("node:test"),
  assert = require("node:assert/strict");
const { boot, elements, win, saved } = require("./helpers/racer-runtime.cjs");
const wait = () => new Promise((resolve) => setTimeout(resolve, 110));
async function close(r) {
  await wait();
  r.audio.dispose();
  r.app.destroy();
}
function start(r, value) {
  elements.get("routeSelect").value = value;
  r.startGame();
}
test("all 20 stages bend both ways and reward an inside line, with less grip on gravel", async () => {
  const r = boot();
  await wait();
  try {
    const stages = r.LEVELS.slice(12),
      t = win.RacerTour;
    assert.equal(new Set(stages.map((x) => x.landmark)).size, 20);
    const profiles = new Set();
    for (const route of stages) {
      let left = false,
        right = false;
      profiles.add(t.line(route, 123).toFixed(4));
      for (let s = 0; s < route.targetDistance; s += 3) {
        const a = t.pace(route, s, 0, 65),
          b = t.pace(route, s, 2, 65);
        if (a.bend < -0.3) {
          left = true;
          assert.ok(a.factor > b.factor);
        }
        if (a.bend > 0.3) {
          right = true;
          assert.ok(b.factor > a.factor);
        }
        assert.ok(Math.abs(t.slope(route, s)) < 1);
      }
      assert.ok(left && right, route.title);
    }
    assert.equal(profiles.size, 20);
    assert.ok(
      t.pace(stages[1], 0, 1, 45).traction <
        t.pace(stages[0], 0, 1, 45).traction,
    );
  } finally {
    await close(r);
  }
});
test("drive a complete World Tour through all 20 finishes and preserve timed stage records", async () => {
  const original = Math.random;
  let seed = 318;
  Math.random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  saved.clear();
  const r = boot();
  await wait();
  try {
    start(r, "tour");
    const seen = new Set(),
      s = r.state;
    for (let frame = 0; frame < 74000 && s.mode !== "ended"; frame++) {
      const route = r.LEVELS[s.level];
      seen.add(route.title);
      assert.equal(s.totalLaps, 1);
      assert.equal(r.rivalCars.length, 3);
      if (s.mode === "running") {
        const bend = win.RacerTour.turn(route, s.roadS + 16);
        if (bend > 0.35 && s.targetLaneIndex < 2) r.moveRight();
        if (bend < -0.35 && s.targetLaneIndex > 0) r.moveLeft();
        r.setNitro(Math.abs(bend) < 0.38);
      }
      r.updateGame(1 / 30);
      if (route.landmark === "forest") assert.equal(r.trafficCars.length, 0);
      assert.ok(Number.isFinite(s.score) && Number.isFinite(s.roadS));
    }
    assert.equal(s.mode, "ended");
    assert.ok(s.finishedCampaign);
    assert.equal(seen.size, 20);
    for (const route of r.LEVELS.slice(12))
      assert.ok(
        Number(saved.get("high-speed-racer-stage-ms-v1-" + route.landmark)) >
          10000,
        route.title,
      );
    r.returnToMenu();
    start(r, "campaign");
    assert.equal(s.level, 0);
    assert.equal(s.totalLaps, 3);
    s.level = 11;
    r.advanceLevel();
    assert.equal(s.mode, "ended");
    assert.equal(s.level, 11);
  } finally {
    Math.random = original;
    await close(r);
  }
});
test("a standalone rally finishes after one stage, preserves a faster prior time and never awards a tour finish", async () => {
  saved.clear();
  const key = "high-speed-racer-stage-ms-v1-forest";
  saved.set(key, "20000");
  const r = boot();
  await wait();
  try {
    start(r, "13");
    assert.equal(r.levelRaceDistance(), 2240);
    for (let i = 0; i < 6000 && r.state.mode !== "ended"; i++)
      r.updateGame(1 / 30);
    assert.equal(r.state.mode, "ended");
    assert.equal(r.state.finishedCampaign, false);
    assert.equal(saved.get(key), "20000");
    assert.match(elements.get("finalStats").textContent, /Best 20.00s/);
  } finally {
    await close(r);
  }
});

test("roadside scenery clears every playable lane along every bend", () => {
  const fs = require("node:fs"),
    vm = require("node:vm"),
    path = require("node:path");
  const context = { Math, window: {}, pc: { PRIMITIVE_TRIANGLES: 4 } };
  for (const file of ["racer-routes.js", "world-tour.js"])
    vm.runInNewContext(
      fs.readFileSync(
        path.join(__dirname, "../public/games/high-spead-racer", file),
        "utf8",
      ),
      context,
    );
  const t = context.window.RacerTour;
  const failures = [];
  for (const r of context.window.RacerRoutes.slice(12)) {
    for (let i = -1; i <= Math.ceil(r.targetDistance / 0.92 / 48) + 6; i++) {
      const g = t.geometry();
      t.section(g, r, i);
      let pos;
      const centers = new Map();
      g.upload({
        setPositions(p) {
          pos = p;
        },
        setColors32() {},
        update() {},
        setIndices(indices) {
          for (let k = 0; k < indices.length; k += 3) {
            const ix = indices[k] * 3,
              iy = indices[k + 1] * 3,
              iz = indices[k + 2] * 3;
            if (
              Math.max(pos[ix + 1], pos[iy + 1], pos[iz + 1]) < 0.05 ||
              Math.min(pos[ix + 1], pos[iy + 1], pos[iz + 1]) > 2.2
            )
              continue;
            for (const [a, b] of [
              [ix, iy],
              [iy, iz],
              [iz, ix],
            ]) {
              for (const f of [0, 0.5, 1]) {
                const y = pos[a + 1] * (1 - f) + pos[b + 1] * f;
                if (y > 2.2) continue;
                const z = pos[a + 2] * (1 - f) + pos[b + 2] * f,
                  x = pos[a] * (1 - f) + pos[b] * f;
                if (!centers.has(z)) centers.set(z, t.line(r, i * 48 - z));
                const gap = Math.abs(x - centers.get(z));
                if (gap < 5.85 && !failures.some((v) => v.startsWith(r.title)))
                  failures.push(
                    r.title +
                      " section " +
                      i +
                      " clearance " +
                      gap +
                      " at " +
                      [x, y, z],
                  );
              }
            }
          }
        },
      });
    }
  }
  assert.deepEqual(failures, []);
});
