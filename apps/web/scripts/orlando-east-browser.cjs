const assert = require("node:assert/strict"),
  fs = require("fs"),
  path = require("path");
module.exports = async function run(b, mode, shots, campaign) {
  // Fast campaigns still use real browser input and storage. Only scene
  // rendering, mesh picking and art assertions need the graphics pass.
  const fast = !!campaign?.logicOnly;
  const finaleRoute = process.env.FINALE_ONLY;
  const extraRoute = finaleRoute || process.env.EXTRA_ONLY;
  const standsRoute =
    extraRoute || process.env.RELAY_ONLY || process.env.STANDS_ONLY;
  const voicesRoute =
    process.env.VOICES_ONLY || process.env.KICKOFF_ONLY || standsRoute;
  const mobile = mode !== "desktop",
    portrait = mode === "portrait",
    width = portrait ? 390 : mobile ? 844 : 1200,
    height = portrait ? 844 : mobile ? 390 : 675,
    base = "http://127.0.0.1:4671/games/kasi-quest-2/index.html",
    dir = path.resolve(__dirname, "../public/games/kasi-quest-2");

  let ctx = campaign?.context || await b.newContext({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: 1,
    }),
    errors = [],
    p,
    cdp,
    held = {},
    serial = 0;
  // In a continuous campaign, snapshots are for assertions only. Chromium
  // owns the save across missions. Standalone tests may use a fixture.
  const previousSave = (fixture) =>
    campaign ? campaign.earned : process.env.ORLANDO_INPUT_SAVE
      ? JSON.parse(fs.readFileSync(process.env.ORLANDO_INPUT_SAVE, "utf8"))
      : fixture;
  let startingSave;
  let outputSave = process.env.ORLANDO_OUTPUT_SAVE;
  try {
    if (!campaign?.installed) await ctx.addInitScript(() => {
      let queue = [],
        t = 0;
      window.requestAnimationFrame = (f) => queue.push(f);
      window.advance = (n) => {
        while (n--) {
          t += 80;
          let batch = queue;
          queue = [];
          for (let f of batch) f(t);
        }
      };
    });
    if (!campaign?.installed) await ctx.route("**/*", async (r) => {
      let u = new URL(r.request().url());
      if (u.hostname !== "127.0.0.1" || !u.pathname.startsWith("/games/"))
        return r.abort();
      let f = path.join(dir, "..", u.pathname.slice(7));
      if (fast && f.endsWith("babylon-9.31.0.js")) return r.fulfill({contentType:"text/javascript",body:""});
      if (f.endsWith("main.mjs"))
        return r.fulfill({
          contentType: "text/javascript",
          body: (fast ? campaign.bundle : fs.readFileSync(f, "utf8")) +
            (!fast && process.env.ORLANDO_SAMPLE_DRAW === "1"
              ? "\n{let i=0;const render=BABYLON.Scene.prototype.render;BABYLON.Scene.prototype.render=function(...args){if(++i%18===1||window.captureFrame)return render.apply(this,args)}}"
              : "") +
            (fast ? "\nwindow.observe=()=>{const {g,screen,song}=window.__read();return " : "\nwindow.observe=()=>") + "({spinState:g.spin?{step:g.step,turning:g.turning,slots:[0,1,2].map(i=>g.tile(i)),selected:g.selected,last:g.last,lead:g.lead,target:g.target}:null,giant:g.finale?{attack:g.attack,remaining:g.remaining,phase:g.clock%(g.step===1?4.2:3.4)}:null,trio:g.extraTime?{cursor:g.cursor,performing:g.performing,gate:g.gate(g.step),phase:g.clock*116/60}:null,low:g.sliding,signal:g.relay?g.light(g.step):null,window:g.relay?5.25-(g.clock+2*g.step)%6:0,under:g.stands?{step:g.step,slide:g.sliding,open:g.gate&&g.shutter(g.gate).open}:null,kick:g.kickoff?{wave:g.wave,timer:g.timer,mark:g.mark,behind:g.behind,kicked:g.kicked,cart:g.surface(4).l}:null,run:g.run?{x:g.x,y:g.y,j:g.j,i:g.i,on:g.on,m:g.map,b:[0,1,2].map(n=>g.bot(n)),keys:g.keys,mask:g.mask,failed:g.failed,finished:g.finished}:null,paint:g.paint?{wall:g.wall,won:g.won,pad:g.pad}:null,alley:g.alley?{wall:g.wall,phase:g.phase,open:g.open,over:g.over,won:g.won}:null,quiet:g.quiet?{street:g.street,won:g.won,lure:g.lure,alert:g.alert,dog:g.dog}:null,voices:g.voices?{timer:g.timer,tagged:g.tagged,won:g.won}:null,alex:g.alex&&!g.voices&&!g.alley&&!g.paint&&!g.quiet?{left:g.left,step:g.step,target:g.target,closed:g.a.answered<3&&g.bot(g.a.answered).closed}:null,sweeping:g.sweeping,clear:g.run?undefined:g.clear,market:!!g.market,rolling:g.rolling,clock:g.clock,open:g.open,closing:g.closing,floor:g.floor,round:g.round,cart:g.market?g.cart(0):null,encore:!!g.encore,cleared:g.cleared,west:!!g.west,phase:g.phase,spent:g.spent,passed:g.passed,x:g.x,y:g.y,on:g.on,p:g.p,ready:g.ready,wave:g.wave,hp:g.hp,mode:screen,lift:g.lift,msg:g.msg,action:g.context(),objective:g.objective(),audio:!song.paused,time:song.currentTime});" + (fast ? "}" : ""),
        });
      return r.fulfill({
        path: f,
        contentType: f.endsWith(".mjs") ? "text/javascript" : undefined,
      });
    });
    if (campaign) campaign.installed = true;
    const snap = async (n = 1) =>
        p.evaluate((n) => {
          advance(n);
          return observe();
        }, n),
      shot = async (n) => {
        if (fast) return;
        // Capture only after the model and its surface maps are available.
        await p.waitForFunction(
          () =>
            BABYLON.Engine.LastCreatedScene.textures.every((t) => t.isReady()),
          null,
          { polling: 100, timeout: 60000 },
        );
        const rig = await p.evaluate(() => {
          const scene = BABYLON.Engine.LastCreatedScene;
          window.captureFrame = true;
          scene.render();
          window.captureFrame = false;
          const root = scene.getTransformNodeByName("Signal runner");
          return {
            shell: !!scene.getMeshByName("Striped helmet and cheek guards"),
            pack: !!scene.getTransformNodeByName("Cassette pack"),
            visor: !!scene.getMeshByName("Signal visor"),
            finite:
              !!root &&
              root
                .getDescendants()
                .every((n) => n.getWorldMatrix().m.every(Number.isFinite)),
            surfaces: new Set(
              scene.textures
                .map((t) => t.url)
                .filter((url) => url?.endsWith(".webp")),
            ).size,
          };
        });
        if (
          n.startsWith("finale-") ||
          n.startsWith("extra-") ||
          n.startsWith("relay-") ||
          n.startsWith("kickoff-") ||
          n.startsWith("stands-")
        ) {
          const crowd = await p.evaluate(() => {
            const scene = BABYLON.Engine.LastCreatedScene;
            return {
              fans: scene.meshes
                .filter((m) => m.name === "Supporter section")
                .reduce((sum, m) => sum + m.thinInstanceCount, 0),
              players: scene.transformNodes.filter(
                (o) => o.name === "Outfield player" && o.isEnabled(),
              ).length,
              officials: scene.transformNodes.filter(
                (o) => o.name === "Touchline official" && o.isEnabled(),
              ).length,
            };
          });
          assert(
            crowd.fans > 50 && crowd.players >= 6 && crowd.officials > 0,
            JSON.stringify(crowd),
          );
        }
        if (n.startsWith("circle-")) {
          const trees = await p.evaluate(() => {
            const scene = BABYLON.Engine.LastCreatedScene;
            const crowns = scene.meshes.filter(m => m.name === "Layered canopy");
            return {
              trunks: scene.meshes.filter(m => m.name === "Root flare and trunk").length,
              crowns: crowns.length,
              foliage: crowns.every(m => m.material.diffuseTexture.isReady() &&
                m.material.diffuseTexture.hasAlpha && m.material.useAlphaFromDiffuseTexture &&
                m.material.opacityTexture === m.material.diffuseTexture && m.material.needAlphaTesting() &&
                m.getTotalVertices() > 0 && !m.isPickable),
            };
          });
          assert.deepEqual(trees, { trunks: 6, crowns: 12, foliage: true });
        }
        if(n==="wind-start"||n==="ridge-start"||n==="delivery-start"||n==="valley-start"||n==="shower-start"){
          const street=await p.evaluate(()=>{
            const scene=BABYLON.Engine.LastCreatedScene;
            const homes=scene.meshes.filter(m=>m.name.startsWith("Street homes ·"));
            const grass=scene.meshes.filter(m=>m.name.startsWith("Living grass ·"));
            const atlas=homes[0]?.material.diffuseTexture;
            const flex=grass[0]?.getVerticesData("flex")??[];
            return {
              grouped:homes.length>0&&homes.length<=10&&grass.length>0&&grass.length<=10,
              textured:atlas?.isReady()&&atlas.url.endsWith("umlazi-street.webp"),
              grass:grass.every(m=>m.material.isReady(m))&&flex.includes(0)&&flex.some(f=>f>.3),
              decorative:[...homes,...grass].every(m=>!m.isPickable&&!m.checkCollisions)
            }
          });
          assert.deepEqual(street,{grouped:true,textured:true,grass:true,decorative:true});
        }
        assert.deepEqual(rig, {
          shell: true,
          pack: true,
          visor: true,
          finite: true,
          surfaces: n.startsWith("club-") ? 5 : n.startsWith("wind-") || n.startsWith("ridge-") || n.startsWith("delivery-") || n.startsWith("valley-") || n.startsWith("shower-") ? 7 : n.startsWith("mirror-") || n.startsWith("backstage-") || n.startsWith("spin-") || n.startsWith("hold-") || n.startsWith("circle-")
            ? 6
            : n.startsWith("finale-") ||
                n.startsWith("extra-") ||
                n.startsWith("relay-")
              ? 7
              : n.startsWith("stands-")
                ? 7
                : n.startsWith("kickoff-")
                  ? 8
                  : n.startsWith("paint-")
                    ? 10
                    : 9,
        });
        await p.screenshot({
          path: path.resolve(shots, "orlando-" + mode + "-" + n + ".jpg"),
          quality: 90,
          timeout: 120000,
        });
      };
    async function click(sel) {
      const loc = p.locator(sel);
      await loc.evaluate((e) => e.scrollIntoView({ block: "center" }));
      const r = await loc.boundingBox();
      assert(r && r.width && r.height, sel);
      let x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      if (mobile) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
    }
    async function open() {
      if (!fast || !p) {
        if (p) await p.close();
        p = await ctx.newPage();
        // Seed the first tab only. Every reopen must use the actual browser save.
        if (startingSave && !campaign) {
          await p.addInitScript((record) => {
            localStorage.setItem(
              "wga.kasi2.orlando-east.v1",
              JSON.stringify(record),
            );
          }, startingSave);
          startingSave = undefined;
        }
        cdp = await ctx.newCDPSession(p);
        p.on("pageerror", (e) => {
          console.error(e);
          errors.push(e.message);
        });
      }
      await p.goto(base, { timeout: 120000 });
      await p.waitForFunction(() => typeof observe === "function", null, {
        polling: 50,
        timeout: 60000,
      });
      if (!campaign) await p.waitForTimeout(350);
      else {
        const state = await p.evaluate(() => ({
          save: localStorage.getItem("wga.kasi2.orlando-east.v1"),
          labels: [...document.querySelectorAll("[data-key=left],[data-key=right],#pause")].map(e=>e.textContent),
        }));
        if (!campaign.opens) assert.equal(state.save, null, "start with an empty profile");
        else assert(state.save, "missing save on reopen");
        assert.deepEqual(state.labels, ["Ⅱ","◀","▶"]);
        campaign.opens++;
      }
      console.log("open", await p.locator("#primary").innerText());
      await click("#primary");
      await snap(3);
    }
    const key = {
      left: "ArrowLeft",
      right: "ArrowRight",
      jump: "Space",
      dash: "x",
      use: "e",
    };
    async function press(k, on) {
      if (!mobile) return on ? p.keyboard.down(key[k]) : p.keyboard.up(key[k]);
      let released = held[k];
      if (on) {
        let r = await p.locator("[data-key=" + k + "]").boundingBox();
        assert(r, k);
        held[k] = { id: ++serial, x: r.x + r.width / 2, y: r.y + r.height / 2 };
      } else delete held[k];
      await cdp.send("Input.dispatchTouchEvent", {
        type: on ? "touchStart" : "touchEnd",
        touchPoints: on
          ? Object.values(held)
          : Object.keys(held).length
            ? [released]
            : [],
      });
    }
    async function tap(k) {
      await press(k, true);
      await press(k, false);
      return snap();
    }
    async function until(pred, n = 110) {
      let s = await snap();
      while (!pred(s) && n-- > 0) s = await snap();
      assert(pred(s), JSON.stringify(s));
      return s;
    }
    async function go(x) {
      let s = await snap(),
        sg = Math.sign(x - s.x);
      if (Math.abs(x - s.x) < 0.34) return;
      let k = sg > 0 ? "right" : "left";
      await press(k, true);
      await until((v) => sg * (v.x - x) > -0.42, 40);
      await press(k, false);
      return snap(2);
    }
    async function leap(x) {
      await until((v) => v.on);
      await press("right", true);
      await snap();
      await tap("jump");
      await until((v) => v.x >= x - 0.42, 20);
      await press("right", false);
      await until((v) => v.on, 20);
    }
    if(process.env.ECHO_BELLS_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.rounds.step,11);
      await open();await click("#pause");await click("#echoBells");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#echoBellsSong").currentTime>0,null,{polling:100,timeout:30000});
      const points=[[4,9,14],[19,16,24],[23,34,29]];
      async function capture(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function rebound(){
        await until(v=>v.on);await tap("jump");await until(v=>v.objective.startsWith("REBOUND"));
        await tap("jump");await until(v=>v.action==="Ring");
      }
      for(const [i,[low,match,wrong]] of points.entries()){
        await go(low);await tap("use");await until(v=>v.p.echoBells.step===2*i+1);
        await open();const recorded=await snap();assert.equal(recorded.p.echoBells.step,2*i+1);
        assert(Math.abs(recorded.x-low)<.1);if(i===0)await capture("held-note");
        if(i===1){
          await go(wrong);await rebound();await tap("use");
          const unchanged=await snap();assert.match(unchanged.msg,/Different bell/);assert.equal(unchanged.p.echoBells.step,3);
        }
        await go(match);await tap("use");assert.equal((await snap()).p.echoBells.step,2*i+1);
        let joined=false;
        for(let tryIndex=0;tryIndex<4&&!joined;tryIndex++){
          await rebound();
          for(let f=0;f<24;f++){
            const v=await snap();
            if(v.ready){if(i===2)await capture("keeper");await tap("use");joined=true;break}
            if(v.on)break;
          }
        }
        assert(joined,"match "+i);await open();
        assert.equal((await snap()).p.echoBells.step,2*i+2);
      }
      assert((await snap()).p.echoBells.star);await tap("use");await capture("exhibition");
      await click("#pause");await click("#again");assert.equal((await snap()).x,1);
      await tap("dash");await open();assert((await snap()).p.echoBells.star);
      await click("#pause");await click("#echoBells");await click("#primary");assert((await snap()).p.rounds.active);
      await click("#pause");await click("#echoBells");await click("#primary");assert((await snap()).p.echoBells.active);
      assert.deepEqual(errors,[]);console.log("PASS Train the Echo",mode,"three saved echoes, three saved matches, wrong bell recovery, exhibition ring, replay, star, travel and music");return;
    }
    if(process.env.EIGHT_LIVE_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.rehearsal.step,10);
      await open();await click("#pause");await click("#eightLive");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#eightSong").currentTime>0,null,{polling:100,timeout:30000});
      async function capture(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:60000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step){
        const state=(await snap()).p.eightLive;assert.equal(state.step,step);
        await open();assert.deepEqual((await snap()).p.eightLive,state);
      }
      await tap("use");await reopen(1);
      for(const [i,x] of [6,11,16].entries()){
        await go(x);await tap("use");assert.equal((await snap()).p.eightLive.step,i+1);
        await until(v=>v.phase>.18&&v.phase<.36);await tap("jump");await until(v=>v.ready);
        if(i===0)await capture("solo-engine");
        await tap("use");await reopen(i+2);
      }
      for(const [i,x] of [21,13.5,7.9].entries()){
        await go(x-2.7);await tap("jump");await tap("dash");await go(x);
        assert((await snap()).ready);if(i===1)await capture("glide");await tap("use");await reopen(i+5);
      }
      await go(10);await tap("use");await reopen(8);await go(18.5);await tap("use");await reopen(9);
      await go(3.4);await tap("dash");await open();assert.equal((await snap()).p.eightLive.lead,1);
      await tap("use");await reopen(10);assert.match((await snap()).objective,/ON AIR/);
      await until(v=>v.msg.includes("Orlando answers"));await capture("champion");
      for(const [i,id] of [[0,"roof"],[1,"alex"],[2,"finale"],[3,"mirror"],[4,"wind"],[5,"metronome"],[6,"kiteChoir"],[7,"eightLive"]]){
        await click("#pause");await p.locator("#tourTown").selectOption({index:i});await click("#tourVisit");await click("#primary");
        assert((await snap()).p[id].active);await open();assert((await snap()).p[id].active);assert.equal((await snap()).p.eightLive.step,10);
      }
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Eight Stages Live",mode,"wave jumps, three glides, held pair, 10 checkpoints, encore lead and eight return visits");return;
    }
    if(process.env.REHEARSAL_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.lightCourt.step,7);
      await open();await click("#pause");await click("#rehearsal");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#rehearsalSong").currentTime>0,null,{polling:100,timeout:30000});
      async function capture(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:60000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step){
        const state=(await snap()).p.rehearsal;assert.equal(state.step,step);
        await open();assert.deepEqual((await snap()).p.rehearsal,state);
      }
      await tap("use");await reopen(1);
      for(const [i,[from,to,response]] of [[6.7,14.7,"use"],[10.7,20.5,"dash"],[14.7,10.7,"dash"],[20.5,6.7,"use"]].entries()){
        await go(from);await tap("use");await reopen(2+i*2);await go(to);
        if(i===0&&mode==="desktop"){await tap("dash");assert.equal((await snap()).p.rehearsal.misses,1)}
        if(i>=2){
          await until(v=>!v.ready);
          if(i===2&&mode==="desktop"){await tap(response);assert.equal((await snap()).p.rehearsal.step,6)}
          await until(v=>v.ready);
        }
        if(i===2)await capture("relay-twins");
        await tap(response);await reopen(3+i*2);
      }
      await go(3.4);await tap("use");await reopen(10);await tap("use");
      assert.match((await snap()).msg,/ensemble|four channels/i);
      assert.equal((await snap()).p.rehearsal.star,mode!=="desktop");await capture("rehearsal-complete");
      await click("#pause");await click("#rehearsal");await click("#primary");assert((await snap()).p.lightCourt.active);
      await click("#pause");await click("#rehearsal");await click("#primary");assert.equal((await snap()).p.rehearsal.step,10);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS The Last Rehearsal",mode,"four routed pairs, boss windows, ten saved checkpoints, finale pass and return from courtyard");return;
    }
    if(process.env.COURTYARD_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.passLead.step,10);
      await open();await click("#pause");await click("#lightCourt");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#lightCourtSong").currentTime>0,null,{polling:100});
      async function reopen(step){
        const state=(await snap()).p.lightCourt;assert.equal(state.step,step);
        await open();assert.deepEqual((await snap()).p.lightCourt,state);
      }
      async function photo(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      await go(3.4);await tap("use");await reopen(1);
      await go(7);
      if(mode==="desktop"){
        await tap("use");assert.equal((await snap()).p.lightCourt.poses[0],3);await reopen(1);
        await tap("dash");assert.equal((await snap()).p.lightCourt.poses[0],0);
      }
      await tap("dash");await reopen(2);
      await go(12.4);await tap("use");await photo("chevron");await reopen(3);
      await go(17.6);await tap("dash");await reopen(4);
      for(const [i,x] of [17.6,12.4,7].entries()){
        await go(x);await until(v=>!v.ready);if(i===0)await photo("prism-keeper");
        await tap("use");assert.equal((await snap()).p.lightCourt.step,4+i);
        await until(v=>v.ready);await tap("use");await reopen(5+i);
      }
      assert.equal((await snap()).p.lightCourt.star,mode!=="desktop");await go(21.8);await tap("use");
      assert.match((await snap()).msg,/Festival lights/);await photo("festival");
      await click("#pause");await click("#lightCourt");await click("#primary");assert((await snap()).p.passLead.active);
      await click("#pause");await click("#lightCourt");await click("#primary");assert.equal((await snap()).p.lightCourt.step,7);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Light the Courtyard",mode,"panel controls and checkpoints, closed/open facets, festival encore and campaign return");return;
    }
    if(process.env.PASS_LEAD_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.soundcheck.step,13);
      await open();await click("#pause");await click("#passLead");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#passLeadSong").currentTime>0,null,{polling:100});
      async function photo(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step){
        const a=(await snap()).p.passLead;assert.equal(a.step,step);await open();assert.deepEqual((await snap()).p.passLead,a);
      }
      await go(3.4);await tap("use");await reopen(1);
      const phrase=[[6.7,2],[10.7,1],[14.7,3],[20.5,2],[14.7,1],[6.7,3],[20.5,1],[10.7,2]];
      let source=3.4;
      for(const [i,[x,target]] of phrase.entries()){
        if(i===4&&mode==="desktop"){
          await go(x);await tap("dash");assert((await snap()).p.passLead.displaced);
          await reopen(5);await go(source);await tap("use");assert(!(await snap()).p.passLead.held);
          await tap("dash");assert(!(await snap()).p.passLead.displaced);
        }
        await go(source);await tap("use");assert((await snap()).p.passLead.held);
        if(i===0)await photo("echo-at-master");
        await go(x);if(i===1||i===5){await tap("dash");await reopen(i+1)}
        for(let n=0;(await snap()).p.passLead.level!==target;n++){assert(n<4);await tap("dash")}
        if(i===5){
          await until(v=>!v.ready);await tap("use");assert.equal((await snap()).p.passLead.step,6);
          await photo("shadow-window");
        }
        await until(v=>v.ready);await tap("use");assert.equal((await snap()).p.passLead.step,i+2);
        assert(!(await snap()).p.passLead.held);
        if(i===3||i===7)await reopen(i+2);
        source=x;
      }
      await go(3.4);await tap("dash");await tap("dash");await reopen(9);assert.equal((await snap()).p.passLead.opening,2);
      await tap("use");await reopen(10);await tap("use");assert.match((await snap()).msg,/Keys opens/);await photo("relay-mix");
      assert.equal((await snap()).p.passLead.star,mode!=="desktop");
      await click("#pause");await click("#passLead");await click("#primary");assert((await snap()).p.soundcheck.active);
      await click("#pause");await click("#passLead");await click("#primary");
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Pass the Lead",mode,"eight guarded handoffs, both four-channel sequences, held and adjusted faders after reopen, shadow timing, chosen opener, Relay Mix and return travel");return;
    }
    if(process.env.SOUNDCHECK_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.kiteChoir.step,12);
      await open();await click("#pause");await click("#soundcheck");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#soundcheckSong").currentTime>0,null,{polling:100});
      async function photo(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step){
        const a=(await snap()).p.soundcheck;assert.equal(a.step,step);await open();assert.deepEqual((await snap()).p.soundcheck,a);
      }
      await go(3.4);await tap("use");await go(8);await photo("clay-studio");await tap("use");await reopen(2);
      await press("right",true);await snap(10);assert((await snap()).x<=11.21);
      await tap("dash");await until(v=>v.p.soundcheck.step===3);await press("right",false);await go(17);
      if(mode==="desktop"){await tap("use");assert((await snap()).p.soundcheck.miss)}
      await tap("dash");await reopen(3);assert.equal((await snap()).p.soundcheck.dial,1);
      await tap("dash");await tap("use");await reopen(4);
      await go(23.4);await tap("jump");await until(v=>v.objective.startsWith("KICK"));await tap("jump");
      await press("right",true);await until(v=>v.x>=26.1);await press("right",false);await until(v=>v.on);
      await tap("use");await reopen(5);await go(17);await until(v=>v.p.soundcheck.step===6);await photo("cradle");
      await tap("use");await reopen(7);await until(v=>v.ready);await tap("use");await reopen(8);
      await tap("use");await reopen(9);
      for(const [i,x] of [14.5,10.5,5.7].entries()){
        await tap("dash");await go(x);await until(v=>v.ready);
        if(i===1)await photo("cable-crawler");await tap("use");await reopen(10+i);
      }
      await go(3.4);await tap("use");await reopen(13);await tap("use");assert.match((await snap()).msg,/Eight channels/);await photo("backstage");
      await click("#pause");await click("#soundcheck");await click("#primary");assert((await snap()).p.kiteChoir.active);
      await click("#pause");await click("#soundcheck");await click("#primary");
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Soundcheck Together",mode,"clay shell, low set slide, tuned bass, rig wall-kick, glide delivery, staged assembly, three reel sockets, channel eight, eleven reopens and return travel");return;
    }
    if(process.env.CHOIR_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.signalClouds.step,10);
      await open();await click("#pause");await click("#choir");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#choirSong").currentTime>0,null,{polling:100});
      async function photo(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step){
        const a=(await snap()).p.kiteChoir;assert.equal(a.step,step);await open();assert.deepEqual((await snap()).p.kiteChoir,a);
      }
      await go(4);await tap("use");await reopen(1);
      await press("right",true);await until(v=>v.y<-.55);await press("right",false);await until(v=>v.on);
      assert.equal((await snap()).p.kiteChoir.step,1);
      for(const [i,[mat,x,dial]] of [[6.35,16,1],[20.35,31,2],[36.25,49,0]].entries()){
        await go(mat);await press("right",true);await tap("jump");await until(v=>v.p.kiteChoir.step===2+i*2);
        await until(v=>v.x>x-.4);await press("right",false);await until(v=>v.on);await go(x);
        if(i===0&&mode==="desktop"){await tap("use");assert((await snap()).p.kiteChoir.miss)}
        if(i===1){await tap("dash");await reopen(4);assert.equal((await snap()).p.kiteChoir.dial,1)}
        for(let n=0;(await snap()).p.kiteChoir.dial!==dial;n++){assert(n<3);await tap("dash")}
        if(i===1)await photo("receiver");
        await tap("use");assert.equal((await snap()).p.kiteChoir.step,3+i*2);
      }
      await reopen(7);await go(52);await tap("use");assert.equal((await snap()).p.kiteChoir.step,7);
      await go(49);await tap("use");await reopen(8);await photo("echo");
      for(const [i,[mat,land]] of [[47.15,31],[30.7,16],[15.7,4]].entries()){
        await go(mat);await tap("use");assert.equal((await snap()).p.kiteChoir.step,8+i);
        await press("left",true);await tap("jump");await until(v=>v.ready);
        if(i===1)await photo("choir-reply");await tap("use");
        await until(v=>v.x<land+.38);await press("left",false);await until(v=>v.on);
        await reopen(9+i);
      }
      await go(4);await tap("use");await reopen(12);await tap("use");assert.match((await snap()).msg,/rehearsal/);
      assert.equal((await snap()).p.kiteChoir.star,mode!=="desktop");await photo("langa-reply");
      await click("#pause");await click("#choir");await click("#primary");assert((await snap()).p.signalClouds.active);
      await click("#pause");await click("#choir");await click("#primary");
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Kite Choir",mode,"three receiver flights and symbol matches, failed jump recovery, on-switch Echo Hold, three airborne choir replies, eight reopens, rehearsal, return travel and music");return;
    }
    if(process.env.CLOUDS_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.workshop.step,10);
      await open();await click("#pause");await click("#clouds");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#cloudsSong").currentTime>0,null,{polling:100});
      async function photo(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step,turns=0){
        const a=(await snap()).p.signalClouds;assert.equal(a.step,step);assert.equal(a.turns,turns);
        await open();assert.deepEqual((await snap()).p.signalClouds,a);
      }
      // Walk into the first gap and return to the mat without earning a crossing.
      await press("right",true);await until(v=>v.y<-.55);await press("right",false);
      await until(v=>v.on);assert.equal((await snap()).p.signalClouds.step,0);
      for(const [i,[mat,post,clicks]] of [[6.3,16,1],[20.2,31,2],[36.1,47,1]].entries()){
        await go(mat);await press("right",true);await tap("jump");
        await until(v=>v.p.signalClouds.step===i*2+1);if(i===0)await photo("diamond-glide");
        await until(v=>v.x>post-.4);await press("right",false);await until(v=>v.on);
        if(i===0)await reopen(1);
        await tap("use");if(clicks===2){await reopen(3,1);await tap("use")}
        assert.equal((await snap()).p.signalClouds.step,i*2+2);
      }
      await reopen(6);await go(47.5);await tap("use");await press("right",true);
      await until(v=>v.p.signalClouds.step===7);await photo("ribbon-racer");await press("right",false);
      await reopen(7);
      for(const [i,x] of [50.8,54.1,57.5].entries()){
        await go(x);await until(v=>!v.ready);await tap("use");assert.equal((await snap()).p.signalClouds.step,7+i);
        await until(v=>v.ready);await tap("use");await reopen(8+i);
      }
      await photo("launch-ramp");await tap("use");assert(!(await snap()).on);
      await click("#pause");await click("#clouds");await click("#primary");assert((await snap()).p.workshop.active);
      await click("#pause");await click("#clouds");await click("#primary");assert((await snap()).p.signalClouds.active);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Signal in the Clouds",mode,"three glides, three turns including partial turn restore, missed jump recovery, airborne overtake, three timed locks, seven reopens, return travel, launch ramp and music");return;
    }
    if(process.env.WORKSHOP_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.crosswind.step,6);
      await open();await click("#pause");await click("#workshop");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#workshopSong").currentTime>0,null,{polling:100});
      async function walk(x){
        const delta=x-(await snap()).x;if(Math.abs(delta)<.4)return;
        const k=delta>0?"right":"left";await press(k,true);
        await until(v=>(v.x-x)*Math.sign(delta)>-.38,150);await press(k,false);
      }
      async function check(step,stitch=0){
        const state=(await snap()).p.workshop;assert.equal(state.step,step);assert.equal(state.stitch,stitch);
        await open();assert.deepEqual((await snap()).p.workshop,state);
      }
      async function gust(){
        const k=(await snap()).objective.includes("LEFT")?"left":"right";
        await press(k,true);await until(v=>v.objective.startsWith("HOLD"));await press(k,false);
        await snap(12);
      }
      async function photo(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      await walk(4);await tap("use");await walk(10);await tap("use");assert((await snap()).p.workshop.miss);
      await tap("dash");await tap("use");await gust();await check(2,1);await photo("updraft");
      await gust();await check(3);await walk(32);await tap("use");await check(4);
      await walk(18);await tap("dash");await tap("dash");await tap("use");await check(5);
      await walk(25);await tap("use");await gust();await gust();await walk(32);await tap("use");await check(8);
      for(const x of [38,44]){await walk(x);await tap("use");assert(!(await snap()).on||!(await snap()).ready);await tap("jump");await until(v=>v.ready);await tap("use")}
      await check(10);await photo("launch-deck");await walk(44);await tap("use");assert((await snap()).x<6);await tap("use");assert((await snap()).x>42);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Tailwind Workshop",mode,"two tail fits, wrong launch/refit, four gusts, six fresh-tab reopens, both deliveries, Giant loops, shortcut, music");return;
    }
    if(process.env.CROSSWIND_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.roofs.step,6);
      await open();await click("#pause");await click("#crosswind");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#crosswindSong").currentTime>0,null,{polling:100,timeout:30000});
      async function capture(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      async function reopen(step){
        await until(v=>v.p.crosswind.step===step);await open();assert.equal((await snap()).p.crosswind.step,step);
      }
      async function launch(){
        await tap("jump");await press("right",true);
      }
      async function pulse(){
        await until(v=>v.ready);await tap("use");
      }
      async function steerTo(x){
        await until(v=>v.x>=x-.2);await press("right",false);
      }
      await go(4);await tap("use");await reopen(1);
      // Walk off without jumping; the last earned perch is safe to retry.
      await press("right",true);await until(v=>v.p.crosswind.miss);await press("right",false);
      for(const [i,[takeoff,landing]] of [[6.8,19.4],[20.3,32.6]].entries()){
        await go(takeoff);await launch();await pulse();
        if(!i)await capture("first-lift");
        await steerTo(landing);await reopen(i+2);
      }
      await go(34.2);await launch();await pulse();await press("right",false);await reopen(4);
      await launch();await pulse();await press("right",false);await reopen(5);
      await launch();await steerTo(55.5);await capture("high-ring");await reopen(6);
      await tap("use");assert.match((await snap()).msg,/high route/);
      // A second flight runs without reloading between the race ribbons.
      await click("#pause");await click("#again");
      await go(4);await tap("use");
      for(const [takeoff,landing] of [[6.8,19.4],[20.3,32.6]]){
        await go(takeoff);await launch();await pulse();await steerTo(landing);await until(v=>v.on);
      }
      await go(34.2);await launch();await pulse();await pulse();await capture("cloud-skater");
      await steerTo(55.5);await until(v=>v.mode!=="play");
      await open();assert((await snap()).p.crosswind.clean);
      await click("#pause");await click("#crosswind");await click("#primary");assert((await snap()).p.roofs.active);
      await click("#pause");await click("#crosswind");await click("#primary");assert((await snap()).p.crosswind.active);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Crosswind",mode,"training decks, both race currents, high landing with Cloud Skater, six reopens, fall recovery, uninterrupted clean replay, travel and music");return;
    }
    if(process.env.ROOFS_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.metronome.step,10);
      await open();await click("#pause");await click("#roofs");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#roofsSong").currentTime>0,null,{polling:100,timeout:30000});
      async function reopen(step){
        await until(v=>v.p.roofs.step===step);await open();assert.equal((await snap()).p.roofs.step,step);
      }
      async function capture(name){
        if (fast) return;
        await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
        await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
        await p.screenshot({path:path.join(shots,mode+"-"+name+".jpg")});
      }
      await go(3);await capture("kite-table");await tap("use");await reopen(1);
      await press("right",true);await until(v=>v.p.roofs.miss);await press("right",false);
      assert.equal((await snap()).p.roofs.step,1);
      for(const [i,[mat,mast]] of [[6.3,16.2],[20.3,31.1],[36.3,48.1]].entries()){
        await go(mat);
        if(!(await snap()).objective.startsWith("REBOUND")){await tap("jump");await until(v=>v.objective.startsWith("REBOUND"))}
        await press("jump",true);await press("right",true);
        await until(v=>v.objective.startsWith("GLIDE"));
        if(i===1)await capture("wing");
        await until(v=>v.x>=mast-.25);
        await press("right",false);await until(v=>v.on);await press("jump",false);
        assert.match((await snap()).objective,/TIE/);await tap("use");await reopen(i+2);
      }
      await go(56.5);await tap("use");assert.equal((await snap()).p.roofs.step,4);
      for(const [i,x] of [51.3,56.5].entries()){
        await go(x);await until(v=>v.objective.startsWith("WAIT"));await tap("use");assert.equal((await snap()).p.roofs.step,4+i);
        await until(v=>v.objective.startsWith("RELEASE"));if(!i)await capture("tail-tangle");await tap("use");await reopen(5+i);
      }
      await tap("use");assert.match((await snap()).msg,/Wind chart/);
      await click("#pause");await click("#again");assert.equal((await snap()).x,0);
      await open();assert.equal((await snap()).p.roofs.step,6);
      await click("#pause");await click("#roofs");await click("#primary");assert((await snap()).p.metronome.active);
      await click("#pause");await click("#roofs");await click("#primary");assert((await snap()).p.roofs.active);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));assert.deepEqual(errors,[]);
      console.log("PASS Above the Roofs",mode,"Aphiwe, 3 rebound/glide crossings, 2 Tail Tangle knots, 6 checkpoint reopens, missed jump recovery, wind chart, replay, travel and music");return;
    }
    if(process.env.METRONOME_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.echoBells.step,6);
      await open();await click("#pause");await click("#metronome");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#roundsSong").currentTime>0,null,{polling:100,timeout:30000});
      const course=[[4,"lock"],[9,"lane"],[14,"bell"],[21,"lock"],[16,"jump"],[10,"bell"],[18,"lock"],[23,"lane"],[27,"jump"],[32,"bell"]];
      for(const [i,[x,action]] of course.entries()){
        await go(x);
        if(action==="lock"){
          if(i===0){await until(v=>v.objective.startsWith("WATCH"));await tap("use");assert.equal((await snap()).p.metronome.step,0)}
          await until(v=>v.objective.startsWith("STRIKE NOW"));await tap("use");
        }
        if(action==="lane"){
          assert.match((await snap()).objective,/SWITCH/);await tap("dash");
        }
        if(action==="bell"){
          await tap("use");assert.equal((await snap()).p.metronome.step,i);
          await tap("jump");await until(v=>v.objective.startsWith("REBOUND"));await tap("jump");
          await until(v=>v.ready);await tap("use");
        }else if(action==="jump"){
          await until(v=>v.objective.startsWith("JUMP NOW"));await tap("jump");
        }
        if(!fast && (i===0 || i===6 || i===9)){
          await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
          await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
          await p.screenshot({path:path.join(shots,mode+"-corner-"+(i+1)+".jpg")});
        }
        await until(v=>v.p.metronome.step===i+1);
        await open();assert.equal((await snap()).p.metronome.step,i+1);
      }
      assert((await snap()).p.metronome.miss);assert(!(await snap()).p.metronome.clean);await tap("use");
      await click("#pause");await click("#again");assert.equal((await snap()).x,1);
      await open();assert.equal((await snap()).p.metronome.step,10);
      await click("#pause");await click("#metronome");await click("#primary");assert((await snap()).p.echoBells.active);
      await click("#pause");await click("#metronome");await click("#primary");assert((await snap()).p.metronome.active);
      fs.writeFileSync(process.env.ORLANDO_OUTPUT_SAVE,JSON.stringify((await snap()).p));
      assert.deepEqual(errors,[]);console.log("PASS The Metronome",mode,"10 checkpoint reopens, 3 timed locks, 2 lanes, 2 low sweeps, 3 rebound bells, miss recovery, reward, replay, return travel and music");return;
    }
    if(process.env.ROUNDS_ONLY){
      startingSave=previousSave(null);assert.equal(startingSave.rebound.step,5);
      await open();await click("#pause");await click("#rounds");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#roundsSong").currentTime>0,null,{polling:100,timeout:30000});
      const course=[[6,"jump"],[11,"lane"],[17,"bell"],[13,"jump"],[9,"lane"],[4,"bell"],[10,"jump"],[17,"lane"],[23,"bell"],[28,"duo"],[28,"duo"]];
      for(const [i,[x,action]] of course.entries()){
        await go(x);
        if(i===0){await until(v=>v.msg.includes("slows"));assert.equal((await snap()).p.rounds.step,0)}
        if(action==="duo" || action==="lane"){
          assert.match((await snap()).objective,/SWITCH/);await tap("dash");
        }
        if(action==="bell"){
          await tap("use");assert.equal((await snap()).p.rounds.step,i);
          await tap("jump");await until(v=>v.objective.startsWith("REBOUND"));await tap("jump");
          await until(v=>v.ready);await tap("use");
        }else if(action!=="lane"){
          await until(v=>v.objective.startsWith("JUMP NOW"));await tap("jump");
        }
        if(!fast && (i===0 || i===5 || i===9)){
          await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:45000});
          await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
          await p.screenshot({path:path.join(shots,mode+"-round-"+(i+1)+".jpg")});
        }
        await until(v=>v.p.rounds.step===i+1);
        await open();assert.equal((await snap()).p.rounds.step,i+1);
      }
      assert((await snap()).p.rounds.miss);assert(!(await snap()).p.rounds.clean);await tap("use");
      await click("#pause");await click("#again");assert.equal((await snap()).x,1);
      await open();assert.equal((await snap()).p.rounds.step,11);
      await click("#pause");await click("#rounds");await click("#primary");assert((await snap()).p.rebound.active);
      await click("#pause");await click("#rounds");await click("#primary");assert((await snap()).p.rounds.active);
      assert.deepEqual(errors,[]);console.log("PASS Three Rounds",mode,"11 checkpoint reopens, both rope lanes, missed turn recovery, three rebound bells, reward replay, return journey and music");return;
    }
    if (process.env.REBOUND_ONLY) {
      startingSave=previousSave(null);assert.equal(startingSave.club.step,11);
      await open();await click("#pause");await click("#rebound");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#reboundSong").currentTime>0,null,{polling:100,timeout:30000});
      async function bells(points,terrace){
        for(const [i,x] of points.entries()){
          await go(x);await tap("use");
          const key=terrace?"upper":"step";
          assert.equal((await snap()).p.rebound[key],i);
          let done=false;
          for(let attempt=0;attempt<4&&!done;attempt++){
            await until(v=>v.on);await tap("jump");
            await until(v=>v.objective.startsWith("REBOUND"));await tap("jump");
            for(let frame=0;frame<40;frame++){
              const v=await snap();
              if(v.ready){
                if(!fast && ((!terrace && [0,3].includes(i)) || (terrace && i===1))){
                  await p.waitForFunction(()=>BABYLON.Engine.LastCreatedScene.textures.every(t=>t.isReady()),null,{polling:100,timeout:60000});
                  const art=await p.evaluate(()=>{
                    const scene=BABYLON.Engine.LastCreatedScene;
                    return {
                      hall:scene.meshes.some(m=>m.material?.diffuseTexture?.url?.endsWith("mdantsane-training-hall.webp")),
                      players:scene.transformNodes.some(n=>n.name==="Outfield player" && n.isEnabled())
                    };
                  });
                  assert.deepEqual(art,{hall:!terrace,players:terrace});
                  await p.evaluate(()=>{window.captureFrame=true;BABYLON.Engine.LastCreatedScene.render();window.captureFrame=false});
                  const view=terrace?"upper-terrace":i===0?"training-hall":"spring-jack";
                  await p.screenshot({path:path.join(shots,mode+"-"+view+".jpg")});
                }
                await tap("use");done=true;break;
              }
              if(v.on)break;
            }
          }
          assert(done,"Reach "+x);await open();assert.equal((await snap()).p.rebound[key],i+1);
        }
      }
      await bells([5,11,18,26,32],false);
      await click("#pause");await click("#again");assert.equal((await snap()).x,1);
      await open();assert.equal((await snap()).p.rebound.step,5);
      await click("#pause");await click("#upper");await click("#primary");
      await bells([6,15],true);
      assert.equal((await snap()).y,3.1);
      await click("#pause");await click("#upper");await click("#primary");assert((await snap()).p.relay.active);
      await click("#pause");await click("#upper");await click("#primary");assert((await snap()).p.rebound.terrace);
      assert.deepEqual(errors,[]);console.log("PASS Spring Step",mode,"five gym bells, replay, both elevated Mamelodi chimes, seven checkpoint reopens, pitch return and music");return;
    }
    if (process.env.CLUB_ONLY) {
      startingSave=previousSave(null);assert.equal(startingSave.wind.tuned,7);
      await open();await click("#pause");await click("#club");await click("#primary");
      await p.waitForFunction(()=>document.querySelector("#clubSong").currentTime>0,null,{polling:100,timeout:25000});
      const actions=["jump","jump","jump","dash","use","jump","dash","use","jump","dash","use"];
      for(const [step,action] of actions.entries()){
        const dir=step<8?"right":"left";
        await press(dir,true);await until(v=>!v.objective.startsWith("→")&&!v.objective.startsWith("←"));await press(dir,false);
        if(!step){await until(v=>v.msg.includes("slows"));assert.equal((await snap()).p.club.step,0);await shot("club-warmup")}
        if(step===5)await shot("club-rocket");
        if(action!=="use")await until(v=>v.objective.startsWith(action==="jump"?"JUMP NOW":"SLIDE NOW"));
        await tap(action);await until(v=>v.p.club.step===step+1);
        await open();assert.equal((await snap()).p.club.step,step+1);
      }
      await shot("club-finish");
      await tap("use");assert(Math.abs((await snap()).x-40)<.01);
      await press("left",true);await until(v=>v.x<37);await press("left",false);
      for(let i=0;i<4;i++){await tap("use");await snap(2)}
      assert.match((await snap()).msg,/playing your rhythm/);
      await click("#pause");await click("#again");assert.equal((await snap()).x,2);
      await open();assert.equal((await snap()).p.club.step,11);
      await click("#pause");await click("#club");await click("#primary");assert((await snap()).p.wind.active);
      await click("#pause");await click("#club");await click("#primary");assert((await snap()).p.club.active);
      assert.deepEqual(errors,[]);console.log("PASS Footwork Club",mode,"11 checkpoints, miss recovery, both bells, shortcut, recorder, replay and travel");return;
    }
    if (process.env.WIND_ONLY) {
      startingSave=previousSave(null);assert.equal(startingSave.ridge.step,9);
      await open();await click("#pause");await click("#wind");await click("#primary");
      await shot("wind-start");
      await p.waitForFunction(()=>document.querySelector("#windSong").currentTime>0,null,{polling:100,timeout:20000});
      const reopen=async()=>{
        const before=(await snap()).p.wind;
        await open();assert.deepEqual((await snap()).p.wind,before);
      };
      const walk=async target=>{
        const v=await snap();if(Math.abs(v.x-target)<.35)return;
        const key=v.x<target?"right":"left",sign=key==="right"?1:-1;
        await press(key,true);await until(v=>sign*(v.x-target)>-.35,150);await press(key,false);
      };
      const order=portrait?[2,0,1]:mobile?[1,2,0]:[0,1,2];
      let mask=0;
      for(const i of order){
        await walk([3,20,38][i]);
        if(i===2){
          await until(v=>v.objective.startsWith("SUCTION"));
          await until(v=>v.objective.startsWith("LIFT"));
          await until(v=>v.objective.startsWith("SUCTION"));
          await press("jump",true);await until(v=>v.on);await press("jump",false);
          assert.equal((await snap()).p.wind.tuned,mask);
        }
        await until(v=>v.objective.startsWith("LIFT"));
        await press("jump",true);await until(v=>v.objective.startsWith("GLIDE RIGHT"));
        if(i===2)await shot("wind-bellows");
        await press("right",true);
        await until(v=>v.x>=[9,27.2,45][i]-.36);
        await press("right",false);await press("jump",false);
        await until(v=>v.p.wind.anchor===i);
        await reopen();
        assert(Math.abs((await snap()).x-[9,27.2,45][i])<.05);
        await until(v=>v.objective.startsWith("LISTEN"));await tap("use");
        assert.equal((await snap()).p.wind.tuned,mask);
        await until(v=>v.objective.startsWith("REST"));
        if(i===1)await shot("wind-rest");
        await tap("use");mask|=1<<i;
        assert.equal((await snap()).p.wind.tuned,mask);
        await reopen();
        if(mask!==7){await tap("dash");assert.equal((await snap()).p.wind.anchor,i+3);await reopen()}
      }
      await tap("use");await shot("wind-finale");
      const earned=(await snap()).p.wind;
      await click("#pause");await click("#again");
      assert.equal((await snap()).x,3);await open();assert.deepEqual((await snap()).p.wind,earned);
      await click("#pause");await click("#wind");assert((await snap()).p.ridge.active);
      await click("#pause");await click("#wind");await click("#primary");await open();
      assert.deepEqual((await snap()).p.wind,earned);
      assert.deepEqual(errors,[]);console.log("PASS Wind Organ",mode,order,earned);return;
    }
    if (process.env.RIDGE_ONLY) {
      startingSave=previousSave(null);assert.equal(startingSave.delivery.step,4);
      await open();await click("#pause");await click("#ridge");await click("#primary");
      await shot("ridge-start");
      await p.waitForFunction(()=>document.querySelector("#ridgeSong").currentTime>0,null,{polling:100,timeout:20000});
      const reopenStep=async step=>{
        const old=(await snap()).p.ridge;assert.equal(old.step,step);
        await open();assert.deepEqual((await snap()).p.ridge,old);
      };
      const wing=async on=>{
        await press(on?"right":"jump",on);await press(on?"jump":"right",on);
      };
      for(let deck=0;deck<3;deck++){
        const start=2*deck;
        await tap("use");await reopenStep(start+1);
        if(!portrait && deck===1){
          await until(v=>v.objective.startsWith("WAIT"));
          await wing(true);await until(v=>v.hp===2);await wing(false);
          assert.equal((await snap()).p.ridge.step,3);
        }
        await until(v=>v.objective.startsWith("LIFT"));
        await wing(true);await snap(13);
        if(deck===1)await shot("ridge-fans");
        const target=[15,30,47][deck];
        await until(v=>v.x>=target-.34);
        await wing(false);await until(v=>v.p.ridge.step===start+2);
        assert.equal((await snap()).p.ridge.rims,(1<<(deck+1))-1);
        await reopenStep(start+2);
      }
      for(let valve=0;valve<3;valve++){
        const x=[48.5,53,57.5][valve];
        await go(x-1.55);
        if(!valve && !portrait){
          await until(v=>v.objective.includes("SPRAY"));
          await press("right",true);await until(v=>v.hp===2);await press("right",false);
          assert.equal((await snap()).p.ridge.step,6);
          await go(x-1.55);
        }
        await until(v=>v.objective.includes("SPRAY"));
        await until(v=>v.objective.includes("GAP"));
        await go(x);
        assert.match((await snap()).objective,/CLOSE NOW/);
        if(valve===1)await shot("ridge-wheel");
        await tap("use");
        await until(v=>v.p.ridge.step===7+valve);
        if(valve===2)await shot("ridge-win");
        await reopenStep(7+valve);
      }
      await go(59.2);await tap("use");await shot("ridge-organ");
      const win=(await snap()).p.ridge;assert.equal(win.rims,7);
      await click("#pause");await click("#again");assert.equal((await snap()).x,2);
      await open();assert.deepEqual((await snap()).p.ridge,win);
      await click("#pause");await click("#ridge");assert((await snap()).p.delivery.active);
      await click("#pause");await click("#ridge");await click("#primary");
      await open();assert.deepEqual((await snap()).p.ridge,win);
      assert.deepEqual(errors,[]);console.log("PASS Rainbreak Ridge",mode,win);return;
    }
    if (process.env.DELIVERY_ONLY) {
      startingSave=previousSave(null);
      assert.equal(startingSave.valley.step,5);
      await open(); await click("#pause"); await click("#delivery"); await click("#primary");
      await shot("delivery-start");
      await p.waitForFunction(()=>document.querySelector("#deliverySong").currentTime>0,null,{polling:100,timeout:15000});
      const steerWing=async on=>{
        await press(on?"right":"jump",on);await press(on?"jump":"right",on);
      };
      for(let i=0;i<2;i++){
        await steerWing(true);
        await snap(14);
        if(!i) await shot("delivery-glide");
        await until(v=>v.objective.startsWith("FOLD"));
        await snap(5);await steerWing(false);
        const landing=await until(v=>v.p.delivery.step===2*i+1,40);
        await open();assert.deepEqual((await snap()).p.delivery,landing.p.delivery);
        if(!i && !portrait){
          await until(v=>v.p.delivery.missed);
          await open();assert.equal((await snap()).p.delivery.missed,true);
        }
        await go(i===0?17:41);assert.match((await snap()).objective,/NET ALIGNED/);
        await shot("delivery-net-"+(i+1));
        const caught=await until(v=>v.p.delivery.step===2*i+2);
        assert.equal(caught.p.delivery.star,portrait && i===1);
        if(i===1){assert.equal(caught.mode,"win");await shot("delivery-win")}
        await open();assert.deepEqual((await snap()).p.delivery,caught.p.delivery);
      }
      const earned=(await snap()).p.delivery;
      await shot("delivery-market");
      await click("#pause");await click("#again");
      await steerWing(true);await snap(14);await shot("delivery-trim");await steerWing(false);
      await open();assert.deepEqual((await snap()).p.delivery,earned);
      await click("#pause");await click("#delivery");assert((await snap()).p.valley.active);
      await click("#pause");await click("#delivery");await click("#primary");
      await open();assert.deepEqual((await snap()).p.delivery,earned);
      assert.deepEqual(errors,[]);
      console.log("PASS Market Delivery",mode,earned);return;
    }
    if (process.env.VALLEY_ONLY) {
      startingSave = previousSave(null);
      assert(startingSave?.shower?.step === 10 && !startingSave.valley);
      await open();
      await click("#pause");
      await click("#valley");
      await click("#primary");
      await snap(4);
      await shot("valley-start");
      await p.waitForFunction(() => document.querySelector("#valleySong").currentTime > 0, null, { polling: 100, timeout: 15000 });
      const fly = async on => {
        await press(on ? "right" : "jump",on);
        await press(on ? "jump" : "right",on);
      };
      if (!portrait) {
        await fly(true);
        await snap(8);
        await fly(false);
        await until(v=>v.hp===2);
        assert.equal((await snap()).p.valley.step,0);
      }
      for (let i=0;i<5;i++) {
        if(i===2){
          await shot("valley-fins");
          if(!portrait){
            await fly(true);
            await until(v=>v.hp===2);
            await fly(false);
            assert.equal((await snap()).p.valley.step,2);
          }
        }
        await until(v=>v.objective.startsWith("UP"));
        await fly(true);
        await snap(11);
        if(i===0||i===3)await shot("valley-wing-"+i);
        await until(v=>v.objective.startsWith("RELEASE"));
        if(i===4)await shot("valley-ray");
        await snap(i===0?4:3);
        await fly(false);
        const result=await until(v=>v.p.valley.step===i+1,25);
        if(i===4){assert.equal(result.mode,"win");await shot("valley-win")}
        await open();
        const v=await snap();
        assert.deepEqual(v.p.valley,result.p.valley);
        assert.equal(v.x,[18,37,56,77,98][i]);
        console.log("Reopened landing",i+1,v.p.valley);
      }
      const done=(await snap()).p.valley;
      assert.equal(done.notes,32767);
      assert.equal(done.star,portrait);
      await go(112);await tap("use");await shot("valley-path");
      await click("#pause");await click("#again");
      assert.equal((await snap(3)).x,2);
      await click("#pause");await click("#valley");
      assert((await snap()).p.shower.active);
      await click("#pause");await click("#valley");
      await open();
      assert.deepEqual((await snap()).p.valley,done);
      assert.deepEqual(errors,[]);
      console.log("PASS Catch the Valley",mode,done);
      return;
    }
    if (process.env.SHOWER_ONLY) {
      startingSave = previousSave(null);
      assert(startingSave?.mirror?.step === 36 && !startingSave.shower);
      await open();
      await click("#pause");
      await click("#shower");
      await click("#primary");
      await snap(4);
      await shot("shower-start");
      await p.waitForFunction(() => document.querySelector("#showerSong").currentTime > 0, null, { polling: 100, timeout: 12000 });
      if (!portrait) {
        await press("right", true);
        await snap(22);
        await press("right", false);
        assert.equal((await snap()).hp, 2);
      }
      async function reopen(step, x) {
        const before = (await snap()).p.shower;
        assert.equal(before.step, step);
        await open();
        const v = await snap();
        assert.deepEqual(v.p.shower, before);
        assert.equal(v.x, x);
      }
      for (let i = 0; i < 5; i++) {
        const x = 3 + 20 * i;
        await press("right", true);
        await until(v => v.x > x + 3.35);
        await tap("jump");
        await until(v => v.x > x + 6.65);
        await tap("jump");
        await until(v => v.x > x + 11.55);
        await press("right", false);
        await snap(14);
        await reopen(2*i+1, x+12);
        if (!i) await shot("shower-post");
        if (i === 3) {
          await shot("shower-gecko");
          if (!portrait) {
            await press("right", true);
            await snap(2);
            await tap("jump");
            await until(v => v.hp === 2);
            await press("right", false);
            assert.equal((await snap()).x, x + 12);
          }
        }
        await until(v => v.objective.startsWith("GO"));
        await press("right", true);
        if (i) {
          await until(v => v.x > x + 13);
          await tap("jump");
        }
        await until(v => v.x > x + 19.4);
        await press("right", false);
        await until(v => v.action === "Latch");
        if (i === 4) await shot("shower-sail");
        await tap("use");
        if (i === 4) {
          assert.equal((await snap()).mode, "win");
          await shot("shower-win");
        }
        await reopen(2*i+2,x+20);
        console.log("Saved crossing", i+1);
      }
      const done=(await snap()).p.shower;
      assert.equal(done.suns, 1048575);
      assert.equal(done.star, portrait);
      await tap("use");
      await snap(14);
      await shot("shower-deck");
      await click("#pause");
      await click("#again");
      assert.equal((await snap(3)).x,3);
      await click("#pause");
      await click("#shower");
      assert((await snap()).p.mirror.active);
      await click("#pause");
      await click("#shower");
      await open();
      assert.deepEqual((await snap()).p.shower,done);
      assert.deepEqual(errors,[]);
      console.log("PASS After the Shower", mode, done);
      return;
    }
    if (process.env.MIRROR_ONLY) {
      startingSave = previousSave(null);
      assert(startingSave?.backstage?.step === 14 && !startingSave.mirror);
      const prior = startingSave.backstage;
      await open();
      await click("#pause");
      await click("#mirror");
      await click("#primary");
      await snap(4);
      await shot("mirror-copy");
      await p.waitForFunction(
        () => document.querySelector("#mirrorSong").currentTime > 0,
        null,
        { polling: 100, timeout: 12000 },
      );
      // Test the visible rhythm with sound disabled and a reproducible frame clock.
      await click("#mute");
      const x = (n) => (n - 3) * 3.2;
      const reopen = async (step) => {
        const before = (await snap()).p.mirror;
        assert.equal(before.step, step);
        await open();
        await click("#mute");
        const after = await snap(2);
        assert.deepEqual(after.p.mirror, before);
        assert.deepEqual(after.p.backstage, { ...prior, active: false });
        console.log("Reopened", step, after.action);
      };
      if (!portrait) {
        await go(x(2));
        await tap("use");
        assert.equal((await snap()).hp, 2);
        await tap("dash");
        await go(x(1));
      }
      // Expected solutions are independent of the game's answer function.
      const pairs = [
        [1, 2],
        [2, 3],
        [3, 5],
        [5, 3],
        [3, 5],
        [5, 2],
        [2, 4],
        [4, 2],
        [2, 5],
        [5, 3],
        [3, 1],
        [1, 5],
      ];
      for (let i = 0; i < 12; i++) {
        const [a, b] = pairs[i],
          dir = Math.sign(b - a),
          k = dir > 0 ? "right" : "left";
        await go(x(a));
        await tap("use");
        assert.equal((await snap()).p.mirror.step, i * 3 + 1);
        if (i === 3 || i === 7) await shot("mirror-call-" + i);
        const which = (i + (portrait ? 2 : mobile ? 1 : 0)) % 3;
        if (which === 0) await reopen(i * 3 + 1);
        if (i === 0 && !portrait) {
          await go(x(b));
          assert.equal((await snap()).p.mirror.step, 1);
          await tap("jump");
          await snap(13);
        } else {
          const gap = Math.abs(x(b) - x(a));
          await press(k, true);
          if (gap > 7) await until((v) => (x(b) - v.x) * dir < 6.7);
          await tap("jump");
          if (gap > 4) {
            await until((v) => (x(b) - v.x) * dir < 3.45);
            await tap("jump");
          }
          await until((v) => (x(b) - v.x) * dir < 0.36);
          await press(k, false);
          await snap(15);
        }
        assert.equal((await snap()).p.mirror.step, i * 3 + 2, "Landing " + i);
        if (which === 1) await reopen(i * 3 + 2);
        if (i === 0) {
          await until((v) => v.action === "Wait");
          await tap("use");
          assert.equal((await snap()).p.mirror.step, 2);
        }
        await until((v) => v.objective.startsWith("GOLD!"), 40);
        if (i === 5 || i === 11) await shot("mirror-sync-" + i);
        await tap("use");
        const result = await snap(2);
        assert.equal(result.p.mirror.step, i * 3 + 3);
        if (i === 11) {
          assert.equal(result.mode, "win");
          assert.match(await p.locator("#description").innerText(), /Lebo.*Solo/);
          await shot("mirror-win");
        }
        if (which === 2 || i === 11) await reopen(i * 3 + 3);
        console.log("Pair", i + 1, "complete");
      }
      const done = (await snap()).p.mirror;
      assert.equal(done.notes, 16777215);
      assert.equal(done.star, portrait);
      await tap("use");
      await snap(12);
      await shot("mirror-encore");
      await click("#pause");
      await click("#again");
      assert.equal((await snap(3)).action, "Echo");
      await click("#pause");
      await click("#mirror");
      assert((await snap()).p.backstage.active);
      await click("#pause");
      await click("#mirror");
      await open();
      assert.deepEqual((await snap()).p.mirror, done);
      assert.deepEqual(errors, []);
      console.log("PASS The Mirror Crew", mode, done);
      return;
    }
    if (process.env.BACKSTAGE_ONLY) {
      startingSave = previousSave(null);
      assert(startingSave?.spin?.moves.length === 15 && !startingSave.backstage);
      const prior = startingSave.spin;
      await open();
      await click("#pause");
      await click("#backstage");
      await click("#primary");
      await snap(3);
      await shot("backstage-echo");
      await p.waitForFunction(
        () => document.querySelector("#backstageSong").currentTime > 0,
        null,
        { polling: 100, timeout: 12000 },
      );
      if (!portrait) {
        await press("right", true);
        await snap(20);
        await press("right", false);
        assert.equal((await snap()).hp, 2);
        await tap("dash");
      }
      for (let leg = 0; leg < 7; leg++) {
        const from = [24, 42, 24, 6, 24, 42, 24][leg],
          dir = [1, -1, -1, 1, 1, -1, -1][leg],
          key = dir === 1 ? "right" : "left";
        const dist = (v) => dir * (v.x - from);
        assert.equal((await snap()).action, "Echo");
        await tap("use");
        await snap(7);
        await press(key, true);
        if (leg) {
          await until((v) => dist(v) > 1.58, 10);
          await tap("jump");
          await until((v) => dist(v) > 5.45, 14);
          await tap("jump");
        } else {
          await until((v) => dist(v) > 5.35, 18);
          await tap("jump");
        }
        await until((v) => dist(v) > 8.6, 25);
        await press(key, false);
        let v = await snap(15);
        console.log("Lift", leg, v.x, v.y, v.action, v.hp);
        assert.equal(v.action, "Pin");
        await tap("use");
        v = await snap(9);
        assert.equal(v.p.backstage.step, leg * 2 + 1);
        if ([0, 1, 3, 4, 6].includes(leg)) await shot("backstage-pin-" + leg);
        await open();
        assert.deepEqual((await snap()).p.backstage, v.p.backstage);
        if (leg === 4 && !portrait) {
          // Cross once too early, verify recovery at the pin, then jump normally.
          await press(key, true);
          await snap(13);
          await press(key, false);
          const retry = await snap(3);
          assert.equal(retry.hp, 2);
          assert.equal(retry.p.backstage.step, 9);
          assert(Math.abs(dist(retry) - 9) < 0.1);
        }
        await press(key, true);
        if (leg >= 2) {
          await until((v) => dist(v) > 9.78, 8);
          await tap("jump");
        }
        await until((v) => dist(v) > 17.5, 32);
        await press(key, false);
        v = await snap(5);
        if (leg >= 4) {
          if (leg === 4) {
            await until((w) => w.action === "Wait");
            await tap("use");
            assert.equal((await snap()).p.backstage.step, 9);
          }
          v = await until((w) => w.action === (leg === 6 ? "Open" : "Pull"), 40);
          if (leg === 6) await shot("backstage-gold");
        }
        assert.equal(
          v.action,
          ["Raise", "Lock", "Raise", "Lock", "Pull", "Pull", "Open"][leg],
        );
        await tap("use");
        v = await snap(12);
        assert.equal(v.p.backstage.step, leg * 2 + 2);
        if (leg === 6) {
          assert.equal(v.mode, "win");
          await shot("backstage-win");
        }
        await open();
        let w = await snap(5);
        assert.deepEqual(w.p.backstage, v.p.backstage);
        assert.deepEqual(w.p.spin, { ...prior, active: false });
        console.log("Reopened both checkpoints", leg + 1, w.p.backstage);
      }
      const done = (await snap()).p.backstage;
      assert.equal(done.notes, 2097151);
      assert.equal(done.star, portrait);
      await snap(12);
      await tap("use");
      await snap(1);
      await shot("backstage-bow");
      await click("#pause");
      await click("#again");
      assert.equal((await snap(3)).action, "Echo");
      await click("#pause");
      await click("#backstage");
      assert((await snap()).p.spin.active);
      await click("#pause");
      await click("#backstage");
      await open();
      assert.deepEqual((await snap()).p.backstage, done);
      assert.deepEqual(errors, []);
      console.log("PASS Backstage Double", mode, done);
      return;
    }
    if (process.env.SPIN_ONLY) {
      startingSave = previousSave(null);
      assert(startingSave?.hold?.step === 5 && !startingSave.spin);
      const prior = startingSave.hold;
      await open();
      await click("#pause");
      await click("#spin");
      await click("#primary");
      await snap(3);
      await shot("spin-neo");
      await p.waitForFunction(
        () => document.querySelector("#spinSong").currentTime > 0,
        null,
        { polling: 100, timeout: 15000 },
      );
      const get = async () => (await snap(0)).spinState;
      async function choose(tile) {
        const s = await get(),
          to = s.slots.indexOf(tile),
          from = s.slots.indexOf(s.selected);
        if (to === 1) await tap("jump");
        else
          for (let i = 0; i < Math.abs(to - from); i++)
            await tap(to < from ? "left" : "right");
        assert.equal((await get()).selected, tile);
      }
      if (!portrait) {
        await tap("use");
        assert.equal((await snap()).hp, 2);
        await tap("dash");
      }
      for (let n = 0; n < 15; n++) {
        await until((v) => !v.spinState.turning);
        if (n === 4 && !portrait) {
          await snap(128);
          assert.equal((await snap()).hp, 2);
          await tap("dash");
        }
        const s = await get();
        assert.equal(s.step, n);
        const tile = s.lead ? (s.last + (n % 2 ? 1 : 2)) % 3 : s.target;
        if (n === 2 || n === 7 || n === 13) await shot("spin-step-" + n);
        if (!fast && n === 0) {
          // Tap the visible triangle in the left rear corner of the player's floor.
          const pt = await p.evaluate(() => {
            const B = BABYLON,
              scene = B.Engine.LastCreatedScene,
              r = document.querySelector("canvas").getBoundingClientRect();
            scene.render();
            const v = B.Vector3.Project(
              new B.Vector3(-3.47 - (1.87 * Math.sqrt(3)) / 2, 0.08, 0.935),
              B.Matrix.Identity(),
              scene.getTransformMatrix(),
              new B.Viewport(0, 0, r.width, r.height),
            );
            return [r.left + v.x, r.top + v.y];
          });
          if (mobile) await p.touchscreen.tap(...pt);
          else await p.mouse.click(...pt);
          assert.equal((await get()).selected, 0, "direct tile selection");
        }
        await choose(tile);
        await tap("use");
        let v = await snap(1);
        assert.equal(v.p.spin.moves.length, n + 1);
        if (n === 5) {
          await snap(7);
          await shot("spin-turn");
        }
        if (n === 14) {
          assert.equal(v.mode, "win");
          await shot("spin-win");
        }
        if ([0, 3, 6, 10, 12, 14].includes(n)) {
          await open();
          const w = await snap();
          assert.deepEqual(w.p.spin, v.p.spin);
          assert.deepEqual(w.p.hold, { ...prior, active: false });
          console.log("Reopened", n + 1);
        }
      }
      const done = (await snap()).p.spin;
      assert.equal(done.notes, 32767);
      assert.equal(done.star, portrait);
      await choose(2);
      await tap("use");
      await shot("spin-practice");
      const soles = () =>
        p.evaluate(
          () =>
            BABYLON.Engine.LastCreatedScene.transformNodes.filter(
              (n) => n.name === "Floor Captain sole" && n.isEnabled(),
            ).length,
        );
      if (!fast) assert.equal(await soles(), 2, "both split soles earned");
      await click("#pause");
      await click("#again");
      await snap(3);
      assert.equal((await get()).step, 0);
      await click("#pause");
      await click("#spin");
      assert((await snap()).p.hold.active);
      if (!fast) assert.equal(await soles(), 2, "reward carries back to 4.2");
      await click("#pause");
      await click("#spin");
      await open();
      assert.deepEqual((await snap()).p.spin, done);
      assert.deepEqual(errors, []);
      console.log("PASS The Floor Is Yours", mode, done);
      return;
    }
    if (process.env.HOLD_ONLY) {
      startingSave = previousSave(null);
      assert(startingSave?.circle?.step === 4 && !startingSave.hold);
      const prior = startingSave.circle;
      await open();
      await click("#pause");
      await click("#hold");
      await snap(3);
      assert.equal((await snap()).action, "Echo");
      await tap("use");
      await snap(6);
      await shot("hold-echo");
      await p.waitForFunction(
        () => document.querySelector("#holdSong").currentTime > 0,
        null,
        { polling: 100, timeout: 12000 },
      );
      await open();
      assert.equal((await snap()).action, "Echo");
      if (!portrait) {
        await tap("use");
        await snap(130);
        assert.equal((await snap()).hp, 2);
        await tap("dash");
        await snap(2);
      }
      for (let step = 0; step < 5; step++) {
        const dir = step === 3 ? -1 : 1,
          key = dir === 1 ? "right" : "left",
          start = [3, 17, 31, 45, 31][step];
        let v = await snap();
        assert.equal(v.p.hold.step, step);
        assert.equal(v.action, "Echo");
        await tap("use");
        await press(key, true);
        if (step) {
          await until((v) => (v.x - start) * dir > 4.1);
          await tap("jump");
          if (step === 2 || step === 3) await shot("hold-boss-" + step);
          if (step === 4) {
            await snap(6);
            await tap("jump");
            await shot("hold-double");
          }
        }
        await until((v) => (v.x - start) * dir > 13.5, 35);
        await press(key, false);
        v = await snap(4);
        assert.equal(v.action, "Link", JSON.stringify(v));
        await tap("use");
        v = await snap(2);
        assert.equal(v.p.hold.step, step + 1);
        if (step === 4) {
          assert.equal(v.mode, "win");
          await shot("hold-win");
        }
        await open();
        const w = await snap();
        assert.deepEqual(w.p.hold, v.p.hold);
        assert.deepEqual(w.p.circle, { ...prior, active: false });
        console.log("Reopened link", step + 1, w.p.hold);
      }
      const done = (await snap()).p.hold;
      assert.equal(done.notes, 32767);
      assert.equal(done.star, portrait);
      await click("#pause");
      await click("#again");
      await snap(2);
      assert.equal((await snap()).action, "Echo");
      await click("#pause");
      await click("#hold");
      assert((await snap()).p.circle.active);
      await click("#pause");
      await click("#hold");
      await open();
      assert.deepEqual((await snap()).p.hold, done);
      assert.deepEqual(errors, []);
      console.log("PASS Hold That Step", mode);
      return;
    }
    if (process.env.CIRCLE_ONLY) {
      startingSave = previousSave(null);
      assert(
        startingSave?.finale?.step === 6 && !startingSave.circle,
        "Use an earned first-visit 3.5 save",
      );
      const prior = startingSave.finale;
      const checkpoint = async (step, cursor = 0) => {
        const v = await snap();
        assert.equal(v.p.circle.step, step);
        assert.equal(v.p.circle.cursor, cursor);
        await open();
        const w = await snap();
        assert.deepEqual(w.p.circle, v.p.circle);
        assert.deepEqual(w.p.finale, { ...prior, active: false });
        console.log("Reopened", step, cursor);
      };
      const ready = () => until((v) => v.action !== "Watch", 180);
      const dance = async (x) => {
        await go(x);
        assert.equal((await snap()).action, "Step");
        await tap("use");
      };
      await open();
      await click("#pause");
      await click("#circle");
      await snap(4);
      await go(4);
      await shot("circle-neo");
      await ready();
      await tap("dash");
      assert.equal((await snap()).action, "Watch");
      await ready();
      await p.waitForFunction(
        () =>
          !document.querySelector("#circleSong").paused &&
          document.querySelector("#circleSong").currentTime > 0,
        null,
        { polling: 100, timeout: 8000 },
      );
      if (mobile) await click("#mute");
      if (mode !== "portrait") {
        await dance(7);
        assert((await snap()).p.circle.miss);
      }
      await dance(4);
      await checkpoint(0, 1);
      await go(7);
      await tap("jump");
      await until((v) => v.on);
      await dance(7);
      await checkpoint(1);
      await go(12.3);
      await leap(16.5);
      await go(17);
      await leap(21);
      await go(25);
      await ready();
      await dance(31);
      await dance(25);
      await checkpoint(1, 2);
      await go(28);
      await tap("jump");
      await until((v) => v.on);
      await dance(28);
      await checkpoint(2);
      await go(33.3);
      await leap(37.4);
      await go(37.65);
      await press("right", true);
      await tap("jump");
      await snap(4);
      await tap("jump");
      await until((v) => v.x >= 42.15);
      await press("right", false);
      await until((v) => v.on);
      await go(43.6);
      await leap(47.2);
      await go(49);
      await shot("circle-captain");
      await ready();
      await dance(52);
      await dance(49);
      await dance(55);
      await checkpoint(2, 3);
      await dance(52);
      assert.equal((await snap()).action, "Hold");
      if (mode !== "portrait") {
        await tap("jump");
        await until((v) => v.on);
        assert.equal((await snap()).p.circle.cursor, 3);
        await dance(52);
      }
      await until((v) => v.p.circle.step === 3);
      await checkpoint(3);
      await tap("dash");
      await ready();
      await go(55);
      await tap("jump");
      await until((v) => v.on);
      for (const x of [55, 52, 49, 55, 49]) await dance(x);
      await shot("circle-freeze");
      await until((v) => v.mode === "win");
      await shot("circle-win");
      await checkpoint(4);
      const result = (await snap()).p.circle;
      assert.equal(result.star, mode === "portrait");
      assert.equal(result.notes, 32767);
      await click("#pause");
      await click("#again");
      assert.equal((await snap()).x, 1);
      await open();
      await click("#pause");
      await click("#circle");
      assert((await snap()).p.finale.active);
      await click("#pause");
      await click("#circle");
      assert.deepEqual((await snap()).p.circle, result);
      assert.deepEqual(errors, []);
      console.log("PASS Three Shapes", mode, result);
      return;
    }

    async function streets() {
      const drive = require("./orlando-street-driver.cjs");
      for (let leg = 0; leg < 3; leg++) {
        const start = (await snap()).run;
        assert.equal(start.j, leg);
        if (!leg) await shot("street-" + start.i);
        let dir = 0;
        async function steer(d) {
          if (dir === d) return;
          if (dir) await press(dir > 0 ? "right" : "left", false);
          if (d) await press(d > 0 ? "right" : "left", true);
          dir = d;
        }
        await drive({
          read: async () => (await snap(0)).run,
          step: async (d, j, pulse) => {
            await steer(d);
            for (const k of [
              ...(j ? ["jump"] : []),
              ...(pulse ? ["use"] : []),
            ]) {
              await press(k, true);
              await press(k, false);
            }
            return (await snap()).run;
          },
          onCheckpoint: async () => {
            if (leg) return;
            await steer(0);
            const before = await snap(0);
            await open();
            const after = await snap(0);
            assert.equal(after.run.mask, 1);
            assert.deepEqual(after.p.runs, before.p.runs);
          },
          onMelody: async () => {
            if (!leg) await shot("melody-" + start.i);
          },
        });
        await steer(0);
        const result = await snap(0);
        assert.equal(result.mode, "streetWin");
        assert.equal(result.p.runs.entries[start.i].done, leg + 1);
        console.log("PASS street", start.i + 1, leg + 1, mode);
        await click("#primary");
        await snap(3);
      }
      assert(!(await snap()).run);
    }
    if (
      process.env.ALEX_ONLY === "1" ||
      process.env.ALLEY_ONLY ||
      process.env.PAINT_ONLY ||
      voicesRoute ||
      process.env.QUIET_ONLY
    ) {
      const seed = {
        v: 1,
        met: true,
        pads: 3,
        arena: true,
        round: 3,
        shade: false,
        poster: false,
        clean: false,
        west: { bits: 3, stage: 4, poster: false, area: "west" },
        encore: { keys: 3, pin: true, active: false },
        market: { parked: 3, locks: 3, clean: false, active: false },
        roof: {
          left: 3,
          right: 2,
          linked: true,
          hinted: false,
          star: true,
          tuned: 6,
          live: true,
          active: true,
        },
      };

      if (voicesRoute || process.env.QUIET_ONLY) {
        seed.roof.active = false;
        seed.alex = {
          active: true,
          answered: 3,
          heard: 7,
          bots: 7,
          notes: 0,
          round: 2,
          live: true,
          alley: {
            active: false,
            vents: 3,
            round: 3,
            notes: 0,
            kicks: 3,
            shortcut: false,
            star: true,
          },
          paint: {
            active: true,
            tins: 3,
            raised: 3,
            locked: 3,
            notes: 0,
            hinted: false,
            patch: true,
            star: true,
          },
        };
        if (voicesRoute) {
          seed.alex.paint.active = false;
          seed.alex.quiet = {
            active: true,
            heard: 3,
            selected: true,
            round: 2,
            notes: 0,
            miss: false,
            solo: true,
            star: true,
          };
        }
        if (process.env.KICKOFF_ONLY || standsRoute) {
          seed.alex.quiet.active = false;
          seed.alex.voices = {
            active: true,
            masts: 3,
            round: 3,
            notes: 0,
            miss: false,
            live: true,
            star: true,
          };
        }
        if (standsRoute) {
          seed.alex.active = false;
          seed.mamelodi = {
            active: true,
            order: "GBP",
            round: 2,
            desk: true,
            notes: 0,
            miss: false,
            star: true,
          };
        }
        if (process.env.RELAY_ONLY || extraRoute) {
          seed.mamelodi.active = false;
          seed.stands = {
            active: true,
            step: 8,
            notes: 0,
            miss: false,
            star: true,
          };
          if (extraRoute) {
            seed.stands.active = false;
            seed.relay = {
              active: true,
              step: 6,
              notes: 0,
              miss: false,
              star: true,
            };
          }
        }
        if (typeof seed.relay !== "undefined" && finaleRoute) {
          seed.relay.active = false;
          seed.extra = {
            active: true,
            step: 6,
            notes: 0,
            miss: false,
            star: true,
          };
        }
        startingSave = previousSave(seed);
        await open();
        await click("#pause");
        if (finaleRoute) {
          const clean = !!process.env.FINALE_CONTINUOUS;
          await click("#finale");
          await snap(4);
          await shot("finale-start");
          const check = async (n) => {
            const v = await snap();
            assert.equal(v.p.finale.step, n);
            console.log("checkpoint", n, v.p.finale.notes);
            if (!clean) await open();
            assert.deepEqual((await snap()).p.finale, v.p.finale);
          };
          const jump = async (x) => {
            await go(x - 2.6);
            await leap(x + 2.4);
          };
          const slide = async (x) => {
            await go(x - 2.12);
            await tap("dash");
            await until((v) => !v.low);
          };
          const pass = async (x) => {
            await go(x - 1.35);
            await until((v) => v.giant.phase > 1.61 && v.giant.phase < 1.95);
            await go(x + 2.4);
          };
          const flag = async (x, i) => {
            // Cross without touching the action button, including after a reload.
            await go(x + 1.5);
            const v = await snap();
            assert(v.x > x && v.p.finale.step === i);
            if (i === 1) await shot("finale-flag");
            await check(i);
          };
          if (!clean) {
            for (let j = 0; j < 3; j++) {
              await press("right", true);
              await until((v) => v.hp === 2 - j, 50);
              if (j < 2)
                assert.match(
                  await p.locator("#speech").textContent(),
                  /Release the arrow/,
                );
              await press("right", false);
              // Re-press before the next frame to exercise short touch releases.
            }
            await click("#primary");
          }
          await jump(6);
          await slide(13);
          await go(18.1);
          await leap(23);
          await flag(28, 1);
          await slide(36);
          await pass(43);
          await go(48.4);
          await leap(53);
          await go(54);
          await leap(58);
          await flag(64, 2);
          await jump(72);
          await slide(79);
          await pass(86);
          await go(90.4);
          await shot("finale-lifts");
          await leap(95);
          await leap(100);
          await leap(105);
          await flag(110, 3);
          await go(121);
          await shot("finale-giant");
          for (const [i, seq] of [
            ["Jump", "Left", "Slide"],
            ["Right", "Slide", "Left", "Jump"],
            ["Jump", "Right", "Slide", "Left", "Jump"],
          ].entries()) {
            await tap("use");
            if (i === 1 && !clean) {
              await until((v) => v.hp === 2);
              assert.equal((await snap()).p.finale.step, 4);
              await tap("use");
            }
            for (const a of seq) {
              assert.equal((await snap()).giant.attack, a);
              if (a === "Left" || a === "Right") {
                await go(a === "Left" ? 118 : 124);
                if (i === 2 && a === "Right") await shot("finale-side");
              } else {
                await until((v) => v.giant.remaining <= 0.48);
                await tap(a === "Jump" ? "jump" : "dash");
              }
              await until((v) => v.giant.attack !== a);
            }
            await go(121);
            await until((v) => v.action === "Light" && v.ready);
            await tap("use");
            await check(i + 4);
          }
          const result = (await snap()).p.finale;
          assert.equal(result.notes, 32767);
          assert.equal(result.star, clean);
          assert.equal(result.miss, !clean);
          if (clean) await open();
          await shot("finale-win");
          await click("#pause");
          await click("#again");
          assert((await snap()).x < 3);
          await open();
          assert((await snap()).x > 115);
          await click("#pause");
          await click("#finale");
          assert((await snap()).p.extra.active);
          await click("#pause");
          // Replaying the previous mission must leave an earned finale accessible.
          await click("#again");
          await click("#pause");
          await click("#finale");
          assert((await snap()).p.finale.active);
          assert.deepEqual(errors, []);
          console.log("PASS Boots and Banners", mode, result);
          return;
        }
        if (extraRoute) {
          const clean = !!process.env.EXTRA_CONTINUOUS;
          await click("#extra");
          await snap(4);
          await shot("extra-start");
          const check = async (n) => {
            assert.equal((await snap()).p.extra.step, n);
            if (!clean) await open();
            assert.equal((await snap()).p.extra.step, n);
          };
          const jump = async (x) => {
            await go(x - 2.6);
            await leap(x + 2.4);
          };
          const slide = async (x) => {
            await go(x - 2.12);
            await tap("dash");
            assert((await snap()).low);
            await until((v) => !v.low);
          };
          const pass = async (x, i) => {
            await go(x - 1.4);
            await until(
              (v) =>
                v.trio.gate === "go" && (v.trio.phase + i * 2) % (8 - i) < 3.7,
              130,
            );
            if (!i) await shot("extra-go");
            await go(x + 2.4);
          };
          const punch = async (x, i) => {
            await go(x - 3.25);
            await leap(x);
            assert.equal((await snap()).action, "Punch");
            await shot("extra-booth" + i);
            await tap("use");
            await check(i);
          };
          if (!clean) {
            for (let j = 0; j < 3; j++) {
              await press("right", true);
              await until((v) => v.hp === 2 - j, 50);
              await press("right", false);
              await snap(2);
            }
            await click("#primary");
            assert((await snap()).p.extra.miss);
          }
          await jump(6);
          await pass(13, 0);
          await punch(24, 1);
          await slide(33);
          await pass(41, 1);
          await jump(47);
          await punch(54, 2);
          await jump(62);
          await slide(68);
          await pass(74, 2);
          await slide(80);
          await punch(86, 3);
          await jump(93);
          await go(101);
          for (let [j, keys] of [
            ["jump", "use", "dash"],
            ["dash", "jump", "dash", "use"],
            ["use", "jump", "dash", "jump", "use"],
          ].entries()) {
            assert.equal((await snap()).action, "Start");
            await tap("use");
            assert((await snap()).trio.performing);
            if (j === 1 && !clean) {
              await tap("jump");
              assert.equal((await snap()).hp, 2);
              await tap("use");
            }
            await shot("extra-trio" + (j + 1));
            for (const key of keys) await tap(key);
            await check(j + 4);
          }
          const result = (await snap()).p.extra;
          assert.equal(result.notes, 32767);
          assert.equal(result.star, clean);
          assert.equal(result.miss, !clean);
          if (clean) await open();
          await shot("extra-win");
          await click("#pause");
          await click("#again");
          assert((await snap()).x < 3);
          await open();
          assert((await snap()).x > 99);
          await click("#pause");
          await click("#extra");
          assert((await snap()).p.relay.active);
          await click("#pause");
          await click("#extra");
          assert((await snap()).p.extra.active);
          assert.deepEqual(errors, []);
          console.log(
            "PASS Extra Time",
            mode,
            clean ? "continuous clean run" : "retry and every checkpoint",
            result,
          );
          return;
        }
        if (process.env.RELAY_ONLY) {
          await click("#relay");
          await snap(4);
          await shot("relay-start");
          const clean = !!process.env.RELAY_CONTINUOUS;
          async function checkpoint(step, action) {
            if (action === "Crown")
              await until((v) => v.action === "Crown", 65);
            const v = await snap();
            assert.equal(
              v.action,
              action,
              JSON.stringify([v.x, v.y, v.objective]),
            );
            await tap("use");
            assert.equal((await snap()).p.relay.step, step);
            if (!clean) await open();
            assert.equal((await snap()).p.relay.step, step);
          }
          async function cross(x, end) {
            await go(x - 1.25);
            await until((v) => v.signal === "lit" && v.window > 1, 110);
            if (end === 22) await shot("relay-arrow");
            await go(end - 3.2);
            await leap(end);
            await shot("relay-stage-" + end);
            await checkpoint(end === 22 ? 1 : end === 48 ? 2 : 3, "Record");
          }
          async function slide(x) {
            await go(x - 2.12);
            await tap("dash");
            assert((await snap()).low);
            await until((v) => !v.low);
          }
          if (!clean) {
            for (let i = 0; i < 3; i++) {
              await press("right", true);
              await until((v) => v.hp === 2 - i, 50);
              await press("right", false);
              await snap(2);
            }
            await click("#primary");
            assert((await snap()).p.relay.miss);
          }
          await go(3.4);
          await leap(8.5);
          await shot("relay-lights");
          await cross(12, 22);
          await slide(32);
          await cross(38, 48);
          await go(54.4);
          await leap(59.4);
          await slide(63);
          await shot("relay-star");
          await cross(68, 76);
          await go(84);
          await checkpoint(4, "Raise");
          await go(87.7);
          await leap(90.5);
          await leap(94);
          await shot("relay-king");
          await leap(99);
          await checkpoint(5, "Crown");
          await go(100.6);
          await leap(104.3);
          await leap(108);
          await shot("relay-high");
          await leap(113);
          await checkpoint(6, "Crown");
          const result = (await snap()).p.relay;
          assert.equal(result.notes, 32767);
          assert.equal(result.star, clean);
          assert.equal(result.miss, !clean);
          if (clean) await open();
          await shot("relay-win");
          await click("#pause");
          await click("#again");
          assert((await snap()).x < 3);
          await open();
          assert((await snap()).x > 110);
          await click("#pause");
          await click("#relay");
          assert((await snap()).p.stands.active);
          await click("#pause");
          await click("#relay");
          assert((await snap()).p.relay.active);
          assert.deepEqual(errors, []);
          console.log(
            "PASS Floodlight Relay",
            mode,
            clean ? "continuous clean run" : "retry and every checkpoint",
            result,
          );
          return;
        }

        if (voicesRoute) {
          if (standsRoute) {
            const previous = (await snap()).p.mamelodi;
            assert(
              previous.desk,
              "The lighting desk must be earned before 3.2",
            );
            await click("#stands");
            await snap(4);
            await shot("stands-start");
            const continuous = !!process.env.STANDS_CONTINUOUS;
            async function resume(step) {
              if (!continuous || step === 8) await open();
              const v = await snap();
              assert.equal(v.under.step, step);
              // A retry run legitimately has no clean star. Preserve every earned field.
              assert.deepEqual(v.p.mamelodi, { ...previous, active: false });
            }
            async function slide(x, step, photo) {
              await go(x - 3);
              await until((v) => v.under.open);
              await tap("dash");
              await until((v) => v.under.slide && v.x > x - 0.46, 10);
              if (photo) await shot(photo);
              await until((v) => v.under.step === step, 14);
              await resume(step);
            }
            await slide(9, 1, "stands-slide");
            await go(17.5);
            await leap(22.4);
            await slide(28, 2);
            if (!continuous) {
              for (let i = 0; i < 3; i++) {
                await press("right", true);
                await until((v) => v.hp === 2 - i, 60);
                await press("right", false);
                await snap(2);
              }
              assert.equal((await snap()).mode, "retry");
              await click("#primary");
              assert.equal((await snap()).under.step, 2);
            }
            await go(35);
            await leap(40);
            await go(42);
            await leap(45);
            assert.equal((await snap()).action, "Power");
            await tap("use");
            await shot("stands-west");
            await resume(3);
            await go(47.5);
            await leap(53);
            await slide(56, 4);
            await go(63);
            await leap(68);
            await go(71);
            await press("right", true);
            await tap("jump");
            await snap(3);
            await tap("jump");
            await until((v) => v.x >= 73.7);
            await press("right", false);
            await until((v) => v.on);
            assert.equal((await snap()).action, "Power");
            await tap("use");
            await resume(5);
            await click("#mute");
            await go(76.5);
            await shot("stands-kit");
            await leap(83);
            await slide(86, 6);
            await shot("stands-boss");
            await go(89.5);
            await leap(95);
            await slide(98, 7, "stands-final-slide");
            await press("right", true);
            await until((v) => v.x >= 105.5 || v.mode === "win");
            await press("right", false);
            await until((v) => v.mode === "win");
            await resume(8);
            const end = await snap();
            assert.equal(end.p.stands.notes, 32767);
            assert.equal(end.p.stands.miss, !continuous);
            assert.equal(end.p.stands.star, continuous);
            await shot("stands-win");
            await click("#pause");
            await click("#again");
            assert.equal((await snap()).under.step, 0);
            await resume(8);
            await click("#pause");
            await click("#stands");
            assert((await snap()).p.mamelodi.active);
            await click("#pause");
            await click("#stands");
            assert.equal((await snap()).under.step, 8);
            assert.deepEqual(errors, []);
            console.log(
              "PASS Under the Stands",
              mode,
              continuous
                ? "continuous clean run"
                : "retry and every checkpoint",
            );
            return;
          }
          if (process.env.KICKOFF_ONLY) {
            await click("#kickoff");
            await snap(4);
            await shot("kickoff-start");
            const clean = !!process.env.KICKOFF_CONTINUOUS;
            async function longJump(from, to) {
              await go(from);
              await press("right", true);
              await snap();
              await tap("jump");
              await snap(7);
              await tap("jump");
              await until((v) => v.x >= to - 0.42, 23);
              await press("right", false);
              await until((v) => v.on, 25);
            }
            if (clean) await longJump(5.4, 13);
            else {
              await go(11.8);
              await until((v) => v.hp < 3 && v.x < 3);
              // Stay in the path of the ball to exercise actual retry controls.
              await press("right", true);
              await until((v) => v.mode === "retry", 125);
              await press("right", false);
              await click("#primary");
              assert.equal((await snap()).hp, 3);
              await open();
              assert((await snap()).p.mamelodi.miss);
              await go(9);
              await leap(14);
            }
            await go(15.6);
            await shot("kickoff-hurdle");
            await leap(20.6);
            await leap(24);
            assert.equal((await snap()).action, "Raise");
            await tap("use");
            if (!clean) await open();
            assert.equal((await snap()).p.mamelodi.order, "G");
            if (clean) {
              await go(34.6);
              await leap(39.6);
            } else await go(39);
            await until((v) => v.kick.cart < 41);
            await leap(43);
            await until((v) => v.kick.cart > 43);
            await leap(49);
            await press("right", true);
            await tap("jump");
            await snap(3);
            await tap("jump");
            await until((v) => v.x > 53.6);
            await press("right", false);
            await until((v) => v.on);
            await tap("use");
            if (!clean) await open();
            assert.equal((await snap()).p.mamelodi.order, "GB");
            if (clean) await longJump(65.8, 75);
            else {
              await go(70);
              await leap(75);
            }
            await go(76);
            await leap(81);
            await go(84.6);
            await press("right", true);
            await tap("jump");
            await snap(2);
            await tap("jump");
            await until((v) => v.on && v.y > 4, 25);
            await press("right", false);
            await shot("kickoff-wall");
            await tap("use");
            if (!clean) await open();
            assert.equal((await snap()).p.mamelodi.order, "GBP");
            for (let i = 0; i < 2; i++) {
              await go(i ? 94 : 106);
              await until((v) => v.phase === "lock" && v.kick.behind, 125);
              if (!i) {
                await click("#mute");
                assert(!(await snap()).audio);
                await shot("kickoff-hawk");
              }
              const toward = i ? "right" : "left";
              await press(toward, true);
              let moving = true,
                jumped = false;
              for (let frame = 0; frame < 60; frame++) {
                const v = await snap();
                if (moving && (i ? v.x >= 105.6 : v.x <= 94.4)) {
                  await press(toward, false);
                  moving = false;
                }
                if (
                  !jumped &&
                  v.kick.wave !== null &&
                  Math.abs(v.kick.wave - v.x) < 3.55
                ) {
                  await tap("jump");
                  jumped = true;
                  assert((await snap()).y > 0, "Jump still works after mute");
                  await shot("kickoff-ripple-" + i);
                }
                if (v.action === "Raise" && v.on) break;
              }
              assert(jumped && !moving);
              assert.equal((await snap()).action, "Raise");
              await tap("use");
              if (!clean) await open();
              assert.equal((await snap()).p.mamelodi.round, i + 1);
            }
            await go(115);
            await tap("use");
            assert.equal((await snap()).mode, "win");
            await open();
            assert.equal((await snap()).p.mamelodi.notes, 32767);
            if (clean)
              assert(
                (await snap()).p.mamelodi.star,
                "uninterrupted clean sheet",
              );
            assert((await snap()).p.mamelodi.desk);
            await shot("kickoff-desk");
            await click("#pause");
            await click("#again");
            assert((await snap()).x < 3);
            await open();
            assert((await snap()).x > 110);
            await click("#pause");
            await click("#kickoff");
            assert((await snap()).voices.won);
            await click("#pause");
            await click("#kickoff");
            assert((await snap()).p.mamelodi.desk);
            assert.deepEqual(errors, []);
            console.log(
              "PASS kickoff",
              mode,
              clean ? "continuous clean sheet" : "retry and every checkpoint",
            );
            return;
          }
          await click("#voices");
          await snap(4);
          await shot("voices-start");
          const land = () => until((v) => v.on, 60);
          for (let i = 0; i < 3; i++) {
            const x = i * 30;
            await go(x + 7);
            await tap("jump");
            await land();
            await go(x + 8);
            await leap(x + 12);
            await leap(x + 17);
            await go(x + 24);
            await tap("jump");
            if (i) {
              await snap(4);
              await tap("jump");
            }
            await land();
            await shot("voices-relay-" + i);
            await tap("use");
            assert.equal((await snap()).p.alex.voices.masts, i + 1);
            await open();
          }
          assert.equal((await snap()).p.alex.voices.notes, 32767);
          await shot("voices-fan");
          await tap("use");
          await snap(96);
          assert((await snap()).p.alex.voices.miss);
          for (let i = 0; i < 3; i++) {
            let back = i === 1,
              k = back ? "left" : "right";
            await tap("use");
            await go(back ? 102.5 : 97.5);
            await press(k, true);
            await tap("jump");
            await snap(3);
            if (i === 2) await tap("jump");
            await until((v) => v.voices.tagged, 20);
            await shot("voices-ring-" + i);
            await until((v) => (back ? v.x < 94.5 : v.x > 105.5), 35);
            await press(k, false);
            await land();
            await tap("use");
            assert.equal((await snap()).p.alex.voices.round, i + 1);
            await open();
            assert.equal((await snap()).p.alex.voices.round, i + 1);
          }
          await go(115);
          await tap("use");
          assert((await snap()).voices.won);
          await shot("voices-win");
          await click("#again");
          assert(!(await snap()).voices.won);
          await open();
          assert((await snap()).voices.won);
          await shot("voices-live");
          await click("#pause");
          await click("#voices");
          assert((await snap()).quiet.won);
          await click("#pause");
          await click("#voices");
          assert((await snap()).voices.won);
          assert.deepEqual(errors, []);
          console.log("PASS voices", mode);
          return;
        }
        await click("#quiet");
        await snap(3);
        await shot("quiet-start");
        const land = () => until((v) => v.on, 45);
        async function up(twice = false) {
          await tap("jump");
          if (twice) {
            await snap(4);
            await tap("jump");
          }
          await land();
        }
        for (let i = 0; i < 3; i++) {
          const x = i * 30;
          await go(x + 7);
          await up();
          await go(x + 8);
          await leap(x + 12);
          await leap(x + 17);
          await go(x + 24);
          await up(i > 0);
          await until((v) => v.action === "Wait");
          await tap("use");
          assert.equal((await snap()).p.alex.quiet.heard, i);
          await until((v) => v.action === "Ask");
          await tap("use");
          await snap(5);
          await shot("quiet-band-" + i);
          assert.equal((await snap()).p.alex.quiet.heard, i + 1);
          if (i === 1) await tap("use");
          await open();
          assert.equal((await snap()).quiet.street, i + 1);
        }
        assert.equal((await snap()).p.alex.quiet.notes, 32767);
        await shot("quiet-choice");
        await go(106);
        await tap("use");
        await open();
        assert((await snap()).p.alex.quiet.selected);
        // A noisy attempt must break the lure. Recover without resetting the saved solo choice.
        await tap("use");
        await go(99.64);
        assert((await snap()).quiet.alert);
        const caught = await until((v) => v.hp === 2);
        assert.equal(caught.x, 94);
        assert.equal(caught.action, "Ring");
        for (let i = 0; i < 2; i++) {
          const dir = i ? "left" : "right";
          await tap("use");
          const armed = await snap();
          assert(armed.quiet.lure > 0, JSON.stringify(armed));
          await go(i ? 102.35 : 98.45);
          await press(dir, true);
          await tap("jump");
          await snap(3);
          await shot("quiet-chase-" + i);
          await tap("jump");
          await until((v) => (i ? v.x < 94.38 : v.x > 105.62), 35);
          await press(dir, false);
          await land();
          await tap("use");
          assert.equal((await snap()).p.alex.quiet.round, i + 1);
          await open();
          assert.equal((await snap()).p.alex.quiet.round, i + 1);
        }
        await go(115);
        await shot("quiet-lift");
        await tap("use");
        assert((await snap()).p.alex.quiet.star);
        await shot("quiet-win");
        await click("#again");
        assert(!(await snap()).quiet.won);
        await open();
        assert((await snap()).quiet.won);
        await click("#pause");
        await click("#quiet");
        assert((await snap()).paint.won);
        await click("#pause");
        await click("#quiet");
        assert((await snap()).quiet.won);
        assert.deepEqual(errors, []);
        console.log("PASS quiet", mode);
        return;
      }
      if (process.env.PAINT_ONLY) {
        seed.roof.active = false;
        seed.alex = {
          active: true,
          answered: 3,
          heard: 7,
          bots: 7,
          notes: 0,
          round: 2,
          live: true,
          alley: {
            active: true,
            vents: 3,
            round: 3,
            notes: 0,
            kicks: 3,
            shortcut: false,
            star: true,
          },
        };
        startingSave = previousSave(seed);
        await open();
        await click("#pause");
        await click("#paint");
        await snap(3);
        await shot("paint-start");
        const land = () => until((v) => v.on, 45);
        async function up(twice = false) {
          await tap("jump");
          if (twice) {
            await snap(4);
            await tap("jump");
          }
          await land();
        }
        for (let i = 0; i < 3; i++) {
          let x = i * 30;
          await go(x + 7);
          await up();
          await go(x + 8);
          await leap(x + 12);
          if (i === 0) await shot("paint-scaffold");
          await leap(x + 16.35);
          await tap("use");
          await go(x + 21.65);
          if (i === 2) {
            await press("right", true);
            await tap("jump");
            await snap(4);
            assert((await snap()).paint.wall);
            await tap("jump");
            await snap(5);
            await tap("jump");
            await until((v) => v.x >= 83.6);
            await press("right", false);
            await land();
          } else {
            await go(x + 24);
            await up(i === 1);
          }
          let v = await snap();
          console.log("tin", i, v.x, v.y, v.hp, v.p.alex.paint);
          await shot("paint-tin-" + i);
          await tap("use");
          assert.equal((await snap()).p.alex.paint.tins, i + 1);
          await open();
          assert.equal((await snap()).p.alex.paint.tins, i + 1);
        }
        assert.equal((await snap()).p.alex.paint.notes, 32767);
        assert.equal((await snap()).paint.pad, 1);
        await shot("paint-mural");
        async function pad(k) {
          await go(95 + 5 * k);
          await up(true);
          assert.equal((await snap()).paint.pad, k);
        }
        await pad(0);
        await tap("use");
        assert.equal((await snap()).p.alex.paint.raised, 0);
        for (let [i, k] of [2, 0, 1].entries()) {
          await pad(k);
          await tap("use");
          await open();
          assert.equal((await snap()).p.alex.paint.raised, i + 1);
        }
        for (let [i, k] of [1, 2, 0].entries()) {
          assert.equal((await snap()).paint.pad, 1);
          await pad(k);
          await until((v) => v.open);
          await shot("paint-spinner-" + i);
          await tap("use");
          assert.equal((await snap()).p.alex.paint.locked, i + 1);
          await open();
        }
        await go(112);
        await shot("paint-arch");
        await press("right", true);
        await until((v) => v.paint.won);
        await press("right", false);
        assert((await snap()).p.alex.paint.star);
        await shot("paint-win");
        await click("#again");
        assert(!(await snap()).paint.won);
        await open();
        assert((await snap()).paint.won);
        await click("#pause");
        await click("#paint");
        assert((await snap()).alley.won);
        await click("#pause");
        await click("#paint");
        assert((await snap()).paint.won);
        assert.deepEqual(errors, []);
        console.log("PASS paint", mode);
        return;
      }
      if (process.env.ALLEY_ONLY) {
        seed.roof.active = false;
        seed.alex = {
          active: true,
          answered: 3,
          heard: 7,
          bots: 7,
          notes: 0,
          round: 2,
          live: true,
        };
        startingSave = previousSave(seed);
        await open();
        await click("#pause");
        await click("#alley");
        await snap(3);
        await shot("alley-start");
        const grounded = () => until((v) => v.on, 35);
        for (let i = 0; i < 3; i++) {
          const x = i * 32;
          await go(x + 7.65);
          await press("right", true);
          await tap("jump");
          await snap(4);
          assert((await snap()).alley.wall);
          await tap("jump");
          await snap(5);
          await tap("jump");
          await until((v) => v.x >= x + 9.4, 20);
          await press("right", false);
          await grounded();
          assert((await snap()).y >= 5);
          await go(x + 11.65);
          await leap(x + 16.5);
          await shot("alley-roof-" + i);
          await go(x + 18.5);
          await leap(x + 23.5);
          if (i === 2) {
            assert((await snap()).alley.over);
            await tap("use");
            await snap(12);
          }
          await go(x + 26);
          await grounded();
          await snap(2);
          await go(x + 29);
          await grounded();
          await tap("use");
          assert.equal((await snap()).p.alex.alley.vents, i + 1);
          await open();
          assert.equal((await snap()).p.alex.alley.vents, i + 1);
        }
        assert((await snap()).p.alex.alley.shortcut);
        assert.equal((await snap()).p.alex.alley.notes, 32767);
        for (let k = 0; k < 3; k++) {
          if (k < 2) await until((v) => v.alley.open);
          let x = [102, 112, 107][k];
          await go(x);
          await tap("jump");
          await snap(4);
          await tap("jump");
          await grounded();
          await until((v) => v.alley.open);
          await shot("alley-echo-" + k);
          await tap("use");
          assert.equal((await snap()).p.alex.alley.round, k + 1);
          if (k < 2) await open();
        }
        assert.equal((await snap()).mode, "win");
        assert((await snap()).p.alex.alley.star);
        await shot("alley-win");
        await click("#again");
        await snap(2);
        assert(!(await snap()).alley.won);
        await tap("use");
        assert((await snap()).x > 96);
        await open();
        assert((await snap()).alley.won);
        await click("#pause");
        await click("#alley");
        assert(!(await snap()).alley);
        await click("#pause");
        await click("#alley");
        assert((await snap()).alley.won);
        assert.deepEqual(errors, []);
        console.log("PASS alley", mode);
        return;
      }
      startingSave = previousSave(seed);
      await open();
      await click("#pause");
      const beforeAlex = (await snap()).p;
      assert(
        beforeAlex.roof.live && !beforeAlex.alex,
        "First visit must work without an Alexandra save",
      );
      await click("#alex");
      assert(
        (await snap()).p.alex?.active,
        "Orlando must open Alexandra on the first visit",
      );
      await open();
      const arrival = await snap(4);
      assert(
        arrival.alex && arrival.p.roof.live,
        "Reopen in Alexandra with Orlando still complete",
      );
      await shot("alex-arrival");
      let dir = 0;
      async function steer(d) {
        if (dir === d) return;
        if (dir) await press(dir > 0 ? "right" : "left", false);
        if (d) await press(d > 0 ? "right" : "left", true);
        dir = d;
      }
      async function reach(x, jump = false) {
        for (let n = 0; n < 90; n++) {
          let s = await snap(0),
            dx = x - s.x;
          if (s.mode !== "play")
            throw Error("Stopped at " + s.x + " " + s.mode);
          if (Math.abs(dx) < 0.39 && s.on && (!jump || n)) {
            await steer(0);
            return snap(2);
          }
          await steer(Math.abs(dx) < 0.22 ? 0 : Math.sign(dx));
          if (jump && (n === 0 || n === 5)) await tap("jump");
          else await snap();
        }
        throw Error(
          "Missed landing " + x + " " + JSON.stringify(await snap(0)),
        );
      }
      const action = () => tap("use");
      for (let i = 0; i < 3; i++) {
        const x = i * 32;
        await reach(x + 2);
        await action();
        await click("#listen");
        await snap(2);
        await reach(x + 5.45);
        for (let n = 0; n < 95; n++) {
          let s = await snap();
          if (s.p.alex.bots & (1 << i)) break;
          if (!s.alex.closed && s.action === "Pulse") await action();
        }
        assert((await snap()).p.alex.bots & (1 << i), "bot " + i);
        await reach(x + 9.55);
        await reach(x + 15, true);
        await reach(x + 20, true);
        if (i === 0) {
          await action();
          assert.equal((await snap()).p.alex.answered, 0);
          await shot("alex-windows");
        }
        for (let k of [[24], [24, 20], [28, 20, 24]][i]) {
          await reach(x + k);
          await action();
        }
        assert.equal((await snap()).p.alex.answered, i + 1);
        await open();
        assert.equal((await snap()).p.alex.answered, i + 1);
        console.log("PASS reply and reopen", i + 1);
      }
      await action();
      await snap(157);
      assert.equal((await snap()).hp, 2);
      for (let i = 0; i < 2; i++) {
        await reach(98);
        await action();
        if (i === 1) await reach(105, true);
        for (let x of [
          [101, 111],
          [111, 106, 101],
        ][i]) {
          if (Math.abs((await snap()).x - x) > 7) await reach(106, true);
          await reach(x, true);
          if (x === 106 || (i === 0 && x === 101)) await shot("alex-boss-" + i);
          await action();
        }
        assert.equal((await snap()).p.alex.round, i + 1);
        await open();
        assert.equal((await snap()).p.alex.round, i + 1);
        console.log("PASS Shutter Snap round", i + 1);
      }
      await reach(115);
      await shot("alex-zee");
      await action();
      assert.equal((await snap()).mode, "win");
      await open();
      assert((await snap()).p.alex.live);
      await click("#pause");
      await click("#again");
      assert.equal((await snap()).p.alex.live, true);
      await open();
      assert((await snap()).p.alex.live);
      await click("#pause");
      await click("#alex");
      await open();
      assert((await snap()).p.roof.active);
      await click("#pause");
      await click("#alex");
      await open();
      assert((await snap()).p.alex.live);
      assert.deepEqual(errors, []);
      console.log("PASS Alexandra, duet, replay protection and return", mode);
      return;
    }
    async function broadcast() {
      await click("#pause");
      await click("#roof");
      await streets();
      assert((await snap()).p.roof.active);
      await p.waitForFunction(
        () =>
          !document.querySelector("#roofSong").paused &&
          document.querySelector("#roofSong").currentTime > 0 &&
          document.querySelector("#marketSong").paused,
        null,
        { polling: 100 },
      );
      await click("#mute");
      assert(await p.locator("#roofSong").evaluate((a) => a.paused));
      await click("#mute");
      await shot("aerial");
      await tap("use");
      await open();
      assert.equal((await snap()).p.roof.left, 1);
      await go(-4.6);
      await tap("use");
      await tap("use");
      await go(4.6);
      await tap("use");
      await tap("use");
      await go(0);
      await snap(7);
      await shot("linked");
      await tap("use");
      assert((await snap()).p.roof.star);
      await open();
      assert((await snap()).p.roof.linked);
      console.log(
        "PASS market travel, audio, partial aerial resume, beam link and star",
      );
      await go(0);
      await until((v) => v.mode === "retry", 350);
      await click("#primary");
      assert.equal((await snap()).hp, 3);
      console.log("PASS three missed sweeps and retry");
      for (let i = 0; i < 3; i++) {
        await go(i === 1 ? 4.6 : -4.6);
        await until((v) => v.sweeping, 110);
        if (!i) {
          await snap(6);
          await shot("storm");
        }
        await until((v) => v.clear, 50);
        await go(i === 1 ? -4.6 : 4.6);
        for (let j = 0; j <= i; j++) {
          assert.match((await snap()).action, /Tune/);
          await tap("use");
          if (i === 1 && j === 0) {
            await open();
            assert.equal((await snap()).p.roof.tuned, 2);
            await until((v) => v.clear, 110);
            await go(-4.6);
          }
        }
        await open();
        assert.equal((await snap()).p.roof.tuned, [1, 3, 6][i]);
        console.log("PASS restored tuning round", i + 1);
      }
      await go(0);
      await tap("use");
      assert.equal((await snap()).mode, "win");
      await shot("broadcast-win");
      await open();
      assert((await snap()).p.roof.live);
      await shot("on-air");
      await go(-4.6);
      await tap("use");
      assert.equal((await snap()).action, "Leave studio");
      await go(0);
      assert.equal((await snap()).action, "Play bass");
      await tap("use");
      assert.equal((await snap()).action, "Stop bass");
      await go(4.6);
      assert.equal((await snap()).action, "Play keys");
      await tap("use");
      assert.equal((await snap()).action, "Stop keys");
      await go(-4.6);
      await tap("use");
      await go(4.6);
      await tap("use");
      await click("#pause");
      await click("#hint");
      assert.match((await snap()).objective, /Turn 3 more/);
      await open();
      assert((await snap()).p.roof.live);
      await click("#pause");
      await click("#travel");
      assert((await snap()).market);
      await open();
      assert((await snap()).p.market.active);
      await click("#pause");
      await click("#roof");
      assert((await snap()).p.roof.live);
      assert.deepEqual(errors, []);
      console.log(
        "PASS broadcast, studio, replay, hint, victory retained and return",
        mode,
      );
    }
    if (process.env.ORLANDO_ROOF_ONLY === "1") {
      const legacy = {
        v: 1,
        met: true,
        pads: 3,
        arena: true,
        round: 3,
        shade: false,
        poster: false,
        clean: true,
        west: { bits: 3, stage: 4, poster: false, area: "west" },
        encore: { keys: 3, pin: true, active: false },
        market: { parked: 3, locks: 3, clean: false, active: true },
      };
      await ctx.addInitScript((p) => {
        const k = "wga.kasi2.orlando-east.v1";
        if (!localStorage.getItem(k))
          localStorage.setItem(k, JSON.stringify(p));
      }, legacy);
      await open();
      await broadcast();
      return;
    }

    await open();
    await streets();
    await shot("arrival");
    await tap("use");
    assert((await snap()).p.met);
    await go(4);
    assert.equal((await snap()).p.pads, 1);
    await go(7);
    await tap("use");
    await tap("jump");
    await until((v) => v.p.poster);
    await until((v) => v.on);
    await go(9.2);
    await leap(12);
    assert.equal((await snap()).p.pads, 2);
    console.log("PASS talk, first two checks, awning and poster");
    await open();
    assert.equal((await snap()).p.pads, 2);
    await go(15.65);
    await tap("use");
    await until((v) => v.lift > 1.55 && v.on);
    await leap(20);
    assert.equal((await snap()).p.pads, 3);
    await press("right", true);
    await until((v) => v.p.arena, 22);
    assert.equal((await snap(4)).x, 28, "held run stops at stage entry");
    await press("right", false);
    await open();
    assert((await snap()).p.arena, "flag checkpoint survives reopening");
    await snap(6);
    await shot("boss");
    console.log("PASS reopen, lift and stage", await snap());
    await until((v) => v.mode === "retry", 180);
    await click("#primary");
    assert.equal((await snap()).hp, 3);
    console.log("PASS loss and retry");
    for (let i = 0; i < 3; i++) {
      let target = [29, 31.3, 33.6][i];
      await go(target);
      for (let j = 0; j < (i === 2 ? 2 : 1); j++) {
        await until((v) => v.objective.startsWith("Jump now"));
        assert.match(await p.locator("#cue").innerText(), /Jump now/);
        await tap("jump");
        if (i === 1) {
          await snap(3);
          await shot("action");
        }
        await until((v) => v.on);
      }
      await until((v) => v.p.round === i + 1);
      console.log("PASS channel", i + 1);
      if (i === 0) {
        await open();
        assert.equal((await snap()).p.round, 1);
      }
    }
    await shot("win");
    assert.equal((await snap()).mode, "win");
    await open();
    let s = await snap(5);
    assert.equal(s.p.round, 3);
    assert(s.p.poster);
    assert(s.audio && s.time > 0);
    // Starting an encore must not relock the workshop.
    await go(24);
    await tap("use");
    assert.equal((await snap()).p.round, 3);
    await open();
    assert.equal((await snap()).p.round, 3);
    await go(39);
    await tap("use");

    await streets();
    assert((await snap()).west);
    await shot("workshop");
    if (process.env.ORLANDO_FIRST_MISSION_ONLY === "1") {
      assert.deepEqual(errors, []);
      console.log("PASS flag, reopen, jump cues and workshop", mode);
      return;
    }
    assert(
      await p.evaluate(
        () =>
          document.querySelector("#song").paused &&
          !document.querySelector("#crossingSong").paused,
      ),
    );
    await go(3);
    await tap("use");
    assert.equal((await snap()).p.west.bits, 1);
    await open();
    assert.equal((await snap()).p.west.bits, 1);
    await go(4.6);
    await leap(7);
    await tap("use");
    assert.equal((await snap()).p.west.bits, 3);
    console.log("PASS workshop switches and reopen");
    async function dash(k, coast = false) {
      await press(k, true);
      await tap("jump");
      await snap(3);
      await tap("dash");
      assert((await snap()).spent, "dash did not fire");
      if (coast) await press(k, false);
      const v = await until((v) => v.on || v.mode === "retry", 25);
      if (!coast) await press(k, false);
      return v;
    }
    await go(7.4);
    await dash("left", true);
    await go(1);
    await tap("use");
    assert((await snap()).p.west.poster, "balcony poster");
    await open();
    assert((await snap()).p.west.poster);
    // Miss the crossing deliberately and exhaust the hearts.
    for (let i = 0; i < 3; i++) {
      await go(10.4);
      await press("right", true);
      await until((v) => v.hp === 2 - i, 28);
      await press("right", false);
    }
    assert.equal((await snap()).mode, "retry");
    await click("#primary");
    await go(10.42);
    await shot("crossing");
    await dash("right");
    assert.equal((await snap()).p.west.stage, 1);
    console.log("PASS poster, falls, retry and West crossing");
    await open();
    assert.equal((await snap()).p.west.stage, 1);
    await shot("rail");
    await go(21.5);
    await until((v) => v.phase > 0.67 && v.phase < 0.72);
    await press("right", true);
    await tap("jump");
    await snap(3);
    await tap("dash");
    await until((v) => v.hp === 2, 12);
    await press("right", false);
    assert.equal((await snap()).hp, 2, "closed crossing must reject dash");
    for (let i = 0; i < 2; i++) {
      await go(i ? 28.5 : 21.5);
      await until((v) => v.phase < 0.09);
      const k = i ? "left" : "right";
      await press(k, true);
      await tap("jump");
      await snap(3);
      await tap("dash");
      await snap();
      if (!i) await shot("air-dash");
      await until((v) => v.on, 24);
      await press(k, false);
      assert((await snap()).passed, "centre did not register");
      await go(i ? 20.5 : 29.5);
      await tap("use");
      assert.equal((await snap()).p.west.stage, i + 2);
      await open();
      assert.equal((await snap()).p.west.stage, i + 2);
      console.log("PASS brake and reopen", i + 1);
    }
    await go(21.65);
    await tap("use");
    await go(26.4);
    await until((v) => v.on && v.y > 2.6);
    await shot("lift");
    await leap(29.55);
    await go(30.7);
    await tap("use");
    assert.equal((await snap()).mode, "win");
    await shot("west-win");
    await open();
    assert.equal((await snap()).p.west.stage, 4);
    await go(20.5);
    await tap("use");
    assert.equal((await snap()).west, false);
    await open();
    assert.equal((await snap()).action, "West shortcut");
    await tap("use");
    assert.equal((await snap()).west, true);
    assert.equal((await snap()).p.west.stage, 4);
    await open();
    assert((await snap()).p.west.poster);
    await tap("jump");
    await snap(2);
    await tap("jump");
    assert((await snap()).spent, "second jump also activates Air Dash");
    console.log("PASS lift, rooftop, two-way shortcut and final reopen", mode);

    await click("#pause");
    await click("#encore");
    await streets();
    assert((await snap()).encore);
    await shot("encore");
    await open();
    assert.equal((await snap()).action, "Cue Guard");
    assert(
      await p.evaluate(
        () =>
          !document.querySelector("#encoreSong").paused &&
          document.querySelector("#crossingSong").paused,
      ),
    );
    for (let i = 0; i < 3; i++) {
      await tap("use");
      await until((v) => v.hp === 2 - i, 45);
    }
    assert.equal((await snap()).mode, "retry");
    await click("#primary");
    console.log("PASS encore loss and retry");
    for (let i = 0; i < 3; i++) {
      await tap("use");
      for (let j = 0; j < 2; j++) {
        await until(
          (v) =>
            v.cleared === j && v.wave !== null && Math.abs(v.wave - v.x) < 1.95,
        );
        await tap("jump");
        if (i === 0 && j === 0) {
          await snap(3);
          await shot("ripple");
        }
        await until((v) => v.on);
      }
      await until((v) => v.phase === "gold");
      if (i === 0) await shot("gold");
      const k = i === 1 ? "left" : "right";
      await press(k, true);
      await tap("jump");
      await snap(3);
      await tap("dash");
      await snap();
      if (i === 1) await shot("encore-dash");
      await until((v) => v.on, 24);
      await press(k, false);
      await go(i === 1 ? -4 : 4);
      assert.equal((await snap()).action, "Pulse " + ["D", "F", "A"][i]);
      await tap("use");
      await open();
      assert.equal((await snap()).p.encore.keys, i + 1);
      console.log("PASS key and reopen", i + 1);
    }
    await shot("pin");
    await tap("use");
    assert.equal((await snap()).mode, "win");
    await shot("encore-win");
    await open();
    assert((await snap()).p.encore.pin);
    await tap("use");
    assert.equal((await snap()).action, "Cue Guard");
    await open();
    assert.equal((await snap()).action, "Play encore");
    await click("#pause");
    await click("#travel");
    assert((await snap()).west);
    await open();
    assert((await snap()).west);
    await click("#pause");
    await click("#encore");
    assert((await snap()).p.encore.pin);
    console.log("PASS relay pin, replay, West and return", mode);

    // The pin unlocks the market even if neither optional poster was collected.
    await click("#pause");
    await click("#market");
    await streets();
    assert((await snap()).market);
    await shot("market");
    assert(
      await p.evaluate(
        () =>
          !document.querySelector("#marketSong").paused &&
          document.querySelector("#encoreSong").paused,
      ),
    );
    for (let i = 0; i < 3; i++) {
      await go(-6 + 5 * i);
      assert.equal((await snap()).action, "Roll stall");
      await tap("use");
      if (!i) {
        let v = await snap(4);
        assert(v.cart > -6 && v.cart < -4);
        await shot("rolling");
      }
      await until((v) => v.rolling === -1);
      await open();
      assert.equal((await snap()).p.market.parked, i + 1);
    }
    console.log("PASS carts and reopen");
    assert.equal((await snap()).action, "Call Crab");
    await tap("use");
    async function climb(i) {
      await until(
        (v) => v.open && !v.closing && v.clock % [6.3, 5.6, 5.05][i] < 0.7,
        120,
      );
      if (!i) await leap(-4);
      else {
        await go(i === 1 ? -4 : 1);
        await press("right", true);
        await tap("jump");
        await snap(2);
        await tap("dash");
        await press("right", false);
        if (i === 1) await shot("crab-dash");
        await until((v) => v.on, 22);
      }
      const v = await snap();
      assert.equal(v.floor, i, JSON.stringify(v));
      assert.equal(v.action, "Release " + (i + 1));
    }
    // Let the first roof roll away under the player, then exhaust the remaining hearts.
    await climb(0);
    await shot("canopy");
    await until((v) => v.hp === 2, 85);
    for (let i = 1; i >= 0; i--) {
      await tap("jump");
      await until((v) => v.hp === i, 25);
    }
    assert.equal((await snap()).mode, "retry");
    await click("#primary");
    for (let i = 0; i < 3; i++) {
      await climb(i);
      await tap("use");
      if (i === 2) {
        assert.equal((await snap()).mode, "win");
        await shot("market-win");
      }
      await open();
      assert.equal((await snap()).p.market.locks, i + 1);
    }
    console.log("PASS folding cloth, loss, retry and three saved catches");
    assert(!(await snap()).p.market.clean);
    await shot("citrus");
    if (!fast) assert(
      await p.evaluate(() =>
        BABYLON.Engine.LastCreatedScene.getTransformNodeByName(
          "Market citrus trim",
        ).isEnabled(),
      ),
    );
    await tap("use");
    assert.equal((await snap()).action, "To roof");
    await tap("use");
    assert.equal((await snap()).action, "To alley");
    await tap("use");
    await go(-4);
    await tap("use");
    assert.equal((await snap()).round, 0);
    for (let i = 0; i < 3; i++) {
      await climb(i);
      await tap("use");
    }
    await open();
    assert((await snap()).p.market.clean);
    await click("#pause");
    await click("#travel");
    assert((await snap()).encore);
    await open();
    assert((await snap()).encore);
    if (!fast) assert(
      await p.evaluate(() =>
        BABYLON.Engine.LastCreatedScene.getTransformNodeByName(
          "Market citrus trim",
        ).isEnabled(),
      ),
    );
    await go(0);
    await tap("use");
    assert((await snap()).market);
    assert((await snap()).p.market.clean);
    console.log("PASS shortcut, trim, clean replay and return", mode);
    assert.deepEqual(errors, []);
    await broadcast();
    console.log("PASS five Orlando missions", mode);
  } catch (error) {
    // Never hand a partial run to the next mission as a successful result.
    outputSave = undefined;
    throw error;
  } finally {
    try {
      if (outputSave && p && !p.isClosed()) {
        const record = await p.evaluate(() =>
          localStorage.getItem("wga.kasi2.orlando-east.v1"),
        );
        assert(record, "The campaign did not persist a save");
        if (campaign) campaign.earned = JSON.parse(record);
        fs.writeFileSync(outputSave, record);
      }
    } finally {
      if (!campaign) await ctx.close();
      else if (p) await p.close();
    }
  }
};
