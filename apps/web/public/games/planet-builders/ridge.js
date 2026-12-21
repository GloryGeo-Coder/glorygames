// Digits encode the west, central and east roads in that order. Replay only
// legal plough moves so stale saves cannot manufacture a cleared pass.
const Snowbreak=(()=>{
  const names=['West','Centre','East'],storm=['220','013','120','103','220','022','130'];
  const fresh=()=>({active:false,started:false,fence:'',runs:''});
  const weather=(f,i)=>[...(storm[i]||'000')].map((v,j)=>Number(v)-Number(String(j)===f&&v>=2));
  function read(f,runs){
    if(typeof f!=='string'||typeof runs!=='string'||!/^[012]?$/.test(f)||!/^[012]{0,7}$/.test(runs)||(!f&&runs))return null;
    let depth=[0,0,0],at=1;
    for(let i=0;i<=runs.length;i++){
      const peak=Math.max(...depth),last=i===storm.length;
      const failed=peak>4||last&&peak>2,done=last&&!failed;
      const snow=weather(f,i),load=depth.map((v,j)=>v+snow[j]);
      const next=failed||done?[]:['0','1','2'].filter(k=>!f||Math.abs(k-at)<=1);
      if(i===runs.length)return {depth,at,snow,load,next,failed,done,last};
      const lane=runs[i];
      if(!next.includes(lane))return null;
      at=Number(lane);depth=load;depth[at]=Math.max(0,depth[at]-3);
    }
  }
  function path(f,runs){
    const state=read(f,runs);
    if(!state)return null;
    if(state.done)return '';
    for(const lane of state.next){
      const tail=f?path(f,runs+lane):path(lane,'');
      if(tail!==null)return lane+tail;
    }
    return null;
  }
  function restore(s,bridge){
    const v=s.ridge;
    if(!v||!bridge.cross(s.bridge.trips)?.done||typeof v.started!=='boolean'||
      !read(v.fence,v.runs)||v.fence&&!v.started)return fresh();
    return {active:v.active===true&&s.bridge.active,started:v.started,fence:v.fence,runs:v.runs};
  }
  return {names,storm,weather,fresh,read,path,restore};
})();
if(typeof module!=='undefined')module.exports=Snowbreak;
