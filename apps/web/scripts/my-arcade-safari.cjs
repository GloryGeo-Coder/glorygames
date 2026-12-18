'use strict';
// Local production build. Use only synthetic save files written by safari-campaign.cjs.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {readResumeCards}=require('../src/lib/resumeCards.mjs');
const dir=path.resolve(process.env.SHOTS||'.'), game='/games/safari-tycoon/index.html';
const errors=[];
async function run(browser,base,width){
 const mobile=width===390, height=mobile?844:768;
 const file=name=>path.join(dir,width+'-'+name);
 const shot=async(p,name)=>{
   if(name==='guide')await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
   if(name!=="day2" && name!=="error"){
     await p.waitForFunction(()=>Array.from(document.images).some(img=>img.src.endsWith("/safari-tycoon/thumb.webp")&&img.complete&&img.naturalWidth>0),null,{timeout:15000});
   }
   await p.waitForTimeout(450);
   return p.screenshot({path:file(name+'.jpg'),quality:90});
 };
 const read=k=>JSON.parse(fs.readFileSync(file(k+'.json'),'utf8')).origins[0]?.localStorage||[];
 const cards=rows=>readResumeCards({getItem:key=>rows.find(r=>r.name===key)?.value||null});
 for(let ch=1;ch<=5;ch++)for(let m=1;m<=4;m++){
   const c=cards(read(''+ch+m));
   if(ch===1&&m===1){assert.equal(c.length,0);continue}
   assert.equal(c.length,1);assert.ok(c[0].title.startsWith(ch+'.'+m+' '));assert.equal(c[0].href,game);
 }
 assert.equal(cards(read(54).map(row=>({...row,name:row.name+'.practice'}))).length,0);
 assert.equal(cards([{name:'wga.safari.quiet-crossing.v1',value:'{'}]).length,0);
 console.log('PASS',width,'all campaign entry cards, fresh, practice and broken saves');
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 await ctx.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin!==base)return r.abort();
   if(url.pathname.startsWith('/api/'))return r.fulfill({json:{user:null,messages:[],scores:[]}});
   return r.continue();
 });
 const hit=l=>mobile?l.tap():l.click();
 const openPage=async path=>{
   const p=await ctx.newPage();p.setDefaultTimeout(45000);
   p.on('pageerror',e=>errors.push(e.message));
   const res=await p.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(res.status(),200,path);
   await p.locator('h1').first().waitFor();
   const b=p.getByRole('button',{name:'Continue without analytics'});
   if(await b.isVisible())await hit(b);
   return p;
 };
 const cont=p=>p.locator('a.dashPlay[data-arcade-launch="safari-tycoon"]');
 const loaded=async(p,key)=>{
   await p.waitForURL(base+game);
   await p.waitForSelector('#loading',{state:'hidden',timeout:60000});
   await p.locator('[data-do="'+key+'"]:visible').first().waitFor({timeout:60000});
 };
 const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+p.url());
   async function transferFromOtherDevice(p) {
     const other=mobile?1366:390;
     const source=await browser.newContext({
       viewport:{width:other,height:mobile?768:844},isMobile:!mobile,hasTouch:!mobile,
       storageState:{cookies:[],origins:[{origin:base,localStorage:JSON.parse(fs.readFileSync(path.join(dir,other+'-open.json'),'utf8')).origins[0].localStorage}]}
     });
     await source.route('**/*',r=>{
       const u=new URL(r.request().url());
       if(u.origin!==base)return r.abort();
       if(u.pathname.startsWith('/api/'))return r.fulfill({json:{user:null,messages:[],scores:[]}});
       return r.continue();
     });
     const sender=await source.newPage();
     const button=(p,name)=>p.getByRole('button',{name,exact:true});
     try{
       await sender.goto(base+'/my-arcade/transfer',{waitUntil:'domcontentloaded'});
       const dismiss=button(sender,'Continue without analytics');
       if(await dismiss.isVisible())await dismiss.click();
       const send=l=>mobile?l.click():l.tap();
       await sender.locator('.choice').filter({hasText:'Safari Tycoon'}).first().waitFor();
       await send(button(sender,'Select all'));await send(button(sender,'Create transfer file'));
       const code=await sender.locator('output').innerText();
       const [d]=await Promise.all([sender.waitForEvent('download'),send(sender.getByText('Download file',{exact:true}))]);
       const bytes=fs.readFileSync(await d.path());
       assert.ok(!bytes.includes(Buffer.from('wga.safari.')));
       await p.goto(base+'/my-arcade/transfer');
       await hit(p.getByRole('button',{name:/Receive here/}));
       await p.locator('input[type=file]').setInputFiles({name:d.suggestedFilename(),mimeType:'application/octet-stream',buffer:bytes});
       await p.locator('input[type=text]').fill(code);
       await hit(button(p,'Preview progress'));await p.getByText('Compare your saves').waitFor();
       const choice=p.locator('.choice').filter({hasText:'Safari Tycoon'});
       await choice.waitFor();assert.match(await choice.innerText(),/Reserve Steward/);
       await hit(choice.locator('input'));await hit(p.locator('.consent input'));
       await hit(button(p,'Apply selected progress'));await p.getByText('Progress copied',{exact:true}).waitFor();
       await hit(button(p,'Keep saves and finish'));await p.locator('.rankPanel').waitFor();
       console.log('PASS encrypted transfer',other,'to',width);
     }finally{await source.close()}
   }
 try{
   let p=await openPage('/my-arcade');await p.locator('.dashPlay').waitFor();
   assert.equal(await p.locator('a[aria-label^="Continue Safari Tycoon"]').count(),0);await p.close();
   p=await openPage('/games');
   const heart=p.locator('[aria-label="Favourite Safari Tycoon"]:enabled').first();
   await heart.waitFor();await hit(heart);await p.waitForSelector('[aria-label="Favourite Safari Tycoon"][aria-pressed=true]');
   await p.close();
   p=await openPage('/play/safari-tycoon');
   const launch=p.locator('[data-arcade-launch="safari-tycoon"]').first();
   await launch.waitFor();await p.waitForSelector('[aria-label="Favourite Safari Tycoon"]:enabled');
   assert.ok((await p.innerText('body')).includes('Quiet Crossing'));
   const illustration=p.locator('#walkthrough img');
   await illustration.scrollIntoViewIfNeeded();
   await illustration.evaluate(img=>img.decode());
   await fit(p);await shot(p,'guide');
   await launch.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));
   const [g]=await Promise.all([ctx.waitForEvent('page',{timeout:30000}),hit(launch)]);
   console.log('LAUNCH',width);
   await loaded(g,'road');console.log('CROSSING',width);
   await hit(g.locator('[data-do=road].gold'));await hit(g.locator('#sheet [data-do=close]'));
   await g.waitForFunction(()=>JSON.parse(localStorage.getItem('wga.safari.quiet-crossing.v1'))?.route==='close');
   console.log('SAVED',width);await g.close();await p.close();console.log('CLOSED',width);
   p=await openPage('/my-arcade');console.log('DASH',width);await cont(p).waitFor();await fit(p);console.log('FOUND',width);
   const lib=await p.evaluate(()=>JSON.parse(localStorage.getItem('wga.my-arcade.v1')));
   assert.ok(lib.favourites.includes('safari-tycoon'));assert.equal(lib.recent[0],'safari-tycoon');
   assert.match(await p.innerText('body'),/1\.1 · Quiet Crossing/);await shot(p,'arcade');
   await hit(cont(p));await p.waitForURL(base+game);await p.waitForSelector('#loading',{state:'hidden'});
   await p.waitForFunction(()=>document.querySelector('[data-do=speed],[data-do=build]'));
   await p.close();console.log('PASS',width,'guide, favourites, recent, first crossing resume');
   for(const [k,action] of [['14','track14'],['24','board24'],['33','plan33'],['44','radio44'],['54','plan54'],['open','next54']]){
     const rows=k==='open'?JSON.parse(fs.readFileSync(path.join(dir,(mobile?1366:390)+'-open.json'),'utf8')).origins[0].localStorage:read(k),[save]=cards(rows);assert.ok(save);
     p=await ctx.newPage();
     if(k==='open')await transferFromOtherDevice(p);
     else {
     await p.goto(base+'/games/safari-tycoon/thumb.webp');
     await p.evaluate(rows=>{
       for (const name of Object.keys(localStorage)) if(name.startsWith('wga.safari.')) localStorage.removeItem(name);
       for (const {name,value} of rows) localStorage.setItem(name,value);
     },rows);
     }
     await p.close();p=await openPage('/my-arcade');
     await cont(p).waitFor();await fit(p);assert.ok((await p.innerText('body')).includes(save.title),save.title);
     if(k==='open'){
       assert.equal(save.title,'Reserve Steward · Week 2');
       await shot(p,'steward-card');
     }
     await hit(cont(p));await loaded(p,action);await fit(p);
     const changed=await p.evaluate(rows=>rows.filter(({name,value})=>localStorage.getItem(name)!==value).map(r=>r.name),rows);
     assert.deepEqual(changed,[]);
     if(k==='open'){
       await hit(p.locator('[data-do=next54]:visible').last());await loaded(p,'plan54');
       await p.reload();await loaded(p,'plan54');await shot(p,'day2');
       const w=await p.evaluate(()=>JSON.parse(localStorage.getItem('wga.safari.week.v1')));
       assert.equal(w.week,2);assert.equal(w.projects,1);assert.equal(w.log.length,1);assert.equal(w.stage,'plan');
     }
     console.log('PASS',width,save.title,action);
     await p.close();
   }
   assert.deepEqual(errors,[]);
 }catch(e){
   const p=ctx.pages().at(-1);
   if(p){console.error(p.url(),(await p.innerText('body').catch(()=>'')).slice(0,330));await shot(p,'error').catch(()=>{});}
   throw e;
 }finally{await ctx.close()}
}
(async()=>{
 const app=require('next')({dev:false,dir:path.resolve(__dirname,'..'),hostname:'127.0.0.1',port:3423});
 await app.prepare();
 const server=require('node:http').createServer(app.getRequestHandler());
 await new Promise(resolve=>server.listen(3423,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{for(const w of process.env.WIDTH?[Number(process.env.WIDTH)]:[1366,390])await run(browser,'http://127.0.0.1:3423',w)}
 finally{await browser.close();server.close();await app.close()}
})().then(()=>process.exit(0)).catch(e=>{console.error(String(e.stack).slice(0,1300));process.exit(1)});
