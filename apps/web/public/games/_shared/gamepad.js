/* Standard-layout gamepads only. Poll from a game's own frame loop.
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
   handlers.disconnected(wasUsed);
  }
  function poll(){
   const doc=win.document;
   if(doc?.hidden||doc?.hasFocus?.()===false){reset();return;}
   let pads;
   try{pads=win.navigator?.getGamepads?.();}
   catch{reset();return;}
   if(!pads){reset();return;}
   const valid=p=>p?.connected&&p.mapping==='standard';
   let pad=index===null?null:pads[index];
   if(index!==null&&!valid(pad)){reset();return;}
   if(!pad){
    for(let i=0;i<pads.length;i++){
     if(valid(pads[i])){pad=pads[i];index=i;break;}
    }
    if(!pad)return;
    handlers.connected();
   }
   let held=0;
   for(let i=0;i<buttons.length;i++)if(pad.buttons[i]?.pressed)held|=1<<i;
   function axis(i,negative,positive){
    const digital=Number(!!(held&(1<<positive)))-Number(!!(held&(1<<negative)));
    const v=pad.axes[i]||0;
    return digital||Math.sign(v)*Math.min(1,Math.max(0,Math.abs(v)-.24)/.76);
   }
   const x=axis(0,14,15),y=axis(1,12,13);
   if(!neutral){
    neutral=held===0&&!x&&!y;
    return;
   }
   const presses=held&~previous;
   previous=held;
   if(x||y||presses)used=true;
   handlers.move(x,y);
   handlers.held?.(name=>!!(held & (1<<buttons.indexOf(name))));
   // Start owns a frame so a simultaneous face button cannot resume or spend a power.
   if(presses&(1<<9)){handlers.press('start');return;}
   for(let i=0;i<buttons.length;i++)if(presses&(1<<i))handlers.press(buttons[i]);
  }
  return {poll,reset};
 }
 if(typeof module==='object'&&module.exports)module.exports={create};
 else root.WgaGamepad={create};
})(typeof window!=='undefined'?window:globalThis);
