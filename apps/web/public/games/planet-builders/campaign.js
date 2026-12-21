// Shared by the standalone game, Continue Playing and guest transfers.
const PlanetCampaign=((NightShift,Waterworks,Homecoming,FirstBloom,LivingReef,TurtlePassage,LanternTide,CloudHarbour,WindNursery,Skyrail,AuroraPassage,FirstThaw,LanternBridge,Snowbreak,BeaconRun,TwinSprings,Steamworks,FoundryLine,SummitLift)=>{
  'use strict';
  const key='wga_planet_builders_first_light_v1';
  const sites={
    solar:[[.35,3.92],[2.32,3.56]],
    pump:[[4.67,1.84],[4.55,-1.26]],
    garden:[[1.94,-.14],[-3.47,-1.91]]
  };
  const fresh=()=>({summit:SummitLift.fresh(),foundry:FoundryLine.fresh(),steam:Steamworks.fresh(),springs:TwinSprings.fresh(),convoy:BeaconRun.fresh(),ridge:Snowbreak.fresh(),bridge:LanternBridge.fresh(),thaw:FirstThaw.fresh(),aurora:AuroraPassage.fresh(),rail:Skyrail.fresh(),nursery:WindNursery.fresh(),harbour:CloudHarbour.fresh(),lantern:LanternTide.fresh(),passage:TurtlePassage.fresh(),reef:LivingReef.fresh(),bloom:FirstBloom.fresh(),flight:Homecoming.fresh(),water:Waterworks.fresh(),night:NightShift.fresh(),zone:0,salvage:[false,false],lots:Array(6).fill(null),dusk:false,quartz:false,copper:false,angle:0,powered:false,solar:null,pump:null,garden:null,done:false});
  function parse(raw){
    if(!raw||typeof raw!=='string'||raw.length>16384)return null;
    try{
      const data=JSON.parse(raw);
      if(!data||typeof data!=='object'||Array.isArray(data))return null;
      for(const k of ['quartz','copper','powered','done'])if(typeof data[k]!=='boolean')return null;
      for(const k in sites)if(data[k]!==null&&!sites[k].some(p=>JSON.stringify(data[k])===JSON.stringify(p)))return null;
      if(![0,20,40,60,80].includes(data.angle)||data.solar&&!(data.quartz&&data.copper)||
        data.powered&&(!data.solar||data.angle!==60)||data.pump&&!data.powered||data.garden&&!data.pump||data.done&&!data.garden)return null;
      const ext=fresh();
      for(const k of Object.keys(ext))if(Object.hasOwn(data,k))ext[k]=data[k];
      if(typeof ext.dusk!=='boolean')return null;
      if(!Array.isArray(ext.lots)||ext.lots.length!==6||!ext.lots.every(k=>[null,'wind','hab','relay'].includes(k))||
        !Array.isArray(ext.salvage)||ext.salvage.length!==2||!ext.salvage.every(k=>typeof k==='boolean')||
        ![0,1,2,3].includes(ext.zone)||!ext.done&&ext.zone||ext.lots.some((k,i)=>k&&!ext.salvage[Math.floor(i/3)])||
        ext.lots.reduce((v,k)=>v+({wind:12,hab:-4,relay:-8}[k]||0),4)<0)return null;
      ext.night=NightShift.restore(ext);
      ext.water=Waterworks.restore(ext);
      ext.flight=Homecoming.restore(ext);
      ext.bloom=FirstBloom.restore(ext);
      ext.reef=LivingReef.restore(ext);
      ext.passage=TurtlePassage.restore(ext);
      ext.lantern=LanternTide.restore(ext);
      ext.harbour=CloudHarbour.restore(ext);
      ext.nursery=WindNursery.restore(ext);
      ext.rail=Skyrail.restore(ext);
      ext.aurora=AuroraPassage.restore(ext);
      ext.thaw=FirstThaw.restore(ext);
      ext.bridge=LanternBridge.restore(ext,FirstThaw);
      ext.ridge=Snowbreak.restore(ext,LanternBridge);
      ext.convoy=BeaconRun.restore(ext,Snowbreak);
      ext.springs=TwinSprings.restore(ext,BeaconRun);
      ext.steam=Steamworks.restore(ext);
      ext.foundry=FoundryLine.restore(ext,Steamworks);
      ext.summit=SummitLift.restore(ext,FoundryLine);
      if(ext.harbour.active)ext.zone=0;
      if(ext.water.active||ext.flight.active||ext.bloom.active||ext.reef.active||ext.passage.active||ext.lantern.active)ext.zone=0;
      if(ext.night.active&&ext.night.site)ext.zone=ext.night.site;
      return ext;
    }catch{return null}
  }
  // A delivery replay keeps the best docking route. Never accept an XP
  // counter, chapter total or rank from a save or a progress transfer.
  const proofKey='wga_arcade_passport_v1:planet-chapters';
  const chapters=['Helios Valley','Living Shores','Sky Islands','Frostline Basin','Ember Isles'];
  const missions=['First Light','Night Shift','Waterworks','Homecoming',
    'First Bloom','The Living Reef','Turtle Passage','Lantern Tide',
    'Cloud Harbour','Wind Nursery','Skyrail Crossing','Aurora Passage',
    'First Thaw','Lantern Bridge','Snowbreak Ridge','Beacon Run',
    'Twin Springs','Steamworks','Foundry Line','Summit Lift'];
  const order=['base','night','water','flight','bloom','reef','passage','lantern','harbour',
    'nursery','rail','aurora','thaw','bridge','ridge','convoy','springs','steam','foundry','summit'];
  function completed(s){
    const flags=[s.done,s.night.orders.some((log,i)=>NightShift.simulate(i+1,log)?.won),
      Homecoming.reserve(s),s.flight.stage===4,s.bloom.stage===6,s.reef.seen===7,
      TurtlePassage.cross(s.passage.moves)?.done,s.lantern.notes.length===4,
      s.harbour.built===3,s.nursery.orders.length===6,s.rail.drive.length===8,
      s.aurora.guides.length===6,FirstThaw.shift(s.thaw.heat)?.done,
      LanternBridge.cross(s.bridge.trips)?.done,Snowbreak.read(s.ridge.fence,s.ridge.runs)?.done,
      BeaconRun.drive(s.convoy.cells,s.convoy.moves)?.done,s.springs.online,
      Steamworks.read(s.steam.moves)?.done,FoundryLine.read(s.foundry.moves)?.done,
      SummitLift.read(s.summit.best)?.done];
    const next=flags.findIndex(f=>!f);
    return next<0?20:next;
  }
  function number(index){return (1+Math.floor(index/4))+'.'+(index%4+1)}
  function card(storage){
    const s=stored(storage,key);
    if(!s||!s.copper&&!s.quartz)return null;
    let index=order.findLastIndex(k=>s[k]?.active);
    if(index<0)index=0;
    const count=completed(s);
    const end=SummitLift.read(s.summit.moves);
    const place=index===0&&s.zone?['','Wind Ridge','South Basin','Valley map'][s.zone]:missions[index];
    const detail=index===19?(end.done?'Liftmaster · Best run in '+SummitLift.read(s.summit.best).shifts+' shifts':
      end.stop.name+' · Height '+end.height+' of '+end.stop.at+' · '+end.steam+' steam'):
      index===0&&!s.done?(!s.solar?'Minerals · '+(+s.copper + +s.quartz)+' of 2':!s.powered?'Solar tilt · '+s.angle+'°':s.garden?'Start irrigation':s.pump?'Plant the greenhouse':'Build a pump'):
      chapters[Math.floor(index/4)]+' · '+count+' of 20 missions complete';
    return {slug:'planet-builders',game:'Planet Builders',title:number(index)+' '+place,detail,
      href:'/games/planet-builders/index.html'};
  }
  function stored(storage,k){
    try{return parse(storage.getItem(k))}catch{return null}
  }
  function depth(s){return s?Math.floor(completed(s)/4):0}
  function medals(storage){
    return Math.max(depth(stored(storage,key)),depth(stored(storage,proofKey)));
  }
  function remember(storage,s){
    const n=depth(s);
    if(n&&n>depth(stored(storage,proofKey)))storage.setItem(proofKey,JSON.stringify(s));
  }
  function matches(raw){
    // Allow missing fields from earlier editions, reject unknown fields and
    // decisions the game would have to discard to open the file.
    const s=parse(raw);
    if(!s)return false;
    const same=(a,b)=>a===b||(a!==null&&b!==null&&typeof a==='object'&&typeof b==='object'&&
      Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
      Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k])));
    const data=JSON.parse(raw);
    return Object.keys(data).every(k=>Object.hasOwn(s,k)&&same(data[k],s[k]));
  }
  return {key,proofKey,sites,fresh,parse,completed,chapters,missions,stored,card,medals,remember,depth,matches};
})(...(typeof module!=='undefined'?[
    require('./night.js'),
    require('./water.js'),
    require('./homecoming.js'),
    require('./bloom.js'),
    require('./reef.js'),
    require('./passage.js'),
    require('./lantern.js'),
    require('./harbour.js'),
    require('./nursery.js'),
    require('./skyrail.js'),
    require('./aurora.js'),
    require('./thaw.js'),
    require('./bridge.js'),
    require('./ridge.js'),
    require('./convoy.js'),
    require('./springs.js'),
    require('./steamworks.js'),
    require('./foundry.js'),
    require('./summit.js')
  ]:[NightShift,Waterworks,Homecoming,FirstBloom,LivingReef,TurtlePassage,LanternTide,CloudHarbour,WindNursery,Skyrail,AuroraPassage,FirstThaw,LanternBridge,Snowbreak,BeaconRun,TwinSprings,Steamworks,FoundryLine,SummitLift]));
if(typeof module!=='undefined')module.exports=PlanetCampaign;
else window.PlanetCampaign=PlanetCampaign;