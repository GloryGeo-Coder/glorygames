import { hasStar, trails, WORLDS, readSeals, deviceStorage } from './star-atlas.mjs';
function showJournal(){
  const storage=deviceStorage();
  let crests=0;
  const summary=WORLDS.map(world=>{
    const seals=readSeals(world,storage),route=trails[world];
    if(seals===3)crests++;
    return route.name+' · '+(seals===3 ? route.crest+' crest' : seals+'/3 seals');
  });
  document.querySelector('#atlas-record').textContent=crests===4 ?
    'Atlas complete. The harp wakes the choir, the choir calls thunder, and the sun answers. For the first time in an age the four temples share one sky.' :
    summary.join('  /  ');
  const stars=WORLDS.filter(w=>hasStar(w,storage)).map(w=>trails[w].crest);
  document.querySelector('#zenith-record').textContent='Zenith stars · '+stars.length+'/4'+(stars.length?' · '+stars.join(' / '):'');
}
window.addEventListener('pageshow',showJournal);
window.addEventListener('storage',showJournal);
showJournal();
