// Replay saved one-hour dispatches. Never trust cached watt-hours or scores.
const NightShift=(()=>{
  const wind=[null,[12,0,4,0],[4,0,0,12]];
  const fresh=()=>({site:0,active:false,orders:['','']});
  function simulate(site,orders){
    if(![1,2].includes(site)||typeof orders!=='string'||!/^[TS]{0,4}$/.test(orders))return null;
    let charge=16,sent=0,spill=0;
    for(let h=0;h<orders.length;h++){
      const tx=orders[h]==='T';
      if(tx&&(orders[h-1]==='T'||++sent>2))return null;
      charge+=wind[site][h]-4-(tx?8:0);
      if(charge<0)return null;
      spill+=Math.max(0,charge-16);
      charge=Math.min(16,charge);
    }
    return {charge,sent,spill,won:sent===2&&orders.length===4};
  }
  function ready(s){
    return s.done&&s.lots.every(Boolean)&&['wind','hab','relay'].every(k=>s.lots.includes(k));
  }
  function restore(data){
    const n=data.night;
    if(!n||![0,1,2].includes(n.site)||!Array.isArray(n.orders)||n.orders.length!==2||
      !n.orders.every((log,i)=>simulate(i+1,log))||!data.done||!data.salvage.every(Boolean))return fresh();
    return {site:n.site,active:n.active===true&&ready(data),orders:n.orders};
  }
  return {fresh,wind,simulate,ready,restore};
})();
if(typeof module!=='undefined')module.exports=NightShift;
