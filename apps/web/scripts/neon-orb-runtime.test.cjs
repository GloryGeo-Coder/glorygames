const {test}=require('node:test'),assert=require('node:assert/strict');
const {boot}=require('./helpers/orb-runtime.cjs'),rules=require('../public/games/neon-orb-defender/orb-levels.js'),{create,segmentRect}=require('../public/games/neon-orb-defender/orb-engine.js');
const simulation=(i=0,w=390,h=580)=>{const e=create(rules.levels,{width:w,height:h,random:()=>.6});e.reset(i);e.start();return e;},tick=(e,s)=>{for(let i=0;i<Math.round(s*120);i++)e.step(1/120);};
const completeSetup=e=>{const l=e.level(),s=e.state;s.levelTime=l.minDuration;s.mission.kills=l.kills||0;s.mission.rescued=l.rescue||0;s.mission.collected={...l.collect};s.bossDefeated=!!l.boss;s.boss=null;};

test('25 complete missions retain original objectives and progressively longer three-wave holds',()=>{assert.equal(rules.levels.length,25);assert.equal(new Set(rules.levels.map(l=>l.background)).size,25);assert.equal(rules.levels.filter(l=>l.boss).length,25);rules.levels.forEach((l,i)=>{assert.equal(l.id,i+1);assert.equal(l.minDuration,90+i*3);assert.ok(l.mission.length>40);assert.ok(l.enemies.length>=2);assert.ok(l.objective.includes('3 waves'));if(l.timed)assert.ok(l.duration>l.minDuration+60);});assert.ok(rules.levels[4].rescue);assert.ok(rules.levels[6].collect.chip);assert.ok(rules.levels[8].boss);});

test('campaign storage is bounded and replay stars and best scores cannot regress',()=>{assert.equal(rules.progress({unlocked:Infinity}).unlocked,1);assert.deepEqual(rules.progress({stars:[99,-4,NaN]}).stars.slice(0,3),[3,0,0]);let p=rules.record(null,0,1500,90);assert.equal(p.unlocked,2);assert.equal(p.stars[0],3);p=rules.record(p,0,300,10);assert.equal(p.best[0],1500);assert.equal(p.stars[0],3);assert.deepEqual(rules.record(p,24,99999,100),p);});

test('locked missions are blocked at controller launch as well as by disabled map options',()=>{const r=boot();assert.equal(r.elements.get('missionSelect').children.length,25);assert.ok(r.elements.get('missionSelect').children[1].disabled);assert.equal(r.probe.selectMission(1),false);assert.equal(r.probe.selectMission(-1),false);assert.equal(r.probe.selectMission(25),false);assert.equal(r.probe.selectMission(1.2),false);assert.equal(r.probe.state.levelIndex,0);});

test('multi-touch movement, firing and jumping retain independent captured pointers',()=>{const r=boot();r.elements.get('startBtn').click();r.event('rightBtn','pointerdown',{pointerId:1});r.event('shootBtn','pointerdown',{pointerId:2});r.event('jumpBtn','pointerdown',{pointerId:3});assert.ok(r.probe.state.keys.right&&r.probe.state.keys.shoot&&r.probe.state.keys.up);r.step(.1);assert.ok(r.probe.state.player.x>390*.16);assert.ok(!r.probe.state.player.onGround);r.event('shootBtn','pointerup',{pointerId:2});assert.ok(r.probe.state.keys.right);assert.ok(!r.probe.state.keys.shoot);r.event('rightBtn','lostpointercapture',{pointerId:1});assert.ok(!r.probe.state.keys.right);r.event('jumpBtn','pointercancel',{pointerId:3});assert.ok(!r.probe.state.keys.up);});

test('manual fire, upward fire, double jump, dash and EMP preserve their combat roles',()=>{const e=simulation(),s=e.state;s.autoFire=false;e.shoot();assert.ok(s.bullets[0].vx>0);assert.equal(s.bullets[0].vy,0);tick(e,.25);e.shoot(true);assert.ok(s.bullets.some(b=>b.vy<0&&Math.abs(b.vx)<.001));e.jump();const y=s.player.vy;e.jump();assert.equal(s.player.jumps,2);e.jump();assert.equal(s.player.jumps,2);assert.ok(y<0);e.dash();assert.ok(s.player.dashT>0);const foe=e.spawnEnemy();s.enemyBullets.push({x:10});e.emp();assert.ok(foe.stun>2);assert.equal(s.enemyBullets.length,0);assert.equal(s.player.empCd,8);});

test('all weapons and eight pickups remain functional',()=>{const e=simulation(),s=e.state;for(const weapon of['Blaster','Laser','Plasma','Spread','Pulse']){s.player.weapon=weapon;s.player.fireCd=0;const before=s.bullets.length;e.shoot();assert.equal(s.bullets.length-before,weapon==='Spread'?3:1);}s.player.health=40;s.orb.health=40;s.player.empCd=8;for(const kind of['energy','health','shield','weapon','emp','key','chip','repair'])e.collectItem({kind,x:100,y:100});assert.equal(s.mission.collected.key,1);assert.ok(s.player.health>40);assert.ok(s.player.shield>0);assert.ok(s.player.empCd<8);assert.ok(s.orb.health>40);assert.equal(s.score,720);});

test('objective supplies are guaranteed, reachable on foot and do not depend on random drops',()=>{const e=simulation(5),s=e.state;s.player.invuln=100;tick(e,15);const kinds=new Set(s.items.map(it=>it.kind));assert.ok(kinds.has('key')||s.mission.collected.key);assert.ok(kinds.has('weapon')||s.mission.collected.weapon);for(const it of s.items)assert.ok(it.y+it.h>e.groundY()-s.player.h);});

test('enemy warning snapshots precede shots and repair drones never heal above original max HP',()=>{const e=simulation(12),s=e.state;s.autoFire=false;const a=e.spawnEnemy('scout');a.x=300;a.entry=0;a.fire=.01;tick(e,.02);assert.ok(a.warning>0);assert.equal(s.enemyBullets.length,0);const aim={...a.aim};s.player.x=30;tick(e,.7);assert.ok(s.enemyBullets.length>0);assert.deepEqual(a.aim,aim);const repair=e.spawnEnemy('repairDrone');repair.x=a.x;a.hp=a.maxHp-2;tick(e,2);assert.ok(a.hp<=a.maxHp);assert.ok(repair.repairBudget<=35);});

test('orb defence uses the actual core position and body contact has bounded damage',()=>{const e=simulation(2),s=e.state;s.autoFire=false;s.player.invuln=100;const a=e.spawnEnemy('heavyMech');a.x=s.orb.x+s.orb.w-3;a.fire=100;const hp=s.orb.health;tick(e,1);assert.equal(s.orb.health,hp);tick(e,1);assert.equal(s.orb.health,hp-4);tick(e,1);assert.equal(s.orb.health,hp-4);});

test('swept projectile collisions cannot tunnel across a thin target at high speed',()=>{assert.ok(segmentRect(0,30,200,30,{x:90,y:20,w:10,h:20},2));assert.ok(!segmentRect(0,0,200,0,{x:90,y:20,w:10,h:20},2));const e=simulation(),s=e.state;s.autoFire=false;const a=e.spawnEnemy('scout');a.x=190;a.y=s.player.y;a.fire=100;a.hp=1;s.bullets.push({x:10,y:a.y+a.h/2,vx:30000,vy:0,r:3,damage:30,color:'#fff',life:1});e.step(1/120);assert.ok(!s.enemies.includes(a));assert.equal(s.mission.kills,1);});

test('enemy death from contact or multiple bullets is counted only once',()=>{const e=simulation(),s=e.state;s.autoFire=false;const a=e.spawnEnemy('drone');a.hp=0;e.enemyDefeated(a);e.enemyDefeated(a);assert.equal(s.mission.kills,1);assert.equal(s.score,80);});

test('minimum hold time prevents short clears and all 25 objectives can resolve only after it',()=>{for(let i=0;i<25;i++){const e=simulation(i),s=e.state;s.autoFire=false;completeSetup(e);s.levelTime=e.level().minDuration-.1;assert.ok(!e.completeGoals());s.levelTime=e.level().minDuration;assert.ok(e.completeGoals());e.step(1/120);assert.ok(s.mission.complete);}});

test('completion countdown pauses safely and resumes once without a wall-clock timeout',()=>{const e=simulation(),s=e.state;completeSetup(e);e.step(1/120);assert.ok(s.mission.complete);const timer=s.transition;e.pause();tick(e,30);assert.equal(s.transition,timer);e.pause(false);tick(e,1.1);assert.equal(e.drain().filter(v=>v.kind==='complete').length,1);tick(e,5);assert.equal(e.drain().filter(v=>v.kind==='complete').length,0);});

test('bosses arrive in wave three, change attack phases and defeating the first shell does not end the campaign',()=>{const e=simulation(8),s=e.state;s.autoFire=false;s.player.invuln=100;s.levelTime=e.level().minDuration*2/3;e.step(1/120);assert.ok(s.boss);s.boss.health=s.boss.maxHealth*.6;e.step(1/120);assert.equal(s.boss.phase,2);s.boss.health=s.boss.maxHealth*.2;e.step(1/120);assert.equal(s.boss.phase,3);s.boss.health=1;s.bullets.push({x:s.boss.x-10,y:s.boss.y+10,vx:2000,vy:0,r:5,damage:30,color:'#fff',life:1});tick(e,.1);assert.ok(s.bossDefeated);assert.ok(!s.won);assert.ok(!s.mission.complete);});

for(const [w,h]of[[320,390],[390,580],[844,235],[640,170],[1366,600],[3840,1990]])test(`mission geometry and sprite scale fit ${w}x${h}`,()=>{for(let i=0;i<25;i++){const e=simulation(i,w,h),p=e.state.player;assert.ok(p.w>=20&&p.h>=30);assert.ok(p.x>=0&&p.x+p.w<w);assert.ok(p.y>0&&p.y+p.h<h);for(const type of e.level().enemies){const a=e.spawnEnemy(type);assert.ok(a.y>=0&&a.y+a.h<e.groundY()+.01);assert.ok(a.w<w*.4);}e.spawnItem('energy');assert.ok(e.state.items[0].y+e.state.items[0].h>p.y);}});

test('rotation pauses and preserves health, score, mission counts, boss HP and warnings',()=>{const r=boot({saved:new Map([[rules.SAVE_KEY,JSON.stringify({unlocked:25})]])});r.probe.selectMission(24);r.elements.get('startBtn').click();const e=r.probe.engine,s=e.state;e.spawnBoss();s.boss.health=456;s.boss.warning=.5;s.boss.aim={x:100,y:400};s.player.health=70;s.score=1234;s.mission.kills=12;e.spawnEnemy('laserDrone');for(const [w,h]of[[844,235],[320,650],[1366,600]]){r.resizeTo(w,h);assert.ok(s.paused);assert.equal(s.boss.health,456);assert.equal(s.boss.warning,.5);assert.equal(s.player.health,70);assert.equal(s.score,1234);assert.equal(s.mission.kills,12);assert.ok(s.boss.x+s.boss.w<e.W);assert.ok(s.enemies[0].baseY<=e.H);}});

test('visibility, platform pause and focus loss clear held inputs without consuming gameplay time',()=>{const r=boot();r.elements.get('startBtn').click();r.event('rightBtn','pointerdown');const t=r.probe.state.levelTime;r.doc.hidden=true;r.doc.emit('visibilitychange');r.elapse(120000);r.frame(1000);assert.equal(r.probe.state.levelTime,t);assert.equal(r.captures.size,0);r.doc.hidden=false;r.doc.emit('visibilitychange');assert.ok(r.probe.state.paused);r.elements.get('startBtn').click();r.win.emit('message',{origin:'https://webgamearena.com',data:{type:'GG_PAUSE',payload:{paused:true}}});r.elements.get('startBtn').click();assert.ok(r.probe.state.paused);r.win.emit('message',{origin:'https://webgamearena.com',data:{type:'GG_PAUSE',payload:{paused:false}}});r.elements.get('startBtn').click();assert.ok(!r.probe.state.paused);r.win.emit('blur');assert.ok(r.probe.state.paused);});

test('completing a mission saves progress, keeps legacy best score and reports the canonical platform slug',()=>{const saved=new Map([[rules.BEST_KEY,'9000']]),r=boot({saved});r.elements.get('startBtn').click();completeSetup(r.probe.engine);r.step(1.2);assert.equal(r.probe.progress.unlocked,2);assert.equal(JSON.parse(saved.get(rules.BEST_KEY)),9000);const p=r.messages.find(m=>m.type==='final').payload;assert.equal(p.gameSlug,'neon-orb-defender');assert.equal(p.mode,'level_complete');r.elements.get('startBtn').click();assert.equal(r.probe.state.levelIndex,1);assert.equal(r.probe.state.player.health,100);assert.ok(r.probe.state.started);const again=boot({saved});assert.equal(again.probe.progress.unlocked,2);});

test('retry restores the mission starting score, stars persist and final victory replays within bounds',()=>{const saved=new Map([[rules.SAVE_KEY,JSON.stringify({unlocked:25})]]),r=boot({saved});r.probe.selectMission(24);r.elements.get('startBtn').click();const s=r.probe.state;s.score=1000;s.player.invuln=0;r.probe.engine.damagePlayer(100);r.probe.events();r.elements.get('startBtn').click();assert.equal(s.score,0);assert.equal(s.levelIndex,24);completeSetup(r.probe.engine);r.step(1.2);assert.ok(s.won);assert.equal(r.elements.get('overlayTitle').textContent,'Fort Nova Restored!');r.elements.get('startBtn').click();assert.equal(s.levelIndex,0);assert.ok(s.started);});

test('malformed or denied storage never prevents boot, settings changes or a playable round',()=>{for(const options of[{failStorage:true},{saved:new Map([[rules.PREFS_KEY,'{bad'],[rules.SAVE_KEY,'null']])}]){const r=boot(options);r.elements.get('startBtn').click();r.step(.1);assert.ok(r.probe.state.started);r.elements.get('muteBtn').click();assert.ok(r.probe.prefs.muted);}});

test('keyboard shortcuts respect range inputs, selectors, focused buttons and fullscreen chords',()=>{const r=boot();r.elements.get('startBtn').click();const x=r.probe.state.player.x;r.win.emit('keydown',{key:'d',target:r.elements.get('musicVolume')});r.step(.1);assert.equal(r.probe.state.player.x,x);r.win.emit('keydown',{key:'d',target:r.canvas});r.step(.1);assert.ok(r.probe.state.player.x>x);r.win.emit('keydown',{key:'p',target:r.canvas});assert.ok(r.probe.state.paused);r.win.emit('keydown',{key:'p',target:r.elements.get('startBtn')});assert.ok(!r.probe.state.paused);r.win.emit('keydown',{key:'Enter',altKey:true,target:r.canvas});assert.ok(r.probe.state.started);});

for(const [name,w,h]of[['portrait',390,580],['landscape',844,235]])test('touch-only play unlocks and completes all 25 missions in '+name,t=>{const saved=new Map(),invalid=[];
  saved.set=function(key,value){
    if(key===rules.SAVE_KEY){
      const raw=JSON.parse(value),c=raw.checkpoint;
      if(c&&rules.destination(raw)?.kind!==c.kind)invalid.push([c.index,c.kind,c.run?.levelTime]);
    }
    return Map.prototype.set.call(this,key,value);
  };
  const r=boot({width:w,height:h,seed:120,saved}),out=require('./helpers/orb-campaign-driver.cjs').drive(r);assert.deepEqual(invalid.slice(0,4),[],'All campaign checkpoints must reopen');assert.equal(out.result.length,25,JSON.stringify(out));assert.ok(r.probe.state.won);assert.equal(r.probe.progress.unlocked,25);assert.ok(r.probe.progress.stars.every(n=>n>0));assert.ok(out.result.some(v=>v.health<80||v.revives));t.diagnostic(JSON.stringify({viewport:name,retries:out.retries,missions:out.result.map(v=>({id:v.mission,health:Math.round(v.health),orb:Math.round(v.orb),spawned:v.stats.spawned,peak:v.stats.peakEnemies,damage:Math.round(v.stats.damageTaken),revives:v.revives}))}));});

test('same-side patrols enter staggered, and the third wave leaves the boss banner clear',()=>{
 const e=simulation(),s=e.state;
 s.levelTime=e.level().minDuration/3;s.spawnClock=0;
 e.step(1/120);
 const [a,b]=s.enemies;
 assert.ok(a&&b);
 if(a.fly===b.fly)assert.ok(b.x-a.x>b.w*.7);
 else assert.notEqual(a.y,b.y);
 s.levelTime=e.level().minDuration*.7;
 e.step(1/120);
 assert.ok(s.boss);
 assert.ok(!s.floaters.some(f=>f.text==='WAVE 3'));
 const age=s.boss.age;
 e.pause(true);tick(e,.25);assert.equal(s.boss.age,age);
 e.pause(false);tick(e,.25);assert.ok(s.boss.age>age);
});

test('boss shutdown emits a bounded collapse while saving only gameplay',()=>{
 const e=simulation(8),s=e.state;
 e.spawnBoss();
 const b=s.boss;b.health=1;
 s.bullets.push({x:b.x+b.w/2,y:b.y+b.h/2,vx:5,vy:0,life:1,r:2,damage:10});
 e.step(1/120);
 assert.equal(s.boss,null);assert.equal(s.bossDefeated,true);
 assert.ok(s.effects.some(f=>f.kind==='collapse'));
 assert.equal(e.snapshot().run.effects,undefined);
 tick(e,1);assert.ok(!s.effects.some(f=>f.kind==='collapse'));
});
