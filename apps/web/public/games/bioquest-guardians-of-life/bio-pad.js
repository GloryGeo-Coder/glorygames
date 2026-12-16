'use strict';
(() => {
  if (!window.MovementPad) return;
  const $ = id => document.getElementById(id);
  const setup = document.querySelector('.padSetup');
  const app = $('app');
  let selected, lastFrame = 0, dt = 0, held = false, disconnected = false;
  let acted = false;
  const visible = el => el && !el.disabled && !el.hidden && el.getClientRects().length;
  function highlight(el) {
    if (selected === el) return;
    selected?.classList.remove('bio-focus');
    selected = el;
    if (!el) return;
    el.classList.add('bio-focus');
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function reset() {
    held = false;
    highlight(null);
  }
  function choices() {
    if ($('next')) return [$('next')];
    const selector = $('choices') ? '#choices button' : $('survey-site') ?
      '#survey-site,#start' : '#continue,.grade-button,.mission-card,.study-card,summary,#next-mission,#journal';
    return [...app.querySelectorAll(selector)].filter(visible);
  }
  function focusChoice(step = 0) {
    const list = choices();
    if (!list.length) return;
    const index = Math.max(0,list.indexOf(selected));
    highlight(list[(index + step + list.length) % list.length]);
  }
  function move(x,y) {
    const strength = Math.hypot(x,y);
    if (strength < .18) held = false;
    if (strength === 0) return;
    const stage = $('survey-stage');
    if (stage) {
      if (visible($('scan'))) {
        highlight(stage);
        const distance = dt * 55 / Math.max(1,strength);
        stage.moveLens(x * distance,y * distance * stage.clientWidth / stage.clientHeight);
        // Keep the moving lens in view even when a landscape phone is shorter than the image.
        const ring = $('lens-ring');
        const bounds = ring.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > innerHeight) ring.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if (held || strength < .45) return;
    held = true;
    focusChoice(Math.sign(Math.abs(x) > Math.abs(y) ? x : y));
  }
  function activate(el) {
    if (acted || !visible(el)) return;
    acted = true;
    el.click();
    if ($('survey-stage')) {
      highlight(visible($('scan')) ? $('survey-stage') : $('survey-done'));
      if (el.id === 'scan' || el.id === 'guide') $('scan-feedback').scrollIntoView({block:'nearest'});
    } else {
      focusChoice();
      const feedback = $('feedback');
      if (feedback?.textContent) feedback.scrollIntoView({block:'nearest'});
    }
  }
  const pad = window.MovementPad({
    storageKey:'wga_bioquest_controller_v1',
    south:'Select / scan', west:'Open scanner / scan', east:'Return', north:'Pip’s guide / hint',
    instructions:'Tilt to move the lens. A light tilt gives finer control. Use X to scan, then A to continue. Outside the scanner, flick the stick or tap the D-pad to highlight an answer and press A to choose. Start opens setup.',
    activePlay: () => !$('padPanel').open,
    selectable: () => !!$('continue'),
    move, fire() {},
    jump() {
      if ($('survey-stage')) return activate(visible($('scan')) ? $('scan') : $('survey-done'));
      focusChoice();
      activate(selected);
    },
    use() { activate($('scan') || $('task-survey') || $('survey-site')); },
    dash() { activate($('exit-survey') || $('back') || $('journal')); },
    openMap() {
      if ($('next')) return;
      activate($('guide') || $('hint'));
      $('hint-text')?.scrollIntoView({block:'nearest'});
    },
    release() { disconnected = true; reset(); },
    setPaused() { if (!disconnected) setup.click(); }
  });
  setup.hidden = false;
  $('padPanel').querySelector('.padKeys span:last-child').textContent = 'Controller setup';
  $('padPanel').addEventListener('close', () => {
    reset();
    if ($('survey-stage')) highlight(visible($('scan')) ? $('survey-stage') : $('survey-done'));
    else focusChoice();
  });
  document.addEventListener('pointerdown',reset,true);
  document.addEventListener('keydown',reset,true);
  function frame(now) {
    dt = Math.min(.05,(now - lastFrame) / 1000);
    lastFrame = now;
    acted = disconnected = false;
    pad.poll();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
