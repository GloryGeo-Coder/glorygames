'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public'),errors=[],missing=[];let browser;
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();try{let data=fs.readFileSync(f);if(path.relative(root,f).split(path.sep).join('/')==='games/neon-hover-runner/game.js')data=data.toString().replace('  boot();','  window.hoverQA={state,images,update,draw,drawPlayer,advanceLevel,activateBoost,gameOver, get missionDone(){return missionComplete},get charge(){return boostMeter},get zone(){return zoneIndex},get running(){return running},get paused(){return paused},get musicGain(){return musicGain},get effectsGain(){return effectsGain},set boost(v){boostMeter=v},get boostTimer(){return boostTimer},set boostTimer(v){boostTimer=v}};\n  boot();');res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png'})[path.extname(f)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&new URL(r.url()).pathname.startsWith('/games/'))missing.push(r.url())});const url=`http://127.0.0.1:${server.address().port}/games/neon-hover-runner/?scores=0`;await p.goto(url);await p.waitForFunction(()=>window.hoverQA&&Object.values(hoverQA.images).every(x=>x&&x.naturalWidth));assert.match(await p.locator('#panelText').textContent(),/blackout/i);
for(const size of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:844,height:390},{width:1440,height:900}]){await p.setViewportSize(size);await p.locator('#btnStart').scrollIntoViewIfNeeded();const b=await p.locator('#btnStart').boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=size.width+1&&b.y+b.height<=size.height+1,JSON.stringify({size,b}));const canvas=await p.locator('#c').boundingBox();assert.ok(canvas.width>=size.width-2&&canvas.height>=size.height-2);{const stats=await p.locator('.statsCard').boundingBox(),meters=await p.locator('.meters').boundingBox();assert.ok(meters.y>=stats.y+stats.height,JSON.stringify({size,stats,meters}));}}
await p.setViewportSize({width:390,height:844});await p.locator('#btnStart').click();assert.equal(await p.evaluate(()=>hoverQA.running),true);
// Cancelled gestures must not be interpreted as taps.
await p.evaluate(()=>{
  const canvas=document.querySelector('#c');
  for(const type of ['pointerdown','pointercancel']){
    canvas.dispatchEvent(new PointerEvent(type,{clientX:160,clientY:430,pointerId:1,pointerType:'touch'}));
  }
});
assert.equal(await p.evaluate(()=>hoverQA.state.player.vy),0);
// Slow swipes must accumulate movement across pointer events.
await p.evaluate(()=>{let c=document.querySelector('#c');for(const [type,x] of [['pointerdown',160],['pointermove',170],['pointermove',180],['pointermove',190],['pointerup',190]])c.dispatchEvent(new PointerEvent(type,{clientX:x,clientY:420,bubbles:true,pointerId:1,pointerType:'touch'}));});assert.equal(await p.evaluate(()=>hoverQA.state.player.laneTarget),3);
// Direction changes within one uninterrupted touch must not retain old axis drift.
const directionChanges = await p.evaluate(() => {
  const c = document.querySelector('#c'), q = hoverQA, lanes = [];
  q.state.player.laneTarget = 2;
  for (const [type, x, y] of [
    ['pointerdown', 160, 420], ['pointermove', 160, 520],
    ['pointermove', 190, 520], ['pointermove', 220, 520],
    ['pointermove', 190, 520], ['pointerup', 190, 520]
  ]) {
    c.dispatchEvent(new PointerEvent(type, { clientX:x, clientY:y, bubbles:true, pointerId:2, pointerType:'touch' }));
    lanes.push(q.state.player.laneTarget);
  }
  return lanes;
});
assert.deepEqual(directionChanges, [2, 2, 3, 4, 3, 3]);
await p.keyboard.press('Space');assert.ok(await p.evaluate(()=>hoverQA.state.player.vy)>0);await p.evaluate(()=>{hoverQA.boost=1;hoverQA.activateBoost()});assert.ok(await p.evaluate(()=>hoverQA.boostTimer)>0);
const frames=await p.evaluate(()=>{const q=hoverQA,ctx=document.querySelector('#c').getContext('2d'),orig=ctx.drawImage,result=[];ctx.drawImage=function(img,...args){if(img===q.images.riderAtlas)result.push(args.slice(0,2));return orig.call(this,img,...args)};q.boostTimer=0;q.state.player.jump=0;q.state.player.laneIndex=q.state.player.laneTarget;q.drawPlayer(1);q.state.player.laneIndex=0;q.state.player.laneTarget=4;q.drawPlayer(1);q.state.player.jump=10;q.drawPlayer(1);q.boostTimer=1;q.drawPlayer(1);ctx.drawImage=orig;return result});assert.deepEqual(frames,[[0,0],[512,0],[0,512],[512,512]]);
await p.locator('#uiPause').click();assert.equal(await p.evaluate(()=>hoverQA.paused),true);await p.locator('#musicVolume').fill('20');await p.locator('#effectsVolume').fill('40');assert.ok(Math.abs(await p.evaluate(()=>hoverQA.musicGain.gain.value)-.2)<.001);assert.ok(Math.abs(await p.evaluate(()=>hoverQA.effectsGain.gain.value)-.4)<.001);await p.locator('#btnStart').click();assert.equal(await p.evaluate(()=>hoverQA.paused),false);
if(process.env.HOVER_SCREENSHOTS){fs.mkdirSync(process.env.HOVER_SCREENSHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.HOVER_SCREENSHOTS,'play-zone-1.png')});}
// Reopening at the first district boundary restores the entry rather than advancing a second time.
await p.evaluate(()=>hoverQA.advanceLevel());
const checkpointHud = () => p.evaluate(()=>['zoneName','score','lives','rewards','boostLabel'].map(id=>document.getElementById(id).textContent));
const entry = await checkpointHud();
await p.reload();
await p.getByRole('button',{name:'Resume Metro Surge'}).waitFor();
assert.deepEqual(await checkpointHud(),entry);
await p.locator('#btnStart').click();
assert.equal(await p.evaluate(()=>hoverQA.zone),1);
p.once('dialog',d=>d.accept());await p.locator('#uiRestart').click();
assert.equal(await p.evaluate(()=>localStorage.getItem('gg_neon_hover_runner_zone_v1')),null);
assert.equal(await p.evaluate(()=>hoverQA.zone),0);
for(let i=1;i<5;i++){await p.evaluate(()=>hoverQA.advanceLevel());assert.equal(await p.evaluate(()=>hoverQA.zone),i);assert.equal(await p.evaluate(()=>hoverQA.paused),true);assert.match(await p.locator('#panelText').textContent(),/mission/i);if(process.env.HOVER_SCREENSHOTS){fs.mkdirSync(process.env.HOVER_SCREENSHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.HOVER_SCREENSHOTS,`zone-${i+1}.png`)});}await p.locator('#btnStart').click();if(process.env.HOVER_SCREENSHOTS){await p.screenshot({path:path.join(process.env.HOVER_SCREENSHOTS,`play-zone-${i+1}.png`)});}}
await p.evaluate(()=>hoverQA.advanceLevel());assert.match(await p.locator('#panelTitle').textContent(),/Campaign Complete/);assert.match(await p.locator('#panelText').textContent(),/lights return/i);assert.ok(Number(await p.evaluate(()=>localStorage.getItem('gg_neon_hover_runner_best_v3')))>0);assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);await c.close();
// Follow visible supply drops at a fixed timestep. Never grant progress or teleport.
for (const [width,height,touch] of [[1280,720,false],[390,844,true],[844,390,true]]) {
  const ride=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
  ride.on('pageerror',e=>errors.push(e.message));
  await ride.goto(url);
  await ride.waitForFunction(()=>window.hoverQA && window.hoverQA.images.riderAtlas);
  const result=await ride.evaluate(touch=>{
    const q=hoverQA,canvas=document.querySelector('#c'),earned=[];
    function steer(dir){
      if(!touch){
        const key=dir===0?'Shift':dir>0?'ArrowRight':'ArrowLeft';
        window.dispatchEvent(new KeyboardEvent('keydown',{key}));
        return;
      }
      for(const [type,moved] of [['pointerdown',false],['pointermove',true],['pointerup',true]]){
        canvas.dispatchEvent(new PointerEvent(type,{clientX:180+(moved?dir*37:0),clientY:240-(moved&&!dir?54:0),pointerId:1,pointerType:'touch'}));
      }
    }
    for(let district=0;district<5;district++){
      document.querySelector('#btnStart').click();
      let frames=0,done=false;
      while(q.zone===district && q.running && !q.paused && frames++<2400){
        const next=q.state.objects.find(o=>o.type==='pickup' && o.progress>=.64 && o.progress<.94 && (district||o.kind==='orb'));
        if(next && next.laneIndex!==q.state.player.laneTarget) steer(Math.sign(next.laneIndex-q.state.player.laneTarget));
        if(district===1 && !q.boostTimer && q.charge>=.34) steer(0);
        q.update(1/60);
        if(q.missionDone)done=true;
        if(frames%120===0)q.draw(frames*1000/60);
      }
      const saved=window.NeonCheckpoint.read(localStorage);
      if(district<4 && saved?.zone!==district+1)throw Error("Missing next district after "+district);
      if(district===4 && saved)throw Error("Final checkpoint was not cleared");
      earned.push([district,done,frames]);
      if(!done||frames>=2400||(!q.running&&district<4))break;
    }
    return {earned,title:document.querySelector('#panelTitle').textContent};
  },touch);
  console.log(width,result);
  assert.equal(result.earned.filter(row=>row[1]).length,5);
  assert.ok(result.earned[3][2]>=18*60);
  assert.match(result.title,/Campaign Complete/);
  await ride.close();
}
assert.deepEqual(errors,[]);
const blocked=await browser.newContext({viewport:{width:320,height:568},hasTouch:true});await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});window.AudioContext=undefined;window.webkitAudioContext=undefined;});const b=await blocked.newPage();b.on('pageerror',e=>errors.push(e.message));await b.goto(url);await b.locator('#btnStart').click();assert.equal(await b.evaluate(()=>hoverQA.running),true);await b.evaluate(()=>hoverQA.gameOver('Test'));assert.deepEqual(errors,[]);await blocked.close();console.log('Neon Hover: mobile viewports, gestures, rider frames, audio controls, all five story zones, best score and fallbacks passed.');
})().catch(e=>{console.error(e,errors,missing);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
