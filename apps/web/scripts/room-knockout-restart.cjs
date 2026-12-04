const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { mkdtemp } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const runtime = require("./room-runtime.cjs");
(async () => {
  process.env.WGA_ROOM_STORAGE = await mkdtemp(join(tmpdir(), "wga-cup-"));
  const players = Array.from({ length: 5 }, () =>
    randomUUID().replaceAll("-", ""),
  );
  let mf = await runtime(),
    code;
  async function send(i, action, extra = {}, status = 200) {
    const response = await mf.dispatchFetch("https://cup.test/api/rooms", {
      method: "POST",
      headers: {
        origin: "https://cup.test",
        "content-type": "application/json",
      },
      body: JSON.stringify({ player: players[i], action, code, ...extra }),
    });
    assert.equal(response.status, status, action);
    return response.json();
  }
  try {
    const c = await send(0, "cupCreate", {
      lineup: ["word-dash", "brick-blaster", "fruit-slice"],
      seconds: 60,
    });
    code = c.code;
    for (let i = 1; i < 4; i++) await send(i, "cupJoin");
    const draw = await send(0, "cupDraw", { revision: 4 });
    for (const m of draw.matches.slice(0, 2))
      await send(m.pair[1], "cupConcede", { id: m.id, attempt: 1 });
    await mf.dispose();
    mf = await runtime();
    const host = await send(0, "cupRead"),
      fan = await send(4, "cupRead", { code: c.watch });
    assert.equal(host.me, 0);
    assert.equal(fan.me, -1);
    assert.equal(fan.code, c.watch);
    assert(!JSON.stringify(fan).includes(code));
    assert.deepEqual(host.matches, fan.matches);
    const final = host.matches.at(-1);
    assert.deepEqual(
      final.pair,
      draw.matches.slice(0, 2).map((m) => m.pair[0]),
    );
    const result = await send(final.pair[1], "cupConcede", {
      id: final.id,
      attempt: 1,
    });
    assert.equal(result.champion, final.pair[0]);
    await send(0, "cupDelete");
    await send(4, "cupRead", { code: c.watch }, 404);
    console.log(
      "PASS restored semi-final results, final pair, spectator bracket, champion and closure",
    );
  } finally {
    await mf.dispose();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
