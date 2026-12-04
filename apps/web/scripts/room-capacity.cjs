const assert = require("node:assert/strict");
const {randomUUID} = require("node:crypto");
module.exports = async function capacity(runtime) {
  const id = () => randomUUID().replaceAll("-", "");
  const host = id();
  let code;
  async function send(action, player) {
    const response = await runtime.dispatchFetch("https://rooms.test/api/rooms", {
      method:"POST", headers:{"content-type":"application/json",origin:"https://rooms.test"},
      body: JSON.stringify({action, player, code, slug:"word-dash"})
    });
    return {status:response.status, body:await response.json()};
  }
  const created = await send("create",host);
  assert.equal(created.status,200);
  code = created.body.code;
  try {
    const results = await Promise.all(Array.from({length:10},()=>send("join",id())));
    assert.equal(results.filter(r=>r.status===200).length,7);
    assert.equal(results.filter(r=>r.status===409).length,3);
    const {players} = (await send("sync",host)).body;
    assert.equal(players.length,8);
    assert.equal(new Set(players.map(p=>p.seat)).size,8);
    const playerCode=code;
    code=created.body.watch;assert(code&&!code.includes(playerCode));
    const audience=await send("watch",id());
    assert.equal(audience.status,200);assert.equal(audience.body.me,-1);
    assert.deepEqual(audience.body.players,players);
    assert.equal((await send("join",id())).status,400);
    code=playerCode;assert.equal((await send("sync",host)).body.players.length,8);
  } finally {
    assert.equal((await send("close",host)).status,200);
  }
  assert.equal((await send("sync",host)).status,404);
  console.log("PASS simultaneous joins, eight distinct seats, capacity and closure");
};
