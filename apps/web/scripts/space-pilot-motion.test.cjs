const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const sandbox = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
  '../public/games/space-pilot-platformer/asterion-art.js'), 'utf8'), sandbox);
const art = sandbox.SpacePilotArt;

function sourceFrames(name, entity, times, reducedMotion) {
  const frames = [];
  const ctx = {
    save(){}, restore(){}, translate(){}, rotate(){}, scale(){}, beginPath(){},
    moveTo(){}, lineTo(){}, fill(){}, arc(){}, stroke(){}, fillRect(){},
    drawImage(image, x, y){ frames.push([x,y]); }
  };
  const sheet = {complete:true,naturalWidth:1400};
  for (const time of times) {
    const scene = {
      ctx, images:{chapterPilot:sheet,chapterObjects:sheet}, player:entity,
      state:{time,world:{},touch:{},keys:{KeyJ:true}}, settings:{reducedMotion},
      screen:(x,y)=>({x,y}), view:{width:800,height:600}
    };
    assert.equal(art.draw(name,scene,entity),true);
  }
  return frames;
}

test('holding fire keeps the running atlas frames cycling and reduced motion holds one pose',()=>{
  const pilot={onGround:true,vx:250,dir:1,x:100,y:100,shootCd:.17};
  const times=[0,.09,.17];
  const sequence=sourceFrames('pilot',pilot,times,false);
  assert.deepEqual(sequence,[1,2,3].map(i=>Array.from(art.pilotFrames[i]).slice(0,2)));
  const quiet=sourceFrames('pilot',pilot,times,true);
  assert.deepEqual(quiet,[sequence[0],sequence[0],sequence[0]]);
});

test('the turret changes from its idle to its charged sprite before a shot',()=>{
  const turret={type:'turret',x:200,y:240,vx:0,phase:1,alive:true,hp:3,maxHp:3,shoot:1};
  const idle=sourceFrames('enemy',turret,[0],false);
  const warning=sourceFrames('enemy',{...turret,shoot:.2},[0],true);
  assert.deepEqual(idle,[Array.from(art.objects.boss[0]).slice(0,2)]);
  assert.deepEqual(warning,[Array.from(art.objects.boss[1]).slice(0,2)]);
});
