const assert=require('node:assert/strict');
const {open,preview,ledger}=require('../public/games/safari-tycoon/patrol-rules.js');
let blocked=0,viable=0,starts=0;
// All welfare and tank levels, including either side of every pump and patrol cost boundary.
for(let health=70;health<=100;health++)for(let tank=1;tank<=9;tank++)
for(const cash of [0,1,19,20,59,60,79,80,99,100,120,180,900]){
 const base={cash,health,tank};starts++;
 const valid=[],prefix=new Set();
 for(let i=0;i<27;i++){
   const path=[i%3,Math.floor(i/3)%3,Math.floor(i/9)];
   let h=health,c=cash+100,w=tank,tours=0,ok=true;
   path.forEach((a,j)=>{
     c+=[0,100,-60][a];h=Math.min(100,h+[6,-5,4][a]);
     w=Math.min(9,w+2-j+(a===2?2:0))-(j===2?2:1);
     if(a===1)tours++;
     if(c<0||w<0||h<70)ok=false;
   });
   if(ok&&c>=100&&h>=75&&w>=1&&tours){
     viable++;
     valid.push(tours===1&&w>=2);
     const v=ledger(base,path);
     assert.deepEqual([v.cash,v.health,v.tank,v.tours],[c,h,w,tours]);
     for(let k=1;k<=3;k++)prefix.add(path.slice(0,k).join(''));
   }else assert.throws(()=>ledger(base,path));
 }
 assert.ok(valid.includes(true));
 function check(v,s){
   if(s.length===3)return;
   for(let i=0;i<3;i++){
     const q=preview(v,s.length,i);
     assert.equal(!q.issue,prefix.has(s+i));
     if(q.issue)blocked++;
     else check(q,s+i);
   }
 }
 check(open(base),'');
}
console.log('PASS',starts,'opening states,',viable,'valid plans,',blocked,'unsafe choices blocked, Light Footprint attainable from every start');
