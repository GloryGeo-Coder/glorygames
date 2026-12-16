/* Standard layout by default. Games can opt in to a custom layout.
   No device names, persistent identifiers, storage or telemetry. */
(function(root){
 'use strict';
 const buttons=['south','east','west','north','lb','rb','lt','rt','select','start','ls','rs','up','down','left','right'];
 function create(win,handlers){
  let index=null,previous=0,neutral=false,used=false;
  function reset(){
   if(index===null)return;
   const wasUsed=used;
   index=null;previous=0;neutral=false;used=false;
    handlers.move(0,0);
    handlers.look?.(0);
   handlers.disconnected(wasUsed);
  }
  function poll(){
   const doc=win.document;
   if(doc?.hidden||doc?.hasFocus?.()===false){reset();handlers.issue?.('focus');return;}
   let pads;
   try{pads=win.navigator?.getGamepads?.();}
   catch{reset();handlers.issue?.('blocked');return;}
   if(!pads){reset();handlers.issue?.('unsupported');return;}
   const valid=p=>p?.connected&&(p.mapping==='standard'||
     (handlers.layout&&!p.mapping&&p.buttons?.length));
   if(handlers.select){
    const next=handlers.select(Array.from(pads,p=>valid(p)?p:null),index);
    if(next!==null&&next!==index)reset();
    if(index===null&&next!==null){index=next;handlers.connected();}
   }
   let pad=index===null?null:pads[index];
   if(index!==null&&!valid(pad)){reset();return;}
   if(!pad){
    for(let i=0;i<pads.length;i++){
     if(valid(pads[i])){pad=pads[i];index=i;break;}
    }
    if(!pad){handlers.issue?.('waiting');return;}
    handlers.connected();
   }
   const layout=handlers.layout?.(pad);
   if(layout===false){neutral=false;previous=0;return;}
   let held=0;
   for(let i=0;i<buttons.length;i++){
    const b=pad.buttons[layout?.[i]??i];
    if(b?.pressed||b?.value>.55)held|=1<<i;
   }
   function stick(i){
    const v=pad.axes?.[i]||0;
    return Math.sign(v)*Math.min(1,Math.max(0,Math.abs(v)-.24)/.76);
   }
   function axis(i,negative,positive){
    const digital=Number(!!(held&(1<<positive)))-Number(!!(held&(1<<negative)));
    return digital||stick(i);
   }
   // Raw devices may expose a trigger on axis 2. Use shoulders on those layouts.
   const look=handlers.look&&pad.mapping==='standard'?stick(2):0;
   // Twin-stick games opt in. Raw devices can report triggers as right-stick axes.
   const twin=handlers.aim && pad.mapping==='standard';
   const ax=twin?pad.axes?.[2]||0:0,ay=twin?pad.axes?.[3]||0:0;
   const aiming=Math.hypot(ax,ay)>.24;
   const x=axis(0,14,15),y=axis(1,12,13);
   function pressure(i){
    const b=pad.buttons[layout?.[i]??i];
    return b?.value>0?Math.min(1,b.value):b?.pressed?1:0;
   }
   const lt=handlers.pedals?pressure(6):0,rt=handlers.pedals?pressure(7):0;
   if(!neutral){
    // Ignore unused triggers and stick clicks that some drivers report as held.
    neutral=!(held&(handlers.layout?0xf23f:0xffff))&&!x&&!y&&!look&&!aiming&&!(twin&&(held&128))&&lt<.08&&rt<.08;
    return;
   }
   const presses=held&~previous;
   previous=held;
   if(x||y||look||aiming||presses||lt>=.08||rt>=.08)used=true;
   handlers.look?.(Number(!!(held&32))-Number(!!(held&16))||look);
   if(handlers.aim){
    const lock=!!(held&16),digital=held&0xf000;
    const dx=lock?(digital?x:pad.axes?.[0]||0):ax;
    const dy=lock?(digital?y:pad.axes?.[1]||0):ay;
    handlers.aim(dx,dy,lock,!!(twin&&(held&128)));
   }
   handlers.move(x,y);
   handlers.held?.(name=>!!(held & (1<<buttons.indexOf(name))),lt,rt);
   // Start owns a frame so a simultaneous face button cannot resume or spend a power.
   if(presses&(1<<9)){handlers.press('start');return;}
   for(let i=0;i<buttons.length;i++)if(presses&(1<<i))handlers.press(buttons[i]);
  }
  return {poll,reset};
 }
 if(typeof module==='object'&&module.exports)module.exports={create};
 else root.WgaGamepad={create};
})(typeof window!=='undefined'?window:globalThis);
