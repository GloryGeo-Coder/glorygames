// Replay the compass and flight logs. No stored flags for gates or awards.
const AuroraPassage=(()=>{
  const fresh=()=>({active:false,started:false,dials:'',guides:''});
  const pairs=['AB','BC','CA'],rays=['Jade','Amber','Iris'];
  const wind=[1,2,2,3,1,2],goals=[4,2,3],limit=6;
  function align(log){
    if(typeof log!=='string'||!/^[012]*$/.test(log)||log.length>limit)return null;
    const turns=[2,1,1],ready=()=>turns.every(v=>v%4===0);
    for(const k of log){
      if(ready())return null;
      turns[+k]++;turns[(+k+1)%3]++;
    }
    return {turns,done:ready(),next:ready()||log.length===limit?[]:['0','1','2']};
  }
  function escort(log){
    if(typeof log!=='string'||!/^[012]{0,6}$/.test(log))return null;
    const heights=[2];
    for(let i=0;i<=log.length;i++){
      const height=heights[i];
      if(i===wind.length)return {done:true,heights,height,next:[]};
      const target=goals[i>>1],drop=wind[i],gate=i%2===1;
      const options=rays.map((_,j)=>height+j+1-drop);
      const next=['0','1','2'].filter(j=>j!==log[i-1]&&options[j]>=1&&options[j]<=5&&(!gate||options[j]===target));
      if(i===log.length)return {done:false,height,heights,target,drop,gate,options,next};
      if(!next.includes(log[i]))return null;
      heights.push(options[log[i]]);
    }
  }
  function hint(log,stage){
    const q=[log];
    for(let i=0;i<q.length;i++){
      const s=stage(q[i]);
      if(!s)return null;
      if(s.done)return q[i].slice(log.length);
      for(const n of s.next)q.push(q[i]+n);
    }
    return null;
  }
  function restore(s){
    const a=s.aurora;
    if(s.rail.drive.length!==8||!a||typeof a.started!=='boolean')return fresh();
    const d=align(a.dials);
    if(!d||!escort(a.guides)||(!a.started&&a.dials)||(!d.done&&a.guides))return fresh();
    return {active:a.active===true&&s.rail.active,started:a.started,dials:a.dials,guides:a.guides};
  }
  return {fresh,pairs,rays,wind,goals,limit,align,escort,hint,restore};
})();
if(typeof module!=='undefined')module.exports=AuroraPassage;
