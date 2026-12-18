'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=__dirname+'/../public/games/safari-tycoon/';
const {bankPaths,crossing}=require(root+'motion.js');
let maxTurn=0;
for(let i=0;i<3;i++){
 let prev;
 for(let j=0;j<=1100;j++){
   const point=bankPaths[i](crossing(i,j/1100).u);
   assert.ok(Object.values(point).every(Number.isFinite));
   if(prev){
     assert.ok(point.distance>=prev.distance-1e-5);
     maxTurn=Math.max(maxTurn,Math.abs(point.yaw-prev.yaw)*100);
   }
   prev=point;
 }
}
assert.ok(maxTurn<4,'abrupt turn '+maxTurn);
console.log('PASS 3303 path samples, peak turn '+(maxTurn*180/Math.PI).toFixed(1)+' degrees/s');
let saved='',message='',failed=0,won=0;
const noop=()=>{};
const game=vm.runInNewContext(fs.readFileSync(root+'bank.js','utf8')+'\nBank',{
 location:{pathname:'/safari-tycoon/'},localStorage:{getItem:()=>saved,setItem:(_,v)=>{saved=v}},
 s:{stage:'done'},show:(...args)=>{message=args.join(' ')},coins:String,btn:noop,back:noop,icon:noop,
 tone:noop,note:noop,close:noop,pan:0
});
function explore(start){
 const prefix=JSON.stringify(start);
 let viable=0;
 for(let i=0;i<3;i++){
   saved=prefix;message='';game.start();game.action('visit'+i);
   const work=game.state;
   if(work.days.length===start.days.length){
     assert.match(message,/retry/);assert.equal(saved,prefix);failed++;continue;
   }
   viable++;
   if(work.days.length<3)explore(work);
   else{
     assert.ok(work.days.reduce((n,x)=>n+x*6,0)>=12);
     assert.match(message,/Reed Bank Guardian/);
     assert.equal(saved,JSON.stringify(work));
     if(work.days.join()==='1,1,1')assert.match(message,/Golden hide earned/);
     won++;
   }
 }
 assert.ok(viable,'dead end '+prefix);
}
for(let health=65;health<=100;health++)explore({base:{cash:0,health},active:true,work:[3,1,3],site:0,placing:false,cross:1,days:[],assist:false});
console.log('PASS zero carryover coins, all 36 starting welfare values, '+won+' successful schedules, '+failed+' unchanged retries, no dead ends');
saved='{"active":true}';game.start();assert.equal(game.active,false);
console.log('PASS invalid checkpoint rejected');
