'use strict';
const PeakRules=(()=>{
 const targets={guests:24,net:212,health:85};
 const slots=[
   {time:'08:00',name:'Impalas',demand:8,pressure:2,j:1,n:3,stop:.46,seconds:14},
   {time:'12:00',name:'Zebras',demand:12,pressure:2,j:2,n:5,stop:.42,seconds:17},
   {time:'16:00',name:'Elephant family',demand:16,pressure:3,j:3,n:3,stop:.395,seconds:20}
 ];
 const blank=()=>({guests:0,venue:-1,response:-1,photo:''});
 const fresh=base=>({base,active:true,stage:'book',u:0,log:[],...blank()});
 function quote(v,j,a){
   const slot=slots[j],{guests:g,venue,response}=a,deck=venue===1;
   const demand=slot.demand+v.queue;
   const guides=Math.ceil(g/(deck?8:4)),extra=Math.max(0,guides-2);
   const gate=Math.min(100,v.health+(deck?-slot.pressure*g/4:3));
   const issue=!g?'Choose how many visitors to admit.':venue===-1?'Choose a viewing area.':
     g>demand?'Fewer guests are waiting.':guides>3?'Only three guides can work at once.':
     extra>v.relief?'No relief shifts left. Try a smaller group.':
     gate<75?'Below the 75% safety limit. Use the hide or admit fewer visitors.':'';
   const spare=v.relief-extra;
   const problem=issue||(response===1&&spare<1?'The ridge needs one relief shift.':'');
   const ticket=g*(deck?13:11),pay=guides*8,jeep=[-12,20][response]??0;
   return {demand,guides,gate,spare,problem,ticket,pay,jeep,net:ticket-pay+jeep,
     relief:spare-Number(response===1),health:Math.min(100,gate+(response===0?4:0)),
     queue:j===2?0:Math.min(4,demand-g)};
 }
 function read(p){
   const check=x=>{if(!x)throw Error('Invalid peak checkpoint')};
   const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
   const {base:b,stage,u,log}=p;
   check(typeof p.active==='boolean'&&int(b.cash,Number.MAX_SAFE_INTEGER-700)&&int(b.health,100)&&b.health>=75);
   check([1,2].includes(b.span)&&[0,8].includes(b.guests)&&int(b.seed,5)&&[0,25,50].includes(b.fees)&&
    [13,17].includes(b.capacity)&&int(b.tank,b.capacity)&&b.tank>=3&&[6,8,10,12].includes(b.habitat)&&
    typeof b.covered==='boolean'&&typeof b.installed==='boolean');
   check(Array.isArray(log)&&log.length<=3&&['book','arrive','gate','watch','report'].includes(stage));
   const report=stage==='report',j=log.length-Number(report);
   check(j>=0&&j<3&&Number.isFinite(u)&&u>=0&&u<=1);
   const slot=slots[j],v={j,slot,rows:[],cash:b.cash,net:0,health:b.health,queue:0,relief:b.fees?1:2,served:0,photos:0};
   function parse(a,i){
     check(int(a.guests,16)&&a.guests%4===0&&[-1,0,1].includes(a.venue)&&[-1,0,1].includes(a.response));
     check(typeof a.photo==='string'&&a.photo.length<145000&&(!a.photo||/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(a.photo)));
     return quote(v,i,a);
   }
   log.forEach((a,i)=>{
     const q=parse(a,i);
     check(!q.problem&&a.response!==-1);
     v.rows.push(q);v.cash+=q.net;v.net+=q.net;v.health=q.health;v.served+=a.guests;
     v.relief=q.relief;v.queue=q.queue;v.photos+=Number(!!a.photo);
   });
   v.plan=parse(p,j);
   if(report||stage==='book'){
     check(u===Number(report)&&p.response===-1&&!p.photo);
     if(report)check(p.guests===0&&p.venue===-1);
   }else{
     check(!v.plan.problem);
     if(stage==='watch')check(p.response!==-1&&u>=slot.stop&&u<1&&(!p.photo||u>=.50));
     else check(p.response===-1&&!p.photo&&(stage==='gate'?u===slot.stop:u<slot.stop));
   }
   v.end=log.length===3;
   v.won=v.end&&v.served>=targets.guests&&v.net>=targets.net&&v.health>=targets.health;
   return v;
 }
 return {slots,targets,blank,fresh,quote,read};
})();
if(typeof module!=='undefined')module.exports=PeakRules;
