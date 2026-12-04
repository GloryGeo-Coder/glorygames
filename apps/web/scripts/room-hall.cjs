const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { mkdtemp } = require("node:fs/promises");
const runtime = require("./room-runtime.cjs");
const fresh = () => randomUUID().replaceAll("-", "");
(async () => {
  process.env.WGA_ROOM_STORAGE = await mkdtemp(
    require("node:path").join(require("node:os").tmpdir(), "hall-"),
  );
  let mf = await runtime();
  async function call(action, data = {}, status = 200) {
    const res = await mf.dispatchFetch("https://cup.test/api/rooms", {
      method: "POST",
      headers: {
        origin: "https://cup.test",
        "content-type": "application/json",
        "CF-Connecting-IP": "192.0.2." + ((++ip % 240) + 1),
      },
      body: JSON.stringify({ action, ...data }),
    });
    const value = await res.json();
    assert.equal(res.status, status, action + " " + (value.error || ""));
    return value;
  }
  let ip = 0;
  const a = fresh(),
    b = fresh();
  const shelf = (player) => call("hallRead", { player, tab: "mine" });
  async function win(player, first = false) {
    const seat = fresh(),
      other = fresh();
    const { code, watch } = await call("cupCreate", {
      player: seat,
      lineup: ["word-dash", "fruit-slice", "brick-blaster"],
      seconds: 60,
    });
    await call("cupJoin", { code, player: other });
    await call("cupDraw", { code, player: seat, revision: 2 });
    const claim = {
      code,
      seat,
      player,
      game: "word-dash",
      score: 900,
      listed: true,
    };
    if (first) await call("hallClaim", claim, 403);
    await call("cupConcede", { code, player: other, id: 0, attempt: 1 });
    if (first) {
      await call("hallClaim", { ...claim, seat: other }, 403);
      await call("hallClaim", { ...claim, code: watch }, 400);
    }
    await Promise.all([call("hallClaim", claim), call("hallClaim", claim)]);
    await call("hallClaim", { ...claim, player: fresh() }, 409);
    await call("cupDelete", { code, player: seat });
    if (first) await call("hallClaim", claim, 404);
    const mine = await shelf(player),
      w = mine.rows.find((w) => !w.listed);
    assert.equal(w.reason, "conceded");
    assert.equal(w.score, null);
    assert.equal(w.game, "brick-blaster");
    assert.equal(w.listed, 0);
    if (first) {
      assert.equal(mine.shelf[0].total, 1);
      assert.deepEqual((await call("hallRead")).rows, []);
      assert.deepEqual((await shelf(b)).rows, []);
      await call("hallVisibility", { player: b, id: w.id, listed: true }, 404);
      await call("hallRemove", { player: b, id: w.id }, 404);
      await mf.dispose();
      mf = await runtime();
      assert.deepEqual((await shelf(player)).rows, [w]);
      console.log(
        "PASS winner collection, duplicate handling, private default, closure and restart",
      );
    }
    await call("hallVisibility", { player, id: w.id, listed: true });
    const hist = await call("hallRead", { tab: "history" });
    for (const secret of [seat, other, code, watch, player])
      assert(!JSON.stringify(hist).includes(secret));
    return w;
  }
  try {
    const first = await win(a, true);
    await win(b);
    assert.deepEqual(
      (await call("hallRead")).rows.map((r) => r.place),
      [1, 1],
    );
    for (let i = 0; i < 11; i++) await win(a);
    const ranks = await call("hallRead");
    assert.deepEqual(
      ranks.rows.map((r) => [r.place, r.total]),
      [
        [1, 12],
        [2, 1],
      ],
    );
    assert.equal(ranks.rows[0].alias, first.alias);
    const page = await call("hallRead", { tab: "history" });
    assert(page.more);
    assert.equal(page.rows.length, 12);
    const next = await call("hallRead", { tab: "history", page: 1 });
    assert.equal(next.rows.length, 1);
    assert(!page.rows.some((r) => r.id === next.rows[0].id));
    await call("hallVisibility", { player: a, id: first.id, listed: false });
    assert.equal((await call("hallRead")).rows[0].total, 11);
    assert.equal((await shelf(a)).shelf[0].total, 12);
    await call("hallRemove", { player: a, id: first.id });
    assert.equal((await shelf(a)).shelf[0].total, 11);
    assert(!(await call("hallRead", { tab: "history" })).more);
    console.log(
      "PASS stable aliases, all-time ties, pagination, privacy changes, deletion and recalculation",
    );
  } finally {
    await mf.dispose();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
