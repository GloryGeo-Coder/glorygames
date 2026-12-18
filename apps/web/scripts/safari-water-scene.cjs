const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {runs}=require('../public/games/safari-tycoon/water-grid.js');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   for(const [width,height] of [[1366,768],[390,844]]){
     const page=await b.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000});
     const errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     // Visual regression fixture in an isolated context, independent of the
     // end-to-end tests which earn their own checkpoint with real controls.
     await page.addInitScript(tiles=>{
       localStorage.setItem('wga.safari.waterline.v1.practice',JSON.stringify({
         base:{health:80,cash:0},active:true,board:false,hints:0,tiles,history:[1,1,1],progress:1
       }));
     },runs[2].goal);
     await page.goto(pathToFileURL(path.resolve(process.argv[2])).href,{timeout:90000});
     await page.waitForSelector('[data-do=waterWin]',{timeout:90000});
     await page.waitForFunction(()=>BABYLON.Engine.LastCreatedScene?.getMeshByName('Rush2')?.position.z<0);
     await page.screenshot({path:path.join(process.env.SHOTS,'waterline-'+width+'.jpg'),quality:93});
     assert.deepEqual(errors,[]);
     console.log('PASS',width,height,'final watering scene, foreground depth and restored journal');
     await page.close();
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,240));process.exitCode=1});
