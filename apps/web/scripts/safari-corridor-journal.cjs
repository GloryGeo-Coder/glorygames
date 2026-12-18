'use strict';
// Load representative completed practice records in an ephemeral context.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const errors=[];
   for(const held of [false,true]){
     const page=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
     page.on('pageerror',e=>errors.push(e.message));
     const key='wga.safari.corridor.v1.practice';
     await page.addInitScript(({key,held})=>localStorage.setItem(key,JSON.stringify({
       base:{cash:380,health:94,tank:3},active:true,history:[[1,0,false],[0,1,false],held?[0,1,true]:[1,0,false]],
       stage:'arrived',path:[],progress:0,held:false
     })),{key,held});
     await page.goto(process.env.STANDALONE);await page.waitForSelector('#loading',{state:'hidden'});
     await page.locator('[data-do=book22]').tap();
     const copy=await page.innerText('#copy');
     assert.ok(copy.includes('Holds '+Number(held)));
     assert.equal(copy.includes('Clear Passage earned'),!held);
     await page.locator('#sheet [data-do=back]').scrollIntoViewIfNeeded();
     await page.screenshot({path:path.join(process.env.SHOTS,held?'hold.jpg':'clear.jpg'),quality:93});
     await page.locator('#sheet [data-do=back]').tap();
     assert.equal(await page.innerText('#cash'),held?'545':'560');
     await page.close();
   }
   assert.deepEqual(errors,[]);
   console.log('PASS 320x568 completed journal, exact funds and rewards after reopening with and without a hold');
 }catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
