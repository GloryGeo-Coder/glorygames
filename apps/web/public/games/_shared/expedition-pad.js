'use strict';
window.ExpeditionPad = actions => {
  const byId = id => document.getElementById(id);
  const panel = byId('padPanel'), status = byId('padStatus'), test = byId('padTest');
  const sensitivity = byId('padSensitivity'), swap = byId('padSwap');
  const storageKey = actions.storageKey || 'wga_jungle_controller_v1';
  const mapButton = byId('padMap');
  const slots = [0,1,2,3,9];
  const prompts = ['A / Cross (confirm)','B / Circle (back)','X / Square','Y / Triangle','Start / Options (pause)'];
  const issues = {
    waiting:'No controller detected yet. Press a button here or try another browser.',
    focus:'Tap the game to activate controller input.',
    blocked:'Browser blocked controller access. Open the game directly in your browser.',
    unsupported:'Controller input is unavailable in this browser.'
  };
  let issue='waiting', shape='', mapping, draft, released=false;
  const heldButtons = new Map();
  let layout;
  function cancelMapping(){
    draft=null;
    mapButton.textContent='Map buttons';
    sensitivity.disabled=swap.disabled=false;
  }
  mapButton.onclick=()=>{
    if(draft){cancelMapping();refresh();return;}
    draft=[];released=false;choosing=false;
    mapButton.textContent='Cancel mapping';
    sensitivity.disabled=swap.disabled=true;
    test.textContent='Release all buttons';
    test.scrollIntoView({block:'nearest'});
  };
  let ready=false, jumpBlocked=true;
  let speed = 1, swapped = false, connected = false, lastDirection = 0;
  let highlighted, choosing = false, locked = false, menu, fireBlocked = true;
  try {
    const settings = JSON.parse(localStorage.getItem(storageKey));
    if ([0,1,2].includes(settings?.speed)) speed = settings.speed;
    swapped = settings?.swapped === true;
  } catch {}
  const west=actions.west || 'Hold to shoot', east=actions.east || 'Dash';
  function labels(save) {
    sensitivity.textContent = (actions.aim?'Aim sensitivity: ':actions.steer?'Steering sensitivity: ':'Stick response: ') + ['Gentle','Normal','Quick'][speed];
    byId('padWest').textContent = swapped ? east : west;
    byId('padEast').textContent = swapped ? west : east;
    swap.setAttribute('aria-pressed',String(swapped));
    if (save) {
      try { localStorage.setItem(storageKey,JSON.stringify({speed,swapped})); }
      catch { status.textContent = 'Settings apply until you close this game.'; }
    }
  }
  labels(false);
  function refresh() {
    mapButton.disabled=!connected;
    status.textContent = ready ? 'Controller ready' + (mapping?' · Custom buttons':shape.startsWith('raw')?' · Try Map buttons if controls differ.':'')
      : connected ? 'Controller detected. Release all controls to begin.' : issues[issue];
    if(!window.WgaGamepad || !navigator.getGamepads) status.textContent = 'Controller input is unavailable in this browser.';
    test.textContent = 'Try the left stick or a face button';
  }
  function clearFocus() {
    highlighted?.classList.remove('padFocus');
    highlighted = null;
  }
  function focus(button) {
    clearFocus();
    highlighted = button;
    button.classList.add('padFocus');
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest'});
  }
  for (const button of document.querySelectorAll('.padSetup')) {
    button.onclick = () => {
      clearFocus();
      choosing = false;
      refresh();
      panel.showModal();
      panel.scrollTop = 0;
    };
  }
  sensitivity.onclick = () => { speed = (speed+1)%3; labels(true); };
  swap.onclick = () => { swapped = !swapped; labels(true); };
  byId('padClose').onclick = () => panel.close();
  panel.addEventListener('close', ()=>{cancelMapping();clearFocus();});
  document.addEventListener('pointerdown', clearFocus);
  function buttons() {
    // Score submission and resetting the entire expedition require explicit pointer or keyboard input.
    return [...menu.querySelectorAll('button:not(:disabled):not(#submitScoreBtn):not(#resetRunBtn):not(#newBtn):not(#restartGame):not(#leaveRun):not(#hint):not(#paintHint)')]
      .filter(b => b.getClientRects().length && (!actions.allowed || menu===panel || actions.allowed(b)));
  }
  function navigate(direction) {
    const list = buttons();
    if (!list.length) return;
    const current=list.includes(document.activeElement)?document.activeElement:actions.preferred?.(menu);
    const index = Math.max(0,list.indexOf(current));
    focus(list[(index+direction+list.length)%list.length]);
  }
  const names = {south:'A / Cross',east:'B / Circle',west:'X / Square',north:'Y / Triangle',
    up:'Up',down:'Down',left:'Left',right:'Right',lt:'Left trigger',rt:'Right trigger'};
  const adapter = window.WgaGamepad?.create(window, {
    pedals:actions.pedals,
    aim:actions.aim ? (x,y,lb,rt)=>{
      if(panel.open){
        if(x||y)test.textContent='Aim  '+Math.round(x*100)+'% horizontal / '+Math.round(y*100)+'% vertical';
      }else if(actions.activePlay())actions.aim(x,y,lb,rt,speed);
    } : undefined,
    look:actions.look ? value=>actions.look(!panel.open&&actions.activePlay()?value:0) : undefined,
    issue(code){if(issue!==code){issue=code;refresh();}},
    select(pads,current){
      // A Bluetooth controller can appear after an idle virtual pad. Only switch
      // during setup or before play, and swallow the selection press.
      let next=null;
      pads.forEach((p,i)=>{
        if(!p){heldButtons.delete(i);return;}
        const down=p.buttons.some(b=>b.pressed||b.value>.55);
        if(down&&!heldButtons.get(i)&&!draft&&(panel.open||menu?.id==='startOverlay'||actions.selectable?.()))next=i;
        heldButtons.set(i,down);
      });
      return next;
    },
    layout(pad){
      // Save button positions by layout size only. Never store device IDs.
      const key=(pad.mapping||'raw')+'-'+pad.buttons.length+'-'+pad.axes.length;
      if(shape!==key){
        layout=null;
        shape=key;mapping=null;
        try{
          const saved=JSON.parse(localStorage.getItem(storageKey+'_'+key));
          if(Array.isArray(saved)&&saved.length===slots.length&&new Set(saved).size===slots.length&&
             saved.every(i=>Number.isInteger(i)&&i>=0&&i<pad.buttons.length))mapping=saved;
        }catch{}
        refresh();
      }
      if(draft){
        const button=pad.buttons.findIndex(b=>b.pressed||b.value>.55);
        if(button<0){
          if(!released)test.textContent='Press '+prompts[draft.length];
          released=true;
        }else if(released){
          released=false;
          if(draft.includes(button))test.textContent='Already assigned. Release and try another.';
          else {
            draft.push(button);
            test.textContent='Release to continue';
            if(draft.length===slots.length){
              mapping=draft;layout=null;cancelMapping();ready=false;refresh();
              try{localStorage.setItem(storageKey+'_'+shape,JSON.stringify(mapping));}
              catch{status.textContent='Buttons mapped for this session.';}
            }
          }
        }
        return false;
      }
      if(!mapping)return;
      if(!layout){
        layout=Array.from({length:16},(_,i)=>mapping.includes(i)?-1:i);
        slots.forEach((slot,i)=>layout[slot]=mapping[i]);
      }
      return layout;
    },
    connected(){ connected=true;refresh(); },
    disconnected(used) {
      cancelMapping();
      actions.release?.();
      ready=false;connected=false; fireBlocked=true;lastDirection=0;
      actions.fire(false);actions.jumpHeld?.(false);jumpBlocked=true;clearFocus();refresh();
      if (used && actions.activePlay()) actions.setPaused(true);
    },
    move(x,y) {
      if (!ready) {ready=true;refresh();}
      if (panel.open) {
        if (x || y) test.textContent = 'Stick  '+Math.round(x*100)+'% horizontal / '+Math.round(y*100)+'% vertical';
        return;
      }
      if (actions.activePlay()) {
        const curve=v=>Math.sign(v)*Math.abs(v)**[1.6,1,.62][speed];
        actions.move(curve(x),curve(y));
        return;
      }
      if (!menu) return;
      const axis = Math.abs(y)>Math.abs(x) ? y : x;
      if (Math.abs(axis)<.2) lastDirection=0;
      else if (Math.abs(axis)>.45 && !lastDirection) {
        lastDirection=Math.sign(axis);
        navigate(lastDirection);
      }
    },
    held(down,lt,rt) {
      if(actions.pedals){
        if(panel.open && (lt>=.08 || rt>=.08))test.textContent='Brake '+Math.round(lt*100)+'% · Throttle '+Math.round(rt*100)+'%';
        if(actions.activePlay()&&!panel.open)actions.pedals(down,lt,rt,swapped);
        return;
      }
      if(!actions.activePlay())jumpBlocked=true;
      else if(!down('south'))jumpBlocked=false;
      actions.jumpHeld?.(actions.activePlay() && !jumpBlocked && down('south'));
      const firing = down(swapped?'east':'west');
      if (!actions.activePlay()) fireBlocked=true;
      else if (!firing) fireBlocked=false;
      actions.fire(actions.activePlay() && firing && !fireBlocked);
    },
    press(key) {
      if (locked) return;
      if (panel.open) {
        locked=true;
        if (key==='start') panel.close();
        else if (key==='lb'||key==='rb') { choosing=true;navigate(key==='lb'?-1:1); }
        else if (key==='south' && choosing) highlighted?.click();
        else test.textContent = names[key] || key.toUpperCase();
        return;
      }
      if (menu) {
        locked=true;
        if (key==='south') {
          const list=buttons();
          const preferred=actions.preferred?.(menu);
          (list.includes(document.activeElement)?document.activeElement:list.includes(preferred)?preferred:list[0])?.click();
        } else if (actions.back && ['east','start','north'].includes(key)) {
          actions.back(menu,key);
        } else if (key==='east'||key==='start'||(key==='north'&&menu.id==='mapOverlay')) {
          const back={helpOverlay:'closeHelpBtn',mapOverlay:'closeMapBtn',pauseOverlay:'resumeBtn'};
          if (back[menu.id]) byId(back[menu.id]).click();
        }
        return;
      }
      if (!actions.activePlay()) return;
      if (key==='start') {locked=true;actions.setPaused(true);}
      else if (key==='north' && actions.openMap) {locked=true;actions.openMap();}
      else if (key==='south') actions.jump();
      else if (key===(swapped?'east':'west')) actions.use?.();
      else if (key===(swapped?'west':'east')) actions.dash();
    }
  });
  window.addEventListener('blur',()=>adapter?.reset());
  return {
    reset(){adapter?.reset();},
    poll(){
      locked=false;
      const current = panel.open ? panel : actions.activePlay() ? null : actions.menu ? actions.menu() : [...document.querySelectorAll('.overlay.active')].pop();
      if (current!==menu) {
        const leavingSetup=menu===panel;
        clearFocus();
        menu=current;
        lastDirection=0;
        if (menu && connected && !panel.open) {
          const list=buttons();
          const preferred=actions.preferred?.(menu);
          if (list.includes(preferred)) focus(preferred);
          else if (list.length) focus(!leavingSetup && list.includes(document.activeElement)?document.activeElement:list[0]);
        }
      }
      adapter?.poll();
    }
  };
};

// Games supply native actions, keeping their simulation and checkpoint logic authoritative.
window.MovementPad = options => {
  const dialog = document.createElement('dialog');
  dialog.id='padPanel';
  dialog.setAttribute('aria-labelledby','padTitle');
  dialog.innerHTML=`
    <h2 id="padTitle">Set up controller</h2>
    <p id="padStatus" role="status"></p>
    <p>Connect in Bluetooth settings or plug in via USB. Press and release a button here to choose your controller.</p>
    <div id="padTest" aria-live="off"></div>
    <div class="padKeys">
      <b>Stick / D-pad</b><span>${options.steer || 'Move'}</span>
      <b>A / Cross</b><span>${options.south || 'Jump'}</span>
      <b>X / Square</b><span id="padWest"></span>
      <b>B / Circle</b><span id="padEast"></span>
      <b>Y / Triangle</b><span>${options.north || 'Map'}</span>
      <b>Start / Options</b><span>Pause or resume</span>
    </div>
    ${options.instructions ? '<p>'+options.instructions+'</p>' : ''}
    <p>A selects, B goes back. Use LB and RB to pick a setting, A to change it and Start to finish.</p>
    <div class="action-row">
      <button id="padSensitivity"></button>
      <button id="padSwap">Swap X and B</button>
      <button id="padMap" disabled>Map buttons</button>
      <button id="padClose">Done</button>
    </div>`;
  document.body.append(dialog);
  document.addEventListener('keydown',event=>{
    if(dialog.open)event.stopImmediatePropagation();
  },true);
  return window.ExpeditionPad(options);
};
