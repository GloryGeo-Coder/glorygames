(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.StackSkyline=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const worlds=[{name:'Harbour Heights',image:'sunset-harbour.webp',notes:[147,196,247,294,247,196,220,294]},{name:'Cloud Gardens',image:'skyline-clouds.webp',notes:[175,220,262,330,294,262,220,196]},{name:'Aurora Summit',image:'skyline-aurora.webp',notes:[165,247,294,370,330,294,247,220]}];
  const stageForHeight=height=>Math.floor(Math.max(0,height)/10);
  const worldForStage=stage=>worlds[Math.min(worlds.length-1,Math.max(0,stage))];
  function create(){return {stage:0,perfects:0,rewarded:false,repairs:0};}
  function placement(p,perfect,height){
    const events={contract:false,stage:false,repair:false};
    if(perfect){p.perfects++;if(p.perfects%4===0&&p.repairs<2){p.repairs++;events.repair=true;}}
    if(!p.rewarded&&p.perfects>=3){p.rewarded=true;events.contract=true;}
    const next=stageForHeight(height);
    if(next>p.stage){p.stage=next;p.perfects=0;p.rewarded=false;events.stage=true;}
    return events;
  }
  function repair(p,top,current,maxWidth){if(p.repairs<1||!top||!current)return false;const width=Math.min(maxWidth,top.w+Math.max(22,maxWidth*.14));if(width<=top.w)return false;p.repairs--;top.w=width;current.w=width;return true;}
  // The correction depends on the actual travel direction, including rebounds.
  function landing(offset, width, roof, speed, tolerance, minimum) {
    const left=Math.max(-roof/2,offset-width/2), right=Math.min(roof/2,offset+width/2);
    const overlap=right-left;
    const perfect=overlap>4 && Math.abs(offset)<=tolerance;
    const kind=overlap<=4?'miss':perfect?'perfect':overlap<minimum?'narrow':'trim';
    const side=offset<0?'left':'right';
    const when=offset*speed<0?'later':'earlier';
    const percent=Math.round(100*Math.max(0,overlap)/roof);
    const detail=overlap<0?Math.round(-overlap)+' px gap':overlap===0?'Edges just touched':percent+'% overlap';
    const advice=perfect?'Perfect alignment. Keep that timing.':
      detail+' · Too far '+side+'. Drop '+when+' when moving '+(speed<0?'left':'right')+'.';
    return {offset,width,roof,speed,tolerance,minimum,overlap,left,right,kind,perfect,percent,advice,when};
  }
  function readChain(store) {
    try {
      const n=Number(store?.getItem('wga_stack_chain_v1'));
      return Number.isSafeInteger(n)&&n>0?n:0;
    } catch { return 0; }
  }
  function recordChain(store,known,chain) {
    const saved=readChain(store),best=Math.max(known,saved,chain);
    if(best>saved)try{store?.setItem('wga_stack_chain_v1',String(best));}catch{}
    return best;
  }
  return {worlds,stageForHeight,worldForStage,create,placement,repair,landing,readChain,recordChain};
});
