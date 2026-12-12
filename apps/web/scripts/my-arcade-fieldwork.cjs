const catalogueSize = Object.keys(require("../src/lib/gameCatalog.ts").GAME_CATALOG).length;
const assert = require("node:assert/strict");
const bio = "bioquest-guardians-of-life",
  map = "map-master-africa";
const bk = "bioquest.guardians.grade4.v1",
  mk = "wga_map_master_world_progress_v1";
module.exports = (browser, base) =>
  require("./helpers/learning-browser.cjs")(
    browser,
    base,
    async ({
      width,
      touch,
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
      for (const slug of [bio, map]) assert.equal(await card(slug).count(), 0);
      let g = await launch(bio);
      const press = (sel) => hit(g.locator(sel));
      await press("#continue");
      await press("#survey-site");
      await press("#guide");
      await press("#scan");
      await press("#survey-done");
      const tasks = await g.evaluate(() => BIOQUEST_MISSIONS[0].tasks);
      for (const [i, t] of tasks.entries()) {
        const labels =
          t.kind === "sort"
            ? t.items.map((x) => x.group)
            : t.kind === "sequence"
              ? t.order
              : [t.options[t.answer]];
        for (const [j, label] of labels.entries()) {
          if (i === 0 && j === 1) {
            await press("#hint");
            await g.close();
            await card(bio).waitFor();
            g = await resume(bio);
            await g.locator("#hint-text").waitFor();
            assert.ok((await read(g, bk)).observations.includes("living"));
          }
          await hit(g.getByRole("button", { name: label, exact: true }));
          if (i === 0 && j === labels.length - 1) {
            const explanation = await g.locator("#feedback").innerText();
            await fresh();
            await card(bio).filter({ hasText: "Review discovery" }).waitFor();
            g = await resume(bio);
            assert.equal(await g.locator("#feedback").innerText(), explanation);
          }
          await press("#next");
        }
      }
      await fresh();
      await card(bio).filter({ hasText: "The Plant Workshop" }).waitFor();
      g = await resume(bio);
      await g.locator("#start").waitFor();
      assert.deepEqual((await read(g, bk)).completed, ["living"]);
      console.log(
        width,
        "BioQuest note, hint, discovery review and second expedition restored",
      );
      await fresh();
      g = await launch(map);
      await press("#startBtn");
      await press("#beginBtn");
      await press("#hintBtn");
      await g.close();
      await card(map).waitFor();
      g = await resume(map);
      await press("#beginBtn");
      await g.locator("#hintText").waitFor();
      const tasksMap = await g.evaluate(
        () => AcademyContent.missions[0].questions,
      );
      for (const [i, q] of tasksMap.entries()) {
        await press(
          q.type === "choice"
            ? '[data-answer="' + q.answer + '"]'
            : '[data-cell="' + q.answer + '"]',
        );
        await g.locator("#continueBtn").waitFor();
        if (i === 0) {
          await fresh();
          g = await resume(map);
          assert.match(await g.locator("#beginBtn").innerText(), /task 2/);
          await press("#beginBtn");
        } else await press("#continueBtn");
      }
      const earned = (await read(g, mk)).best[0];
      assert.equal(earned.stars, 2);
      assert.deepEqual(earned.scores, [70, 100, 100, 100, 100, 100]);
      await fresh();
      await card(map).waitFor();
      g = await resume(map);
      assert.equal((await read(g, mk)).resume.mission, 1);
      assert.deepEqual((await read(g, mk)).best[0], earned);
      await press("#beginBtn");
      await g.locator("#hintBtn").waitFor();
      console.log(
        width,
        "Map Master hint, six tasks, stars and next mission restored",
      );
      await fresh();
      for (const slug of [bio, map]) await card(slug).waitFor();
      if (process.env.DASH_SHOTS)
        await shelf
          .locator("#saves")
          .screenshot({
            path: require("node:path").join(
              process.env.DASH_SHOTS,
              "field-" + width + ".png",
            ),
          });
      g = await resume(map);
      await press("#beginBtn");
      await press("#menuBtn");
      if (!(await g.locator("#revisionMixBtn").isVisible()))
        await press("#journalDetails summary");
      await press("#revisionMixBtn");
      await press("#beginBtn");
      await press("#hintBtn");
      await fresh();
      await card(map).filter({ hasText: "Revision" }).waitFor();
      g = await resume(map);
      assert.match(
        await g.locator("#briefTitle").innerText(),
        /mixed revision/i,
      );
      await press("#beginBtn");
      await g.locator("#hintText").waitFor();
      assert.deepEqual((await read(g, mk)).best[0], earned);
      console.log(
        width,
        "Revision reopened with hint and intact campaign stars",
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
      for (const slug of [bio, map])
        await p
          .locator('.resumeSection a[data-arcade-launch="' + slug + '"]')
          .waitFor();
    },
  );
