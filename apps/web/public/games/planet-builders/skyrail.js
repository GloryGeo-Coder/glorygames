// Save commands only. Heights, car position and the two deliveries derive from them.
const Skyrail=(()=>{
  const fresh=()=>({active:false,started:false,rig:'',drive:''});
  const tower=['A','B','C'],goal=[2,3,2],wind=[0,0,0,0,-1,1,-1,0];
  const commands={D:'Drive',C:'Coast',B:'Brake'};
  function build(rig){
    if(typeof rig!=='string'||!/^[ABC]{0,7}$/.test(rig))return null;
    const heights=[2,1,4];
    const ready=()=>heights.every((h,i)=>h===goal[i]);
    const can=i=>heights[i]>1&&heights[(i+1)%3]<4;
    for(const step of rig){
      const i=tower.indexOf(step);
      if(ready()||!can(i))return null;
      heights[i]--;heights[(i+1)%3]++;
    }
    return {heights,ready:ready(),next:ready()||rig.length===7?[]:tower.filter((_,i)=>can(i))};
  }
  function ride(drive){
    if(typeof drive!=='string'||!/^[DCB]{0,8}$/.test(drive))return null;
    let speed=2;
    for(let i=0;i<=drive.length;i++){
      const at=i<=4?i:8-i;
      if(i===8)return {done:true,at,speed,next:[]};
      if(i===4)speed=2; // Fresh launch after unloading at East.
      const slope=i%4<2?-1:1;
      const base=speed+slope+wind[i];
      const speeds={D:base+1,C:base,B:base-1};
      const dock=i%4===3;
      const next=Object.keys(speeds).filter(k=>speeds[k]>=1&&speeds[k]<=(dock?1:3));
      if(i===drive.length)return {done:false,at,speed,slope,wind:wind[i],dock,speeds,next};
      if(!next.includes(drive[i]))return null;
      speed=speeds[drive[i]];
    }
  }
  // Breadth-first search keeps Pip's tower advice to the shortest legal route.
  function hint(log,stage){
    const queue=[log];
    for(let i=0;i<queue.length;i++){
      const path=queue[i],state=stage(path);
      if(!state)return null;
      if(state.ready||state.done)return path.slice(log.length);
      for(const step of state.next)queue.push(path+step);
    }
    return null;
  }
  function restore(s){
    const r=s.rail;
    if(s.nursery.orders.length!==6||!r||typeof r.started!=='boolean')return fresh();
    const setup=build(r.rig);
    if(!setup||!ride(r.drive)||(!r.started&&r.rig)||(!setup.ready&&r.drive))return fresh();
    return {active:r.active===true&&s.nursery.active,started:r.started,rig:r.rig,drive:r.drive};
  }
  return {fresh,tower,goal,wind,commands,build,ride,hint,restore};
})();
if(typeof module!=='undefined')module.exports=Skyrail;
