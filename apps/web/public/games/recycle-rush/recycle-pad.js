'use strict';
window.RecyclePad = ({state, handleCatch, hitAt, togglePause, usePower}) => {
  if (!window.MovementPad) return;
  const byId = id => document.getElementById(id);
  const story = () => document.body.classList.contains('story-active');
  const modal = () => story() && !byId('storyModalShade').hidden;
  const playing = () => story() ? !modal() : state.running && !state.paused;
  let focus, direction = 0, repeat = 0, cursor = null, visible = false;
  let fromPad = false;
  let last = performance.now(), dt = 0, blocked = false;
  function reset() {
    focus?.classList.remove('padFocus');
    focus = null;
    cursor = null;
    visible = false;
    direction = 0;
  }
  document.addEventListener('pointerdown', () => { fromPad=false; reset(); }, true);
  document.addEventListener('keydown', () => { fromPad=false; reset(); }, true);
  function options() {
    return [...document.querySelectorAll('#storyObjects button, #storyPrepareBtn, #storyDestinations button, #storyRoutesBtn, #storyHintBtn, #storyBoardBtn, #storyPauseBtn')]
      .filter(b => !b.disabled && b.getClientRects().length);
  }
  function mark(button) {
    focus?.classList.remove('padFocus');
    focus = button;
    if (!button) return;
    button.classList.add('padFocus');
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest'});
  }
  function select(button) {
    if (!button || button.disabled || blocked) return;
    blocked = true;
    reset();
    button.click();
    if (!story() || modal()) return;
    const list = options();
    const carrying = byId('storyObjects').querySelector('[aria-pressed="true"]');
    mark((carrying && (list.find(b => b.id==='storyPrepareBtn') || list.find(b => b.dataset.route))) || list[0]);
  }
  function step(axis) {
    const sign = Math.sign(axis);
    if (Math.abs(axis)<.12) { direction=0; return 0; }
    if (direction!==sign) { direction=sign; repeat=.4; return sign; }
    repeat -= dt*Math.abs(axis);
    if (repeat>0) return 0;
    repeat=.19;
    return sign;
  }
  // Falling pieces keep moving. A sorts the marked piece through the native catch path.
  function lowest(items, test) {
    let best;
    for (const it of items) {
      if (it.y < 0 || it.x+it.w<0 || it.x>state.W || !test(it)) continue;
      if (!best || it.y+it.h>best.y+best.h) best=it;
    }
    return best;
  }
  const target = () => lowest(state.items, it => it.kind!=='grime');
  function move(x,y) {
    if (x || y) fromPad=true;
    if (story()) {
      const delta=step(Math.abs(x)>Math.abs(y)?x:y);
      if (!delta) return;
      const list=options();
      const i=list.indexOf(focus);
      mark(i<0 ? list[0] : list[(i+delta+list.length)%list.length]);
    } else if (x && state.pointerId===null && state.bins.length) {
      visible=true;
      const n=state.bins.length;
      cursor=Math.max(.05,Math.min(n-.05,(cursor ?? state.selectedBin+.5)+x*dt*Math.max(4,n*1.5)));
      state.selectedBin=Math.floor(cursor);
    }
  }
  function pause() {
    reset();
    if (story()) byId('storyPauseBtn').click();
    else if (state.running && !state.paused) togglePause();
  }
  const pad=window.MovementPad({
    storageKey:'wga_recycle_controller_v1',
    steer:'Browse choices / steer along bins', south:'Choose / sort marked item',
    west:'Prepare item / clear Grime', east:'Return to items / pause', north:'Clue / use power',
    instructions:'Story: pick an item, then choose its destination. Arcade: steer the gold marker to a bin. A sorts the lowest marked item. Tap LB or RB to step one bin.',
    activePlay:playing, menu:()=>story()?byId('storyModal'):state.running?byId('pauseBtn').parentElement:byId('screenOverlay').querySelector('.panel:not([hidden])'),
    allowed:b=>b.id!=='restartCampaignBtn' && (!state.running || ['pauseBtn','restartBtn'].includes(b.id)),
    preferred:menu=>state.running?byId('pauseBtn'):menu.querySelector('button:enabled:not([hidden])'),
    back(menu,key) {
      if (state.running) togglePause();
      else if (menu.id==='mapScreen' && key==='start') menu.querySelector('.padSetup').click();
      else if (story()) {
        const resume=[...menu.querySelectorAll('button')].find(b=>['Resume','Back to Mission'].includes(b.textContent));
        resume?.click();
      } else [...menu.querySelectorAll('.backToMap')].find(b=>b.getClientRects().length)?.click();
    },
    move, release:reset, setPaused:pause, fire(){},
    look(value) {
      if (!story() && playing() && state.pointerId===null) {
        const change=step(value);
        if (change) {
          visible=true;
          const n=state.bins.length;
          state.selectedBin=(state.selectedBin+change+n)%n;
          cursor=state.selectedBin+.5;
        }
      }
    },
    jump() {
      fromPad=true;
      if (story()) return select(focus || options()[0]);
      if (blocked || state.pointerId!==null) return;
      visible=true;
      const item=target();
      if (item) handleCatch(item);
    },
    use() {
      if (story()) return select(options().find(b=>b.id==='storyPrepareBtn'));
      if (state.pointerId!==null) return;
      const h=lowest(state.hazards,()=>true) || lowest(state.items,it=>it.kind==='grime');
      if (h) hitAt({x:h.x+h.w/2,y:h.y+h.h/2},true);
    },
    dash() {
      if (!story()) return pause();
      mark(options()[0]);
    },
    openMap() {
      if (story()) select(byId('storyHintBtn'));
      else usePower();
    }
  });
  function frame(now) {
    dt=Math.min(.05,(now-last)/1000);
    last=now;
    blocked=false;
    if (!playing()) {
      reset();
      if (document.activeElement?.classList.contains('padFocus')) fromPad=true;
    } else if (fromPad) {
      if (story() && !focus) mark(options()[0]);
      else if (!story()) visible=true;
    }
    pad.poll();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {draw(ctx) {
    if (!visible || !playing() || !state.bins.length) return;
    const item=target(), bin=state.bins[state.selectedBin];
    ctx.save();
    ctx.strokeStyle='#ffdf58';
    ctx.lineWidth=3;
    ctx.shadowColor='#08222d';
    ctx.shadowBlur=4;
    if (item) ctx.strokeRect(item.x-3,item.y-3,item.w+6,item.h+6);
    const x=bin.x+bin.w*(cursor === null ? .5 : cursor%1);
    ctx.fillStyle='#ffdf58';
    ctx.beginPath();
    ctx.moveTo(x-9,bin.y-15);ctx.lineTo(x+9,bin.y-15);ctx.lineTo(x,bin.y-3);
    ctx.fill();
    ctx.restore();
  }};
};
