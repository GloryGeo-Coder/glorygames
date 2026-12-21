// Heights are rack notches. Only a confirmed handover creates a checkpoint.
const SummitLift=(()=>{
  const stops=[
    {name:'Water',at:5,steam:4,min:1,vents:[]},
    {name:'Seeds',at:12,steam:3,min:1,vents:[7]},
    {name:'Beacon',at:22,steam:3,min:2,vents:[16,19]}
  ];
  const gears=[
    {key:'S',name:'Sun',rise:1,delta:2},
    {key:'R',name:'Reef',rise:2,delta:-1},
    {key:'F',name:'Flame',rise:3,delta:-2}
  ];
  const fresh=()=>({active:false,started:false,moves:'',best:''});
  function preview(p,g){
    const h=p.height+g.rise,s=p.steam+g.delta,d=p.stop;
    const fault=h>d.at?'Past dock':s<0?'No steam':s>6?'Overpressure':
      d.vents.includes(h)?'Hot vent':h===d.at&&s<d.min?'Brake locked':'';
    return {gear:g,height:h,steam:s,fault};
  }
  function read(moves){
    if(typeof moves!=='string'||!/^[SRFD]{0,25}$/.test(moves))return null;
    const p={stop:stops[0],stage:0,height:0,steam:stops[0].steam,last:'',fault:'',ready:false,checkpoint:0};
    for(const [i,key] of [...moves].entries()){
      if(!p.stop||p.fault||p.ready!==(key==='D')||key===p.last)return null;
      if(key==='D'){
        p.stop=stops[++p.stage];p.ready=false;p.last='';p.checkpoint=i+1;
        if(p.stop)p.steam=p.stop.steam;
      }else{
        const next=preview(p,gears.find(g=>g.key===key));
        p.last=key;p.fault=next.fault;
        if(!p.fault){
          p.height=next.height;p.steam=next.steam;
          p.ready=p.height===p.stop.at;
        }
      }
    }
    p.done=!p.stop;p.shifts=moves.length-p.stage;
    p.star=p.done&&p.shifts===10;
    p.options=p.done||p.ready||p.fault?[]:gears.map(g=>preview(p,g));
    return p;
  }
  // The next dock refills the tank, so each leg can be solved independently.
  function hint(moves){
    const start=read(moves);
    if(!start||start.fault)return null;
    if(start.done)return '';
    const q=[''];
    for(let i=0;i<q.length;i++){
      const path=q[i],p=read(moves+path);
      if(p.ready)return path+'D';
      for(const {gear,fault} of p.options)if(!fault&&gear.key!==p.last)q.push(path+gear.key);
    }
    return null;
  }
  function restore(s,foundry){
    const f=s.summit;
    if(!s.foundry?.started||!foundry.read(s.foundry.moves)?.done||typeof f?.started!=='boolean'||
       !f.started&&f.moves||!read(f.moves))return fresh();
    let best=read(f.best)?.done?f.best:'';
    if(read(f.moves).done&&(!best||f.moves.length<best.length))best=f.moves;
    return {active:s.foundry.active===true&&f.active===true,started:f.started,moves:f.moves,best};
  }
  return {stops,gears,read,fresh,restore,hint};
})();
if(typeof module!=='undefined')module.exports=SummitLift;
