// The bridge and the party are reconstructed from the player's choices.
// A pair shares one charge. One hart must carry the light back between trips.
const LanternBridge=(()=>{
  const fresh=()=>({active:false,started:false,spans:'',trips:''});
  const kits={P:'Plank',T:'Truss',A:'Arch'},cost={P:0,T:1,A:2};
  const sites=['West','Centre','East'],loads=[3,4,3];
  const names={A:'Flick',B:'Moss',C:'Fern',D:'Rune'},times={A:1,B:2,C:5,D:8};
  function build(log){
    if(typeof log!=='string'||!/^[PTA]{0,3}$/.test(log))return null;
    const left=3-[...log].reduce((sum,k)=>sum+cost[k],0);
    if(left<0)return null;
    const strength=loads.map((_,i)=>log[i]?2+cost[log[i]]+Number(log[i-1]==='A')+Number(log[i+1]==='A'):0);
    const weak=loads.findIndex((n,i)=>strength[i]<n);
    const next=Object.keys(kits).filter(k=>log.length<3&&cost[k]<=left);
    return {left,strength,weak,next,done:weak<0};
  }
  function cross(log){
    if(typeof log!=='string'||!/^[ABCD]{0,8}$/.test(log))return null;
    let east='',charge=15,returning=false,first='',last='';
    for(let j=0;j<=log.length;j++){
      const here=Object.keys(names).filter(k=>east.includes(k)===returning&&k!==first);
      const next=here.filter(k=>times[k]<=charge);
      if(j===log.length)return {east,charge,returning,first,last,here,next,done:east.length===4};
      const k=log[j];
      if(!next.includes(k))return null;
      if(!returning&&!first){first=k;continue}
      last=first+k;
      charge-=Math.max(times[first]||0,times[k]);
      east=returning?east.replace(k,''):east+last;
      first='';
      returning=east.length<4&&!returning;
    }
  }
  // A hint must lead to a complete crossing, even after a slow first trip.
  function hint(log,stage){
    const s=stage(log);
    if(!s)return null;
    if(s.done)return '';
    for(const k of s.next){
      const tail=hint(log+k,stage);
      if(tail!==null)return k+tail;
    }
    return null;
  }
  function restore(s,thaw){
    const v=s.bridge;
    if(!v||!thaw.shift(s.thaw.heat)?.done||typeof v.started!=='boolean')return fresh();
    const b=build(v.spans);
    if(!b||!cross(v.trips)||v.spans&&!v.started||v.trips&&!b.done)return fresh();
    return {active:v.active===true&&s.thaw.active,started:v.started,spans:v.spans,trips:v.trips};
  }
  return {fresh,build,cross,restore,hint,kits,cost,sites,loads,names,times};
})();
if(typeof module!=='undefined')module.exports=LanternBridge;
