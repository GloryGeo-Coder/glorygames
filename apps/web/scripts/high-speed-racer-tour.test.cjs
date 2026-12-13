const test = require("node:test"),
  assert = require("node:assert/strict");
const { boot, elements, win, saved } = require("./helpers/racer-runtime.cjs");
const wait = () => new Promise((resolve) => setTimeout(resolve, 110));
async function close(r) {
  await wait();
  r.audio.dispose();
  r.app.destroy();
}
function start(r, value) {
  elements.get("routeSelect").value = value;
  r.startGame();
}
test("all 20 stages bend both ways and reward an inside line, with less grip on gravel", async () => {
  const r = boot();
  await wait();
  try {
    const stages = r.LEVELS.slice(12),
      t = win.RacerTour;
    assert.equal(new Set(stages.map((x) => x.landmark)).size, 20);
    const profiles = new Set();
    for (const route of stages) {
      let left = false,
        right = false;
      profiles.add(t.line(route, 123).toFixed(4));
      for (let s = 0; s < route.targetDistance; s += 3) {
        const a = t.pace(route, s, 0, 65),
          b = t.pace(route, s, 2, 65);
        if (a.bend < -0.3) {
          left = true;
          assert.ok(a.factor > b.factor);
        }
        if (a.bend > 0.3) {
          right = true;
          assert.ok(b.factor > a.factor);
        }
        assert.ok(Math.abs(t.slope(route, s)) < 1);
      }
      assert.ok(left && right, route.title);
    }
    assert.equal(profiles.size, 20);
    assert.ok(
      t.pace(stages[1], 0, 1, 45).traction <
        t.pace(stages[0], 0, 1, 45).traction,
    );
  } finally {
    await close(r);
  }
});
test("both ladders require actual podium finishes and reopen at the next street", async()=>{
  saved.clear();
  let r=boot();await wait();
  try{
    start(r,"13");assert.equal(r.state.mode,"menu");
    for(const [mode,first] of [["campaign",0],["tour",12]]){
      start(r,mode);
      assert.equal(r.state.level,first);
      for(const place of [4,3,2,1]){
        r.state.mode="running";
        const finish=r.levelRaceDistance();
        r.state.levelDistance=finish;
        r.rivalCars.forEach((car,i)=>car.progress=finish+(i<place-1?.15:-.2));
        r.advanceLevel();
        assert.equal(r.state.racePosition,place);
        assert.equal(r.state.podium.passed,place<=3);
        assert.equal(elements.get("nextStreetBtn").classList.contains("hidden"),place>3);
        elements.get("restartBtn").emit("click");
        assert.equal(r.state.level,first);
      }
      r.returnToMenu();
    }
  }finally{await close(r)}
  r=boot();await wait();
  try{
    for(const [mode,n] of [["campaign",1],["tour",13]]){
      start(r,mode);assert.equal(r.state.level,n);r.returnToMenu();
    }
    const key="high-speed-racer-stage-ms-v1-forest";
    saved.set(key,"20000");start(r,"13");
    assert.equal(r.levelRaceDistance(),3920);
    r.state.raceTime=99;r.state.levelDistance=3920;r.advanceLevel();
    assert.equal(saved.get(key),"20000");
    assert.match(elements.get("finalStats").textContent,/Best 99.00s/);
  }finally{await close(r)}
});

test("drive all 32 extended races with normal inputs, earn podiums and preserve stage times", async()=>{
  const original=Math.random;
  let seed=318;
  Math.random=()=> (seed=(seed*1664525+1013904223)>>>0)/4294967296;
  saved.clear();const r=boot();await wait();
  try{
    for(const mode of ["campaign","tour"]){
      start(r,mode);
      const first=mode==="tour"?12:0,end=first?32:12;
      for(let n=first;n<end;n++){
        const s=r.state,route=r.LEVELS[n];
        assert.equal(s.level,n);assert.equal(s.totalLaps,first?1:3);
        let attempts=0;
        do {
          if(attempts++)elements.get("restartBtn").emit("click");
          assert.equal(s.level,n);
          for(let frame=0;frame<18000 && s.mode!=="ended";frame++){
            if(s.mode==="running"){
              const e=s.events.find(x=>!x.done),bend=win.RacerTour.turn(route,s.roadS+16);
              let lane=bend>.25?2:bend<-.25?0:s.targetLaneIndex;
              const risk=[0,1,2].map(k=>Math.abs(k-s.targetLaneIndex)*6+Math.abs(k-lane)*2);
              for(const car of [...r.trafficCars,...r.rivalCars]){
                const z=car.getLocalPosition().z;
                const future=z+(s.roadSpeed-(car.rivalSpeed??car.baseSpeed))*1.1;
                if(z>-38&&z<20||future>-10&&future<15)risk[car.laneIndex]+=70-Math.min(65,Math.abs(z-8));
              }
              lane=risk.indexOf(Math.min(...risk));
              if(e && e.at-s.levelDistance<180 && e.blocked.includes(lane))lane=e.kind==="block"?e.lane:(e.lane+1)%3;
              if(lane>s.targetLaneIndex)r.moveRight();
              if(lane<s.targetLaneIndex)r.moveLeft();
              r.setNitro(!(e?.kind==="chase" && e.at>s.levelDistance && e.at-s.levelDistance<160));
            }
            r.updateGame(1/30);
            if(route.landmark==="forest")assert.equal(r.trafficCars.length,0);
          }
          assert.equal(s.mode,"ended",route.title);
          if(!s.podium.passed){
            assert.ok(s.racePosition>3);
            assert.ok(elements.get("nextStreetBtn").classList.contains("hidden"));
          }
        }while(!s.podium.passed && attempts<4);
        assert.ok(s.podium.passed,route.title+" placed "+s.racePosition);
        assert.ok(s.events.every(e=>e.done),route.title+" has an unfinished encounter");
        assert.ok(Number(saved.get("high-speed-racer-stage-ms-v2-"+route.env+"-"+route.landmark))>10000);
        assert.equal(s.finishedCampaign,n===end-1);
        if(n<end-1)elements.get("nextStreetBtn").emit("click");
      }
      r.returnToMenu();
    }
  }finally{Math.random=original;await close(r)}
});

test("roadside scenery clears every playable lane along every bend", () => {
  const fs = require("node:fs"),
    vm = require("node:vm"),
    path = require("node:path");
  const context = { Math, window: {}, pc: { PRIMITIVE_TRIANGLES: 4 } };
  for (const file of ["racer-routes.js", "city-surfaces.js", "world-tour.js"])
    vm.runInNewContext(
      fs.readFileSync(
        path.join(__dirname, "../public/games/high-spead-racer", file),
        "utf8",
      ),
      context,
    );
  const t = context.window.RacerTour;
  const failures = [];
  for (const r of context.window.RacerRoutes) {
    for (let i = -1; i <= Math.ceil(r.targetDistance * (r.waves?3:1) / 0.92 / 48) + 6; i++) {
      const g = t.geometry(context.window.RacerCityArt.supports(r.landmark));
      t.section(g, r, i);
      let pos;
      const centers = new Map();
      g.upload({
        setPositions(p) {
          pos = p;
        },
        setUvs(channel,uv){assert.equal(uv.length,pos.length/3*2);assert.ok(uv.every(n=>n>=0&&n<=1));},
        setColors32() {},
        update() {},
        setIndices(indices) {
          for (let k = 0; k < indices.length; k += 3) {
            const ix = indices[k] * 3,
              iy = indices[k + 1] * 3,
              iz = indices[k + 2] * 3;
            if (
              Math.max(pos[ix + 1], pos[iy + 1], pos[iz + 1]) < 0.05 ||
              Math.min(pos[ix + 1], pos[iy + 1], pos[iz + 1]) > 2.2
            )
              continue;
            for (const [a, b] of [
              [ix, iy],
              [iy, iz],
              [iz, ix],
            ]) {
              for (const f of [0, 0.5, 1]) {
                const y = pos[a + 1] * (1 - f) + pos[b + 1] * f;
                if (y > 2.2) continue;
                const z = pos[a + 2] * (1 - f) + pos[b + 2] * f,
                  x = pos[a] * (1 - f) + pos[b] * f;
                if (!centers.has(z)) centers.set(z, t.line(r, i * 48 - z));
                const gap = Math.abs(x - centers.get(z));
                if (gap < 5.85 && !failures.some((v) => v.startsWith(r.title)))
                  failures.push(
                    r.title +
                      " section " +
                      i +
                      " clearance " +
                      gap +
                      " at " +
                      [x, y, z],
                  );
              }
            }
          }
        },
      });
    }
  }
  assert.deepEqual(failures, []);
});

test("Classic lap seams match position and direction, and every road is longer", async()=>{
  saved.clear();const r=boot();await wait();
  try{
    const old=[1200,1500,1800,2100,2400,2800,1800,1920,2040,2160,2280,2400,
      1680,2240,1940,1880,1750,1640,2120,2180,2010,2270,1760,1940,2360,2150,1860,2090,2390,2210,2460,2800];
    r.LEVELS.forEach((road,i)=>{
      assert.ok(road.targetDistance>old[i]);
      if(i>=12)return;
      const end=road.targetDistance/win.RacerDriving.DISTANCE_SCALE;
      for(const sample of [win.RacerTour.line,win.RacerTour.slope])
        assert.ok(Math.abs(sample(road,0)-sample(road,end))<1e-6);
      const turns=Array.from({length:Math.floor(end/5)},(_,k)=>win.RacerTour.turn(road,k*5));
      assert.ok(Math.min(...turns)<-.25 && Math.max(...turns)>.25);
    });
  }finally{await close(r)}
});

test("obstacles escalate with a passable gap and patrol outcomes depend on speed",()=>{
  const {schedule,pursue}=win.RacerLeague;
  assert.deepEqual(schedule(1,5400),[]);
  for(let level=2;level<=20;level++){
    const events=schedule(level,3600);
    assert.ok(events.some(e=>e.kind==="works"));
    assert.equal(events.some(e=>e.kind==="block"),level>=3);
    assert.equal(events.some(e=>e.kind==="chase"),level>=5);
    for(const e of events.filter(e=>e.kind==="block")){
      assert.equal(e.blocked.length,2);assert.ok(!e.blocked.includes(e.lane));
    }
  }
  for(const [speed,outcome] of [[32,"caught"],[84,"clear"]]){
    const e={};let result;
    for(let i=0;i<300;i++){result=pursue(e,1/30,speed,60,1);if(result!=="active")break;}
    assert.equal(result,outcome);
    if(result==="caught")assert.ok(e.patrol.age>=6);
  }
});

test("a police barrier penalises only blocked lanes and leaves the race running",async()=>{
  saved.clear();const r=boot();await wait();
  try{
    for(const route of r.LEVELS.slice(0,2))saved.set("high-speed-racer-podium-v1-"+route.env+"-"+route.landmark,"3");
    for(const hit of [true,false]){
      start(r,"2");const s=r.state,e=s.events[0];
      s.mode="running";s.levelDistance=e.at-2;s.roadS=s.levelDistance/.92;
      s.targetLaneIndex=hit?e.blocked[0]:e.lane;
      r.playerCar.setLocalPosition(s.laneX[s.targetLaneIndex],.05,8);
      r.updateGame(1/30);
      assert.equal(e.done,true);assert.equal(s.impacts,hit?1:0);
      assert.equal(s.mode,"running");assert.equal(r.rivalCars.length,7);
    }
  }finally{await close(r)}
});

test("legacy career podiums, wallet and shorter-course times survive the longer races",()=>{
  const C=win.RacerCareer;
  const old={driver:{name:"Rae"},completed:{"first-green":true},best:{"first-green":{time:22,condition:100}}};
  const store=new Map([[C.KEY,JSON.stringify(old)],[C.PROFILE_KEY,JSON.stringify({coins:701})]]);
  const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  const career=C.create(storage);
  assert.equal(career.next(),1);
  career.accept(1);
  const again=C.create(storage);
  assert.equal(again.data.shortCourseBest["first-green"].time,22);
  assert.equal(again.data.best["first-green"],undefined);
  assert.equal(C.garageSave(storage).coins,701);
});
