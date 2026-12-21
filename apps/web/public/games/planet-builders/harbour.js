// Only store decisions. Replay them so an incomplete trip always resumes
// with the same freight, charge and destination, even during a camera move.
const CloudHarbour=(()=>{
  const names=['Dock','Pine','Falls','Ember'],parts=['','Frame','Lens','Crown'];
  const costs=[[0,2,3,3],[2,0,1,3],[2,3,0,3],[3,3,3,0]];
  const fresh=()=>({active:false,started:false,cells:'',legs:'',built:0});
  const ready=s=>s.lantern.notes.length===4;
  function lift(cells){
    if(typeof cells!=='string'||!/^[23]{0,5}$/.test(cells))return null;
    let bow=1,stern=3;
    for(const n of cells){
      if(bow<8)bow+=+n;
      else stern+=+n;
      if(bow>8||stern>8)return null;
    }
    const left=8-(bow<8?bow:stern);
    return {bow,stern,left,full:left===0,stuck:left===1};
  }
  function trip(legs){
    if(typeof legs!=='string'||!/^[0123]{0,6}$/.test(legs))return null;
    let at=0,hold=0,energy=12,delivered=0;
    function legal(i){
      return i!==at&&energy>=costs[at][i]&&(!i||!legsSoFar.includes(String(i))&&hold+i<=3);
    }
    let legsSoFar='';
    for(const n of legs){
      const to=+n;
      if(!legal(to))return null;
      energy-=costs[at][to];at=to;
      if(at)hold+=at;
      else{delivered+=hold;hold=0}
      legsSoFar+=n;
    }
    const done=delivered===6;
    const next=done?[]:names.map((_,i)=>i).filter(legal);
    return {at,hold,energy,delivered,next,done};
  }
  function guide(legs){
    const r=trip(legs);
    if(!r)return null;
    if(r.done)return '';
    for(const i of r.next){
      const rest=guide(legs+i);
      if(rest!==null)return i+rest;
    }
    return null;
  }
  function restore(s){
    const h=s.harbour;
    if(!ready(s)||!h||typeof h.started!=='boolean')return fresh();
    const l=lift(h.cells),t=trip(h.legs);
    if(!l||!t||(!h.started&&h.cells)||(!l.full&&h.legs)||!Number.isInteger(h.built)||
      h.built<0||h.built>3||(!t.done&&h.built))return fresh();
    return {active:h.active===true&&![s.night,s.water,s.flight,s.bloom,s.reef,s.passage,s.lantern].some(m=>m.active),
      started:h.started,cells:h.cells,legs:h.legs,built:h.built};
  }
  return {fresh,ready,lift,trip,guide,restore,names,parts,costs};
})();
if(typeof module!=='undefined')module.exports=CloudHarbour;
