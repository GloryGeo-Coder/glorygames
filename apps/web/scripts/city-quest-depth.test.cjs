const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const {boot, root} = require('./helpers/city-runtime.cjs');

const env = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'city-depth.js'), 'utf8'), env);

test('roof perspective follows the camera but the playable edge stays fixed', async () => {
  const {ctx,calls} = await boot();
  const depth = env.CityDepth.create(ctx);
  for (const options of [{}, {ledge:true}, {move:true}]) {
    const roof = {x:0, y:500, w:300, theme:'roof', ...options};
    const backEdge = focus => {
      calls.length = 0;
      depth.platform(roof, 100, options.move || options.ledge ? 18 : 220, focus, 0);
      assert.ok(calls.some(([op,x,y,w,h]) =>
        op === 'fillRect' && x === 100 && y === 500 && w === 300 && h === 3));
      const top = Math.min(...calls.filter(c => c[0]==='lineTo').map(c=>c[2]));
      const points = calls.filter(c=>c[0]==='lineTo' && c[2]===top).map(c=>c[1]);
      assert.ok(top < 500 && points.every(x => x >= 100 && x <= 400));
      return Math.min(...points);
    };
    assert.ok(backEdge(135) < backEdge(365));
  }
});

test('reduced motion stops decorative horizontal parallax', async () => {
  const {ctx,calls} = await boot();
  const depth = env.CityDepth.create(ctx);
  function scene(x, still) {
    calls.length = 0;
    depth.skyline(x, 0, 720, 540, 'roof', 0, still);
    return JSON.stringify(calls);
  }
  assert.equal(scene(0,true),scene(800,true));
  assert.notEqual(scene(0,false),scene(800,false));
});

for (const [width,height] of [[1280,720],[390,844]]) {
  test('all stages draw without mutating collisions at '+width, async () => {
    const saved = new Map([['gg_city_quest_guardian_save_v2','{"unlockedLevels":25}']]);
    const r = await boot({width,height,saved});
    r.startGame();
    assert.equal(r.levelDefs.length,25);
    for (let i=0; i<25; i++) {
      r.loadLevel(i);
      assert.equal(r.state.levelIndex,i);
      const before = JSON.stringify(r.game.platforms);
      r.calls.length = 0;
      r.draw();
      assert.equal(JSON.stringify(r.game.platforms),before);
      const count = op => r.calls.filter(c=>c[0]===op).length;
      assert.ok(count('lineTo') > 10);
      assert.equal(count('save'),count('restore'));
      assert.ok(r.calls.every(c=>c.every(v=>typeof v!=='number'||Number.isFinite(v))));
    }
  });
}

test('restoring an accepted mission gives the remaining target without a second conversation', async () => {
  const r = await boot();
  r.startGame();
  r.player.x=265;
  r.tryAction();
  assert.equal(r.game.missionAccepted,true);
  r.saveState();
  const next = await boot({saved:r.saved});
  next.startGame();
  next.update(.008);
  assert.equal(next.game.missionAccepted,true);
  assert.match(next.elements.get('missionText').textContent,/Collect 39 more/);
  assert.equal(next.elements.get('actionBtn').textContent,'Guide');
});
