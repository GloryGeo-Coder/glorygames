'use strict';
window.JunglePad = actions => {
  const byId = id => document.getElementById(id);
  const panel = byId('padPanel'), status = byId('padStatus'), test = byId('padTest');
  const sensitivity = byId('padSensitivity'), swap = byId('padSwap');
  const storageKey = 'wga_jungle_controller_v1';
  let ready=false;
  let speed = 1, swapped = false, connected = false, lastDirection = 0;
  let highlighted, choosing = false, locked = false, menu, fireBlocked = true;
  try {
    const settings = JSON.parse(localStorage.getItem(storageKey));
    if ([0,1,2].includes(settings?.speed)) speed = settings.speed;
    swapped = settings?.swapped === true;
  } catch {}
  function labels(save) {
    sensitivity.textContent = 'Stick response: ' + ['Gentle','Normal','Quick'][speed];
    byId('padWest').textContent = swapped ? 'Dash' : 'Hold to shoot';
    byId('padEast').textContent = swapped ? 'Hold to shoot' : 'Dash';
    swap.setAttribute('aria-pressed',String(swapped));
    if (save) {
      try { localStorage.setItem(storageKey,JSON.stringify({speed,swapped})); }
      catch { status.textContent = 'Settings apply until you close this game.'; }
    }
  }
  labels(false);
  function refresh() {
    status.textContent = ready ? 'Controller ready' : connected ? 'Controller detected. Release all controls to begin.'
      : 'Waiting for a standard controller. Keyboard and touch still work.';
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
  panel.addEventListener('close', clearFocus);
  document.addEventListener('pointerdown', clearFocus);
  function buttons() {
    // Score submission and resetting the entire expedition require explicit pointer or keyboard input.
    return [...menu.querySelectorAll('button:not(:disabled):not(#submitScoreBtn):not(#resetRunBtn)')]
      .filter(b => b.getClientRects().length);
  }
  function navigate(direction) {
    const list = buttons();
    if (!list.length) return;
    const index = Math.max(0,list.indexOf(document.activeElement));
    focus(list[(index+direction+list.length)%list.length]);
  }
  const names = {south:'A / Cross',east:'B / Circle',west:'X / Square',north:'Y / Triangle',
    up:'Up',down:'Down',left:'Left',right:'Right',lt:'Left trigger',rt:'Right trigger'};
  const adapter = window.WgaGamepad?.create(window, {
    connected(){ connected=true;refresh(); },
    disconnected(used) {
      ready=false;connected=false; fireBlocked=true;lastDirection=0;
      actions.fire(false);clearFocus();refresh();
      if (used && actions.activePlay()) actions.setPaused(true);
    },
    move(x,y) {
      if (!ready) {ready=true;refresh();}
      if (panel.open) {
        if (x || y) test.textContent = 'Stick  '+Math.round(x*100)+'% horizontal / '+Math.round(y*100)+'% vertical';
        return;
      }
      if (actions.activePlay()) {
        actions.move(Math.sign(x)*Math.abs(x)**[1.6,1,.62][speed]);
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
    held(down) {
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
          (list.includes(document.activeElement)?document.activeElement:list[0])?.click();
        } else if (key==='east'||key==='start'||(key==='north'&&menu.id==='mapOverlay')) {
          const back={helpOverlay:'closeHelpBtn',mapOverlay:'closeMapBtn',pauseOverlay:'resumeBtn'};
          if (back[menu.id]) byId(back[menu.id]).click();
        }
        return;
      }
      if (!actions.activePlay()) return;
      if (key==='start') {locked=true;actions.setPaused(true);}
      else if (key==='north') {locked=true;actions.openMap();}
      else if (key==='south') actions.jump();
      else if (key===(swapped?'west':'east')) actions.dash();
    }
  });
  return {
    reset(){adapter?.reset();},
    poll(){
      locked=false;
      const current = panel.open ? panel : actions.activePlay() ? null : [...document.querySelectorAll('.overlay.active')].pop();
      if (current!==menu) {
        clearFocus();
        menu=current;
        lastDirection=0;
        if (menu && connected && !panel.open) {
          const list=buttons();
          if (list.length) focus(list.includes(document.activeElement)?document.activeElement:list[0]);
        }
      }
      adapter?.poll();
    }
  };
};
