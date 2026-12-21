// The chapter carries the star tree forward. Only reversible valve decisions
// and a correct prefix of the sunwing call are saved, never derived levels.
const FirstBloom=(()=>{
  const fresh=()=>({active:false,stage:0,flow:'',song:''});
  const ready=s=>s.flight.stage===4;
  const call='2012';
  const needs=[1,2,3];
  function irrigate(flow){
    if(typeof flow!=='string'||!/^[RM]{0,12}$/.test(flow))return null;
    const levels=[6,0,0];
    for(const cmd of flow){
      const i=cmd==='R'?0:1;
      // The UI stops a run at a shortage or overflow until the player undoes.
      if(!levels[i]||levels[0]<1||levels[2]>3||levels.every((v,k)=>v===needs[k]))return null;
      levels[i]--;levels[i+1]++;
    }
    return {levels,balanced:levels.every((v,k)=>v===needs[k]),
      stranded:levels[0]<1||levels[2]>3};
  }
  function restore(s){
    const b=s.bloom;
    if(!ready(s)||!b||!Number.isInteger(b.stage)||b.stage<0||b.stage>6)return fresh();
    const water=irrigate(b.flow);
    if(!water||b.stage<4&&b.flow||b.stage>=5&&!water.balanced||
       typeof b.song!=='string'||!call.startsWith(b.song)||b.stage<5&&b.song||
       (b.stage===6)!==(b.song===call))return fresh();
    return {stage:b.stage,flow:b.flow,song:b.song,
      active:b.active===true&&!s.flight.active&&!s.water.active&&!s.night.active};
  }
  return {fresh,ready,needs,irrigate,restore,call};
})();
if(typeof module!=='undefined')module.exports=FirstBloom;
