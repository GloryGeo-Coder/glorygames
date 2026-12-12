const catalogueSize = Object.keys(require("../src/lib/gameCatalog.ts").GAME_CATALOG).length;
const assert = require("node:assert/strict");
module.exports = (browser, base) =>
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
      const physics = "physics-force-lab",
        brick = "brick-playground-3d",
        key = "wga.brick-playground.v1.";
      await fresh();
      let g = await launch(physics);
      const press = (s) => hit(g.locator(s));
      await press("#startBtn");
      await press("#storyContinue");
      let release;
      if (touch) {
        const cd = await ctx.newCDPSession(g),
          b = await g.locator("#moveRight").boundingBox();
        await cd.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
        });
        release = () =>
          cd.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
      } else {
        await g.keyboard.down("d");
        release = () => g.keyboard.up("d");
      }
      try {
        await g.waitForFunction(() =>
          document
            .getElementById("prompt")
            .textContent.includes("Medical supplies"),
        );
      } finally {
        await release();
      }
      await press("#interactAdventure");
      await hit(g.locator("#predictionAnswers button").first());
      await press("#runTest");
      await press("#hintBtn");
      const hint = await g.locator("#labHint").innerText(),
        range = g.locator("#equipment input[type=range]");
      assert.ok(hint.length > 20);
      await range.press("Home");
      for (let i = Number(await range.getAttribute("min")); i < 3; i++)
        await range.press("ArrowRight");
      await press("#runTest");
      await hit(
        g.getByRole("button", {
          name: "Your push transferred energy to the trolley",
        }),
      );
      const history = await g.locator("#trialHistory li").allTextContents();
      assert.equal(history.length, 2);
      await g.close();
      await card(physics).filter({ hasText: "2 trials" }).waitFor();
      g = await resume(physics);
      await g.locator("#finishLab").waitFor();
      assert.deepEqual(
        await g.locator("#trialHistory li").allTextContents(),
        history,
      );
      assert.equal(await g.locator("#labHint").innerText(), hint);
      assert.equal(
        await g.locator("#equipment input").first().inputValue(),
        "3",
      );
      const old = await ctx.newPage();
      await old.goto(g.url());
      await old.locator("#finishLab").waitFor();
      await press("#finishLab");
      const repaired = await read(g, "wga_physics_adventure_v1");
      await hit(old.locator("#leaveLab"));
      await old.close();
      assert.deepEqual(await read(g, "wga_physics_adventure_v1"), repaired);
      await fresh();
      await card(physics).filter({ hasText: "1 of 3" }).waitFor();
      g = await resume(physics);
      await press("#storyContinue");
      assert.match(
        await g.locator("#missionStats").innerText(),
        /1\/3 repairs/,
      );
      console.log(
        width,
        "Physics bench, readings, explanation and repair restored",
      );
      await fresh();
      await visit(p, "/games/brick-playground-3d/");
      [g] = await Promise.all([
        p.waitForEvent("popup"),
        hit(p.getByRole("link", { name: /Play Game/ }).first()),
      ]);
      await g.locator("#tray button").first().waitFor();
      const world = async (id) => {
        await press("#worlds");
        await press("#" + id + "World");
      };
      await press("#place");
      const free = await read(g, key + "free");
      assert.equal(free.pieces.length, 1);
      await world("bridge");
      const older = await ctx.newPage();
      await older.goto(g.url());
      await older.locator("#tray button").first().waitFor();
      await press("#place");
      const bridge = await read(g, key + "bridge");
      assert.equal(bridge.pieces.length, 1);
      await hit(older.locator("#place"));
      assert.match(await older.locator("#stored").innerText(), /Another tab/);
      await older.close();
      await world("canal");
      await g.close();
      await card(brick).filter({ hasText: "Bridge the Gap" }).waitFor();
      if (process.env.DASH_SHOTS)
        await shelf
          .locator("#saves")
          .screenshot({
            path: require("node:path").join(
              process.env.DASH_SHOTS,
              "workshop-" + width + ".png",
            ),
          });
      const b = await card(brick).boundingBox();
      assert.ok(b.x >= 0 && b.x + b.width <= width + 1);
      await hit(card(brick));
      g = shelf;
      await g.locator("#tray button").first().waitFor();
      for (const [kind, save] of [
        ["bridge", bridge],
        ["free", free],
      ]) {
        if (kind === "free") await world(kind);
        assert.equal(await g.locator("#worldName").innerText(), save.name);
        assert.deepEqual(await read(g, key + kind), save);
        assert.ok(
          await g.evaluate(
            (id) =>
              BABYLON.EngineStore.LastCreatedScene.meshes.some(
                (m) => m.metadata?.id === id,
              ),
            save.pieces[0].id,
          ),
        );
      }
      console.log(
        width,
        "Brick returns to edited bridge after visiting canal. Both builds restored.",
      );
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
      for (const slug of [physics, brick])
        await p
          .locator('.resumeSection a[data-arcade-launch="' + slug + '"]')
          .waitFor();
      await fresh();
      g = await resume(physics);
      await press("#storyContinue");
      await press("#pauseAdventure");
      for (const choice of ["dismiss", "accept"]) {
        g.once("dialog", (d) => d[choice]());
        await press("#retryMission");
        if (choice === "dismiss")
          await g.locator("#pauseDialog[open]").waitFor();
      }
      await g.locator("#storyContinue").waitFor();
      assert.ok(
        Object.keys((await read(g, "wga_physics_adventure_v1")).journal).length,
      );
      await fresh();
      await card(brick).waitFor();
      assert.equal(await card(physics).count(), 0);
      console.log(width, "Home, saved filter, restart and notebook passed");
    },
  );
