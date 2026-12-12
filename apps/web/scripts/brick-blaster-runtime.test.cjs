const {test}=require('node:test'),assert=require('node:assert/strict');
const {boot}=require('./helpers/brick-runtime.cjs'),{physicsScale}=require('../public/games/brick-blaster/brick-layout.js');
const PREF='gg_brick_blaster_controls_v1';
const start=r=>r.elements.get('btnStart').click();
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
const place=(r,{x=r.probe.paddle.x,y=r.probe.paddle.y-65,vx=0,vy=100,fire=false}={})=>{const b=r.probe.makeBall(false,x,y);Object.assign(b,{vx,vy,fire});r.probe.balls.splice(0,r.probe.balls.length,b);return b;};
const brick=(r,row,col=2,hp=1,type='normal')=>{const g=r.probe.grid(r.probe.state.viewW,r.probe.state.viewH,r.probe.state.boardRows,r.probe.state.boardCols);return {...require('../public/games/brick-blaster/brick-layout.js').cell(g,row,col),row,col,hp,maxHp:hp,type,color:'#a78bfa',pulse:0};};

test('Play retains classic level generation, scoring, three lives, launch and six power-ups',()=>{const r=boot();assert.ok(!r.probe.state.running);assert.equal(r.probe.state.lives,3);assert.equal(r.probe.state.level,1);assert.ok(r.probe.bricks.length>15);start(r);assert.ok(r.elements.get('panel').hidden);assert.ok(r.probe.balls[0].stuck);r.elements.get('btnLaunch').click();assert.ok(!r.probe.balls[0].stuck);for(const p of ['W','S','L','M','F','K'])r.probe.applyPowerUp(p);assert.equal(r.probe.balls.length,3);assert.equal(r.probe.state.lives,4);assert.equal(r.probe.state.score,450);assert.ok(r.probe.balls.every(b=>b.fire));assert.ok(r.probe.paddle.w>r.probe.paddle.baseW);});

test('relative touch keeps its starting position and completes a quick drag after release',()=>{const r=boot();start(r);const before=r.probe.paddle.x;r.event('controlZone','pointerdown',25);close(r.probe.paddle.targetX,before);r.event('controlZone','pointermove',105);close(r.probe.paddle.targetX,before+80);r.event('controlZone','pointerup',105);r.step(.3);assert.ok(r.probe.paddle.x>before+79);assert.ok(r.probe.balls[0].stuck);assert.equal(r.captures.size,0);});

test('direct touch and desktop mouse follow position; preference changes persist safely',()=>{const saved=new Map(),r=boot({saved});r.elements.get('controlMode').value='direct';r.elements.get('controlMode').emit('change');start(r);r.drag('controlZone',300,260);r.step(.3);assert.ok(r.probe.paddle.x>259&&r.probe.paddle.x<261);const second=boot({saved});assert.equal(second.probe.prefs.controlMode,'direct');start(second);second.drag('c',100,150,{pointerType:'mouse'});second.step(.3);close(second.probe.paddle.x,150,.1);assert.ok(!JSON.parse(saved.get(PREF)).muted);});

test('a tap launches, while long holds, cancelled swipes and out-and-back drags do not',()=>{const r=boot();start(r);r.event('controlZone','pointerdown',100);r.elapse(300);r.event('controlZone','pointerup',100);assert.ok(r.probe.balls[0].stuck);r.event('controlZone','pointerdown',100);r.event('controlZone','pointermove',220);r.event('controlZone','pointermove',100);r.event('controlZone','pointerup',100);assert.ok(r.probe.balls[0].stuck);r.event('controlZone','pointerdown',100);r.event('controlZone','pointercancel',100);assert.ok(r.probe.balls[0].stuck);r.tap('controlZone',100);assert.ok(!r.probe.balls[0].stuck);});

test('second fingers, right click and pointer capture loss never steal steering or launch',()=>{const r=boot();start(r);r.event('controlZone','pointerdown',100,25,{pointerId:1});r.event('c','pointerdown',300,25,{pointerId:2});assert.equal(r.probe.pointer.id,1);r.event('controlZone','pointermove',300,25,{pointerId:2});close(r.probe.paddle.targetX,195);r.event('controlZone','lostpointercapture',100,25,{pointerId:1});assert.equal(r.probe.pointer.id,null);r.event('controlZone','pointerup',100,25,{pointerId:1});assert.ok(r.probe.balls[0].stuck);r.event('c','pointerdown',300,25,{pointerId:3,button:2});assert.equal(r.probe.pointer.id,null);});

test('coalesced events and offset arena coordinates preserve the intended paddle destination',()=>{const r=boot({offsetX:31,offsetY:95});start(r);r.event('controlZone','pointerdown',100);r.event('controlZone','pointermove',190,25,{getCoalescedEvents:()=>[{clientX:171,clientY:770},{clientX:201,clientY:770}]});r.event('controlZone','pointerup',190);r.step(.4);close(r.probe.paddle.x,285,.1);});

test('pause freezes ball, drops, score, combos and all three timed effects for real elapsed time',()=>{const r=boot();start(r);r.probe.applyPowerUp('W');r.probe.applyPowerUp('F');r.probe.applyPowerUp('K');r.probe.drops.push({x:150,y:100,r:11,vy:150,type:'L',spin:0});r.probe.setState({comboTimer:2});const b=place(r),snapshot={x:b.x,y:b.y,drop:r.probe.drops[0].y,time:r.probe.state.playTime,score:r.probe.state.score,combo:r.probe.state.comboTimer,w:r.probe.paddle.w};r.probe.setPaused(true);r.elapse(120000);r.step(15);r.probe.draw();assert.equal(b.x,snapshot.x);assert.equal(b.y,snapshot.y);assert.equal(r.probe.drops[0].y,snapshot.drop);assert.equal(r.probe.state.playTime,snapshot.time);assert.equal(r.probe.state.score,snapshot.score);assert.equal(r.probe.state.comboTimer,snapshot.combo);assert.equal(r.probe.paddle.w,snapshot.w);r.elements.get('btnStart').click();r.probe.balls[0].stuck=true;r.step(7.9);assert.ok(r.probe.state.stickyUntil>r.probe.state.playTime);r.step(.2);assert.equal(r.probe.state.stickyUntil,0);r.step(.5);assert.equal(r.probe.state.fireballUntil,0);r.step(2);assert.equal(r.probe.paddle.widenUntil,0);});

test('hidden tabs, focus loss, platform pause and menus clear captured pointers and held keys',()=>{const r=boot();start(r);r.event('controlZone','pointerdown',10);r.win.emit('keydown',{key:'d',target:r.canvas});r.doc.hidden=true;r.doc.emit('visibilitychange');assert.ok(r.probe.state.paused);assert.equal(r.captures.size,0);r.doc.hidden=false;r.doc.emit('visibilitychange');assert.ok(r.probe.state.paused);r.elements.get('btnStart').click();r.win.emit('blur');assert.ok(r.probe.state.paused);r.elements.get('btnStart').click();r.win.emit('message',{origin:'https://webgamearena.com',data:{type:'GG_PAUSE',payload:{paused:true}}});r.elements.get('btnStart').click();assert.ok(r.probe.state.paused);r.win.emit('message',{origin:'https://webgamearena.com',data:{type:'GG_PAUSE',payload:{paused:false}}});r.elements.get('btnStart').click();assert.ok(!r.probe.state.paused);r.elements.get('btnChat').click();assert.ok(r.probe.state.paused);assert.ok(r.messages.some(m=>m.type==='overlay'));});

for(const [name,w,h] of [['small portrait',320,390],['phone portrait',390,650],['phone landscape',844,235],['short landscape',640,170],['tablet',1024,570],['desktop',1366,600],['4K',3840,1990]])test('all arcade brick types and late levels fit '+name,()=>{
 const r=boot({width:w,height:h});for(const level of [1,3,5,10,25,60]){r.probe.setState({level});r.probe.buildLevel(level);assert.ok(r.probe.bricks.length>0);for(const b of r.probe.bricks){assert.ok(b.x>=0&&b.x+b.w<=w+.001);assert.ok(b.y>=0&&b.y+b.h<r.probe.paddle.y-r.probe.paddle.h/2-30);assert.ok(b.w>=14&&b.h>=5);}r.probe.draw();}assert.ok(r.canvas.width*r.canvas.height<=3000000);assert.ok(r.probe.paddle.x>=r.probe.paddle.w/2);assert.ok(r.probe.paddle.x+r.probe.paddle.w/2<=w);assert.ok(r.drawCalls>0);
});

test('rotation preserves every surviving brick identity, HP, score, lives and active power-ups',()=>{const r=boot({width:1366,height:600});r.probe.setState({level:25});r.probe.buildLevel(25);start(r);r.probe.applyPowerUp('W');r.probe.applyPowerUp('F');r.probe.applyPowerUp('K');r.probe.bricks.splice(10,4);r.probe.bricks[0].hp=2;const ids=[...r.probe.bricks],hp=ids.map(b=>b.hp),score=r.probe.state.score,rows=r.probe.state.boardRows,cols=r.probe.state.boardCols,b=place(r,{x:1000,y:300,vx:-250,vy:350});const seconds=r.probe.state.playTime;
 for(const [w,h] of [[320,650],[844,235],[390,650],[1366,600]]){r.resizeTo(w,h);assert.ok(r.probe.state.paused);assert.equal(r.probe.state.score,score);assert.equal(r.probe.state.lives,3);assert.equal(r.probe.state.boardRows,rows);assert.equal(r.probe.state.boardCols,cols);assert.equal(r.probe.state.playTime,seconds);assert.equal(r.probe.bricks.length,ids.length);r.probe.bricks.forEach((br,i)=>{assert.equal(br,ids[i]);assert.equal(br.hp,hp[i]);assert.ok(br.x>=0&&br.x+br.w<=w+.001);assert.ok(br.y+br.h<r.probe.paddle.y-30);});assert.ok(b.x>=b.r&&b.x<=w-b.r);assert.ok(r.probe.paddle.w>r.probe.paddle.baseW);r.elements.get('btnStart').click();}
});

test('resize does not trap a ball inside a surviving brick or charge a collision',()=>{const r=boot({width:390,height:650});start(r);const first=r.probe.bricks[0],b=place(r,{x:first.x+first.w/2,y:first.y+first.h/2,vy:-200});const hp=first.hp,score=r.probe.state.score;r.resizeTo(844,235);assert.equal(first.hp,hp);assert.equal(r.probe.state.score,score);assert.ok(!r.probe.bricks.some(br=>r.probe.circleRectHit(b.x,b.y,b.r,br.x,br.y,br.w,br.h)));});

test('fixed-step paddle and brick collisions remain reliable at high speed and low render rates',()=>{for(const fps of [15,30,60,120]){const r=boot({width:640,height:170});r.probe.setState({level:25});r.probe.buildLevel(25);start(r);r.probe.bricks.splice(0,r.probe.bricks.length,brick(r,0,0,20,'boss'));const b=place(r,{y:r.probe.paddle.y-32,vy:230});for(let i=0;i<Math.ceil(fps*.2);i++)r.frame(1000/fps);assert.ok(b.vy<0,`paddle at ${fps}fps`);assert.equal(r.probe.state.lives,3);const br=brick(r,3,2,20,'boss');r.probe.bricks.splice(0,1,br);Object.assign(b,{x:br.x+br.w/2,y:br.y+br.h+b.r+5,vx:0,vy:-230});b.touching.clear();for(let i=0;i<Math.ceil(fps*.1);i++)r.frame(1000/fps);assert.ok(br.hp<20,`brick at ${fps}fps`);assert.ok(b.vy>0);}});

test('a fireball damages a surviving brick once per crossing; ordinary hits resolve out of bricks',()=>{const r=boot();start(r);const br=brick(r,1,2,20,'boss');r.probe.bricks.splice(0,r.probe.bricks.length,br);const b=place(r,{x:br.x+br.w/2,y:br.y+br.h+8,vy:-100,fire:true});r.step(.2);assert.equal(br.hp,18);assert.equal(r.probe.state.score,14);b.fire=false;b.touching.clear();Object.assign(b,{x:br.x+br.w/2,y:br.y+br.h+10,vx:0,vy:-300});r.step(.1);assert.equal(br.hp,17);assert.ok(b.vy>0);});

test('explosive chains, bonus drops, level completion, final submission and restart preserve the score bridge',()=>{const r=boot();start(r);const a=brick(r,0,1,1,'explode'),b=brick(r,0,2,1);r.probe.bricks.splice(0,r.probe.bricks.length,a,b);r.probe.breakBrick(0,r.probe.balls[0]);assert.equal(r.probe.bricks.length,0);const score=r.probe.state.score;r.step(.01);assert.equal(r.probe.state.level,2);assert.equal(r.probe.state.lives,4);assert.ok(r.probe.state.score>score);assert.ok(!r.probe.state.running);r.elements.get('btnStart').click();r.elements.get('btnSubmit').click();assert.ok(r.probe.state.paused);assert.ok(r.messages.some(m=>m.data?.type==='GG_SCORE'&&m.data.gameSlug==='brick-blaster'));assert.ok(r.messages.some(m=>m.type==='final'&&m.payload.mode==='final'));r.probe.endGame();assert.ok(r.messages.some(m=>m.type==='final'&&m.payload.mode==='game_over'));r.elements.get('btnRestart').click();assert.equal(r.probe.state.score,0);assert.equal(r.probe.state.level,1);assert.equal(r.probe.state.lives,3);assert.ok(r.probe.state.running);});

test('losing the last multiball costs one life and restores one waiting ball',()=>{const r=boot();start(r);r.probe.applyPowerUp('M');for(const b of r.probe.balls)Object.assign(b,{stuck:false,y:900,vx:0,vy:100});r.step(.01);assert.equal(r.probe.state.lives,2);assert.equal(r.probe.balls.length,1);assert.ok(r.probe.balls[0].stuck);});

test('keyboard ignores settings and fullscreen shortcuts; paused P resumes from its focused button',()=>{const r=boot();r.win.emit('keydown',{key:'Enter',target:r.elements.get('btnStart')});assert.ok(!r.probe.state.running);r.win.emit('keydown',{key:'Enter',target:r.canvas,altKey:true});assert.ok(!r.probe.state.running);start(r);r.win.emit('keydown',{key:'d',target:r.elements.get('controlMode')});r.step(.1);close(r.probe.paddle.x,195);r.win.emit('keydown',{key:'p',target:r.canvas});assert.ok(r.probe.state.paused);r.win.emit('keydown',{key:'p',target:r.elements.get('btnStart')});assert.ok(!r.probe.state.paused);r.win.emit('keydown',{key:'d',target:r.canvas});r.step(.1);assert.ok(r.probe.paddle.x>220);r.win.emit('blur');r.elements.get('btnStart').click();const x=r.probe.paddle.x;r.step(.1);close(r.probe.paddle.x,x);});

test('blocked or malformed storage and metadata completion cannot replace a live pause screen',async()=>{for(const opts of [{failStorage:true},{saved:new Map([[PREF,'{broken']])},{saved:new Map([[PREF,JSON.stringify({controlMode:'untrusted',muted:'yes'})]])}]){const r=boot(opts);start(r);r.probe.setPaused(true);await Promise.resolve();await Promise.resolve();assert.equal(r.elements.get('panelTitle').textContent,'Paused');assert.equal(r.probe.prefs.controlMode,'relative');assert.equal(r.probe.prefs.muted,false);r.elements.get('btnSound').click();assert.ok(r.probe.prefs.muted);}});

for(const [name,w,h] of [['portrait',390,650],['landscape',844,235]])test('real touch controls complete two successive classic levels in '+name,()=>{
 const r=boot({width:w,height:h,seed:120});r.elements.get('controlMode').value='direct';r.elements.get('controlMode').emit('change');start(r);
 function reflect(x,radius){const span=w-2*radius,a=((x-radius)%(span*2)+span*2)%(span*2);return radius+(a<=span?a:2*span-a);}
 for(let frame=0;frame<120*60&&r.probe.state.level<3&&!r.probe.state.gameOver;frame++){
  if(!r.probe.state.running)start(r);
  const pad=r.probe.paddle,balls=r.probe.balls,down=balls.filter(b=>!b.stuck&&b.vy>0).sort((a,b)=>(pad.y-a.y)/a.vy-(pad.y-b.y)/b.vy)[0],b=down||balls[0];let x=pad.x;
  if(b){if(b.stuck)r.elements.get('btnLaunch').click();else if(down){const t=Math.max(0,(pad.y-pad.h/2-b.r-b.y)/b.vy),landing=reflect(b.x+b.vx*t,b.r),target=[...r.probe.bricks].sort((a,c)=>Math.abs(a.x+a.w/2-landing)-Math.abs(c.x+c.w/2-landing))[0],angle=target?Math.atan2(target.x+target.w/2-landing,pad.y-target.y):0;x=landing-Math.max(-.8,Math.min(.8,angle/(Math.PI*.39)))*pad.w/2;}}
  if(r.probe.pointer.id===null)r.event('controlZone','pointerdown',x);r.event('controlZone','pointermove',x);r.frame(1000/60);
 }
 assert.equal(r.probe.state.level,3);assert.ok(r.probe.state.score>1000);assert.ok(r.probe.state.lives>0);assert.ok(!r.probe.state.gameOver);
});

test('tapping the selected mode in Pause preserves both Classic and campaign runs',()=>{
  for (const mode of ['btnClassic','btnCampaign']) {
    const r=boot();
    r.elements.get(mode).click();
    start(r);
    r.probe.setState({score:320,lives:2});
    r.elements.get('btnPause').click();
    const board=r.probe.bricks;
    r.elements.get(mode).click();
    assert.equal(r.probe.state.paused,true);
    assert.equal(r.probe.state.score,320);
    assert.equal(r.probe.state.lives,2);
    assert.equal(r.probe.bricks,board);
    r.elements.get('btnStart').click();
    assert.equal(r.probe.state.paused,false);
  }
});

test('Breach the Grid reserves charge and cache colours and keeps both mirrored targets intact',()=>{
  const r=boot();
  r.probe.selectMission(0);
  const tiles=r.probe.bricks;
  const normal=new Set(tiles.filter(b=>b.type==='normal').map(b=>b.color));
  assert.ok(normal.size>=5);
  for(const type of ['explode','bonus']){
    const targets=tiles.filter(b=>b.type===type);
    assert.equal(targets.length,2);
    for(const target of targets)assert.ok(!normal.has(target.color));
  }
  const armour=tiles.find(b=>b.type==='heavy');
  assert.equal(armour.hp,2);
  r.probe.campaign.hitBrick(armour);
  assert.equal(armour.hp,1);
  assert.equal(armour.maxHp,2);
  r.probe.draw();
  const charge=tiles.find(b=>b.type==='explode');
  r.probe.campaign.hitBrick(charge);
  assert.ok(!tiles.includes(armour));
  assert.ok(r.probe.campaign.drain().some(event=>event.drop));
});

test('the centre diamond returns straight and the striped wings deflect to the indicated side',()=>{
  for(const [width,height] of [[1280,515],[390,633],[568,166]]){
    const r=boot({width,height});
    start(r);
    const {paddle}=r.probe;
    for(const side of [-1,0,1]){
      const ball=place(r,{x:paddle.x+side*paddle.w*.35,y:paddle.y-paddle.h/2-r.probe.balls[0].r-.1,vy:300});
      r.probe.updateBall(ball,0,1/120);
      assert.ok(ball.vy<0);
      assert.equal(Math.sign(ball.vx),side);
      r.probe.draw();
    }
  }
});
