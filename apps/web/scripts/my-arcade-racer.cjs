const assert = require("node:assert/strict");
const slug = "high-spead-racer",
  key = slug + "-city-legends-v1",
  wallet = slug + "-profile-v1";
module.exports = (browser, base) =>
  require("./helpers/learning-browser.cjs")(
    browser,
    base,
    async ({ width, hit, launch, card, read, fresh, resume, shelf }) => {
      console.log(width, "opening");
      await fresh();
      assert.equal(await card(slug).count(), 0);
      const g = await launch(slug);
      await g.waitForSelector("#startBtn:enabled");
      await hit(g.locator("#careerBtn"));
      await g.locator("#driverName").fill("Private racer");
      await hit(g.locator("#careerStartBtn"));
      await g.bringToFront();
      console.log(width, "starting");
      await g
        .waitForFunction(
          () =>
            parseInt(document.querySelector("#distanceValue").textContent) > 0,
          null,
          { timeout: 90000 },
        )
        .catch(async (err) => {
          console.log(
            await g.evaluate(() => [
              document.visibilityState,
              document.body.className,
              document.querySelector("#distanceValue").textContent,
              document.querySelector("#countdownOverlay")?.textContent,
              document.body.innerText.slice(-140),
            ]),
          );
          throw err;
        });
      console.log(width, "driving");
      assert.equal((await read(g, key)).acceptedJob, "first-green");
      await g.close();
      console.log(width, "resuming");
      const game = await resume(slug);
      await game.waitForSelector("#careerPanel:not(.hidden)");
      assert.match(
        await game.locator("#careerStartBtn").innerText(),
        /restart job from grid/i,
      );
      assert.equal(
        await game.locator("#driverName").inputValue(),
        "Private racer",
      );
      // Reopen an older chapter save and exercise real garage spending.
      await game.evaluate(
        ([k, w]) => {
          localStorage.setItem(
            k,
            JSON.stringify({
              driver: { name: "Private racer" },
              completed: { "first-green": true },
            }),
          );
          localStorage.setItem(w, JSON.stringify({ coins: 1250 }));
        },
        [key, wallet],
      );
      await fresh();
      await card(slug).waitFor();
      assert.doesNotMatch(
        await shelf.locator("#saves").innerText(),
        /Private racer/,
      );
      await resume(slug);
      await game.waitForSelector("#careerPanel:not(.hidden)");
      assert.equal(
        await game.locator("#jobTitle").textContent(),
        "Precious Cargo",
      );
      console.log(width, "garage");
      await hit(game.locator("#careerCloseBtn"));
      await hit(game.locator("#garageBtn"));
      await hit(game.locator('[data-car="dodge-challenger"]'));
      await hit(game.locator("#speedUpgradeBtn"));
      const paid = await read(game, wallet);
      assert.equal(paid.coins, 50);
      assert.equal(paid.upgrades.speed, 1);
      assert.equal(paid.selectedCar, "dodge-challenger");
      await game.evaluate((k) => localStorage.removeItem(k), key);
      await resume(slug);
      await game.waitForSelector("#garagePanel:not(.hidden)");
      assert.equal(await game.locator("#coinValue").textContent(), "50");
      assert.equal(
        await game.locator("#selectedCarName").textContent(),
        "Golden Charger",
      );
      assert.deepEqual(await read(game, wallet), paid);
      if (await game.evaluate(() => !!window.garageBuild)) {
        await hit(game.locator("#bayToggle"));
        await game.waitForSelector("#bayControls:not([hidden])", {
          timeout: 95000,
        });
        const view = game.locator("#showroom iframe");
        const before = await view.screenshot();
        await game.locator("#bayAngle").fill("120");
        // Allow a software-rendered WebGL frame to reach the compositor.
        let rotated = false;
        for (let attempt = 0; attempt < 10 && !rotated; attempt++) {
          rotated = !before.equals(await view.screenshot());
        }
        assert.ok(rotated, "Unity must repaint the car after rotation");
        if (width < 500) await game.locator("#baySpin").tap();
        else await game.locator("#baySpin").press("Space");
        if (process.env.DASH_SHOTS)
          await game
            .locator("#showroom iframe")
            .screenshot({
              path: process.env.DASH_SHOTS + "/unity-" + width + ".png",
            });
        await hit(game.locator("#bayToggle"));
        assert.equal(await game.locator("#showroom iframe").count(), 0);
        console.log(width, "Unity showroom opened and closed");
      }
      if (process.env.DASH_SHOTS)
        await game.screenshot({
          path: process.env.DASH_SHOTS + "/racer-" + width + ".png",
        });
      await hit(game.locator("#garageJob"));
      await game.waitForSelector("#careerPanel:not(.hidden)");
      assert.equal(
        await game.locator("#jobTitle").textContent(),
        "First Green",
      );
      console.log(
        width,
        "guest launch, driving, interrupted job, next briefing, purchase, upgrade and garage return passed",
      );
    },
    // Keep CSS viewport, real controls and race physics intact. SwiftShader
    // on CI otherwise spends the countdown rasterising the RC27 city.
    0.4,
  );
