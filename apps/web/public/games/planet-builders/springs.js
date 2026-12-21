// Save physical placement and valve selections, including an open inlet.
// Replaying them keeps volumes, pump charge and rewards consistent on reload.
const TwinSprings=(()=>{
  const capacity=[8,5,3],limit=10;
  const fresh=()=>({active:false,started:false,layout:'',taps:'',online:false});
  function read(layout,taps){
    if(typeof layout!=='string'||!/^[012]{0,3}$/.test(layout)||new Set(layout).size!==layout.length||
      typeof taps!=='string'||!/^[012]{0,20}$/.test(taps)||layout.length<3&&taps)return null;
    const water=[8,0,0];
    let from=null,litres=0;
    for(const k of taps){
      const to=Number(k);
      if(water[0]===4&&water[1]===4)return null;
      if(from===null){
        if(!water[to])return null;
        from=to;
      }else{
        if(from===to||capacity[to]===water[to])return null;
        litres=Math.min(water[from],capacity[to]-water[to]);
        water[from]-=litres;water[to]+=litres;from=null;
      }
    }
    const ready=water[0]===4&&water[1]===4,used=taps.length>>1;
    const empty=used===limit&&!ready;
    const next=ready||empty?[]:[...layout].filter(k=>from===null?water[k]>0:Number(k)!==from&&water[k]<capacity[k]);
    return {water,from,used,ready,empty,next,litres};
  }
  // Breadth first search considers both a pending source and the charge left.
  function hint(layout,taps){
    const first=read(layout,taps);
    if(!first||layout.length<3)return null;
    const queue=[taps],seen=new Set();
    for(const path of queue){
      const p=read(layout,path),key=p.water.join()+':'+p.from;
      if(p.ready)return path.slice(taps.length);
      if(seen.has(key))continue;
      seen.add(key);
      for(const k of p.next)queue.push(path+k);
    }
    return null;
  }
  function restore(s,convoy){
    const v=s.springs;
    if(!v||!s.convoy||!convoy.drive(s.convoy.cells,s.convoy.moves)?.done||
      typeof v.started!=='boolean'||typeof v.online!=='boolean'||!v.started&&v.layout)return fresh();
    const p=read(v.layout,v.taps);
    if(!p||v.online&&!p.ready)return fresh();
    return {active:v.active===true&&s.convoy.active===true,started:v.started,layout:v.layout,taps:v.taps,online:v.online};
  }
  return {capacity,limit,read,hint,restore,fresh};
})();
if(typeof module!=='undefined')module.exports=TwinSprings;
