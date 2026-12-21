// Replay only player inputs. The shelter heights, positions and energy are derived.
const TurtlePassage=(()=>{
  const sites=['Dune','Bend','Cove'],goals=[2,1,2],tides=[1,2,3,1,2,1,2,1];
  const ready=s=>s.reef.seen===7;
  const fresh=()=>({active:false,started:false,taps:'',moves:''});
  function pumps(taps){
    if(typeof taps!=='string'||!/^[012]{0,12}$/.test(taps))return null;
    const levels=[0,0,0];
    const complete=()=>levels.every((l,i)=>l===goals[i]);
    for(const ch of taps){
      if(complete())return null;
      const i=Number(ch);
      levels[i]=(levels[i]+1)%4;
      if(i<2)levels[i+1]=(levels[i+1]+1)%4;
    }
    return {levels,built:complete()};
  }
  function cross(moves){
    if(typeof moves!=='string'||!/^[SR]{0,8}$/.test(moves))return null;
    let energy=4,step=0;
    for(let i=0;i<moves.length;i++){
      if(step===6)return null;
      if(moves[i]==='S'){
        if(energy<tides[i])return null;
        energy-=tides[i];step++;
      }else{
        if(energy===4)return null;
        energy=Math.min(4,energy+(step%2?1:3));
      }
    }
    return {energy,step,cost:tides[moves.length],rest:step%2?1:3,
      done:step===6,stranded:step!==6&&moves.length===tides.length};
  }
  function restore(s){
    const r=s.passage;
    if(!ready(s)||!r||typeof r.started!=='boolean')return fresh();
    const gauge=pumps(r.taps);
    if(!gauge||(!r.started&&r.taps)||(!gauge.built&&r.moves)||!cross(r.moves))return fresh();
    return {active:r.active===true&&![s.night,s.water,s.flight,s.bloom,s.reef].some(m=>m.active),
      started:r.started,taps:r.taps,moves:r.moves};
  }
  return {ready,fresh,restore,sites,goals,tides,pumps,cross};
})();
if(typeof module!=='undefined')module.exports=TurtlePassage;
