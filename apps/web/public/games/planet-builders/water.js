// Waterworks stores construction decisions and shift orders, never derived
// litres or completion flags. One shift consumes one litre per crew member.
const Waterworks=(()=>{
  const fresh=()=>({active:false,crew:0,stage:0,turns:[0,0,0],orders:''});
  const unlock=s=>s.done&&s.night.orders.some((log,i)=>(typeof module!=='undefined'?require('./night.js'):NightShift).simulate(i+1,log)?.won);
  const aligned=w=>w.turns.map((v,i)=>v===[2,1,3][i]);
  const demand=crew=>Array.from({length:5},(_,i)=>crew+2*i);
  const capacity=28;
  function simulate(crew,orders){
    if(![4,8,12].includes(crew)||typeof orders!=='string'||!/^[EBM]{0,5}$/.test(orders))return null;
    const loads=demand(crew);
    let litres=4,boosts=2,short=0;
    for(let i=0;i<orders.length;i++){
      const order=orders[i];
      if(short||(order==='M')!==(i===3))return null;
      if(order==='B'){
        if(!boosts||orders[i-1]==='B')return null;
        boosts--;
      }
      // The crew draws directly from today's batch before filling storage.
      const produced=order==='M'?0:crew+(order==='B'?14:2);
      const balance=litres+produced-loads[i];
      short=Math.max(0,-balance);
      litres=Math.min(capacity,Math.max(0,balance));
    }
    const won=orders.length===5&&!short&&litres>=4;
    return {loads,litres,boosts,short,won};
  }
  function restore(s){
    const w=s.water;
    if(!unlock(s)||!w||!Number.isInteger(w.stage)||w.stage<0||w.stage>6||
       !Array.isArray(w.turns)||w.turns.length!==3||
       !w.turns.every((t,i)=>Number.isInteger(t)&&t>=0&&t<(i===1?2:4))||
       (w.stage<5&&w.turns.some(Boolean))||(w.stage===6&&!aligned(w).every(Boolean))||
       (w.stage<6&&w.orders!=='')||!simulate(w.crew,w.orders))return fresh();
    return {active:w.active===true&&!s.night.active,crew:w.crew,stage:w.stage,turns:w.turns,orders:w.orders};
  }
  return {fresh,unlock,aligned,demand,simulate,restore,capacity};
})();
if(typeof module!=='undefined')module.exports=Waterworks;
