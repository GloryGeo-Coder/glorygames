// Persist only the decisions. A strand must touch every socket exactly once.
const LanternTide=(()=>{
  const places=['Garden','Reef','Cove'];
  const ready=s=>s.passage.started&&s.passage.moves.length===8&&
    s.passage.moves.replace(/R/g,'').length===6;
  const fresh=()=>({active:false,route:'',charges:'',notes:''});
  function links(route){
    if(typeof route!=='string'||!/^1[1-7]{0,6}$/.test(route))return null;
    const next=[];
    for(let k=0;k<route.length;k++){
      if(k&&!next.includes(route[k]))return null;
      next.length=0;
      const i=+route[k];
      for(let j=1;j<=7;j++){
        if(Math.abs(j-i)>2||route.slice(0,k+1).includes(String(j)))continue;
        if(i+j===7&&Math.abs(i-j)===1)continue; // collapsed span 3–4
        if(j!==7||k===5)next.push(String(j));
      }
    }
    return {next,linked:route.length===7};
  }
  // Wave direction sets the strongest drain. The next habitat takes the spill.
  const waves='00121022';
  function storm(charges){
    if(typeof charges!=='string'||!/^[012]{0,8}$/.test(charges))return null;
    const power=[3,3,3];
    let out=-1;
    const loss=k=>power.map((_,i)=>[2,1,0][(i-Number(waves[k])+3)%3]);
    for(let k=0;k<charges.length;k++){
      if(out>=0||charges[k]===charges[k-1])return null;
      const i=Number(charges[k]);
      power[i]=Math.min(5,power[i]+3);
      loss(k).forEach((n,j)=>{power[j]=Math.max(0,power[j]-n)});
      out=power.indexOf(0);
    }
    const turn=charges.length,clear=turn===waves.length&&out<0;
    return {power,out,clear,loss:turn<waves.length?loss(turn):[0,0,0],cooling:turn?+charges.at(-1):-1};
  }
  // Search from the current position, including branches that need an undo.
  function hint(log,grid){
    const check=grid?links:storm;
    function finish(p){
      const r=check(p);
      if(!r||r.out>=0)return null;
      if(r.linked||r.clear)return p;
      for(const ch of grid?r.next:'012'){
        const path=finish(p+ch);
        if(path)return path;
      }
      return null;
    }
    return finish(log)?.[log.length]??null;
  }
  function restore(s){
    const r=s.lantern;
    if(!ready(s)||!r)return fresh();
    const grid=r.route===''?{linked:false}:links(r.route);
    const run=storm(r.charges);
    if(!grid||!run||(!grid.linked&&r.charges)||(!run.clear&&r.notes)||
        typeof r.notes!=='string'||!s.bloom.song.startsWith(r.notes))return fresh();
    return {active:r.active===true&&![s.night,s.water,s.flight,s.bloom,s.reef,s.passage].some(m=>m.active),
      route:r.route,charges:r.charges,notes:r.notes};
  }
  return {ready,fresh,links,storm,hint,places,restore};
})();
if(typeof module!=='undefined')module.exports=LanternTide;
