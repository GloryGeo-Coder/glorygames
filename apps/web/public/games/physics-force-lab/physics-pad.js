'use strict';
window.PhysicsPad = game => {
  if(!window.MovementPad)return;
  const $=id=>document.getElementById(id);
  const original=!!game.blast;
  const visible=el=>el && !el.disabled && el.getClientRects().length>0;
  const dialog=()=>document.activeElement?.closest('dialog[open]') ||
    [...document.querySelectorAll('dialog[open]')].pop();
  let selected, previous, direction='', shoulder=0, nextStep=0, disconnected=false;
  function focus(el){
    if(selected===el)return;
    selected?.classList.remove('physicsFocus');
    selected=el;
    if(el){
      el.classList.add('physicsFocus');
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  function reset(){
    focus(null);
    direction='';
    shoulder=0;
    game.walk(0);
  }
  function controls(d){
    return [...d.querySelectorAll('button,input,select,summary')].filter(b=>
      visible(b)&&!b.matches('#retryMission,[data-physics-fullscreen],.wga-tab-fullscreen'));
  }
  function ensure(d){
    const list=controls(d);
    if(!list.includes(selected)){
      const preferred=list.find(b=>b.matches('#startBtn,#storyContinue,#resumeAdventure,#missionList button,#quizAnswers button,#revisionAnswers button,#revisionNext'));
      focus(d.id==='labDialog' ? list.find(b=>b.matches('#predictionAnswers button')) : preferred||list[0]);
    }
    return list;
  }
  function equipment(){
    return $('equipment').querySelector('input[type=range],select');
  }
  function adjust(el,step){
    if(el.tagName==='SELECT'){
      const index=el.selectedIndex+step;
      if(!el.options[index]||el.options[index].disabled)return;
      el.selectedIndex=index;
      el.dispatchEvent(new Event('change',{bubbles:true}));
    }else{
      const before=el.value;
      if(step>0)el.stepUp();else el.stepDown();
      if(before!==el.value)el.dispatchEvent(new Event('input',{bubbles:true}));
    }
  }
  function test(){
    if(!visible($('runTest')))return;
    $('runTest').click();
    const answer=$('reflectionAnswers').querySelector('button');
    focus(visible(answer)?answer:$('runTest'));
  }
  function confirm(){
    const d=dialog();
    if(!d){if(game.playing())game.jump();return;}
    ensure(d);
    const el=selected;
    if(!el)return;
    if(el.id==='runTest'||el.matches('#equipment select,#equipment input[type=range]'))return test();
    if(el.matches('select'))return adjust(el,el.selectedIndex===el.length-1?1-el.length:1);
    el.click();
    if(el.closest('#predictionAnswers')){
      focus($('equipment').querySelector('select,input,button:enabled')||$('runTest'));
    }else if(el.closest('#reflectionAnswers') && visible($('finishLab')))focus($('finishLab'));
    else if(el.dataset.wire!==undefined)focus(d.querySelector('[data-wire="'+el.dataset.wire+'"]'));
    else if(el.dataset.stage!==undefined)focus(d.querySelector('[data-stage="'+el.dataset.stage+'"]:enabled'));
    else if(d.id==='revisionDialog' && visible($('revisionNext')))focus($('revisionNext'));
  }
  function back(){
    const d=dialog();
    if(!d){if(game.playing())game.pause();return;}
    if(d.id==='overlay' && game.canResume())return $('startBtn').click();
    d.querySelector('[data-close],#resumeAdventure,#leaveLab,#pipBack')?.click();
  }
  function move(x,y){
    disconnected=false;
    const d=dialog();
    if(!d){
      game.walk(game.playing()?x:0);
      direction='';
      return;
    }
    game.walk(0);
    const horizontal=Math.abs(x)>Math.abs(y),axis=horizontal?x:y;
    if(Math.abs(axis)<.18){direction='';return;}
    const step=Math.sign(axis), key=(horizontal?'x':'y')+step;
    const list=ensure(d);
    if(!selected)return;
    const variable=horizontal&&selected.matches('input[type=range],select');
    const now=performance.now();
    if(direction===key && (!variable||now<nextStep))return;
    if(!variable && Math.abs(axis)<.45)return;
    // A tap always changes one tick. Held input accelerates with stick travel.
    nextStep=now+(direction===key ? 60+360*(1-Math.abs(axis)) : 380);
    direction=key;
    if(variable)return adjust(selected,step);
    focus(list[(list.indexOf(selected)+step+list.length)%list.length]);
  }
  const config=original?{
    west:'Physics tool',east:'Force blast',north:'Pause',
    instructions:'Move left or right. In a quiz use the stick or D-pad to highlight an answer and A to select it.',
    dash(){if(dialog())back();else if(game.playing())game.blast();},
    openMap(){if(game.playing())game.pause();}
  }:{
    west:'Inspect / run test',east:'Back / pause',north:'Missions / hint',
    instructions:'Choose a prediction with A. Tilt left or right to adjust equipment. Tilt further for faster changes or tap LB / RB for one step. Up and down move between answers and controls.',
    dash:back,
    openMap(){if(game.playing())game.map();else if(dialog()?.id==='labDialog')$('hintBtn').click();}
  };
  const pad=window.MovementPad({
    ...config,storageKey:'wga_physics_controller_v1',south:'Jump / select',
    activePlay:()=>!$('padPanel').open,
    selectable:()=>!!$('homeDialog')?.open || !!$('overlay')?.open,
    move, jump:confirm, fire(){},
    look(value){
      if(Math.abs(value)<.4){shoulder=0;return;}
      if(shoulder||dialog()?.id!=='labDialog')return;
      shoulder=Math.sign(value);
      const el=equipment();
      if(visible(el)){focus(el);adjust(el,shoulder);}
    },
    use(){if(game.playing())game.interact();else if(dialog()?.id==='labDialog')test();},
    setPaused(){
      if(disconnected){if(game.playing())game.pause();}
      else back();
    },
    release(){disconnected=true;reset();}
  });
  document.addEventListener('pointerdown',reset,true);
  document.addEventListener('keydown',reset,true);
  function poll(){
    const d=dialog();
    if(d!==previous){reset();previous=d;}
    pad.poll();
    requestAnimationFrame(poll);
  }
  poll();
};
