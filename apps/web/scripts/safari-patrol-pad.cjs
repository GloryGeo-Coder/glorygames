// Isolated browser profile. Only this negative test seeds a damaged practice save.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const key='wga.safari.patrol.v1.practice';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await browser.newPage({viewport:{width:1366,height:768}});
   await page.addInitScript(k=>{
     localStorage.setItem(k,JSON.stringify({base:{cash:-1,tank:0,health:68},history:[1,2,2],active:true}));
     window.padFixture={id:'Standard test pad',connected:true,index:0,axes:[0,0],mapping:'standard',buttons:Array.from({length:16},()=>({value:0,pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[window.padFixture]});
   },key);
   page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,230))});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.STANDALONE);
   await page.waitForFunction(()=>document.querySelector('#loading').hidden||document.querySelector('#loading').textContent.includes('WebGL'));
   assert.ok(await page.isHidden('#loading'));
   const press=i=>page.evaluate(async i=>{
     const btn=window.padFixture.buttons[i],next=()=>new Promise(requestAnimationFrame);
     await next();await next();await next();
     btn.pressed=true;await next();await next();btn.pressed=false;await next();await next();
   },i);
   const id=k=>page.locator('[data-do="'+k+'"]:visible').last();
   await press(9);assert.equal(await page.innerText('#title'),'Last Light Patrol');
   const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.deepEqual((await state()).history,[]);
   await press(1);await id('track14').focus();await press(0);
   await id('print0').focus();await press(0);
   await id('shift0').focus();await press(0);
   await id('skip14').click();await id('takeShot').waitFor();
   await id('tripod').click();await press(2);
   assert.equal((await state()).photos.length,1);
   await press(1);await id('track14').press('Enter');await id('print1').press('Enter');
   await id('shift2').press('Enter');await id('skip14').press('Enter');
   await id('takeShot').waitFor();await page.keyboard.press('Space');
   assert.equal((await state()).photos.length,2);assert.deepEqual(errors,[]);
   console.log('PASS damaged practice save rejected, simulated Start, B, A and X photo, keyboard Enter and Space photo');
 }finally{await browser.close()}
})();
