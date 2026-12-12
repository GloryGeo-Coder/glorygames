const catalogueSize = Object.keys(require("../src/lib/gameCatalog.ts").GAME_CATALOG).length;
const assert = require("node:assert/strict");
const pilot = "space-pilot-platformer",
  fruit = "fruit-slice",
  pk = "wga_space_pilot_asterion_v1",
  fk = "gg_fruit_slice_progress_v1";
// The simulation caps the time advanced per frame. Allow slow renderers more
// wall time while still requiring actual progress, including the saved link.
async function fly(ctx, g, touch) {
  const cd = await ctx.newCDPSession(g);
  const points = async (type, ...selectors) => {
    const touchPoints = await Promise.all(
      selectors.map(async (s, id) => {
        const b = await g.locator(s).boundingBox();
        return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 };
      }),
    );
    await cd.send("Input.dispatchTouchEvent", { type, touchPoints });
  };
  const right = "[data-dir=right]";
  if (touch) await points("touchStart", right);
  else await g.keyboard.down("ArrowRight");
  const reach = (n) =>
    g.waitForFunction(
      (n) => parseInt(document.querySelector("#missionMeter").style.width) >= n,
      n,
      { timeout: 30000 },
    );
  for (const n of [5, 12]) {
    await reach(n);
    if (touch) {
      if (n === 12) await points("touchEnd");
      await points("touchStart", right, "#jumpBtn");
    } else await g.keyboard.press("Space");
  }
  await reach(16);
  if (touch) await points("touchEnd");
  else await g.keyboard.up("ArrowRight");
  await g.waitForFunction(
    () =>
      document
        .querySelector("#missionText")
        .textContent.includes("Hold Fire here"),
    null,
    { timeout: 25000 },
  );
  if (touch) await points("touchStart", "#shootBtn");
  else await g.keyboard.down("KeyJ");
  await g.waitForFunction(
    () => document.querySelector("#missionText").textContent.includes("1/3"),
    null,
    { timeout: 25000 },
  );
  if (touch) await points("touchEnd");
  else await g.keyboard.up("KeyJ");
}
async function slice(ctx, g, touch) {
  const cd = await ctx.newCDPSession(g),
    { width, height } = g.viewportSize(),
    y = Math.round(height * 0.6);
  const end = Date.now() + 210000;
  while (Date.now() < end && !(await g.locator("#panel").isVisible())) {
    if (touch) {
      for (const [type, x] of [
        ["touchStart", 8],
        ["touchMove", width / 2],
        ["touchMove", width - 8],
        ["touchEnd", 0],
      ])
        await cd.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: type === "touchEnd" ? [] : [{ x, y }],
        });
    } else {
      await g.mouse.move(12, y);
      await g.mouse.down();
      await g.mouse.move(width - 12, y, { steps: 4 });
      await g.mouse.up();
    }
  }
  assert.match(
    await g.locator("#panelTitle").innerText(),
    /First Slice Complete/,
  );
}
module.exports = (browser, base, play = false) =>
  require("./helpers/learning-browser.cjs")(
    browser,
    base,
    async ({
      width,
      touch,
      ctx,
      shelf,
      p,
      hit,
      visit,
      launch,
      card,
      read,
      fresh,
      resume,
    }) => {
      await fresh();
      let g;
      const press = (id) => hit(g.locator("#" + id));
      const seed = (key, v) =>
        p.evaluate(
          ([k, v]) => localStorage.setItem(k, JSON.stringify(v)),
          [key, v],
        );
      if (play) {
        g = await launch(pilot);
        await press("startBtn");
        await press("launchMission");
        try {
          await fly(ctx, g, touch);
        } catch (e) {
          console.log(
            await g.locator("#missionText").textContent(),
            await g.locator("#missionMeter").getAttribute("style"),
          );
          throw e;
        }
        await press("menuBtn");
      } else {
        await visit(p, "/play/" + pilot);
        await seed(pk, {
          version: 1,
          current: 0,
          run: {
            level: 0,
            lives: 3,
            point: { platform: 0, offset: 60 },
            score: 120,
            objectives: [true, false, false],
            cores: [true],
          },
        });
      }
      const flight = (await read(p, pk)).run;
      if (play) assert.ok(flight.point.platform > 0);
      assert.equal(flight.objectives[0], true);
      if (g) await g.close();
      g = await resume(pilot);
      await g.locator("#resumeBtn").waitFor();
      assert.deepEqual((await read(g, pk)).run, flight);
      assert.match(await g.locator("#missionText").innerText(), /1\/3/);
      await press("resumeBtn");
      await press("menuBtn");
      const back = (await read(g, pk)).run;
      for (const k of ["point", "score", "lives"])
        assert.deepEqual(back[k], flight[k]);
      for (const k of ["objectives", "cores"])
        assert.deepEqual(
          back[k].flatMap((v, i) => (v ? [i] : [])),
          flight[k].flatMap((v, i) => (v ? [i] : [])),
        );
      console.log(
        width,
        "checkpoint restored",
        back.point.platform,
        back.cores.filter(Boolean).length,
        "cores",
      );
      await fresh();
      if (play) {
        g = await launch(fruit);
        await g.locator("#btnStart:enabled").waitFor();
        await press("btnStart");
        await slice(ctx, g, touch);
        await press("btnMenu");
        await press("btnEndless");
        await g.close();
      } else
        await seed(fk, {
          unlocked: 2,
          selected: 0,
          mode: "endless",
          stars: { 1: 2 },
          scores: { 1: 450 },
        });
      const earned = await read(p, fk);
      assert.ok(earned.stars[1] > 0);
      await card(fruit).filter({ hasText: "Orange Orbit" }).waitFor();
      if (process.env.DASH_SHOTS)
        await shelf
          .locator("#saves")
          .screenshot({
            path: require("node:path").join(
              process.env.DASH_SHOTS,
              "flight-" + width + ".png",
            ),
          });
      g = await resume(fruit);
      await g.locator("#btnStart:enabled").waitFor();
      assert.equal(await g.locator("#btnStart").innerText(), "Play Level 2");
      await press("btnLevels");
      assert.ok(
        (await g.locator("#levelMap button").first().textContent()).includes(
          "★".repeat(earned.stars[1]),
        ),
      );
      await hit(g.locator("#levelMap button").nth(1));
      await g.locator("#panel").waitFor({ state: "hidden" });
      await press("btnPause");
      assert.equal((await read(g, fk)).scores[1], earned.scores[1]);
      await visit(p, "/games");
      if (touch)
        await hit(p.getByRole("button", { name: "Filters and sorting" }));
      await p
        .getByRole("combobox", { name: "My Arcade filter" })
        .selectOption("saved");
      await p
        .getByText(`2 of ${catalogueSize} games`, { exact: false })
        .first()
        .waitFor();
      await visit(p, "/");
      for (const slug of [pilot, fruit])
        await p
          .locator('.resumeSection a[data-arcade-launch="' + slug + '"]')
          .waitFor();
      console.log(
        width,
        "Orange Orbit restored after Endless, stars",
        earned.stars[1],
        "score",
        earned.scores[1],
        "home and saved filter passed",
      );
      await fresh();
      g = await resume(pilot);
      const old = await ctx.newPage();
      await old.goto(g.url());
      await old.locator("#resumeBtn").waitFor();
      g.once("dialog", (d) => d.dismiss());
      await press("menuRetryBtn");
      await g.locator("#menuDialog[open]").waitFor();
      assert.equal((await read(g, pk)).run.objectives[0], true);
      await press("homeBtn");
      g.once("dialog", (d) => d.accept());
      await press("newBtn");
      await g.locator("#launchMission").waitFor();
      const reset = await read(g, pk);
      assert.equal(reset.run.objectives[0], false);
      await hit(old.locator("#resumeBtn"));
      await hit(old.locator("#menuBtn"));
      await old.close();
      assert.deepEqual(await read(g, pk), reset);
      await fresh();
      await card(fruit).waitFor();
      assert.equal(await card(pilot).count(), 0);
      await seed(pk, {
        version: 1,
        current: 4,
        completed: Array(5).fill(true),
      });
      await card(pilot).filter({ hasText: "Vulcanis" }).waitFor();
      await hit(card(pilot));
      await shelf.locator("#launchMission").waitFor();
      assert.match(await shelf.locator("#storyTitle").innerText(), /^6\./);
      await seed(fk, { unlocked: 25, stars: { 25: 1 } });
      await fresh();
      await card(pilot).waitFor();
      assert.equal(await card(fruit).count(), 0);
      console.log(
        width,
        "cancel restart, confirmed reset, older tab, chapter handoff and completed trials passed",
      );
    },
  );
