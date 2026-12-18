'use strict';
const ValleyRules=(()=>{
 const grant=200,stop=.395;
 const bridges=[
  {name:'Ford',from:0,to:0,cost:40},
  {name:'Stone',from:1,to:2,cost:90},
  {name:'Timber',from:2,to:1,cost:85}
 ];
 const levels=['Low','Mid','High'];
 const fees=[[20,45,25],[30,20,45]];
 function fresh(base){
   return {active:true,base,tiles:[0,0,0],stage:'survey',u:0,traffic:-1,early:false,logged:false};
 }
 function plan(p){
   const [west,span,east]=p.tiles,bridge=bridges[span];
   const cost=fees[0][west]+bridge.cost+fees[1][east];
   const problem=!span?'The ford is under water. Choose a raised span.':
    west!==bridge.from?'West ramp needs the '+levels[bridge.from].toLowerCase()+' landing.':
    east!==bridge.to?'East ramp needs the '+levels[bridge.to].toLowerCase()+' landing.':'';
   return {west,bridge,east,cost,problem,left:grant-cost};
 }
 function read(p){
   const {active,base:b,stage,u,tiles,traffic,early,logged}=p;
   const int=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;
   const check=value=>{if(!value)throw Error('Invalid valley checkpoint')};
   check(typeof active==='boolean'&&typeof early==='boolean');
   check(int(b.cash,Number.MAX_SAFE_INTEGER-300)&&int(b.guests,21)&&int(b.health,100)&&b.health>=75&&
     [13,17].includes(b.capacity)&&int(b.tank,b.capacity)&&b.tank>=3&&[6,8,10,12].includes(b.habitat)&&
     typeof b.covered==='boolean'&&typeof b.installed==='boolean'&&int(b.seed,5));
   check(Array.isArray(tiles)&&tiles.length===3&&tiles.every(n=>int(n,2)));
   const q=plan(p),built=stage!=='survey',complete=stage==='report';
   check(!built||!q.problem);
   check(typeof logged==='boolean'&&(!logged||u>=.46));
   check(Number.isFinite(u)&&u>=0&&u<=1);
   check(({survey:u===0,ready:u===0,approach:u<stop,radio:u===stop,pass:u>=stop,report:u===1})[stage]===true&&typeof stage==='string');
   check((stage==='pass'||complete)?traffic===0||traffic===1&&q.left>=50:traffic===-1&&!early);
   // Derive the ledger from the checkpoint, so opening a report cannot pay twice.
   const expense=(built?q.cost:0)+(traffic===1?50:0),visitors=complete&&traffic===1?8:0;
   return {...q,expense,visitors,built,complete,cash:b.cash+grant-expense+10*visitors};
 }
 return {fresh,read,plan,levels,fees,bridges,stop,grant};
})();
if(typeof module!=='undefined')module.exports=ValleyRules;
