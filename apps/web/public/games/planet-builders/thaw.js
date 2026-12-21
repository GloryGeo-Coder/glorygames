// North is row 1. Rebuild both the pipe network and heat from legal choices.
const FirstThaw=(()=>{
  const fresh=()=>({active:false,started:false,pipe:'',heat:''});
  const directions={N:-4,E:1,S:4,W:-1},names={N:'North',E:'East',S:'South',W:'West'};
  const label=i=>'ABCD'[i%4]+(1+(i>>2));
  const losses=[[2,1],[1,2],[2,2],[1,1],[1,2],[2,1]];
  const feed={L:[3,0],P:[0,3],S:[1,1]},valves={L:'Lodge',P:'Pool',S:'Split'};
  function route(log){
    if(typeof log!=='string'||!/^[NESW]{0,7}$/.test(log))return null;
    const path=[4];
    for(let i=0;i<=log.length;i++){
      const at=path[i],next=[],coils=[1,10].filter(v=>path.includes(v)).length;
      if(i<7&&at!==7)for(const [k,delta] of Object.entries(directions)){
        const v=at+delta;
        if(v>=0&&v<12&&Math.abs(v%4-at%4)<=1&&!path.includes(v))next.push(k);
      }
      if(i===log.length)return {path,at,next,coils,done:at===7&&coils===2};
      if(!next.includes(log[i]))return null;
      path.push(at+directions[log[i]]);
    }
  }
  function shift(log){
    if(typeof log!=='string'||!/^[LPS]{0,6}$/.test(log))return null;
    let stocks=[4,4];
    for(let i=0;i<=log.length;i++){
      if(i===6)return {stocks,next:[],done:stocks.every(v=>v>=3)};
      const options={},next=[];
      for(const [k,extra] of Object.entries(feed)){
        const result=options[k]=stocks.map((v,j)=>v+extra[j]-losses[i][j]);
        if(result.every(v=>v>=1&&v<=5))next.push(k);
      }
      if(i===log.length)return {stocks,loss:losses[i],options,next,done:false};
      if(!next.includes(log[i]))return null;
      stocks=options[log[i]];
    }
  }
  function hint(log,stage){
    const queue=[log];
    for(let i=0;i<queue.length;i++){
      const state=stage(queue[i]);
      if(!state)return null;
      if(state.done)return queue[i].slice(log.length);
      for(const step of state.next)queue.push(queue[i]+step);
    }
    return null;
  }
  function restore(s){
    const v=s.thaw;
    if(s.aurora.guides.length!==6||!v||typeof v.started!=='boolean')return fresh();
    const r=route(v.pipe);
    if(!r||!shift(v.heat)||(!v.started&&v.pipe)||(!r.done&&v.heat))return fresh();
    return {active:v.active===true&&s.aurora.active,started:v.started,pipe:v.pipe,heat:v.heat};
  }
  return {fresh,directions,names,label,losses,feed,valves,route,shift,hint,restore};
})();
if(typeof module!=='undefined')module.exports=FirstThaw;
