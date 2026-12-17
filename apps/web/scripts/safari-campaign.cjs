'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {turn,runs}=require('../public/games/safari-tycoon/water-grid.js');
const width=Number(process.env.WIDTH||1366),mobile=width<1000,height=mobile?844:768;
const dir=path.resolve(process.env.SHOTS||'.'),origin='https://sunbird.test',root=path.resolve(__dirname,'../public');
const gameURL=origin+'/games/safari-tycoon/index.html';
const keys='quiet-crossing reed-bank waterline patrol grass corridor tour dispatch dry lodge season gate night listen trap dawn valley relay peak week'.split(' ');
const from=process.env.FROM||'11';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 const file=n=>path.join(dir,width+'-'+n);
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
   storageState:from==='11'?undefined:file(from+'.json')});
 const errors=[];
 await ctx.route('**/*',r=>{
   const url=new URL(r.request().url()),f=path.resolve(root,'.'+url.pathname);
   if(url.origin!==origin||!f.startsWith(root+path.sep)||!fs.existsSync(f))return r.abort();
   return r.fulfill({path:f});
 });
 let p,last='',step='';
 async function open(){
   if(p)await p.close();
   p=await ctx.newPage();p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await p.goto(gameURL);await p.waitForSelector('#loading',{state:'hidden'});
 }
 const state=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('wga.safari.'+k+'.v1')),k);
 const shot=tag=>p.screenshot({path:file(tag+'.jpg'),quality:87});
 const id=k=>p.locator('body:has(#sheet[open]) #sheet [data-do="'+k+'"]:visible,body:not(:has(#sheet[open])) [data-do="'+k+'"]:visible').last();
 const ready=k=>id(last=k).waitFor({timeout:100000});
 const hit=async(...list)=>{for(const k of list.flat()){last=k;await id(k)[mobile?'tap':'click']({timeout:75000})}};
 const next=async(k,n=3)=>{for(let j=0;j<n;j++)await k(j)};
 async function resume(k,key){
   await ready(k);const a=await state(key);assert.ok(a);await open();await ready(k);
   assert.deepEqual(await state(key),a);console.log('RESUMED',step,key,k);
 }
 const stages={
   11:async()=>{
     await hit('road','close','speed','build');await next(()=>hit('tour','plan1'));
     await ready('toBank');await open();await ready('toBank');assert.equal((await state('quiet-crossing')).stage,'done');
   },
   12:async()=>{
     await hit('inspect','tool0','steady','anchor','anchor','anchor','inspect','tool1','inspect','tool2','anchor','anchor','anchor','bankSkip');
     await next(()=>hit('bankPlan','visit1'));
   },
   13:async()=>{
     for(const r of runs){
       await hit('pipes');
       for(const i of r.path)for(let v=r.initial[i];v!==r.goal[i];v=turn(v))await hit('tile'+i);
       await hit('testLine','send1','fastWater');
     }
   },
   14:async()=>{
     await next(async i=>{
       await hit('track14','print'+i,'shift'+[0,2,1][i],'skip14');await ready('takeShot');
       if(i===1)await resume('takeShot','patrol');
       if(!(await state('patrol')).tripod)await hit('tripod');
       await hit('takeShot','back');
     });
   },
   21:async()=>{
     for(const [i,[a,b,c]] of [[0,0,1],[1,0,0],[0,1,0]].entries()){
       await hit('side21'+a,'side21'+b,'order21'+c,'skip21');if(i<2)await hit('next21');
     }
   },
   22:async()=>{
     await hit('route221','speed22','route220','speed22','next22',
       'route220','speed22','route221','speed22','next22','route221','speed22','hold22','wait22','route220','speed22');
   },
   23:async()=>{
     await next(async i=>{
       await hit('road23'+(i%2),'speed23','stop23','auto23','speed23');
       await ready('go23');if(i===1)await resume('go23','tour');
       await hit('go23','speed23');if(i<2)await hit('next23');
     });
   },
   24:async()=>{
     for(const [i,[a,b]] of [[0,2],[2,0],[1,3]].entries()){
       await hit('board24','slot240'+a,'slot241'+b,'depart24','speed24','send24'+(i?0:1),'speed24');
       await p.waitForFunction(()=>document.body.dataset.run==='home',null,{timeout:90000});await hit('speed24');
       if(i<2)await hit('next24');
     }
   },
   31:async()=>{
     await next(async i=>{
       await hit('inspect31','pipe31'+[1,0,2][i],'valve31',Array([2,4,3][i]).fill('up31'),'lock31','order31','fill31'+i,'deliver31','speed31');
       if(i<2)await hit('next31');
     });
   },
   32:async()=>{
     await next(async i=>{
       await hit('split32','serve32'+(!i?2:1));if(!i)await hit('reuse32','pump32','pump32');
       await hit('flow32','speed32');if(i<2)await hit('next32');
     });
   },
   33:async()=>{
     await next(async i=>{
       await hit('plan33');if(!i)await hit('add334');if(i===3||i===4)await hit('pump33');
       await hit('flow33','speed33');if(i<5)await hit('next33');
     },6);
   },
   34:async()=>{
     for(const [i,path] of [[4,5,1,1,1,3],[0,5,9,9,10,6],[8,8,8,4,0,0,1,5,6,6,3,7,11]].entries()){
       await hit('link34',path.map(n=>'turn34-'+n),'split34');if(i===2)await hit('pump34');
       await hit('open34','speed34');if(i<2)await hit('next34');
     }
   },
   41:async()=>{
     await next(async i=>{
       await hit('find41','print41-'+i,'lights41',[[1,2],[0,0],[0,2,2]][i].map(k=>'lamp41-'+k),'go41','fast41');
       if(i<2)await hit('next41');
     });
   },
   42:async()=>{
     await next(async i=>{
       await hit('scan42');
       for(let n=0;n<3;n++){
         await hit('mic42-'+n);
         if(await p.evaluate(()=>document.querySelector('.signal42').lastChild.textContent===document.querySelector('[data-do=ref42] span:last-child').textContent))break;
       }
       await hit('mark42','quiet42','split42');if(i)await hit('brief42');if(i===2)await hit('detour42');
       await hit('go42','fast42');if(i<2)await hit('next42');
     });
   },
   43:async()=>{
     await next(async i=>{
       await hit('deploy43');
       const clue=await p.innerText('#copy');
       await hit('site43-'+['sails','water','veranda'].findIndex(x=>clue.includes(x)),'height43-'+(i?1:2),'arm43','fast43','pick43-'+i);
       if(i<2)await hit('next43');
     });
   },
   44:async()=>{
     await next(async i=>{
       await hit('radio44');const pattern=await p.innerText('.alert44 strong');
       const site=await p.evaluate(w=>[...document.querySelectorAll('[data-do^=site44-]')].findIndex(b=>b.ariaLabel.endsWith(w)),pattern);
       await hit('site44-'+site,'light44-'+(i?1:0),'tour44-'+[1,0,2][i],'hold44','fast44');
       await p.waitForSelector('[data-do=open44].gold',{timeout:90000});await hit('open44');if(i<2)await hit('next44');
     });
   },
   51:async()=>{
     await hit('map51','tile51-1','tile51-0','tile51-2','tile51-2','build51','send51','fast51','radio51','park51','fast51');
     await p.waitForSelector('[data-do=clear51].gold',{timeout:90000});
     await hit('clear51');
   },
   52:async()=>{
     await next(async i=>{
       await hit('plan52','crew52-0'+i,'crew52-1'+((i+1)%3),'send52','fast52','call52-'+(i===1?0:1),'fast52');
       if(i===2)await hit('call52-0','fast52');else await hit('next52');
     });
   },
   53:async()=>{
     await next(async i=>{
       await hit('plan53','seat53-8','site53-0','start53','fast53','jeep53',i===2?'ridge53':'park53','fast53');
       if(i<2)await hit('next53');
     });
   },
   54:async()=>{
     for(const [i,a] of [2,0,2,1,0,2,0].entries()){
       await hit('plan54','tour54-1','go54','fast54');
       if(i===3)await resume('call54','week');
       await hit('call54','reply54-'+a,'fast54');if(i<6)await hit('next54');
     }
     await ready('free54');assert.match(await p.innerText('#title'),/Reserve Steward/);
     await shot('steward');await hit('free54','build54-0','plan54','tour54-1','go54','fast54','call54','reply54-2','fast54');
     await resume('next54','week');const save=await state('week');
     assert.equal(save.week,2);assert.equal(save.projects,1);assert.equal(save.log.length,1);
     await ctx.storageState({path:file('open.json')});
   },
 };
 const entrances='start toBank toWater toPatrol toGrass toCorridor toTour toDispatch toDry toLodge toSeason toGate toNight toListen toTrap toDawn toValley toRelay toPeak toWeek'.split(' ');
 const starts='road inspect pipes track14 pick21 routes22 plan23 board24 inspect31 split32 plan33 link34 find41 scan42 deploy43 radio44 map51 plan52 plan53 plan54'.split(' ');
 try{
   await open();
   for(const [i,k] of Object.keys(stages).entries()){
     if(+k<+from)continue;
     step=k;
     if(i&&k!==from)await hit(entrances[i]);
     await ready(starts[i]);await ctx.storageState({path:file(k+'.json')});
     console.log('ENTER',k,await p.innerText('#cash'),await p.innerText('#health'));
     await stages[k]();
     if(i<19)await ready(entrances[i+1]);
     await shot('end'+k);
     assert.deepEqual(errors,[]);console.log('PASS',k,width);
   }
 }catch(e){
   console.log('FAIL',step,last,String(e).slice(0,450),await p.locator('#task,#bar,#sheet[open]').allInnerTexts());
   await shot('fail'+step);process.exitCode=1;
 }finally{await browser.close()}
})();
