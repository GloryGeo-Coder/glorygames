(() => {
  'use strict';
  if (!window.MovementPad) return;
  const $ = id => document.getElementById(id);
  const view = () => document.body.dataset.view;
  const menu = $('arenaMenu');
  const overlay = () => $('overlay').classList.contains('active');
  const sprint = () => view() === 'sprint' && !overlay() && !menu.open;
  const modal = () => [...document.querySelectorAll('dialog[open]')].pop();
  const visible = el => el && !el.disabled && el.getClientRects().length > 0;
  let selected, direction = 0, shoulder = 0, engaged = false, released = false;
  function highlight(el) {
    if (selected === el) return;
    selected?.classList.remove('mathPadFocus');
    selected = el;
    if (!el) return;
    el.classList.add('mathPadFocus');
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function release() { engaged = false; highlight(null); }
  document.addEventListener('pointerdown',release,true);
  document.addEventListener('keydown',release,true);

  // Use native controls. Keep score submission, restart and printing pointer/keyboard only.
  function choices() {
    const dialog = modal();
    let area;
    if (dialog) area = '#' + dialog.id;
    else if (menu.open) area = '#arenaMenuBody';
    else if (view() === 'home') area = '#learningHome';
    else if (view() === 'summary') area = '#learningSummary';
    else if (view() === 'learn') area = '#learningPlay';
    else {
      if (overlay() && $('startBtn').disabled) return [];
      area = overlay() ? '#overlay' : '#answerPad';
    }
    const controls = [...document.querySelectorAll(area+' button,'+area+' summary,'+area+' input[type=checkbox]')];
    return controls.filter(b=>visible(b) && !['printAward','submitBtn','restartBtn'].includes(b.id)
      && !b.classList.contains('wga-tab-fullscreen'));
  }
  const context = () => [view(),menu.open,overlay(),modal()?.id].join('/');
  let lastContext;
  function ensure() {
    lastContext=context();
    const list = choices();
    if (!list.includes(selected)) {
      const preferred = view()==='learn' ? $('responsePanel').querySelector('button:enabled') : null;
      highlight(list.includes(preferred) ? preferred : list[0]);
    }
    return list;
  }
  function navigate(x,y) {
    const list = ensure();
    if (!selected) return;
    const offset = Math.abs(x)>Math.abs(y) ? Math.sign(x) : Math.sign(y);
    if (selected.closest('#responsePanel,#answerPad')) {
      // Follow the rendered grid, including keypad and place-value columns after rotation.
      const horizontal = Math.abs(x)>Math.abs(y);
      const centre = el => {
        const r = el.getBoundingClientRect();
        return [r.left+r.width/2,r.top+r.height/2];
      };
      const [cx,cy] = centre(selected);
      let best = Infinity, next;
      for (const el of list) {
        const [px,py] = centre(el);
        const ahead = offset*(horizontal ? px-cx : py-cy);
        const side = Math.abs(horizontal ? py-cy : px-cx);
        if (ahead>3 && ahead+side*3<best) { best=ahead+side*3; next=el; }
      }
      if (next) return highlight(next);
    }
    highlight(list[(list.indexOf(selected)+offset+list.length)%list.length]);
  }
  function back() {
    const d=modal();
    if (d) return d.querySelector('button[id^=close]')?.click();
    if (menu.open) menu.open=false;
    else if (view()!=='home') $('returnHome').click();
    else $('padHome').click();
  }
  function start() {
    if (released) {
      released=false;
      if (sprint()) window.MathSprintLegacy.pauseForVisibility();
      return;
    }
    if (modal()) return back();
    if (menu.open) { menu.open=false; return; }
    if (view()==='sprint') {
      if (overlay()) $('startBtn').click();
      else $('pauseBtn').click();
    } else menu.open=true;
  }
  const pad = window.MovementPad({
    storageKey:'wga_math_controller_v1',
    activePlay:()=>!$('padPanel').open,
    selectable:()=>view()==='home',
    south:'Select / edit',west:'Check / continue',east:'Back / home',north:'Hint',
    instructions:'LB / RB change grade at home or lane in Sprint. Start opens the menu in lessons. Press A to pick a Sprint answer. Use the stick or D-pad to move between tiles.',
    move(x,y) {
      released=false;
      const axis=Math.abs(x)>Math.abs(y)?x:y;
      if (Math.abs(axis)<.2) direction=0;
      else if (Math.abs(axis)>.45 && !direction) {
        engaged=true;
        direction=Math.sign(axis);
        navigate(x,y);
      }
      if (engaged && (lastContext!==context() || !selected?.isConnected || selected.disabled || selected.closest('[hidden]'))) ensure();
    },
    look(value) {
      if (!value) { shoulder=0; return; }
      if (shoulder || Math.abs(value)<.5 || menu.open || modal()) return;
      shoulder=Math.sign(value);
      if (sprint()) window.MathSprintLegacy.moveLane(shoulder);
      else if (view()==='home') {
        const grade=$('gradeSelect'), option=grade.options[grade.selectedIndex+shoulder];
        if (!grade.disabled && option && !option.disabled) {
          grade.selectedIndex+=shoulder;
          grade.dispatchEvent(new Event('change'));
          grade.scrollIntoView({block:'nearest'});
        }
      }
    },
    jump() { engaged=true; ensure(); selected?.click(); },

    dash:back,
    use() {
      if (view()==='learn' && !menu.open && !modal()) {
        (visible($('learningNext')) ? $('learningNext') : $('learningCheck')).click();
      }
    },
    openMap() {
      if (menu.open || modal()) return;
      if (sprint()) $('hintBtn').click();
      else if (view()==='learn' && visible($('learningHint'))) $('learningHint').click();
    },
    fire(){},setPaused:start,
    release(){ release(); direction=shoulder=0; released=true; }
  });
  $('padPanel').addEventListener('close',()=>{ direction=shoulder=0; });
  function poll() {
    pad.poll();
    requestAnimationFrame(poll);
  }
  poll();
})();
