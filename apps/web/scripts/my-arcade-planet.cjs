'use strict';
// Run against a local production build with synthetic data from planet-campaign.cjs.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const campaign = require('../public/games/planet-builders/campaign.js');
const dir = path.resolve(process.env.SHOTS || '.');
const port = 3542, base = 'http://127.0.0.1:'+port;
const game = '/games/planet-builders/index.html';
async function run(browser, mobile) {
  const mode = mobile ? 'mobile' : 'desktop';
  const context = await browser.newContext({
    viewport:mobile?{width:390,height:844}:{width:1366,height:768},
    isMobile:mobile,hasTouch:mobile
  });
  const errors=[];
  await context.route('**/*',r=>{
    const url=new URL(r.request().url());
    if(url.origin!==base)return r.abort();
    if(url.pathname.startsWith('/api/'))return r.fulfill({json:{user:null,messages:[],scores:[]}});
    return r.continue();
  });
  const hit=l=>mobile?l.tap():l.click();
  const resume=p=>p.locator('a.dashPlay[data-arcade-launch="planet-builders"]');
  const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+p.url());
  const shot=async(p,name)=>p.screenshot({path:path.join(dir,mode+'-'+name+'.jpg'),quality:89});
  const xp=async(p,n)=>p.locator('.wgaNavXp[aria-label^="'+n+' XP earned"]').first().waitFor({state:'attached'});
  const open=async route=>{
    const p=await context.newPage();
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(mode,e.message.slice(0,120))});
    const res=await p.goto(base+route,{waitUntil:'domcontentloaded'});
    assert.equal(res.status(),200,route);
    await p.locator('h1').first().waitFor();
    const decline=p.getByRole('button',{name:'Continue without analytics'});
    if(await decline.isVisible())await hit(decline);
    return p;
  };
  try{
    let p=await open('/play/planet-builders');
    assert.match(await p.locator('h1').first().innerText(),/Planet Builders/i);
    assert.match(await p.innerText('body'),/First Light/i);
    assert.ok(await p.locator('a[href*="/games/planet-builders/"]').count(),'launch link');
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await p.waitForFunction(()=>Array.from(document.images).some(img=>img.src.includes('/planet-builders/thumb.webp')&&img.complete&&img.naturalWidth>0));
    await fit(p);await shot(p,'guide');await p.close();
    console.log(mode,'PASS public guide');
    p=await open('/my-arcade');
    await xp(p,0);
    assert.equal(await resume(p).count(),0);
    const save=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','planet-complete.json'),'utf8'));
    save.summit={active:true,started:true,moves:'RFDFSFDRFSFS',best:''};
    await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[campaign.key,save]);
    await p.close();
    p=await open('/my-arcade');
    await resume(p).waitFor();await xp(p,300);
    assert.equal(await resume(p).getAttribute('href'),game);
    await fit(p);await shot(p,'continue');
    console.log(mode,'PASS empty guest, 4 chapters and 300 XP');
    await hit(resume(p));await p.waitForURL(base+game);
    await p.locator('#title').filter({hasText:'Beacon at dock 22'}).waitFor();
    assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),campaign.key),save);
    await fit(p);await shot(p,'dock');
    await hit(p.locator('#actions button').filter({hasText:'Unload beacon'}));
    await p.locator('#title').filter({hasText:'Ember Isles complete'}).waitFor();
    assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).summit.best,campaign.key),'RFDFSFDRFSFSD');
    await p.close();
    console.log(mode,'PASS Continue to dock 22, unload beacon and save');
    p=await open('/my-arcade#passport');
    await xp(p,350);
    const earned=p.locator('.planetAwards li[data-earned="true"]');
    await earned.nth(4).waitFor();assert.equal(await earned.count(),5);
    assert.equal(await p.locator('.maStamps li').count(),25);
    assert.equal(await p.locator('.maStamps a[href="/play/planet-builders"][data-earned="true"]').count(),1);
    await fit(p);
    await p.locator('.planetAwards').scrollIntoViewIfNeeded();await shot(p,'awards');
    await p.close();
    p=await open('/my-arcade#cabinet');
    await p.locator('#cabinet').getByText(/1 of 25 Passport stamps/).waitFor();
    await p.close();
    p=await open('/my-arcade');
    await xp(p,350);await hit(resume(p));await p.waitForURL(base+game);
    await p.locator('#title').filter({hasText:'Ember Isles complete'}).waitFor();
    await shot(p,'final');await p.close();
    assert.deepEqual(errors,[]);
    console.log(mode,'PASS all awards, 350 XP, reopen complete');
  }catch(e){
    const p=context.pages().at(-1);
    if(p){console.error(p.url(),(await p.innerText('body').catch(()=>'')).slice(0,450));await shot(p,'web-error').catch(()=>{})}
    throw e;
  }finally{await context.close()}
}
(async()=>{
 const app=require('next')({dev:false,dir:path.resolve(__dirname,'..'),hostname:'127.0.0.1',port});
 await app.prepare();
 const server=require('node:http').createServer(app.getRequestHandler());
 await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   if(process.env.ONLY!=='mobile')await run(browser,false);
   if(process.env.ONLY!=='desktop')await run(browser,true);
 }finally{await browser.close();server.close();await app.close()}
})().then(()=>process.exit(0)).catch(e=>{console.error(String(e.stack).slice(0,1100));process.exit(1)});
