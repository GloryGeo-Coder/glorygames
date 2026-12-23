// Only the consenting site tab can forward these local notifications.
// No cookie, persistent identifier, score, input value or network call in games.
export function playClock(emit) {
  let started = false, last = null, until = 0, pending = 0;
  function tick(now, visible, flush = false) {
    if (last !== null && visible && now - last <= 5000)
      pending += Math.max(0, Math.min(until, now) - last);
    last = visible ? now : null;
    if (!visible) until = 0;
    if (pending >= 15000 || flush || !visible) {
      const seconds = Math.min(20, Math.floor(pending / 1000));
      if (seconds) emit('time', seconds);
      pending -= seconds * 1000;
    }
  }
  return { tick, input(now) {
    tick(now, true);
    until = now + 30000;
    if (!started) emit('start', 0);
    started = true;
  }};
}

function connect() {
  const slug = location.pathname.split('/')[2]?.replace(/\.html$/, '');
  if (!slug || window.top !== window || !window.BroadcastChannel || !window.crypto?.randomUUID) return;
  const bus = new BroadcastChannel('wga-play-v1');
  const id = crypto.randomUUID();
  const emit = (kind, seconds) => bus.postMessage({slug, id, kind, seconds});
  const clock = playClock(emit);
  const visible = () => !document.hidden && document.hasFocus();
  let active = false, timer, frame, lastPoll = 0;
  function input(event) {
    if (!event.isTrusted || !visible() || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        event.target?.closest?.('input,textarea,select,[contenteditable],a,.wga-tab-fullscreen')) return;
    if (event.type === 'keydown' && !/^(Arrow|Key|Digit|Space|Enter)/.test(event.code)) return;
    clock.input(performance.now());
  }
  function poll(now) {
    if (now-lastPoll > 100 && visible()) {
      lastPoll = now;
      try {
        if (Array.from(navigator.getGamepads?.() || []).some(p => p &&
          (p.buttons.some(b => b.pressed) || p.axes.some(a => Math.abs(a) > .35)))) clock.input(now);
      } catch { /* gamepad access is optional */ }
    }
    frame = requestAnimationFrame(poll);
  }
  const change = () => clock.tick(performance.now(), visible(), true);
  function next(event) {
    const link = event.target?.closest?.('a[href]');
    if (event.isTrusted && active && link?.origin === location.origin &&
        link.pathname.startsWith('/games/'+slug+'/') && link.pathname.endsWith('.html'))
      emit('next',0);
  }
  function end() {
    if (active) clock.tick(performance.now(), visible(), true);
    active = false;
    clearInterval(timer);
    cancelAnimationFrame(frame);
    for (const type of ['keydown','pointerdown']) window.removeEventListener(type,input,true);
    window.removeEventListener('blur',change);
    document.removeEventListener('visibilitychange',change);
    window.removeEventListener('click',next,true);
    bus.close();
  }
  bus.onmessage = ({data}) => {
    if (data?.id !== id) return;
    if (data.kind === 'stop') return end();
    if (active || data.kind !== 'accept') return;
    clearTimeout(expiry);
    active = true;
    window.addEventListener('click',next,true);
    for (const type of ['keydown','pointerdown']) window.addEventListener(type,input,true);
    window.addEventListener('blur',change);
    document.addEventListener('visibilitychange',change);
    timer = setInterval(() => clock.tick(performance.now(),visible()),1000);
    if (navigator.getGamepads) frame = requestAnimationFrame(poll);
  };
  window.addEventListener('pagehide',end,{once:true});
  const expiry = setTimeout(end,15000);
  emit('ready',0);
}
if (typeof window !== 'undefined') {
  try { connect(); } catch { /* Never interfere with gameplay */ }
}
