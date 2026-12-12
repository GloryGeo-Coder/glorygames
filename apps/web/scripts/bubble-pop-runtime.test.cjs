const {test}=require('node:test'),assert=require('node:assert/strict');
const {boot}=require('./helpers/bubble-runtime.cjs'),rules=require('../public/games/bubble-pop-arena/bubble-rules.js');
const sample=(type='normal',x=100,y=160)=>({type,x,y,r:28,vx:0,vy:-70,ttl:10,pulse:0,spin:0});
const fill=(r,list)=>r.probe.bubbles.splice(0,r.probe.bubbles.length,...list);

test('a new peak survives leaving mid-wave and a bomb still lowers the current score',async()=>{
  const saved=new Map(), first=await boot({saved});
  first.probe.startGame();
  first.probe.onPop(sample('bonus'));
  const peak=first.probe.state.score;
  first.probe.onPop(sample('bomb'));
  assert.equal(first.probe.state.score,peak-30);
  const reopened=await boot({saved});
  assert.equal(reopened.probe.state.best,peak);
  assert.equal(reopened.probe.state.score,0);
  assert.equal(reopened.probe.state.wave,1);
});

test('a lower scoring tab preserves a higher stored personal best',async()=>{
  const saved=new Map(), older=await boot({saved}), newer=await boot({saved});
  newer.probe.startGame();
  newer.probe.onPop(sample('bonus'));
  older.probe.startGame();
  older.probe.onPop(sample());
  assert.equal(older.probe.state.best,newer.probe.state.score);
  assert.equal(Number(saved.get('gg_bubble_pop_best_v2')),newer.probe.state.score);
});

test('initial state and Play retain the 45-second continuous score attack with existing best',async()=>{const r=await boot({saved:new Map([['gg_bubble_pop_best_v2','1234']])});assert.equal(r.probe.state.best,1234);assert.ok(!r.elements.get('btnStart').disabled);assert.ok(!r.probe.state.running);r.elements.get('btnStart').click();assert.ok(r.probe.state.running);assert.equal(r.probe.state.timeLeft,45);assert.equal(r.probe.bubbles.length,8);assert.ok(r.elements.get('panel').hidden);});
for(const opts of [{failStorage:true},{failAssets:true},{saved:new Map([['gg_bubble_pop_best_v2','Infinity'],['gg_bubble_pop_audio_v1','broken']])}])test('blocked storage or missing assets remain playable '+JSON.stringify([...Object.keys(opts)]),async()=>{const r=await boot(opts);r.probe.startGame();r.step(3);r.probe.draw();assert.ok(r.probe.state.timeLeft<45);assert.ok(Number.isFinite(r.probe.state.best));});

test('tap, full fast swipe and coalesced moves pop every intersected target once',async()=>{const r=await boot({offsetX:20,offsetY:111});r.probe.startGame();fill(r,[sample('normal',65),sample('normal',170),sample('normal',290)]);r.swipe(10,160,360,160);assert.equal(r.probe.state.pops,3);assert.equal(r.probe.bubbles.length,0);fill(r,[sample('bonus',120)]);r.tap(120,160);assert.equal(r.probe.state.pops,4);fill(r,[sample('time',210)]);r.canvas.emit('pointerdown',{clientX:20,clientY:271,pointerId:4});r.canvas.emit('pointermove',{clientX:380,clientY:271,pointerId:4,getCoalescedEvents:()=>[{clientX:230,clientY:271}]});r.canvas.emit('pointerup',{clientX:380,clientY:271,pointerId:4});assert.equal(r.probe.state.pops,5);assert.equal(r.captures.size,0);});

test('second fingers, right click, cancel, capture loss and mouse movement cannot cause ghost pops',async()=>{const r=await boot();r.probe.startGame();fill(r,[sample()]);r.canvas.emit('pointerdown',{clientX:0,clientY:90,pointerId:1});r.canvas.emit('pointerdown',{clientX:100,clientY:250,pointerId:2});assert.equal(r.probe.state.pops,0);r.canvas.emit('pointercancel',{pointerId:2});assert.equal(r.probe.state.pointerId,1);r.canvas.emit('pointercancel',{pointerId:1});r.canvas.emit('pointermove',{clientX:100,clientY:250,pointerId:1});assert.equal(r.probe.state.pops,0);r.canvas.emit('pointerdown',{button:2,clientX:100,clientY:250,pointerId:3});assert.equal(r.probe.state.pops,0);r.canvas.emit('pointerdown',{clientX:0,clientY:90,pointerId:3});r.canvas.emit('lostpointercapture',{pointerId:3});r.canvas.emit('pointerup',{clientX:100,clientY:250,pointerId:3});assert.equal(r.probe.state.pops,0);});

test('time, freeze, bonus, combo and fever retain their benefits; bombs cost points without ending play',async()=>{const r=await boot();r.probe.startGame();fill(r,[sample('time')]);r.tap(100,160);assert.equal(r.probe.state.timeLeft,47.4);fill(r,[sample('freeze')]);r.tap(100,160);assert.equal(r.probe.state.freezeTimer,3.5);const before=r.probe.state.score;fill(r,[sample('bonus')]);r.tap(100,160);assert.ok(r.probe.state.score>before+50);for(let i=0;i<10;i++)r.probe.onPop(sample());assert.ok(r.probe.state.feverTimer>5);const points=r.probe.state.score,elapsed=r.probe.state.elapsed,pops=r.probe.state.pops;fill(r,[sample('bomb')]);r.tap(100,160);assert.equal(r.probe.state.score,points-30);assert.equal(r.probe.state.combo,0);assert.equal(r.probe.state.pops,pops);assert.equal(r.probe.state.elapsed,elapsed);assert.ok(r.probe.state.running);});

test('freeze applies one consistent factor to old/new bubbles and preserves their full travel lifetime',async()=>{const r=await boot();r.probe.startGame();fill(r,[sample()]);r.probe.setState({freezeTimer:8});const b=r.probe.spawnBubble();b.vx=0;const y=b.y,vy=b.vy,ttl=b.ttl;r.step(.5);assert.ok(Math.abs(b.y-y-vy*.5*.48)<.0001);assert.ok(Math.abs(b.ttl-ttl+.5*.48)<.0001);assert.equal(b.vy,vy);});

test('wave pacing is monotonic, adds bubbles, cycles all six scenes and has a finite maximum load',()=>{let previous=rules.pacing(0,0,390,690);const seen=new Set();for(let i=0;i<200;i++){const p=rules.pacing(i*20,i*4,390,690);seen.add(p.scene);assert.ok(p.wave>=previous.wave);assert.ok(p.interval<=previous.interval);assert.ok(p.capacity>=previous.capacity);assert.ok(p.capacity<=34);assert.ok(p.batch<=3);assert.ok(p.speed<=1.45);previous=p;}assert.equal(seen.size,6);assert.ok(previous.interval<.25);assert.equal(previous.batch,3);});

test('bomb penalties do not reverse scenery or density and idle/pause never advance progression',async()=>{const r=await boot();r.step(90);assert.equal(r.probe.state.wave,1);r.probe.startGame();for(let i=0;i<100;i++)r.probe.onPop(sample());assert.equal(r.probe.state.wave,6);assert.equal(r.probe.state.sceneIndex,5);r.probe.onPop(sample('bomb'));assert.equal(r.probe.state.wave,6);r.probe.setPaused(true);const elapsed=r.probe.state.elapsed;r.step(60);assert.equal(r.probe.state.elapsed,elapsed);assert.equal(r.probe.state.wave,6);});

for(const [name,w,h] of [['small portrait',320,414],['phone portrait',390,690],['phone landscape',844,265],['tablet',1024,610],['desktop',1366,618],['tall phone',320,846],['4K',3840,2010]])test('sustained real pointer play and bounded effects in '+name,async()=>{
 const r=await boot({width:w,height:h,seed:44});r.elements.get('btnStart').click();const seen=new Set([0]);let max=0;
 for(let tick=0;tick<4800&&r.probe.state.running;tick++){
  r.step(.05);for(const b of [...r.probe.bubbles])if(b.type!=='bomb'&&b.y>=b.r&&b.y<=h-b.r)r.tap(b.x,b.y);
  seen.add(r.probe.state.sceneIndex);max=Math.max(max,r.probe.bubbles.length);if(tick%100===0)r.probe.draw();
 }
 assert.ok(r.probe.state.pops>100,r.probe.state.pops);assert.equal(seen.size,6);assert.ok(max<=34);assert.ok(r.probe.particles.length<=240);assert.ok(r.probe.texts.length<=36);assert.ok(r.canvas.width*r.canvas.height<=3000000);for(const b of r.probe.bubbles){assert.ok(b.r>=26);assert.ok(b.x>=b.r&&b.x<=w-b.r);}
});

test('pause/resume, rotation, hidden tabs, overlay and browser focus protect the timer and pointer',async()=>{const r=await boot();r.probe.startGame();r.step(2);r.canvas.emit('pointerdown',{clientX:0,clientY:90});r.elements.get('btnPause').click();assert.equal(r.captures.size,0);const time=r.probe.state.timeLeft;r.step(3);assert.equal(r.probe.state.timeLeft,time);r.elements.get('btnStart').click();r.step(1);assert.ok(r.probe.state.timeLeft<time);r.resizeTo(844,265);assert.ok(r.probe.state.paused);for(const b of r.probe.bubbles)assert.ok(b.x>=b.r&&b.x<=844-b.r);r.elements.get('btnStart').click();r.doc.hidden=true;r.doc.emit('visibilitychange');assert.ok(r.probe.state.paused);r.doc.hidden=false;r.elements.get('btnStart').click();r.elements.get('btnChat').click();assert.ok(r.probe.state.paused);assert.ok(r.messages.some(m=>m.type==='chat'));r.elements.get('btnStart').click();r.win.emit('blur');assert.ok(r.probe.state.paused);});

test('round ends at zero, persists the legacy best and reports each distinct submitted score once',async()=>{const saved=new Map(),r=await boot({saved});r.probe.startGame();fill(r,[sample()]);r.tap(100,160);r.probe.submitScore();r.probe.submitScore();assert.equal(r.messages.filter(m=>m.type==='submit').length,1);fill(r,[sample('bonus')]);r.tap(100,160);const score=r.probe.state.score;r.probe.setState({timeLeft:.01});r.step(.03);r.probe.endGame();assert.ok(r.probe.state.gameOver);assert.equal(r.probe.state.timeLeft,0);assert.equal(saved.get('gg_bubble_pop_best_v2'),String(score));assert.equal(r.messages.filter(m=>m.type==='submit').length,2);assert.ok(r.messages.some(m=>m.type==='GG_SCORE'&&m.slug==='bubble-pop-arena'&&m.score===score));r.elements.get('btnStart').click();assert.equal(r.probe.state.score,0);assert.equal(r.probe.state.wave,1);assert.equal(r.probe.state.best,score);});

test('keyboard controls skip form/button events, repeated keys and fullscreen shortcuts',async()=>{const r=await boot();r.win.emit('keydown',{key:'Enter',target:r.elements.get('btnMute')});assert.ok(!r.probe.state.running);r.win.emit('keydown',{key:'Enter',altKey:true});assert.ok(!r.probe.state.running);r.win.emit('keydown',{key:'Enter'});assert.ok(r.probe.state.running);r.win.emit('keydown',{key:'p',repeat:true});assert.ok(!r.probe.state.paused);r.win.emit('keydown',{key:'Escape'});assert.ok(r.probe.state.paused);r.win.emit('keydown',{key:' '});assert.ok(!r.probe.state.paused);});

test('fixed-step timing matches 30/60/120 Hz and discards long background frame gaps',async()=>{for(const fps of [30,60,120]){const r=await boot();r.probe.startGame();for(let i=0;i<fps*5;i++)r.frame(1000/fps);assert.ok(Math.abs(r.probe.state.timeLeft-40)<.02);const time=r.probe.state.timeLeft;r.frame(60000);assert.ok(time-r.probe.state.timeLeft<=.11);}});

test('cover geometry fills portrait and landscape without stretching or uncovered edges',()=>{for(const [w,h] of [[320,846],[844,265],[1366,618],[3840,2010]])for(const [iw,ih] of [[1600,900],[1672,941]]){const r=rules.cover(iw,ih,w,h);assert.ok(r.x<=.001&&r.y<=.001);assert.ok(r.x+r.w>=w-.001&&r.y+r.h>=h-.001);assert.ok(Math.abs(r.w/r.h-iw/ih)<1e-9);}});

// A tap must not hit a second, obscured bubble on pointerup.
test('a tap pops the nearest overlapping target once while a deliberate swipe crosses all targets',async()=>{const r=await boot();r.probe.startGame();fill(r,[sample('bomb',124),sample('normal',100)]);r.tap(100,160);assert.equal(r.probe.state.pops,1);assert.equal(r.probe.bubbles.length,1);assert.equal(r.probe.bubbles[0].type,'bomb');assert.ok(r.probe.state.score>0);r.swipe(50,160,150,160);assert.equal(r.probe.bubbles.length,0);assert.equal(r.probe.state.combo,0);fill(r,[sample('normal',200)]);r.canvas.emit('pointerdown',{clientX:160,clientY:250,pointerId:6});for(let i=1;i<=240;i++)r.canvas.emit('pointermove',{clientX:160+i*.25,clientY:250,pointerId:6});r.canvas.emit('pointerup',{clientX:220,clientY:250,pointerId:6});assert.equal(r.probe.state.pops,2);});

test('keyboard selects deliberately, cycles overlapping hazards and never pops a replacement',async()=>{
 const r=await boot();r.probe.startGame();
 const key=key=>r.win.emit('keydown',{key,target:r.canvas});
 fill(r,[sample('normal'),sample('bomb'),sample('time',250)]);
 key('n');key('Enter');assert.equal(r.probe.state.pops,1);
 key('Enter');assert.equal(r.probe.bubbles.length,2);
 key('n');assert.match(r.elements.get('targetHint').textContent,/Bomb/);
 key('ArrowRight');key('Enter');assert.equal(r.probe.state.pops,2);
 key('n');fill(r,[sample()]);key('Enter');assert.equal(r.probe.bubbles.length,1);
 key('n');key(' ');key('Enter');assert.equal(r.probe.bubbles.length,1);
});
test('round goals remember an early chain, require safe pops, continue after four and reset on retry',async()=>{
 const r=await boot();r.probe.startGame();
 const pop=type=>{fill(r,[sample(type)]);r.tap(100,160)};
 const label=id=>r.elements.get(id).textContent;
 for(let i=0;i<4;i++)pop('normal');
 pop('bomb');assert.equal(label('goalCount'),'4/5');
 pop('normal');assert.equal(label('goalNumber'),'Goal 3/4');
 for(let i=5;i<25;i++)pop('normal');
 assert.equal(label('goalNumber'),'Goal 4/4');
 for(let i=25;i<40;i++)pop('normal');
 assert.equal(label('goalNumber'),'All 4 cleared');
 assert.match(label('goalName'),/45/);
 r.probe.endGame();assert.match(label('roundSummary'),/4.4 goals/);
 r.probe.startGame();assert.equal(label('goalCount'),'0/5');
 assert.equal(label('goalNumber'),'Goal 1/4');
});

test('first three safe bubbles have distinct named jewel sprites and all give ordinary pop credit',async()=>{
 const r=await boot();
 r.probe.startGame();
 const initial=r.probe.bubbles.slice(0,3);
 assert.deepEqual(Array.from(initial,b=>b.tint),[0,1,2]);
 assert.equal(r.probe.images.bg[0].naturalWidth,1440);
 for(const [index, name] of ['Sapphire','Emerald','Amethyst'].entries()){
   fill(r,[initial[index]]);
   r.win.emit('keydown',{key:'n',target:r.canvas});
   assert.equal(r.elements.get('targetHint').textContent,name+' safe bubble. Enter to pop.');
   r.win.emit('keydown',{key:'Enter',target:r.canvas});
   assert.equal(r.probe.state.pops,index+1);
 }
 assert.equal(r.probe.images.bubble.emerald.naturalWidth,152);
 assert.equal(r.probe.images.bubble.amethyst.naturalWidth,152);
});
