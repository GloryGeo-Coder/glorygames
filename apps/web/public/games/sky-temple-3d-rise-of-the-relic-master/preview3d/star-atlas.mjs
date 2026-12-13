// Positions use the same X/Y horizontal plane as the campaign collision model.
const chapters = {
  garden: { origin: [-12,-17,.58], name: 'Wind Harp', crest: 'Gale', actions: ['jump','land','jump'], stone: '#537d71', dark: '#313e58', gold: '#dbad64', light: '#74ffca' },
  crystal: { origin: [-13,-11,.2], name: 'Echo Choir', crest: 'Echo', actions: ['blast','jump','blast'], stone: '#716b98', dark: '#343354', gold: '#cc98ce', light: '#7ffaff' },
  storm: { origin: [-14,-15,.2], name: 'Storm Conductor', crest: 'Thunder', actions: ['hold','blast','hold'], stone: '#526782', dark: '#313849', gold: '#c09b79', light: '#b9a6ff' },
  solar: { origin: [-18,-12,.45], name: 'Sun Dial', crest: 'Solstice', actions: ['jump','hold','blast'], stone: '#b38864', dark: '#624652', gold: '#f5be67', light: '#fff499' },
};
export const WORLDS = Object.keys(chapters);
const verbs = { jump: 'Jump through the ring', land: 'Stand on the seal', hold: 'Stand on the seal until it charges', blast: 'Use Blast inside the ring' };
function trail(world) {
  const chapter = chapters[world];
  const [x,y,h] = chapter.origin;
  const islands = [{id: world+'-atlas-terrace',x:x-15,y:y+1,h,r:4.5},
    {id:world+'-atlas-sanctum',x:x-27,y:y+11,h:h+1.2,r:5.2}];
  const bridges = [{id:world+'-atlas-walk',from:[x-4,y,h],to:[x-12,y+1,h],width:3.3},
    {id:world+'-atlas-ascent',from:[x-17.4,y+3.2,h],to:[x-24,y+8.6,h+1.2],width:3.2}];
  const nodes = [[x-14,y,h],[x-18,y+2.4,h],[x-27,y+11,h+1.2]].map(([x,y,h],i)=>({x,y,h,action:chapter.actions[i]}));
  // Gaps require committed jumps. The last crossing rewards a glide.
  const rise={garden:0,crystal:.2,storm:.35,solar:.5}[world];
  islands.push(
    {id:world+'-air-step',x:x-27,y:y+20.4,h:h+1.85,r:2},
    {id:world+'-wind-step',x:x-25.6-rise,y:y+26.3,h:h+2.55,r:1.9-rise*.5},
    {id:world+'-zenith',x:x-27,y:y+36+rise,h:h+3.3,r:5}
  );
  return {...chapter,islands,bridges,nodes};
}
export const trails = Object.fromEntries(WORLDS.map(world=>[world,trail(world)]));
const key = world => 'wga.sky.star-atlas.v1.'+world;
export function readSeals(world,storage) {
  try { const value=Number(storage.getItem(key(world))); return Number.isInteger(value)&&value>=0&&value<=3 ? value : 0; }
  catch { return 0; }
}
export function createTrial(world,storage,onSeal) {
  const route=trails[world];
  let seals=readSeals(world,storage), charge=0;
  return {
    get seals(){return seals;},
    get hint(){return seals===3 ? route.crest+' crest restored' : route.name+' · '+(seals+1)+'/3 · '+verbs[route.nodes[seals].action];},
    step(hero,dt,blast=false){
      const node=route.nodes[seals];
      if(!node)return;
      const near=Math.hypot(hero.x-node.x,hero.y-node.y)<1.65 && hero.h>=node.h-.25 && hero.h<=node.h+2.6;
      if(!near){charge=0;return;}
      if(node.action==='hold')charge=hero.grounded ? charge+Math.min(dt,.1) : 0;
      const ready = node.action==='jump' ? !hero.grounded && hero.h>node.h+.65 :
        node.action==='blast' ? blast : node.action==='hold' ? charge>=1.25 : hero.grounded;
      if(!ready)return;
      seals=Math.max(seals+1,readSeals(world,storage)); charge=0;
      try { storage.setItem(key(world),String(seals)); } catch { /* Keep this expedition playable in memory. */ }
      onSeal(seals,route);
    }
  };
}
export function deviceStorage(){try{return window.localStorage;}catch{return null;}}

export function zenithKey(world){return 'wga.sky.zenith.v1.'+world;}
export function hasStar(world,storage){
  try{return storage?.getItem(zenithKey(world))==='1';}catch{return false;}
}
export function atSummit(world,hero){
  const top=trails[world].islands.at(-1);
  return hero.grounded && Math.abs(hero.h-top.h)<.2 && Math.hypot(hero.x-top.x,hero.y-top.y)<1.8;
}
