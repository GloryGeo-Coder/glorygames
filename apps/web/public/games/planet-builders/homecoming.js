// Replay flight commands so a saved position can never bypass a checkpoint.
const Homecoming=(()=>{
  const fresh=()=>({active:false,stage:0,orders:''});
  const wind=[1,0,1,-1,-1,0];
  const reserve=s=>s.water.stage===6&&(typeof module!=='undefined'?require('./water.js'):Waterworks).simulate(s.water.crew,s.water.orders)?.won;
  const steer={L:-1,C:0,R:1};
  function simulate(orders){
    if(typeof orders!=='string'||!/^[LCR]{0,6}$/.test(orders))return null;
    let lane=0,charge=8,coolant=4,miss=false;
    for(let i=0;i<orders.length;i++){
      const cmd=orders[i];
      if(miss)return null;
      charge=Math.min(12,charge+(cmd==='C'?4:-4));
      if(charge<0)return null;
      lane+=wind[i]+steer[cmd];
      if(Math.abs(lane)>2)miss='edge';
      else if((i+1)%3===0){
        if(lane)miss='gate';
        else coolant-=2;
      }
    }
    return {lane,charge,coolant,miss,clear:coolant===0};
  }
  // 0 port plans, 1 built, 2 approach, 3 landed, 4 planted.
  function restore(s){
    const f=s.flight;
    if(!reserve(s)||!f||!Number.isInteger(f.stage)||f.stage<0||f.stage>4)return fresh();
    const run=simulate(f.orders);
    if(!run||(f.stage<2&&f.orders!=='')||(f.stage>2&&!run.clear))return fresh();
    return {stage:f.stage,orders:f.orders,active:f.active===true&&!s.water.active&&!s.night.active};
  }
  return {fresh,wind,reserve,simulate,restore};
})();
if(typeof module!=='undefined')module.exports=Homecoming;
