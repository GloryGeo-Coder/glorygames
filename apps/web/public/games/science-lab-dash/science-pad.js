'use strict';
window.SciencePad = game => {
  if (!window.MovementPad) return;
  const $ = id => document.getElementById(id);
  const dash = !!game.lane;
  let lane = 0;
  const reset = () => { lane=0; game.walk?.(0); };
  const activePlay = () => !$('padPanel').open && game.playing();
  function menu() {
    const dialogs = document.querySelectorAll('dialog[open]');
    return document.activeElement?.closest('dialog[open]') || dialogs[dialogs.length-1]
      || document.querySelector('#questionModal.active,#overlay.active');
  }
  // Native select popups can't be driven reliably from Gamepad API events.
  // Keep the select for touch and relay changes through the same lesson handlers.
  for (const id of ['equipmentChoice','pathGrade']) {
    const select = $(id);
    if (!select) continue;
    const cycle = document.createElement('button');
    cycle.type='button';
    cycle.className='labCycle';
    cycle.textContent=id==='pathGrade'?'Next grade':'Next setting';
    cycle.hidden=true;
    (select.closest('label') || select).after(cycle);
    cycle.onclick=()=>{
      if(select.disabled) return;
      for(let n=1;n<=select.length;n++){
        const index=(select.selectedIndex+n)%select.length;
        if(select.options[index].disabled) continue;
        select.selectedIndex=index;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        break;
      }
    };
  }
  const config = dash ? {
    south:'Burst / select',west:'Hold for bursts',east:'Shield',north:'World map',
    instructions:'Flick up or down once per lane. Choose quiz answers with the stick or D-pad and A.',
    jump:game.shoot, dash:game.shield, fire(down){ if(down) game.shoot(); }
  } : {
    south:'Jump / select',west:'Inspect',east:'Pause',north:'Mission map',
    instructions:'Move left or right to a bench and inspect it. Use the D-pad and A to predict, run a test, choose Next setting and test again. Select an explanation and apply it.',
    jump:game.jump, use:game.interact, dash:game.pause, fire(){}
  };
  const configured={
    ...config,storageKey:'wga_science_controller_v1',activePlay,menu,
    selectable:()=>!!$('homeDialog')?.open || !!$('overlay')?.classList.contains('active'),
    allowed:b=>!['retryBtn','printScience','repeatField','btnReset'].includes(b.id)
      && !b.matches('[data-science-fullscreen],.wga-tab-fullscreen'),
    preferred(d){
      if(d.id==='labDialog'){
        if(!$('applyBtn').hidden) return $('applyBtn');
        if(!$('reflectionStep').hidden) return d.querySelector('#reflectionAnswers button');
        if(!$('equipmentStep').hidden) return $('runTrial');
        return d.querySelector('#predictionAnswers button');
      }
      return d.querySelector('#overlayPrimary,#storyContinue,#nextRoom,.primary');
    },
    back(d,key){
      if(key==='north' && d.id!=='mapDialog') return;
      if(d.id==='overlay' && game.paused()) return $('overlayPrimary').click();
      if(d.id==='labDialog') return $('leaveLab').click();
      d.querySelector('[data-close],#dismissScience,#closeAudio')?.click();
    },
    move(x,y){
      if(!dash) return game.walk(x);
      if(Math.abs(y)<.2) lane=0;
      if(!lane && Math.abs(y)>.45){ lane=Math.sign(y); game.lane(lane); }
    },
    release:reset, setPaused:game.pause, openMap:game.map
  };
  const pad=window.MovementPad(configured);
  // Rebuilding the answer list removes the focused button. Mark the next step.
  $('labDialog')?.addEventListener('click',event=>{
    if(!event.target.matches('button.padFocus') || !$('labDialog').open) return;
    if(event.target.isConnected) return;
    const next=configured.preferred($('labDialog'));
    if(next && next.getClientRects().length){
      next.classList.add('padFocus');
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest'});
      const clear=()=>next.classList.remove('padFocus');
      next.addEventListener('blur',clear,{once:true});
    }
  });
  const cycles=document.querySelectorAll('.labCycle');
  let connected=false;
  function loop(){
    pad.poll();
    const ready=!$('padMap').disabled;
    if(ready!==connected){
      connected=ready;
      for(const button of cycles) button.hidden=!ready;
    }
    if(!activePlay()) reset();
    requestAnimationFrame(loop);
  }
  loop();
};
