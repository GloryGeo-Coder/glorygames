'use strict';
const WeekRules=(()=>{
 const animals=['Giraffes','Impalas','Zebras','Elephant family'];
 const calendar=[
   [0,8,'Morning mist','Mist hides the bend. The lead giraffe hesitates.','Close the road','Lead a slow drive','Post a scout'],
   [1,12,'Dust on the trail','A dusty jeep trail cuts across the herd.','Hose the trail','Sell ridge seats','Send a trail crew'],
   [2,16,'First rain','The east ramp is slick under the zebras.','Lay dry grass','Open the awning','Guide the rear herd'],
   [3,12,'Midday heat','The calf stops in the heat. Water is scarce.','Refill the trough','Run a lodge tour','Bring the tanker'],
   [1,8,'Wind warning','A loose shade cloth startles the impalas.','Take down the roof','Move to the deck','Anchor the cloth'],
   [0,16,'Golden hour','Photographers crowd the giraffe trail.','Screen the path','Sell photo passes','Set a camera line'],
   [3,12,'Last light','The calf lingers as the last jeep approaches.','Refund the jeep','Run a night drive','Escort the family']
 ];
 const projects=['Shade trees','Lookout tower','Ranger hut'];
 const climates=['The Great Return','Green season','Dry season','High season'];
 const tours=['Quiet hide','Guided hide','Full deck'];
 const clamp=x=>Math.max(0,Math.min(100,x));
 function day(week,i){
   const season=week===1?0:1+(week-2)%3;
   const id=week===1?i:(i*[2,3,4,5,6,1][(week-2)%6]+(week-1)%7)%7;
   const [j,n,name,call,...choices]=calendar[id];
   const demand=Math.min(16,n+(season===3?4:0));
   return {id,j,n:[2,3,5,3][j],name,call,choices,season,demand,herd:animals[j],
     stop:[.47,.46,.42,.395][j],seconds:[14,13,16,19][j]};
 }
 const blank=()=>({stage:'plan',tour:-1,response:-1,u:0});
 const fresh=base=>({base,active:true,week:1,opening:base.cash,health:base.health,projects:0,
   record:null,best:null,visitors:0,log:[],...blank()});
 function quote(v,t,r=-1){
   const d=v.day,n=(t+1)*4;
   const exposure=[5,1,-5][t]-(d.season===2?2:0)-(t===2&&[3,6].includes(d.id)?2:0);
   const gate=clamp(v.health+exposure+Number(!!(v.projects&1)));
   const health=clamp(gate+[4,-3,4,0][r===-1?3:r]);
   const guest=clamp(100-5*(d.demand-n)+(v.projects&2?5:0)+[0,12,12,0][r===-1?3:r]);
   const net=[-32,16,56][t]+(d.season===1?6:0)+[-24,10,-10,0][r===-1?3:r];
   const problem=n>d.demand?'Too few bookings':gate<75||health<75?'Welfare below 75%':
     r===2&&!v.relief?'No shifts left':'';
   return {n,health,guest,net,problem};
 }
 function read(p){
   const check=x=>{if(!x)throw Error('Invalid migration week')};
   const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
   const b=p.base;
   check(int(b.health,85,100)&&int(b.cash,0,1e10)&&[1,2].includes(b.span)&&int(b.served,24,36)&&b.served%4===0);
   check(typeof p.active==='boolean'&&int(p.week,1,1e9)&&int(p.projects,0,7)&&int(p.opening,0,1e13)&&int(p.health,75,100)&&int(p.visitors,0,1e12));
   if(p.week===1)check(!p.projects&&!p.visitors&&p.opening===b.cash&&p.health===b.health&&p.record===null&&p.best===null);
   else{
     check(p.record?.length===7&&int(p.best,1,600));
     const first=read({...fresh(b),log:p.record,stage:'review',u:1});
     check(first.won&&p.best>=first.net&&p.visitors>=first.visitors);
   }
   check(Array.isArray(p.log)&&p.log.length<=7);
   const review=p.stage==='review',idx=p.log.length-Number(review);
   check(int(idx,0,6)&&['plan','walk','radio','watch','review'].includes(p.stage)&&Number.isFinite(p.u)&&p.u>=0&&p.u<=1);
   const v={idx,rows:[],net:0,visitors:0,health:p.health,relief:p.projects&4?4:3,projects:p.projects};
   let score=0;
   p.log.forEach((a,i)=>{
     check(int(a.tour,0,2)&&int(a.response,0,2));
     v.day=day(p.week,i);
     const q=quote(v,a.tour,a.response);check(!q.problem);
     v.rows.push(q);v.net+=q.net;v.visitors+=q.n;score+=q.guest;v.health=q.health;
     if(a.response===2)v.relief--;
   });
   v.day=day(p.week,idx);
   check(int(p.tour,-1,2)&&int(p.response,-1,2));
   if(review)check(p.u===1&&p.tour===-1&&p.response===-1);
   else{
     if(p.tour!==-1)check(!quote(v,p.tour,p.response).problem);
     if(p.stage==='plan')check(!p.u&&p.response===-1);
     else{
       check(p.tour>=0);
       if(p.stage==='watch')check(p.response>=0&&p.u>=v.day.stop&&p.u<1);
       else check(p.response===-1&&(p.stage==='radio'?p.u===v.day.stop:p.u<v.day.stop));
     }
   }
   v.cash=p.opening+v.net;
   v.guest=v.rows.length?Math.floor(score/v.rows.length):0;
   v.end=p.log.length===7;
   v.won=v.end&&v.health>=85&&v.guest>=80&&v.net>0;
   return v;
 }
 function advance(p,project){
   const v=read(p),price=project===-1?0:120;
   if(!v.end||(!v.won&&p.week===1)||![-1,0,1,2].includes(project)||
     price&&((p.projects&(1<<project))||price>v.cash))throw Error('Invalid week transition');
   return {...p,...blank(),week:p.week+1,projects:p.projects|(price?1<<project:0),
     opening:Math.max(0,v.cash-price),health:v.health,visitors:p.visitors+v.visitors,
     best:Math.max(p.best||0,v.net),record:p.record||p.log,log:[]};
 }
 return {fresh,read,blank,advance,day,quote,projects,climates,tours};
})();
if(typeof module!=='undefined')module.exports=WeekRules;
