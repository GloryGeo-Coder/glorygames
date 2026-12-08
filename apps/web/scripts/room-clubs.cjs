const assert = require("node:assert/strict"),
  runtime = require("./room-runtime.cjs"),
  fs = require("node:fs/promises");
(async () => {
  process.env.WGA_ROOM_STORAGE = await fs.mkdtemp(
    require("node:path").join(require("node:os").tmpdir(), "wga-club-"),
  );
  let mf,
    now = Date.UTC(2026, 11, 4),
    n = 0;
  async function clock(t) {
    await mf?.dispose();
    mf = await runtime(t);
  }
  const player = (i) => String(i).padStart(32, "0");
  let week = 1,
    clubs = {};
  async function run(i, action = "Read", data = {}, status = 200) {
    const r = await mf.dispatchFetch("https://club.test/api/rooms", {
      method: "POST",
      headers: {
        origin: "https://club.test",
        "content-type": "application/json",
        "CF-Connecting-IP": "192.0.2." + ((++n % 220) + 1),
      },
      body: JSON.stringify({
        player: player(i),
        action: "club" + action,
        week,
        club: clubs[i],
        ...data,
      }),
    });
    const v = await r.json();
    assert.equal(r.status, status, action + " " + (v.error || ""));
    if (v.club) clubs[i] = v.club.id;
    return v;
  }
  const badge = { colour: "Solar", pattern: "Halo", icon: "Star" },
    create = { badge, first: "Golden", last: "Owls", agree: true };
  try {
    await clock(now);
    const a = (await run(1, "Create", create)).club;
    await run(1, "Rotate");
    await run(2, "Join", { code: a.invite, agree: true }, 409);
    const invite = (await run(1)).club.invite;
    for (const i of [2, 3, 4]) {
      const c = (await run(i, "Join", { code: invite, agree: true })).club;
      assert.equal(c.invite, null);
    }
    await run(3, "Rotate", {}, 403);
    await run(3, "Remove", { seat: a.members[0].id }, 403);
    await run(5, "Create", { ...create, first: "Neon" });
    await run(1, "Badge", { badge: { ...badge, icon: "Wing" } }, 409);
    const code = (await run(1, "Offer")).club.duel;
    assert.deepEqual((await run(5, "Preview", { code })).preview, {
      name: "Golden Owls",
      badge,
    });
    await run(5, "Accept", { code, agree: true });
    const score = (i, s) => run(i, "Score", { score: s, slug: "word-dash" });
    await Promise.all([
      score(1, 5),
      score(2, 9),
      score(3, 20),
      score(4, 20),
      score(5, 48),
    ]);
    await score(2, 2);
    const x = (await run(1)).club;
    assert.equal(x.score, 49);
    assert.equal(x.opponent.score, 48);
    assert.equal(x.opponent.members, undefined);
    assert.equal(Object.keys(x.badges).length, 5);
    await clock(now + 1000);
    assert.deepEqual((await run(1)).club, x);
    console.log(
      "PASS membership and emblem after restart, private pairing, best three and earned badges",
    );
    await clock(Date.UTC(2026, 11, 7));
    week = 2;
    const [r, s] = await Promise.all([run(1), run(5)]);
    assert.equal(r.club.wins, 1);
    assert.equal(r.club.history[0].outcome, "Won");
    assert.equal(s.club.history[0].outcome, "Lost");
    assert.equal(r.club.score, 0);
    assert.equal(r.club.history[0].winners.length, 2);
    assert.equal((await run(1)).club.wins, 1);
    assert.equal((await run(3)).club.members.find((m) => m.mine).titles, 1);
    await run(1, "Transfer", {
      seat: x.members.find((m) => m.alias.endsWith(" 2")).id,
    });
    assert.equal((await run(2)).club.captain, true);
    const beforeRemoval = (await run(2)).club.invite;
    await run(2, "Remove", {
      seat: x.members.find((m) => m.alias.endsWith(" 3")).id,
    });
    assert.equal((await run(3)).club, null);
    await clock(Date.UTC(2026, 11, 8));
    assert.equal((await run(3)).club, null);
    assert.notEqual((await run(2)).club.invite, beforeRemoval);
    await run(3, "Join", { code: beforeRemoval, agree:true }, 409);
    await run(3, "Score", { score: 999, slug:"word-dash" }, 409);
    assert.equal((await run(2)).club.history[0].winners.length, 1);
    const code2 = (await run(5, "Offer")).club.duel;
    await run(2, "Accept", { code: code2, agree: true });
    await run(5, "Leave");
    assert.equal((await run(2)).club.opponent.withdrawn, true);
    await run(2, "Score", { score: 40, slug: "brick-blaster" });
    await clock(Date.UTC(2026, 11, 14));
    week = 3;
    assert.equal((await run(2)).club.wins, 2);
    await run(6, "Create", create);
    await run(6, "Accept", {
      code: (await run(2, "Offer")).club.duel,
      agree: true,
    });
    for (const i of [2, 6])
      await run(i, "Score", { score: 10, slug: "fruit-slice" });
    await clock(Date.UTC(2026, 11, 21));
    week = 4;
    assert.equal((await run(6)).club.history[0].outcome, "Draw");
    assert.equal((await run(2)).club.wins, 2);
    await run(6, "Accept", {
      code: (await run(2, "Offer")).club.duel,
      agree: true,
    });
    await run(2, "Score", { score: 15, slug: "stack-tower" });
    await clock(Date.UTC(2026, 11, 28));
    week = 5;
    const dynasty = (await run(2)).club;
    assert.equal(dynasty.wins, 3);
    assert.equal(Object.keys(dynasty.badges).length, 7);
    console.log(
      "PASS all seven shared achievements across four weekly championships",
    );
    await run(2, "Leave");
    assert.equal((await run(1)).club.captain, true);
    console.log(
      "PASS weekly titles, shared internal ties, single settlement, transfers, removal, succession, forfeit and drawn championship",
    );
  } finally {
    await mf?.dispose();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
