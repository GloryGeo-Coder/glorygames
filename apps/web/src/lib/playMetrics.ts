import { GAME_CATALOG } from './gameCatalog';

export function gameName(slug: string) {
  return GAME_CATALOG[slug]?.title || (slug === 'high-spead-racer' ? 'High Speed Racer' :
    slug === 'space-dodger' ? 'Space Dodger 3D' : slug.split('-').map(w => w === '3d' ? '3D' : w[0].toUpperCase()+w.slice(1)).join(' '));
}

export function listenForGames(send: (kind:string,slug:string,seconds:number)=>void) {
  if (!window.BroadcastChannel) return () => {};
  const bus = new BroadcastChannel('wga-play-v1');
  let pending = '', expires = 0, current = '', game = '', started = false;
  let continuing = false;
  function launch(event:MouseEvent) {
    if (!event.isTrusted || event.button > 1) return;
    const a = (event.target as Element)?.closest?.<HTMLAnchorElement>('a[data-arcade-launch]');
    const slug = a?.dataset.arcadeLaunch;
    if (a?.origin !== location.origin || !slug || !Object.hasOwn(GAME_CATALOG,slug)) return;
    continuing = false;
    pending = slug;
    expires = Date.now()+30000;
  }
  function stop() {
    if (current) bus.postMessage({id:current,kind:'stop'});
    current = ''; started = false;
  }
  bus.onmessage = ({data}) => {
    if (!data?.id || typeof data.id !== 'string' || data.id.length !== 36) return;
    if (data.kind === 'ready' && pending && pending === data.slug && Date.now() < expires) {
      const resumed = continuing && started;
      stop();
      current = data.id; game = pending; pending = '';
      bus.postMessage({id:current,kind:'accept'});
      started = resumed;
      if (!continuing) send('launch',game,0);
      continuing = false;
    } else if (current === data.id && game === data.slug) {
      if (data.kind === 'next') {
        continuing = true;
        pending = game;
        expires = Date.now()+15000;
      } else if (data.kind === 'start' && !started) {
        started = true;
        send('start',game,0);
      } else if (started && data.kind === 'time' && Number.isInteger(data.seconds) && data.seconds > 0 && data.seconds <= 20)
        send('time',game,data.seconds);
    }
  };
  document.addEventListener('click',launch,true);
  document.addEventListener('auxclick',launch,true);
  return () => {
    document.removeEventListener('click',launch,true);
    document.removeEventListener('auxclick',launch,true);
    stop(); bus.close();
  };
}
