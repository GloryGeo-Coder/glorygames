// Only the ordered valve choices are persisted. The station and medal are derived.
const Steamworks=(()=>{
  const surges=[4,0,1,1,3,1,2,4].map(w=>[w,4-w]);
  const valves={W:[4,0],S:[2,2],E:[0,4]};
  const fresh=()=>({active:false,started:false,moves:''});
  function read(moves){
    if(typeof moves!=='string'||!/^[WSE]{0,8}$/.test(moves))return null;
    let pressure=[4,4],peak=0,last='',trip=false;
    for(let i=0;i<moves.length;i++){
      const k=moves[i];
      if(trip||last===k)return null;
      pressure=pressure.map((p,j)=>p+surges[i][j]-valves[k][j]);
      peak=Math.max(peak,Math.abs(pressure[0]-4));
      trip=peak>=4;
      last=k;
    }
    const finished=moves.length===surges.length;
    const done=finished&&pressure[0]===4;
    return {pressure,peak,trip,last,done,miss:finished&&!done&&!trip,
      next:trip||finished?[]:Object.keys(valves).filter(k=>k!==last)};
  }
  // Choose a finish with the smallest peak deviation from four.
  function hint(moves){
    const p=read(moves);
    if(!p)return null;
    if(p.done)return '';
    let best=null,peak=Infinity;
    for(const k of p.next){
      const rest=hint(moves+k);
      if(rest===null)continue;
      const score=read(moves+k+rest).peak;
      if(score<peak){best=k+rest;peak=score}
    }
    return best;
  }
  function restore(s){
    const v=s.steam;
    if(!s.springs?.online||typeof v?.started!=='boolean'||!read(v.moves)||(!v.started&&v.moves))return fresh();
    return {active:s.springs.active===true&&v.active===true,started:v.started,moves:v.moves};
  }
  return {surges,valves,read,hint,restore,fresh};
})();
if(typeof module!=='undefined')module.exports=Steamworks;
