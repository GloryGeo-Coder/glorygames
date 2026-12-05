// Independent local ladders. A time from the old shorter course proves no placing.
(() => {
  const medals = ["", "Gold", "Silver", "Bronze"];
  function ladder(storage, routes, split) {
    const earned = new Map();
    const key = i => "high-speed-racer-podium-v1-" + routes[i].env + "-" + routes[i].landmark;
    function medal(i) {
      let n;
      try { n = Number(storage?.getItem(key(i))); } catch {}
      return Math.min(earned.get(i) || 4, [1,2,3].includes(n) ? n : 4);
    }
    const end = i => i < split ? split - 1 : routes.length - 1;
    function next(i) {
      let j = i < split ? 0 : split;
      while (j < end(i) && medal(j) <= 3) j++;
      return j;
    }
    const open = i => Number.isInteger(i) && i >= 0 && i <= next(i);
    function finish(i, place) {
      if (!open(i) || ![1,2,3].includes(place)) return {passed:false};
      const best = Math.min(medal(i),place);
      earned.set(i,best);
      try {
        if (!storage) throw Error();
        storage.setItem(key(i),String(best));
        return {passed:true,saved:true};
      } catch { return {passed:true,saved:false}; }
    }
    return {next,open,finish,end,label:i=>medals[medal(i)]||""};
  }

  // Distances are fixed before the lights change, independent of frame rate.
  // Each encounter has a clear approach and recovery space before the next.
  function schedule(level, length) {
    if(level<2)return [];
    // Reserve extra road after each chase for the eight-second pursuit and
    // the next warning. Even the shortest sprint must have a clear finish.
    const extra=length>=5400?1650:1100;
    let count=Math.min(12,2+Math.floor(level*.7));
    const chases=n=>level>=5?Math.floor((n+1)/3):0;
    while(count>3 && (count+1)*395+chases(count)*extra>length)count--;
    const spacing=(length-chases(count)*extra)/(count+1);
    return Array.from({length:count},(_,i)=>{
      const at=Math.round(spacing*(i+1)+chases(i)*extra);
      const lane=(level+i*2+Math.floor(i/3))%3;
      const kind=level>=5 && i%3===1 ? "chase" : level>=3 && i%3===0 ? "block" : "works";
      return {at,kind,lane,blocked:kind==="block"?[0,1,2].filter(n=>n!==lane):kind==="works"?[lane]:[]};
    });
  }
  // A patrol approaches in an adjacent lane. Sustained speed opens the gap.
  function pursue(event,dt,speed,base,lane) {
    if(!event.patrol) event.patrol={gap:9,age:0,lane:lane===0?1:lane-1};
    const p=event.patrol;
    p.age+=dt;
    const target=base*(p.age<2?1.12:1.025);
    p.gap=Math.max(-3,Math.min(23,p.gap+Math.max(-4,Math.min(7,speed-target))*dt));
    if(p.gap>=21)return "clear";
    if((p.age>=6 && p.gap<=-2) || (p.age>=8 && p.gap<1))return "caught";
    return p.age>=8?"clear":"active";
  }
  window.RacerLeague={ladder,schedule,pursue};
})();
