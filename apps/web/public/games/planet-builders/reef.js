// Progress is reconstructed from actions. Never accept saved water quality,
// unlocks, fish counts or a claimed completion flag.
const LivingReef=(()=>{
  const ready=s=>s.bloom.stage===6;
  const fresh=()=>({active:false,started:false,jets:'',beds:0,seen:0});
  const sites=['Arch','Pool','Crest'];
  const fragments=['Sea fan','Shelf coral','Antler coral'];
  const species=['Lanternfish','Sailfish','Sky ray','Sun butterfly','Pennant','Jewel wrasse','Moon puffer'];
  const full=7;
  function flow(log){
    if(typeof log!=='string'||!/^[012]{0,7}$/.test(log))return null;
    const silt=[3,4,3];
    let tide=1;
    for(const c of log){
      const i=Number(c);
      if(!silt[i])return null;
      silt[i]=Math.max(0,silt[i]-2);
      if(i+tide>=0&&i+tide<3)silt[i+tide]++;
      tide=-tide;
    }
    return {silt,tide,remaining:7-log.length,clear:!silt.some(Boolean)};
  }
  function restore(s){
    const r=s.reef;
    if(!ready(s)||!r||typeof r.started!=='boolean'||![r.beds,r.seen].every(i=>Number.isInteger(i)&&i>=0&&i<=full))return fresh();
    const sim=flow(r.jets);
    if(!sim||(!r.started&&r.jets)||(!sim.clear&&r.beds)||(r.seen&&r.beds!==full))return fresh();
    return {active:r.active===true&&![s.bloom,s.flight,s.water,s.night].some(m=>m.active),
      started:r.started,jets:r.jets,beds:r.beds,seen:r.seen};
  }
  return {fresh,ready,sites,fragments,species,flow,restore,full};
})();
if(typeof module!=='undefined')module.exports=LivingReef;
