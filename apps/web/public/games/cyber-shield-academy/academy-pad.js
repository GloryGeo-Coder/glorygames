'use strict';
(() => {
  if (!window.MovementPad) return;
  const $ = id => document.getElementById(id);
  const start = () => $('startOverlay').classList.contains('active');
  const tabs = [...document.querySelectorAll('[data-panel]')];
  const current = () => tabs.find(t => t.getAttribute('aria-selected') === 'true');
  const input = $('cmdInput'), log = $('terminalOutput'), cases = $('caseActions');
  const setup = () => document.querySelector(start() ? '#startOverlay .padSetup' : '#caseMenu .padSetup');
  const keys = document.createElement('dialog');
  keys.id = 'academyKeys';
  keys.setAttribute('aria-label','Training terminal keyboard');
  keys.innerHTML = '<output></output><p></p><div></div>';
  document.body.append(keys);
  let selected, held = false, shoulder = 0, last = 0, dt = 0, acted = false, upper = false;
  const letters = 'abcdefghijklmnopqrstuvwxyz0123456789./_-:+=@,?!#';
  const buttons = [...letters,'Shift','Space','Delete','Done'].map(label => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => {
      if (label === 'Done') return keys.close();
      if (label === 'Shift') {
        upper = !upper;
        buttons.slice(0,26).forEach((b,i)=>b.textContent = upper ? letters[i].toUpperCase() : letters[i]);
        button.setAttribute('aria-pressed',String(upper));
      } else if (label === 'Delete') input.value = input.value.slice(0,-1);
      else input.value += label === 'Space' ? ' ' : button.textContent;
      preview();
    };
    keys.querySelector('div').append(button);
    return button;
  });
  function preview() { keys.querySelector('output').textContent = input.value + '▏'; }
  function focus(el) {
    if (selected === el) return;
    selected?.classList.remove('academy-focus');
    selected = el;
    if (!el) return;
    el.classList.add('academy-focus');
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function reset() { held = false; shoulder = 0; focus(null); }
  function list() {
    if (keys.open) return buttons;
    if (start()) return [$('overlayStartBtn'),$('overlayPracticeBtn'),setup()];
    if (cases.open) return [...cases.querySelectorAll('.padSetup,#muteBtn,#debriefBtn,#returnCampaignBtn')].filter(b=>!b.hidden);
    const name = current().dataset.panel, panel = $('panel-'+name);
    const actions = [...panel.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
    if (name === 'terminal') return [log,...actions];
    if (name === 'mission') return [...actions,panel];
    return actions.length ? actions : [panel];
  }
  function ensure() {
    const items = list();
    if (!items.includes(selected)) focus(items[0]);
    return items;
  }
  function show(tab) {
    tab.click();
    focus(null);
    ensure();
  }
  function panelStep(value) {
    if (Math.abs(value)<.4) { shoulder=0; return; }
    if (shoulder || start() || keys.open || cases.open) return;
    shoulder = Math.sign(value);
    show(tabs[(tabs.indexOf(current())+shoulder+tabs.length)%tabs.length]);
  }
  function move(x,y) {
    if (Math.max(Math.abs(x),Math.abs(y))<.15) { held=false; return; }
    const items = ensure();
    const vertical = Math.abs(y)>Math.abs(x);
    if (vertical && (selected===log || selected===$('panel-mission'))) {
      selected.scrollTop += y * 580 * dt;
      return;
    }
    if (held || Math.max(Math.abs(x),Math.abs(y))<.4) return;
    held=true;
    const step = Math.sign(vertical ? y : x);
    const index = items.indexOf(selected);
    let next = index + step;
    if (keys.open && vertical) {
      const col = index % 8;
      if (index>=48) next = (step>0 ? 0 : 40) + (index-48)*2;
      else if (index<8 && step<0 || index>=40 && step>0)
        next = 48 + Math.floor(col/2);
      else next = index + 8*step;
    }
    focus(items[(next+items.length)%items.length]);
  }
  function confirm() {
    if (acted) return;
    acted = true;
    ensure();
    if (selected===log) {
      const swap = $('padSwap').getAttribute('aria-pressed') === 'true';
      keys.querySelector('p').textContent = swap
        ? 'A types · B deletes · X returns to the draft'
        : 'A types · X deletes · B returns to the draft';
      preview();
      keys.showModal();
      focus(buttons[0]);
      return;
    }
    if (selected.tagName!=='BUTTON') return;
    const el = selected;
    el.click();
    if (keys.open || $('padPanel').open) return;
    if (el.matches('[data-cmd],#fileTree button,#toolList button,#completeBtn,#previousBtn,#nextBtn') ||
        (document.activeElement===input && input.value)) {
      focus($('terminalForm').querySelector('button'));
    } else if (el.dataset.choice) {
      $('learningFeedback').scrollIntoView({block:'nearest'});
      if (!el.isConnected || el.disabled) focus(null);
    } else {
      focus(null);
      ensure();
    }
  }
  function run() {
    if (acted) return;
    if (keys.open) { buttons.at(-2).click(); return; }
    if (start() || cases.open || current().dataset.panel!=='terminal') return;
    if (!input.value.trim()) return;
    acted = true;
    $('terminalForm').requestSubmit();
    focus(log);
  }
  function back() {
    if (keys.open) return keys.close();
    if (cases.open) cases.open=false;
    if (!start()) show($('tab-terminal'));
  }
  keys.addEventListener('close',()=>focus(input.value ? $('terminalForm').querySelector('button') : log));
  const pad = window.MovementPad({
    storageKey:'wga_cyber_academy_controller_v1',
    south:'Choose / interact', west:'Run draft / delete key', east:'Back', north:'Hint',
    instructions:'LB and RB change panels. Tilt up or down on the log or mission to scroll. Tap left or right to move between controls. A on the log opens a keyboard. Choose a file, then use Run draft. In Mission, highlight an available response and press A. Start opens setup.',
    activePlay: () => !$('padPanel').open,
    selectable:start, move, look:panelStep, jump:confirm, use:run, dash:back, fire(){},
    openMap() {
      if (!start() && !cases.open && !keys.open) {
        $('hintBtn').click();
        focus(log);
      }
    },
    release:reset,
    setPaused() { setup().click(); }
  });
  for (const button of document.querySelectorAll('.padSetup')) button.hidden=false;
  $('padPanel').addEventListener('close',()=>{ reset(); ensure(); });
  document.addEventListener('pointerdown',reset,true);
  document.addEventListener('keydown',reset,true);
  function frame(now) {
    dt=Math.min(.05,(now-last)/1000);
    last=now;
    acted=false;
    pad.poll();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
