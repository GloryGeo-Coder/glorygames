/* Optional browser QA: PLAYWRIGHT_MODULE=/path/to/playwright-core CHROMIUM_EXECUTABLE=/path/to/chrome node apps/web/scripts/math-sprint-browser.cjs */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),os=require('node:os');
const L=require('../public/games/math-sprint-arena/learning-data.js'),root=path.resolve(__dirname,'../public');
const output=process.env.MATH_QA_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'math-sprint-qa-'));fs.mkdirSync(output,{recursive:true});
const server=http.createServer((req,res)=>{const route=decodeURIComponent(req.url.split('?')[0]);const file=path.resolve(root,'.'+route,route.endsWith('/')?'index.html':'');if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{let browser;const results=[];try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']});
 const url=`http://127.0.0.1:${server.address().port}/games/math-sprint-arena/?scores=0`;
 for(const[width,height,touch]of [[320,568,true],[568,320,true],[390,844,true],[844,390,true],[768,1024,true],[1024,768,true],[1160,700,false],[1280,600,false],[1440,900,false]].filter(s=>!process.env.MATH_QA_WIDTH||process.env.MATH_QA_WIDTH.split(',').map(Number).includes(s[0]))){
  console.log(`Checking ${width}x${height}`);const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'}),page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ERR_ABORTED'))errors.push(`${r.url()}: ${r.failure()?.errorText}`);});page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  const tap=async sel=>touch?page.locator(sel).tap():page.locator(sel).click();
  const bounds=async selector=>{const b=await page.locator(selector).boundingBox();assert.ok(b&&b.width>0&&b.height>0,`${width} ${selector} visible`);assert.ok(b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=page.viewportSize().height+1,`${width} ${selector}: ${JSON.stringify(b)}`);};
  const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1),`${width}: page overflow`);
  const current=()=>page.evaluate(()=>{const p=window.MathArenaApp.profile;return window.MathLearning.current(window.MathLearning.sessionsFor(p,p.activeGrade)[p.activeMode]);});
  const checkTrack = async completed => {
    assert.equal(await page.locator('#taskProgress').evaluate(meter => meter.value), completed);
    assert.equal(await page.locator('.track-tiles .lit').count(), completed + 1);
    assert.equal(await page.locator('#numberTrack').getAttribute('data-complete'), String(completed === 5));
  };
  const enter=async t=>{
   if(await page.locator('#learningNext').isVisible()){assert.match(await page.locator('#feedbackText').textContent(),/Solved/);return;}
   if(t.kind==='place'){const digits=String(t.value).padStart(4,'0').split('').map(Number),current=String(await page.locator('#entryValue').textContent()).padStart(4,'0').split('').map(Number);for(let i=0;i<4;i++){const delta=(digits[i]-current[i]+10)%10,dir=delta<=5?0:1,count=Math.min(delta,10-delta);for(let n=0;n<count;n++)await tap(`.place-column:nth-child(${i+1}) button:nth-of-type(${dir+1})`);}}
   else if(t.kind==='fraction'){for(let i=0;i<t.parts;i++){const selector=`.fraction-parts button:nth-child(${i+1})`,on=await page.locator(selector).getAttribute('aria-pressed')==='true';if(on!==(i<t.take))await tap(selector);}}
   else if(t.kind==='choice')await tap(`[data-choice="${t.answer}"]`);
   else if(t.kind==='mirror'){for(let i=0;i<6;i++){const selector=`[data-bit="${i}"]`,on=await page.locator(selector).getAttribute('aria-pressed')==='true';if(on!==!!(Number(t.answer)&(1<<i)))await tap(selector);}}
   else if(t.kind==='tile'){for(let i=0;i<t.rows*t.columns;i++){const selector=`[data-tile="${i}"]`;if(await page.locator(selector).getAttribute('aria-pressed')!=='true')await tap(selector);}}
   else if(t.kind==='tally'){for(let i=0;i<3;i++){const n=Number(await page.locator(`.tally-column:nth-child(${i+1}) strong`).textContent()),delta=t.counts[i]-n;for(let j=0;j<Math.abs(delta);j++)await tap(`[data-tally="${i}"][data-delta="${delta>0?1:-1}"]`);}}
   else{const old=await page.locator('#entryValue').textContent();if(old!=='…')for(let i=0;i<old.length;i++)await tap('[data-key="delete"]');for(const key of t.answer)await tap(`[data-key="${key}"]`);}
   await tap('#learningCheck');assert.match(await page.locator('#feedbackText').textContent(),/Solved/);await bounds('#learningNext');
   if(await page.locator('#responsePanel .number-pad').count()){const response=await page.locator('#responsePanel').boundingBox(),feedback=await page.locator('#learningFeedback').boundingBox();assert.ok(response.y+response.height<=feedback.y+1,`${width}: solved response overlaps explanation`);}
  };
  if(width===320){
   let releaseScript,requestArrived;
   const gate=new Promise(resolve=>{releaseScript=resolve;});
   const requested=new Promise(resolve=>{requestArrived=resolve;});
   await page.route('**/learning-ui.js*',async route=>{requestArrived();await gate;await route.continue();});
   const opening=page.goto(url);
   try{
    await requested;
    for(const id of ['adventureStart','learnStart','reviewStart','sprintStart'])assert.ok(await page.locator('#'+id).isDisabled());
   }finally{releaseScript();}
   await opening;
   for(const id of ['adventureStart','learnStart','reviewStart','sprintStart'])assert.ok(await page.locator('#'+id).isEnabled());
  }else await page.goto(url);
await page.waitForFunction(()=>window.__wgaGameTab&&window.MathArenaApp);assert.equal(await page.locator('.mission-choice:disabled').count(),19);await page.screenshot({path:path.join(output,`${width}-home.png`)});
  await tap('#adventureStart');await noOverflow();await bounds('#learningPrompt');await bounds('#learningCheck');await bounds('#responsePanel');
  await tap('#learningCheck');assert.match(await page.locator('#feedbackText').textContent(),/Not quite/);await checkTrack(0);await tap('#learningHint');assert.match(await page.locator('#feedbackText').textContent(),/Hint 1\/3/);await page.screenshot({path:path.join(output,`${width}-place.png`)});
  // An in-progress manipulative and hint checkpoint survives a real reload.
  await tap('.place-column:nth-child(1) button:first-of-type');await page.reload();await tap('#adventureStart');assert.equal(await page.locator('#entryValue').textContent(),'1000');assert.match(await page.locator('#feedbackText').textContent(),/Hint 1\/3/);
  for(const [index,t] of L.missions[0].tasks.entries()){await enter(t);await checkTrack(index + 1);await tap('#learningNext');}
  assert.match(await page.locator('#summaryResult').textContent(),/4 independent · 1 with support/);assert.match(await page.innerText('#pathReward'),/Trail Starter/);
  await tap('#pathReward button');
  assert.match(await page.innerText('#awardSheet'),/5 activities/);
  assert.equal(await page.locator('#awardSheet .wgaFounder').innerText(),'CEO/Founder WebGameArena');
  assert.equal(await page.locator('#awardSheet .wgaFounder svg path').count(),2);
  await page.fill('#awardName','River');
  assert.equal(await page.innerText('.recipient'),'River');
  assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('River')),false);
  // Exercise the browser print layout, including beforeprint and afterprint.
  for(const format of ['A4','Letter']){
    const bytes=await page.pdf({format,printBackground:false});
    assert.equal((bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
    assert.ok(bytes.length>10000,'certificate should contain printable content');
    assert.equal(await page.locator('#awardPrint > *').count(),0);
  }
  await tap('#closeAward');
  assert.equal(await page.inputValue('#awardName'),'');
  await tap('#summaryHome');assert.equal(await page.locator('.mission-choice:disabled').count(),18);
  await tap('#pathOpen');assert.equal(await page.locator('#pathSteps button').count(),1);
  await tap('#pathSteps button');assert.equal(await page.inputValue('#awardName'),'');
  await tap('#closeAward');await tap('#closeMap');
  const full=width===390;
  if(full){
   for(let m=1;m<20;m++){
    await tap(`.mission-choice[data-mission="${m}"]`);
    for(let j=0;j<5;j++){
     const t=L.missions[m].tasks[j];await bounds('#learningPrompt');await bounds('#learningCheck');await noOverflow();
     if(m===1&&j===1){await tap('[data-key="5"]');await page.reload();await tap('#adventureStart');assert.equal(await page.locator('#entryValue').textContent(),'5');assert.equal(await page.locator('#taskCount').textContent(),'2 / 5');}
     if(m===1&&(j===0||j===3)){
       await tap('#visualPanel');
       const diagram=page.locator('#diagramContent svg');
       assert.match(await diagram.getAttribute('aria-label'),j===0?/forward/:/backward/);
       assert.equal(await diagram.locator('[data-line-landing]').textContent(),'?');
       await tap('#closeDiagram');
     }
     await enter(t);
     if(m===1)assert.equal(await page.locator('#visualContent [data-line-landing]').textContent(),t.answer);
     await tap('#learningNext');
    }
    if(m===8)await page.screenshot({path:path.join(output,'390-fraction-complete.png')});await tap('#summaryHome');
   }
   assert.equal(await page.locator('.mission-choice:disabled').count(),0);assert.equal(await page.locator('#chapterProgress').textContent(),'20 / 20');
  }
  // Every visual type must fit the current viewport, including the longest word problems.
  await page.locator('#practiceBrowse').check();
  for(const [m,task]of [[1,0],[2,0],[4,4],[5,0],[6,0],[7,4],[8,0],[9,4],[10,0],[10,1],[11,0],[12,0],[13,4],[14,0],[15,2],[16,0],[17,0],[18,0],[18,4],[19,4]]){
   await tap(`.mission-choice[data-mission="${m}"]`);
   for(let j=0;j<task;j++){await enter(await current());await tap('#learningNext');}
   await noOverflow();await bounds('#learningPrompt');await bounds('#learningCheck');await bounds('#responsePanel');
   for(const b of await page.locator('#responsePanel button').all()){const box=await b.boundingBox();assert.ok(box.y>=0&&box.y+box.height<=height+1&&box.width>=43&&box.height>=43,`${width}: touch target ${JSON.stringify(box)}`);}
   if(await page.locator('#visualPanel').getAttribute('data-essential')==='true'){await bounds('#visualPanel');await tap('#visualPanel');assert.equal(await page.locator('#diagramDialog').evaluate(e=>e.open),true);await bounds('#closeDiagram');await bounds('#diagramContent');if(m===18)await page.screenshot({path:path.join(output,`${width}-expanded-data.png`)});await tap('#closeDiagram');}
   if(m>=10){
    if(m===11||m===17){const selector=m===11?'[data-bit="0"]':'[data-tally="0"][data-delta="1"]';await tap(selector);const checkpoint=await page.evaluate(()=>window.MathArenaApp.profile.sessions.learn);await page.reload();await tap('#learnStart');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.sessions.learn),checkpoint);}
    await enter(await current());
   }
   await page.screenshot({path:path.join(output,`${width}-mission-${m+1}-${task}.png`)});await tap('#arenaHome');await page.locator('#practiceBrowse').check();
  }
  // Practice has separate checkpoints and never submits learning results to the score bridge.
  const before=await page.evaluate(()=>({results:window.MathArenaApp.profile.results,best:window.__wgaGameTab.scoreBridge.state().best}));
  await tap('.mission-choice[data-mission="8"]');for(let i=0;i<5;i++){await enter(await current());await tap('#learningNext');}
  assert.match(await page.locator('#summaryMode').textContent(),/Learn/);assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.results),before.results);assert.equal(await page.evaluate(()=>window.__wgaGameTab.scoreBridge.state().best),before.best);
  const oldBank=await page.evaluate(()=>window.MathArenaApp.profile.sessions.learn.bank||0);await tap('#retryMission');assert.equal(await page.evaluate(()=>window.MathArenaApp.profile.sessions.learn.bank),oldBank===0?1:0);for(let i=0;i<5;i++){await enter(await current());await tap('#learningNext');}assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.results),before.results);await tap('#summaryHome');
  // Revision saves its plan and leaves the exact active Adventure draft intact.
  await page.locator('#practiceBrowse').uncheck();await tap('.mission-choice[data-mission="1"]');await tap('[data-key="5"]');await tap('#arenaHome');const adventure=await page.evaluate(()=>window.MathArenaApp.profile.sessions.adventure);await tap('#reviewStart');const plan=await page.evaluate(()=>window.MathArenaApp.profile.sessions.revision.plan);assert.equal(plan.length,5);await enter(await current());await tap('#learningNext');await page.reload();await tap('#reviewStart');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.sessions.revision.plan),plan);assert.equal(await page.locator('#taskCount').textContent(),'2 / 5');for(let i=1;i<5;i++){await enter(await current());await tap('#learningNext');}assert.match(await page.locator('#summaryMode').textContent(),/Review/);assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.results),before.results);await tap('#summaryHome');await tap('#adventureStart');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.sessions.adventure),adventure);assert.equal(await page.locator('#entryValue').textContent(),'5');await tap('#arenaHome');
  // Grade 5 is independently selectable and keeps all Grade 4 checkpoints untouched.
  const grade4=await page.evaluate(()=>({sessions:window.MathArenaApp.profile.sessions,results:window.MathArenaApp.profile.results}));
  await page.selectOption('#gradeSelect','5');assert.equal(await page.innerText('#pathCount'),'0 / 5');assert.equal(await page.locator('#chapterProgress').textContent(),'0 / 20');assert.equal(await page.locator('.mission-choice:disabled').count(),19);await noOverflow();await bounds('#gradeSelect');
  await tap('#adventureStart');assert.match(await page.locator('#learningSkill').textContent(),/Grade 5/);await tap('[data-key="3"]');await tap('#learningHint');await page.reload();assert.equal(await page.locator('#gradeSelect').inputValue(),'5');await tap('#adventureStart');assert.equal(await page.locator('#entryValue').textContent(),'3');assert.match(await page.locator('#feedbackText').textContent(),/Hint 1/);
  for(let i=0;i<5;i++){await enter(await current());await tap('#learningNext');}await tap('#summaryHome');assert.equal(await page.locator('.mission-choice:disabled').count(),18);
  if(full){for(let m=21;m<40;m++){await tap(`.mission-choice[data-mission="${m}"]`);for(let i=0;i<5;i++){await bounds('#learningPrompt');await bounds('#learningCheck');await enter(await current());await tap('#learningNext');}if(m===39){assert.match(await page.locator('#summaryTitle').textContent(),/Discovery Festival ready/);assert.equal(await page.locator('#nextMission').isVisible(),false);}await tap('#summaryHome');}assert.equal(await page.locator('#chapterProgress').textContent(),'20 / 20');}
  // All Grade 5 models, long prompts and / fraction entry use real touch/keyboard controls.
  await page.locator('#practiceBrowse').check();
  for(const [m,index]of [[20,0],[21,4],[23,4],[24,4],[25,0],[26,2],[27,2],[28,4],[31,2],[32,2],[33,0],[34,3],[35,4],[36,4],[37,0],[38,2],[39,1]]){
   await tap(`.mission-choice[data-mission="${m}"]`);for(let i=0;i<index;i++){await enter(await current());await tap('#learningNext');}
   await noOverflow();await bounds('#learningPrompt');await bounds('#learningCheck');await bounds('#responsePanel');
   for(const b of await page.locator('#responsePanel button').all()){const box=await b.boundingBox();assert.ok(box.y>=0&&box.y+box.height<=height+1&&box.width>=43&&box.height>=43,`${width}: Grade 5 touch target ${JSON.stringify(box)}`);}
   if(await page.locator('#visualPanel').getAttribute('data-essential')==='true'){await bounds('#visualPanel');await tap('#visualPanel');await bounds('#diagramContent');await bounds('#closeDiagram');await tap('#closeDiagram');}
   const separate=async()=>{const response=await page.locator('#responsePanel').boundingBox(),feedback=await page.locator('#learningFeedback').boundingBox();assert.ok(response.y+response.height<=feedback.y+1,`${width}: Grade 5 response overlaps feedback`);};
   await separate();await tap('#learningHint');await tap('#learningHint');await tap('#learningHint');await separate();
   if(m===28){await tap('[data-key="3"]');await tap('[data-key="/"]');const partial=await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].learn);await page.reload();await tap('#learnStart');assert.equal(await page.locator('#entryValue').textContent(),'3/');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].learn),partial);}
   await enter(await current());await page.screenshot({path:path.join(output,`${width}-grade5-${m-19}.png`)});await tap('#arenaHome');await page.locator('#practiceBrowse').check();
  }
  if(full){for(let m=20;m<40;m++){await page.evaluate(m=>window.MathArenaApp.start('learn',m,true,1),m);for(let i=0;i<5;i++){await enter(await current());await tap('#learningNext');}assert.equal(await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].learn.bank),1);await tap('#summaryHome');}}
  // A Grade 5 review has its own plan and reload checkpoint, without erasing either Adventure.
  const g5Adventure=await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].adventure);await tap('#reviewStart');const g5Plan=await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].revision.plan);assert.ok(g5Plan.every(r=>r.mission>=20));await enter(await current());await tap('#learningNext');await page.reload();await tap('#reviewStart');assert.equal(await page.locator('#taskCount').textContent(),'2 / 5');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].revision.plan),g5Plan);for(let i=1;i<5;i++){await enter(await current());await tap('#learningNext');}await tap('#summaryHome');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.gradeSessions[5].adventure),g5Adventure);
  await page.selectOption('#gradeSelect','4');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.sessions),grade4.sessions);assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(window.MathArenaApp.profile.results).filter(([id])=>!id.startsWith('g5-')))),grade4.results);await tap('#adventureStart');assert.equal(await page.locator('#entryValue').textContent(),'5');await tap('#arenaHome');
  // Actual audio unlock, independent volumes and one platform fullscreen control.
  await tap('#arenaMenu > summary');await page.locator('#musicVolume').focus();await page.keyboard.press('Home');for(let n=0;n<4;n++)await page.keyboard.press('ArrowRight');await page.locator('#effectsVolume').focus();await page.keyboard.press('Home');for(let n=0;n<10;n++)await page.keyboard.press('ArrowRight');assert.deepEqual(await page.evaluate(()=>window.MathArenaApp.profile.settings),{music:.2,sfx:.5});
  if(await page.locator('.wga-tab-fullscreen').count()){assert.equal(await page.locator('#arenaMenuBody .wga-tab-fullscreen').count(),1);await tap('.wga-tab-fullscreen');await page.waitForFunction(()=>document.fullscreenElement);await tap('.wga-tab-fullscreen');await page.waitForFunction(()=>!document.fullscreenElement);}
  await tap('#arenaMenu > summary');await tap('#sprintStart');await page.waitForFunction(()=>window.MathSprintLegacy.ready);await tap('#startBtn');await bounds('#answerPad');await bounds('#pauseBtn');await bounds('#questionText');await noOverflow();await page.screenshot({path:path.join(output,`${width}-sprint.png`)});
  const question=await page.locator('#questionText').textContent(),[a,b]=question.match(/\d+/g).map(Number);await page.locator('#answerPad button').filter({hasText:new RegExp(`^${a+b}$`)}).click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('wga_math_sprint_arena_v4_sprint'))?.round===1);
  await tap('#pauseBtn');const checkpoint=await page.evaluate(()=>JSON.parse(localStorage.getItem('wga_math_sprint_arena_v4_sprint')));await page.reload();await tap('#sprintStart');await page.waitForFunction(()=>window.MathSprintLegacy.ready);assert.equal(await page.locator('#questionText').textContent(),checkpoint.question.text);await tap('#startBtn');await tap('#skipBtn');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('wga_math_sprint_arena_v4_sprint')).round),checkpoint.round);
  await tap('#arenaHome');assert.deepEqual(errors,[]);results.push({width,height,errors:errors.length});await context.close();
 }
 // Storage and Web Audio can both be denied without preventing learning or Sprint.
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await context.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}});window.AudioContext=class{constructor(){throw Error('blocked');}};window.webkitAudioContext=undefined;});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.locator('#adventureStart').tap();await page.locator('#learningHint').tap();assert.match(await page.locator('#saveStatus').textContent(),/unavailable/);await page.locator('#arenaHome').tap();await page.locator('#sprintStart').tap();await page.waitForFunction(()=>window.MathSprintLegacy.ready);await page.locator('#startBtn').tap();assert.deepEqual(errors,[]);await context.close();
 // A genuine v4.0-shaped save opens the new district without resetting old records.
 const legacy={version:1,results:{},sessions:{adventure:{mode:'adventure',mission:9,index:5,steps:Array.from({length:5},()=>({done:true,mistakes:0,hints:0})),draft:'',feedback:''},learn:{mode:'learn',mission:8,index:2,steps:Array.from({length:5},(_,i)=>({done:i<2,mistakes:0,hints:i===2?1:0})),draft:'2/6',feedback:'hint'}},activeMode:'adventure',settings:{music:.2,sfx:.5}};
 for(const m of L.missions.slice(0,10))legacy.results[m.id]={independent:5,assisted:0};
 const migrated=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await migrated.addInitScript(({key,legacy})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify(legacy));localStorage.setItem('wga_math_sprint_arena_v3_best','7654');}},{key:L.KEY,legacy});const migration=await migrated.newPage();await migration.goto(url);assert.equal(await migration.locator('#chapterProgress').textContent(),'10 / 20');await migration.locator('#adventureStart').tap();assert.equal(await migration.locator('#learningTitle').textContent(),'Shape Workshop');
 for(const t of L.missions[10].tasks){if(t.kind==='choice')await migration.locator(`[data-choice="${t.answer}"]`).tap();else for(const key of t.answer)await migration.locator(`[data-key="${key}"]`).tap();await migration.locator('#learningCheck').tap();await migration.locator('#learningNext').tap();}
 await migration.locator('#nextMission').tap();await migration.locator('[data-bit="1"]').tap();await migration.reload();await migration.locator('#adventureStart').tap();assert.equal(await migration.locator('[data-bit="1"]').getAttribute('aria-pressed'),'true');const migratedProfile=await migration.evaluate(()=>window.MathArenaApp.profile);for(const m of L.missions.slice(0,10))assert.deepEqual(migratedProfile.results[m.id],legacy.results[m.id]);assert.deepEqual(migratedProfile.sessions.learn,legacy.sessions.learn);assert.deepEqual(migratedProfile.settings,legacy.settings);assert.equal(await migration.evaluate(()=>localStorage.getItem('wga_math_sprint_arena_v3_best')),'7654');await migration.locator('#arenaHome').tap();await migration.locator('#learnStart').tap();assert.equal(await migration.locator('.fraction-parts button[aria-pressed="true"]').count(),2);assert.match(await migration.locator('#learningPrompt').textContent(),/4\/6/);await migrated.close();results.push({check:'v4.0 results, partial fractions, new-district unlock and mirror checkpoint migration',passed:true});
 // Normal-motion animation, real Web Audio unlock and live orientation changes retain the task.
 const rotating=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const rotated=await rotating.newPage();await rotated.goto(url);await rotated.locator('#adventureStart').tap();await rotated.locator('#learningHint').tap();await rotated.waitForFunction(()=>document.getElementById('coachSprite').naturalWidth>0);assert.equal(await rotated.evaluate(()=>window.MathSound.available),true);assert.equal(await rotated.locator('#coachSprite').evaluate(e=>getComputedStyle(e).animationName),'float-bot');await rotated.locator('.place-column:first-child button:first-of-type').tap();
 for(const size of [{width:844,height:390},{width:568,height:320},{width:320,height:568}]){await rotated.setViewportSize(size);assert.equal(await rotated.locator('#entryValue').textContent(),'1000');assert.equal(await rotated.locator('#taskCount').textContent(),'1 / 5');for(const selector of ['#learningPrompt','#learningCheck','#learningHint']){const b=await rotated.locator(selector).boundingBox();assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=size.width+1&&b.y+b.height<=size.height+1);}}
 await rotated.emulateMedia({reducedMotion:'reduce'});assert.equal(await rotated.locator('#coachSprite').evaluate(e=>getComputedStyle(e).animationName),'none');await rotating.close();results.push({check:'normal animation, live rotation, Web Audio and reduced motion',passed:true});
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({output,results}));
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
