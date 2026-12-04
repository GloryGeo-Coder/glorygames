const assert = require("node:assert/strict"),
  runtime = require("./room-runtime.cjs");
const { randomUUID } = require("node:crypto");
const ids = Array.from({ length: 11 }, () => randomUUID().replaceAll("-", ""));
(async () => {
  const { calendar, phase } = await import("../src/lib/world.mjs");
  process.env.WGA_ROOM_STORAGE = await require("node:fs/promises").mkdtemp(
    require("node:path").join(require("node:os").tmpdir(), "world-"),
  );
  let mf,
    month = "2027-01",
    count = 0;
  const clock = async (now) => {
    await mf?.dispose();
    mf = await runtime(now);
  };
  const call = async (i, action, data = {}, expected = 200) => {
    const r = await mf.dispatchFetch("https://world.test/api/rooms", {
      method: "POST",
      headers: {
        origin: "https://world.test",
        "content-type": "application/json",
        "CF-Connecting-IP": "192.0.2." + ((++count % 220) + 1),
      },
      body: JSON.stringify({ action, player: ids[i], month, ...data }),
    });
    const b = await r.json();
    assert.equal(r.status, expected, action + " " + (b.error || ""));
    return b;
  };
  const score = (i, round, n, status) =>
    call(
      i,
      "worldScore",
      {
        round,
        score: n,
        slug: (round === 3
          ? calendar(month).final
          : calendar(month).rounds[round]
        ).slug,
      },
      status,
    );
  const season = calendar(month);
  assert.equal(calendar("2026-12").months.length, 1);
  assert.equal(phase(season, season.cut - 1), "qualifying");
  assert.equal(phase(season, season.cut), "final");
  assert.equal(phase(season, season.end), "finished");
  assert.equal(
    new Date(calendar("2028-02").end).toISOString().slice(0, 10),
    "2028-04-01",
  );
  try {
    await clock(Date.UTC(2027, 0, 10));
    await call(0, "worldEnter", {}, 409);
    await score(0, 0, 10, 409);
    const { code } = await call(0, "leagueCreate", {
      title: "Galaxy Cup",
      teams: [
        { name: "Sun", crest: "🦁" },
        { name: "Tide", crest: "🐬" },
      ],
    });
    for (let i = 0; i < 10; i++) {
      await call(i, "worldEnter", { publish: true });
      if (i < 5) await call(i, "worldTeam", { league: code, team: 0 });
      for (let j = 0; j < (i === 9 ? 2 : 3); j++) await score(i, j, 100 - i);
    }
    await call(0, "worldTeam", { league: code, team: 9 }, 409);
    const a = await score(0, 0, 1);
    assert.equal(a.monthly[0].a, 100);
    assert.equal(a.monthly[0].pts, 3000);
    assert.equal(a.monthly.at(-1).pts, 0);
    assert(!JSON.stringify(a).includes(code));
    assert(!JSON.stringify(a).includes(ids[0]));
    assert.equal(a.league, null);
    const group = await call(-1, "worldRead", { league: code });
    assert.equal(group.league.group.length, 3);
    await score(0, 3, 10, 403);
    await call(0, "worldScore", { round: 0, score: 1, slug: "unknown" }, 409);
    console.log(
      "PASS consent, best scores, three-game qualification, team top three and private league scope",
    );
    month = "2027-02";
    await clock(Date.UTC(2027, 1, 3));
    await call(
      0,
      "worldScore",
      { month: "2027-01", round: 0, score: 999 },
      409,
    );
    for (let j = 0; j < 3; j++) await score(8, j, 500);
    const jan = await call(0, "worldRead", { month: "2027-01" });
    assert.equal(jan.monthly[0].pts, 3000);
    assert.equal(jan.ladder[0].pts, 3336);
    month = "2027-03";
    await clock(season.cut);
    const locked = await call(8, "worldRead");
    assert.equal(locked.finalists.length, 8);
    assert.equal(locked.seed, 1);
    await score(7, 3, 1, 403);
    await score(9, 3, 1, 403);
    await score(0, 0, 99, 409);
    await call(10, "worldEnter", { publish: true }, 409);
    await score(0, 3, 100);
    await score(8, 3, 100);
    await score(1, 3, 30);
    await score(2, 3, 20);
    assert.deepEqual((await call(-1, "worldHonours")).rows, []);
    console.log(
      "PASS multi-month carry, eight locked seeds, eligibility, UTC cutoff and final tie break",
    );
    await clock(season.end);
    await score(8, 3, 500, 409);
    const medals = await call(2, "worldHonours");
    assert.deepEqual(
      medals.rows.map((r) => r.place),
      [1, 2, 3, 4],
    );
    assert.equal(medals.rows[0].alias, locked.alias);
    assert.equal((await call(-1, "worldHonours")).rows.length, 3);
    await call(8, "worldRemove");
    assert.deepEqual(
      (await call(-1, "worldHonours")).rows.map((r) => r.place),
      [2, 3],
    );
    assert.equal((await call(0, "worldRead")).finalists[0].seed, 2);
    assert.equal(
      (await call(0, "worldRead", { month: "2027-04" })).entered,
      false,
    );
    console.log(
      "PASS restart, automatic podium, private finalist collection, removal without re-awarding and new season",
    );
  } finally {
    await mf?.dispose();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
