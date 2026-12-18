'use strict';
const RelayRules=(()=>{
 const teams=['Naledi','Sibu','Zola'],skills=['Trail','Road','Either'],banks=['West','East'];
 const waves=[
   {name:'Giraffes',n:2,needs:[0,1],dest:1,seconds:16,stops:[0,.47,1],brief:'Clear the western trail and stop the eastern tour traffic.'},
   {name:'Impalas',n:3,needs:[1,0],dest:0,seconds:15,stops:[0,.46,1],brief:'The herd turns west. Hold the west road and watch the east trail.'},
   {name:'Zebras',n:5,needs:[0,0],dest:1,seconds:23,stops:[0,.38,.77,1],brief:'Both trails need scouts. The lead and tail groups need separate calls.'}
 ];
 function blank(){return {picks:[-1,-1],calls:[],errors:0}}
 function fresh(base){return {active:true,base,stage:'brief',u:0,log:[],...blank()}}
 function target(j,leg){return leg?1-waves[j].dest:waves[j].dest}
 function assess(j,picks,used){
   const [w,e]=picks,needs=waves[j].needs;
   const problem=w<0||e<0?'Pick one team per bank.':w===e?'One team cannot cover both banks.':
    w!==2&&w!==needs[0]?'West needs a '+skills[needs[0]].toLowerCase()+' crew.':
    e!==2&&e!==needs[1]?'East needs a '+skills[needs[1]].toLowerCase()+' crew.':'';
   const cost=problem?0:25*picks.filter(i=>used[i]>=2).length;
   return {problem,cost};
 }
 function read(p){
   const check=x=>{if(!x)throw Error('Invalid migration checkpoint')};
   const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
   const {base:b,stage,u,log}=p;
   check(typeof p.active==='boolean'&&int(b.cash,Number.MAX_SAFE_INTEGER-180)&&int(b.health,100)&&b.health>=75);
   check([1,2].includes(b.span)&&int(b.guests,8)&&[0,8].includes(b.guests)&&int(b.seed,5)&&
     [13,17].includes(b.capacity)&&int(b.tank,b.capacity)&&b.tank>=3&&[6,8,10,12].includes(b.habitat)&&
     typeof b.covered==='boolean'&&typeof b.installed==='boolean');
   check(Array.isArray(log)&&log.length<=3&&['brief','cross','report'].includes(stage));
   const report=stage==='report',j=log.length-Number(report);
   check(j>=0&&j<3&&Number.isFinite(u)&&u>=0&&u<=1);
   const used=[0,0,0],rows=[];
   let cash=b.cash,count=0,fees=0,errors=0;
   function parse(a,i,live){
     check(Array.isArray(a.picks)&&a.picks.length===2&&a.picks.every(n=>n===-1||int(n,2)));
     check(int(a.errors,99)&&Array.isArray(a.calls)&&a.calls.length<=waves[i].stops.length-2);
     a.calls.forEach((n,k)=>check(n===target(i,k)));
     const q=assess(i,a.picks,used);
     if(!live){
       check(!q.problem&&a.calls.length===waves[i].stops.length-2);
       const net=50+(a.errors?0:10)-q.cost;
       cash+=net;fees+=q.cost;errors+=a.errors;count+=waves[i].n;
       rows.push({net,cost:q.cost,errors:a.errors});
       a.picks.forEach(n=>used[n]++);
     }
     return q;
   }
   log.forEach((a,i)=>parse(a,i,false));
   const plan=parse(p,j,true),wave=waves[j];
   if(stage==='cross'){
     const k=p.calls.length;
     check(!plan.problem&&u>=wave.stops[k]&&u<=wave.stops[k+1]&&u<1);
   }else check(u===(report?1:0)&&!p.errors&&!p.calls.length&&(!report||p.picks.every(x=>x===-1)));
   return {j,wave,plan,used,cash,fees,rows,count,errors,complete:log.length===3};
 }
 return {fresh,blank,teams,skills,banks,waves,target,assess,read};
})();
if(typeof module!=='undefined')module.exports=RelayRules;
