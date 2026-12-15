// Run with Playwright or set PLAYWRIGHT_PATH and CHROME_PATH. Only local assets
// are served. Advance the game's own simulation between real input events so
// narrow gate and ice routes do not depend on CI rendering speed.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const path = require('node:path'),
  assert = require('node:assert/strict');
const controller = process.argv.includes('--controller');
const base = 'https://arcade.test',
  pub = path.resolve(__dirname, '../public');
async function setup(b, phone) {
  const c = await b.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: phone,
    hasTouch: phone,
    serviceWorkers: 'block',
  });
  await c.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.origin !== base || r.request().method() !== 'GET' || !/^\/(games|sdk)\//.test(u.pathname))
      return r.abort();
    const file = path.resolve(pub, '.' + u.pathname);
    if (!file.startsWith(pub + path.sep)) return r.abort();
    return r.fulfill({ path: file }).catch(() => r.abort());
  });
  return c.newPage();
}

(async () => {
  let b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    await Promise.all(
      (controller ? [1440,390,844,320] : [1440,390,320]).map(async (w) => {
        const phone = w < 1000,
          p = await setup(b, phone, 'swipe-racer'),
          errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        p.setDefaultTimeout(45000);
        if (w === 320) await p.setViewportSize({ width: 320, height: 568 });
        if (w===844) await p.setViewportSize({width:844,height:390});
        if(controller)await p.addInitScript(raw=>{
          window.pad={connected:true,index:1,mapping:raw?'':'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
          Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
          window.sendPad=(button=-1,x=0,connected=true)=>{
            pad.connected=connected;pad.axes[0]=x;
            pad.buttons.forEach((b,i)=>b.pressed=i===button);
            frame(previousFrame);
          };
        },phone);
        await p.addInitScript(() => {
          const raf = requestAnimationFrame.bind(window);
          window.requestAnimationFrame = (f) => (f.name === 'frame' ? 0 : raf(f));
        });

        await p.goto(base + '/games/swipe-racer/index.html');
        const tap = async (id) => {
            await p.locator('#' + id)[phone ? 'tap' : 'click']();
            if (phone) await p.waitForTimeout(420);
          },
          cd = await p.context().newCDPSession(p);
        const state = () =>
          p.evaluate(() => ({
            mode,
            lane: race.lane,
            dist: race.dist,
            courseId,
            splits: race.splits,
            medals: book[courseId].medals,
            secs: book[courseId].sectors,
            best,
            hits: race.hits,
            skids: race.skids,
            clean: race.cleanStrips,
            gates: race.gates,
            won: race.rivalFinish === null,
          }));
        const press=i=>p.evaluate(i=>{sendPad(i);sendPad();},i);
        if(controller){
          await p.evaluate(()=>{sendPad();sendPad()});
          await p.locator('.padSetup')[phone?'tap':'click']();
          assert.match(await p.innerText('#padStatus'),/ready/);
          assert.ok(await p.locator('#padPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
          await p.locator('#padSensitivity')[phone?'tap':'click']();
          assert.match(await p.innerText('#padSensitivity'),/Quick/);
          await press(9);
        }
        async function drive(d) {
          await p.evaluate((d) => {
            for (let i = 0; race.dist < d && i < 5000 && ['race', 'count'].includes(mode); i++) step(1 / 120);
            draw();
          }, d);
        }
        async function steer(to, swipe = false) {
          let from = (await state()).lane;
          while (from !== to) {
            let sign = Math.sign(to - from);
            if(controller)await press(sign>0?15:14);
            else if (!phone) await p.keyboard.press(sign > 0 ? 'ArrowRight' : 'ArrowLeft');
            else if (swipe) {
              for (let [type, x] of [
                ['touchStart', 160],
                ['touchMove', 160 + sign * 74],
                ['touchEnd', 0],
              ])
                await cd.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 380 }] : [] });
            } else await tap(sign > 0 ? 'right' : 'left');
            from += sign;
          }
          assert.equal((await state()).lane, to);
        }
        async function boost() {
          if(controller)await press(2);
          else if (phone) await tap('boost');
          else await p.keyboard.press('Space');
        }
        for (let id of ['harbour', 'frostline']) {
          if(controller)await p.evaluate(()=>{sendPad();sendPad()});
          if ((await state()).courseId !== id) {
            if(controller){await press(13);await press(0);}
            else await tap('other');
          }
          assert.equal((await state()).courseId,id);
          await p.evaluate(() => draw());
          const briefing = await p.locator('#copy').innerText();
          assert.match(await p.locator('#radio').innerText(), id === 'harbour' ? /Kai/ : /Mara/);
          await tap('radio');
          assert.match(await p.locator('#copy').innerText(), id === 'harbour' ? /185 m/ : /172 m/);
          await tap('radio');
          assert.match(await p.locator('#copy').innerText(), id === 'harbour' ? /310 m/ : /304 m/);
          await tap('radio');
          assert.equal(await p.locator('#copy').innerText(), briefing);
          if(controller){
            // After asking the rival for tips, navigate down to Race.
            if(await p.evaluate(()=>document.activeElement.id==='radio'))await press(13);
            await press(0);
            await press(9);assert.equal((await state()).mode,'pause');
            await press(9);assert.equal((await state()).mode,'count');
          }else await tap('btnStart');
          assert.equal(await p.locator('#radio').isVisible(), false);
          if (!phone) {
            await p.keyboard.press('Escape');
            assert.equal((await state()).mode, 'pause', 'pause during countdown');
            await p.keyboard.press('Enter');
            assert.equal((await state()).mode, 'count');
          }
          await drive(1);
          if (!phone) {
            assert.equal(await p.evaluate(() => document.activeElement.tagName), 'CANVAS');
            await p.keyboard.press('Tab');
            assert.equal(await p.evaluate(() => document.activeElement.id), 'pause');
            await p.keyboard.press('Space');
            assert.equal((await state()).mode, 'pause', 'Space activates the focused button');
            await p.keyboard.press('Escape');
            assert.equal((await state()).mode, 'race');
          }
          if(controller){
            await press(3);
            assert.match(await p.evaluate(()=>race.message),id==='harbour'?/Gate · centre/:/Gate · left/);
            const lanes=await p.evaluate(()=>{
              const seen=[];
              for(const x of [.12,-.54,0,1,1,1,0]){sendPad(-1,x);seen.push(race.lane);}
              return seen;
            });
            assert.deepEqual(lanes,[0,-1,-1,0,0,0,0]);
            await p.evaluate(()=>{sendPad(-1,0,false);sendPad(9);sendPad(9)});
            assert.equal((await state()).mode,'pause');
            await p.evaluate(()=>{sendPad();sendPad()});
            await p.locator('.padSetup')[phone?'tap':'click']();
            await p.locator('#padSensitivity')[phone?'tap':'click']();
            await press(9);await press(9);
            await p.evaluate(()=>{sendPad(-1,.54);sendPad()});
            assert.equal((await state()).lane,0);
            await press(1);
            await p.locator('.padSetup')[phone?'tap':'click']();
            await p.locator('#padSensitivity')[phone?'tap':'click']();
            await p.locator('#padSensitivity')[phone?'tap':'click']();
            await press(9);await press(9);
          }
          if(controller)await press(0);
          else await boost();
          if(controller)assert.equal(await p.evaluate(()=>race.charges),0);
          if (id === 'frostline') await steer(-1, true);
          await drive(82);
          await tap('pause');
          assert.equal((await state()).mode, 'pause');
          let held = (await state()).dist;
          await p.evaluate(() => step(0.05));
          assert.equal((await state()).dist, held);
          await tap('btnStart');
          let plan =
            id === 'harbour'
              ? [
                  [128, -1, true],
                  [313, 1, true],
                  [485, 1],
                  [495, 0, true],
                  [688, 1, true],
                  [894, -1, true],
                  [1078, 0, true],
                  [1224, 1, true],
                  [1343, 1, true],
                ]
              : [
                  [128, 0],
                  [306, 0, true],
                  [400, -1],
                  [532, 1, true],
                  [558, 0],
                  [793, 1],
                  [1040, 0],
                  [1099, -1],
                  [1313, 0, true],
                ];
          let captured = false;
          for (let [at, l, power] of plan) {
            await drive(at);
            if(controller && id==='frostline' && at===128){
              await press(3);
              assert.match(await p.evaluate(()=>race.message),/Ice · centre/);
            }
            if (!captured && (await state()).splits.length) {
              assert.ok(await p.locator('#splitNotice').isVisible());
              captured = true;
            }
            await steer(l, at === 128);
            if (power && (await p.locator('#boost').isEnabled())) await boost();
          }
          await drive(1700);
          let first = await state();
          console.log(w, id, JSON.stringify(first));
          assert.equal(first.mode, 'result');
          assert.equal(first.hits,0);
          assert.equal(first.skids,0);
          assert.equal(first.gates,id==='harbour'?8:3);
          assert.equal(first.clean,id==='harbour'?0:6);
          assert.equal(first.won,true);
          assert.equal(first.splits.length, 3);
          assert.equal(await p.locator('#times tr').count(), 3);
          assert.ok(first.medals.every(Boolean));
          assert.ok(Math.abs(first.splits.reduce((a, b) => a + b) - first.best) < 1e-6);
          assert.equal(
            await p.evaluate(() => document.querySelector('.overlay').scrollWidth <= innerWidth),
            true,
          );
          await tap('btnStart');
          await drive(1700);
          let second = await state();
          assert.equal(second.best, first.best);
          assert.deepEqual(second.medals, first.medals);
          assert.match(await p.locator('#times').innerText(), /slower/);
          assert.match(await p.locator('#coach').innerText(), /Beat/);
          await p.reload();
          if(controller)assert.match(await p.textContent('#padSensitivity'),/Quick/);
          assert.equal((await state()).courseId, id);
          assert.deepEqual((await state()).secs, second.secs);
          assert.deepEqual((await state()).medals, first.medals);
          await p.locator('#records summary').click();
          assert.match(await p.locator('#recordList').innerText(), / s/);
        }
        await tap('other');
        assert.equal((await state()).courseId, 'harbour');
        assert.ok((await state()).medals.every(Boolean));
        assert.deepEqual(errors, []);
        console.log('PASS', w);
        await p.context().close();
      }),
    );
  } finally {
    await b.close();
  }
})();
