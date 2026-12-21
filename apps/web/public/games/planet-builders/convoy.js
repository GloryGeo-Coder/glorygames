// Save the packing order and dispatches only. Rebuild the temperature and
// location of each sled so a stale snapshot cannot bypass either objective.
const BeaconRun=(()=>{
  const names=['Ember','Tide','Sun'],targets=[6,7,8],cold=[1,1,3,1,1,1,3,1,1];
  const fresh=()=>({active:false,started:false,cells:'',moves:''});
  function pack(cells){
    if(typeof cells!=='string'||!/^[1-6]{0,6}$/.test(cells))return null;
    const sums=[0,0,0],heat=[0,0,0];
    let failed=false;
    for(let i=0;i<cells.length;i++){
      if(failed||cells.indexOf(cells[i])!==i)return null;
      const lane=i>>1;
      sums[lane]+=Number(cells[i]);
      heat[lane]=Math.max(heat[lane],Number(cells[i]));
      if(i%2)failed=sums[lane]!==targets[lane];
    }
    return {sums,heat,failed,ready:cells.length===6&&!failed,
      next:failed?[]:[...'123456'].filter(k=>!cells.includes(k))};
  }
  function drive(cells,moves){
    const cargo=pack(cells);
    if(!cargo?.ready||typeof moves!=='string'||!/^[012]{0,9}$/.test(moves))return null;
    const {heat}=cargo,legs=[0,0,0];
    for(let i=0;i<=moves.length;i++){
      const frozen=heat.findIndex(n=>n<=0),done=i===9&&frozen<0;
      const next=frozen<0?['0','1','2'].filter(k=>legs[k]<3):[];
      if(i===moves.length)return {heat,legs,frozen,next,done,loss:cold[i]};
      const lane=moves[i];
      if(!next.includes(lane))return null;
      for(let j=0;j<3;j++){
        if(legs[j]===3)continue;
        if(j===Number(lane)){
          legs[j]++;
          heat[j]=Math.min(6,heat[j]+2);
        }else heat[j]-=cold[i];
      }
    }
  }
  function hint(cells,moves){
    const loading=cells.length<6;
    const state=loading?pack(cells):drive(cells,moves);
    if(!state)return null;
    if(state.done)return '';
    for(const k of state.next){
      const tail=loading?hint(cells+k,moves):hint(cells,moves+k);
      if(tail!==null)return k+tail;
    }
    return null;
  }
  function restore(s,ridge){
    const v=s.convoy;
    if(!v||!ridge.read(s.ridge.fence,s.ridge.runs)?.done||typeof v.started!=='boolean'||
      !pack(v.cells)||(!v.started&&v.cells)||v.moves!==''&&!drive(v.cells,v.moves))return fresh();
    return {active:v.active===true&&s.ridge.active,started:v.started,cells:v.cells,moves:v.moves};
  }
  return {names,targets,cold,fresh,pack,drive,hint,restore};
})();
if(typeof module!=='undefined')module.exports=BeaconRun;
