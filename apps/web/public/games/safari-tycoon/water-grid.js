'use strict';
// Pipe openings are bit flags, clockwise from north. Follow real connections
// from the intake so a disconnected loop cannot supply the pool.
const WaterGrid=(()=>{
 const runs=[
   {name:'Zebra trail',cols:3,path:[0,1,4,5],wind:2,need:3,
    story:'Storm debris twisted the intake. Restore the flow before the zebras reach the spring.'},
   {name:'Acacia bend',cols:3,path:[6,7,4,3,0,1,2,5],wind:1,need:4,
    story:'A slipping belt has slowed the pump. Connect the upper loop for the giraffes.'},
   {name:'Elephant spring',cols:4,path:[4,0,1,5,9,10,6,2,3,7,11],wind:1,need:5,
    story:'The family is back. Get five units to the pool and keep one in the tank for the night.'}
 ];
 function turn(value){return (value<<1&15)|(value>>3)}
 for(const [j,r] of runs.entries()){
   const {cols:w,path:p}=r;
   r.goal=Array(j===0?6:w*3).fill(0);
   const edge=d=>d===-w?1:d===1?2:d===w?4:8;
   p.forEach((n,i)=>{
     r.goal[n]=(i?edge(p[i-1]-n):8)|(i+1<p.length?edge(p[i+1]-n):2);
   });
   r.initial=r.goal.map((v,i)=>{for(let k=0;k<(i*7+j*5)%3+1;k++)v=turn(v);return v});
 }
 function flow(r,tiles){
   const wet=new Set(),pending=[r.path[0]],w=r.cols;
   if(tiles[pending[0]]&8)while(pending.length){
     const n=pending.pop();
     if(wet.has(n))continue;
     wet.add(n);
     for(const [from,to,m] of [[1,4,n-w],[2,8,n+1],[4,1,n+w],[8,2,n-1]]){
       if((tiles[n]&from)&&(tiles[m]&to)&&(Math.abs(m-n)!==1||Math.floor(m/w)===Math.floor(n/w)))pending.push(m);
     }
   }
   const end=r.path.at(-1);
   return {wet,connected:wet.size===r.path.length&&wet.has(end)&&!!(tiles[end]&2)};
 }
 function route(v,j,i){
   const r=runs[j],cost=[0,j===1?100:70,165][i];
   const health=Math.min(100,v.health+[3,2,-8][i]);
   const tank=Math.min(9,v.tank+r.wind+[0,2,4][i])-r.need;
   const cash=v.cash-cost;
   const issue=cash<0?'That exceeds your repair budget.':health<70?'Tanker noise would push welfare below 70%.':
     tank<(j===2?1:0)?'Too little water. '+(j===2?'Keep one extra unit for tonight.':'Pump longer or order a delivery.'):'';
   return {tank,health,cash,cost,issue};
 }
 function viable(v,j){
   return j===3||[0,1,2].some(i=>{const q=route(v,j,i);return !q.issue&&viable(q,j+1)});
 }
 function preview(v,j,i){
   const q=route(v,j,i);
   if(!q.issue&&!viable(q,j+1))q.issue='That leaves too little for the next herd. Keep more water or save coins.';
   return q;
 }
 return {runs,turn,flow,preview};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=WaterGrid;
