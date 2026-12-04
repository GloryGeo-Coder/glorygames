// Exercise real local SQLite storage across two independent Worker runtimes.
// All identities and scores here belong to this isolated fixture.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { mkdtemp } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const runtime = require("./room-runtime.cjs");
(async () => {
  process.env.WGA_ROOM_STORAGE = await mkdtemp(join(tmpdir(), "wga-league-"));
  const host = randomUUID().replaceAll("-", ""),
    guest = randomUUID().replaceAll("-", "");
  let mf = await runtime(),
    code;
  async function send(player, action, extra = {}) {
    const response = await mf.dispatchFetch("https://league.test/api/rooms", {
      method: "POST",
      headers: {
        origin: "https://league.test",
        "content-type": "application/json",
      },
      body: JSON.stringify({ player, action, code, ...extra }),
    });
    assert.equal(response.status, 200, action);
    return await response.json();
  }
  try {
    const created = await send(host, "leagueCreate", {
      title: "Aurora League",
      teams: [
        { name: "Sun", crest: "🦁" },
        { name: "Tide", crest: "🐬" },
      ],
    });
    code = created.code;
    const styled = await send(host, "leagueBanner", {
      revision: created.revision,
      team: 0,
      palette: "Solar",
      pattern: "Sash",
    });
    const posted = await send(host, "leaguePost", {
      revision: styled.revision,
      text: "Welcome to the finals!",
    });
    const scheduled = await send(host, "leagueSchedule", {
      revision: posted.revision,
      pair: [0, 1],
      seconds: 60,
      order: ["word-dash", "brick-blaster"],
    });
    const match = scheduled.fixture.code;
    const joined = await send(guest, "join", { code: match });
    const spectator = randomUUID().replaceAll("-", "");
    const watch = joined.watch;
    const watching = await send(spectator, "watch", { code: watch });
    assert.equal(watching.me, -1);
    assert.equal(watching.players.length, 2);
    assert(!JSON.stringify(watching).includes(code));
    await send(spectator, "cheer", { code: watch, round: 1, emoji: "clap" });
    assert.equal(
      (await send(host, "sync", { code: match })).cheers[0].emoji,
      "clap",
    );
    for (const [round, slug] of [
      [1, "word-dash"],
      [2, "brick-blaster"],
    ]) {
      const r = await send(host, round === 1 ? "start" : "next", {
        code: match,
        round: 1,
      });
      await new Promise((resolve) =>
        setTimeout(resolve, r.start - r.now + 100),
      );
      await send(host, "score", { code: match, round, slug, score: 25 });
      await send(host, "finish", { code: match, round });
    }
    await send(host, "close", { code: match, round: 2 });
    const before = await send(host, "leagueRead");
    await send(host, "leagueEnd", { revision: before.revision });
    await mf.dispose();
    mf = await runtime();
    const owner = await send(host, "leagueRead"),
      visitor = await send(guest, "leagueRead");
    assert(owner.owner && !visitor.owner);
    assert.equal(visitor.teams[0].pattern, "Sash");
    assert.equal(visitor.teams[0].palette, "Solar");
    assert.equal(visitor.notices[0].text, "Welcome to the finals!");
    assert.equal(owner.fixture, null);
    assert(owner.seasons[0].closed);
    assert.deepEqual(visitor.seasons, owner.seasons);
    assert.equal(visitor.seasons[0].matches.length, 1);
    assert.deepEqual(visitor.seasons[0].matches[0].scores, [20, 0]);
    await send(host, "leagueDelete", { revision: owner.revision });
    console.log(
      "PASS closed season, exact result, host and guest views persisted through local Worker restart",
    );
  } finally {
    await mf.dispose();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
