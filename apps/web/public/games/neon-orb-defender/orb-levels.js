/* Fort Nova campaign: every slot is a complete mission with a scene and score. */
(function(root){
 'use strict';
 const names=['Base Perimeter Breach','Hangar Recovery','Power Core Defence','Drone Command Tower','AI Robotics Lab','Underground Weapons Vault','Missile Defence Platform','Central Command','OMEGA-9: First Contact','Rainline Transit','Cryo Storage','Solar Foundry','Signal Archive','Skyrail Junction','Aegis Bastion','Oceanic Relay','Geothermal Shaft','Magnetic Canyon','Orbital Lift','Skyforge Carrier','Lunar Outpost','Nebula Corridor','Graviton Vault','Nexus Bridge','Prime Uplink'];
 const scenes=['level-01-perimeter','level-02-hangar','level-03-power-core','level-04-command-tower','level-05-robotics-lab','level-06-weapons-vault','level-07-missile-platform','level-08-central-command','level-09-omega-core','level-10-rainline-transit','level-11-cryo-storage','level-12-solar-foundry','level-13-signal-archive','level-14-skyrail-junction','level-15-aegis-bastion','level-16-oceanic-relay','level-17-geothermal-shaft','level-18-magnetic-canyon','level-19-orbital-lift','level-20-skyforge-carrier','level-21-lunar-outpost','level-22-nebula-corridor','level-23-graviton-vault','level-24-nexus-bridge','level-25-prime-uplink'];
 const stories=['The defence AI has sealed Fort Nova. Reclaim the outer perimeter and recover the first energy cells.','Clear the hangar so friendly crews can bring the weapon station online.','The Neon Orb is powering the emergency network. Keep it stable through the assault.','Disrupt the tower signal and recover EMP cores from the hostile drone network.','Escort the friendly AI units before their memories are erased.','Recover keycards and weapons from the underground armoury.','Recover the launch chips before the rogue missile sequence finishes.','Take back Central Command and secure the shield supplies.','OMEGA-9 is only a local shell. Break it to discover who is controlling the wider network.','Follow the encrypted signal through the flooded transit platforms.','Free maintenance units trapped in the frozen storage district.','Restore the solar furnaces and protect the Orb while their relays synchronise.','Retrieve the archive keys that reveal the hostile network\u2019s command route.','Escort the last transit crew across the skyrail junction.','The Aegis command shell blocks the uplink. Disable it and open the outer network.','Protect the deep-water relay while friendly AI rebuild the ocean link.','Collect the coolant cells before the geothermal routing system overloads.','Push through the magnetic canyon and recover the navigation chips.','Escort the lift engineers while the orbital elevator comes online.','Break the carrier\u2019s command shell and secure the route beyond Fort Nova.','Reclaim the moonbase and recover its dormant power cells.','Bring stranded AI navigators home through the nebula corridor.','Hold the Orb steady inside the graviton research vault.','Gather the bridge keys and clear the last defence patrol.','Destroy the Prime command core. Free the network and bring the Neon Orb home.'];
 const goals=[{kills:24,collect:{energy:5}},{kills:28,collect:{weapon:2}},{orb:true},{kills:30,collect:{emp:3}},{rescue:5},{collect:{key:4,weapon:3}},{collect:{chip:6},timed:true},{kills:36,collect:{shield:3}},{boss:'OMEGA-9',orb:true},{kills:32,collect:{energy:6}},{rescue:6},{orb:true,kills:34},{collect:{key:5,chip:4}},{rescue:6,kills:30},{boss:'AEGIS',orb:true},{orb:true,collect:{repair:4}},{collect:{energy:8},timed:true},{kills:40,collect:{chip:5}},{rescue:7,orb:true},{boss:'SKYFORGE'},{kills:42,collect:{energy:8}},{rescue:7},{orb:true,kills:42},{kills:46,collect:{key:6,shield:3}},{boss:'PRIME',orb:true}];
 const bosses=['Gatekeeper Sentry','Hangar Juggernaut','Reactor Weaver','Signal Harrier','Lab Overseer','Vaultbreaker','Launch Marshal','Command Tyrant','OMEGA-9','Rainline Predator','Cryo Warden','Solar Titan','Archive Oracle','Skyrail Reaper','AEGIS','Abyss Guardian','Magma Engine','Flux Hunter','Lift Sentinel','SKYFORGE','Lunar Colossus','Nebula Harrier','Graviton Weaver','Nexus Crown','PRIME'];
 const families=['goliath','goliath','weaver','manta','crown','goliath','manta','crown','core','manta','weaver','goliath','crown','manta','core','weaver','goliath','manta','crown','manta','goliath','manta','weaver','crown','core'];
 const weaknesses={goliath:'Jump the low volley; dash past its charge.',manta:'Dodge its fan; use Up Fire beneath the carrier.',weaver:'Keep moving when mortar warnings appear.',crown:'Change direction after its aiming line locks.',core:'EMP interrupts the shield; attack between volleys.'};
 const reinforcements=['bladeBot','swarmDrone','bomberDrone','siegeWalker','arcDrone','rocketBot','interceptor','phaseBot'];
 const weapons=['Blaster','Laser','Plasma','Spread','Pulse'];
 const levels=names.map((name,i)=>{
  const minDuration=90+i*3,goal={...goals[i],boss:bosses[i]},parts=[];
  if(goal.kills)parts.push(`defeat ${goal.kills} enemies`);
  if(goal.rescue)parts.push(`rescue ${goal.rescue} friendly AI`);
  for(const [kind,n]of Object.entries(goal.collect||{}))parts.push(`collect ${n} ${kind==='weapon'?'weapon crates':kind==='key'?'keycards':kind==='chip'?'AI chips':kind==='emp'?'EMP cores':kind==='repair'?'repair kits':kind==='shield'?'shield batteries':'energy cells'}`);
  if(goal.boss)parts.push(`defeat ${goal.boss}`);
  if(goal.orb)parts.push('keep the Orb online');
  return {id:i+1,name,mission:stories[i],objective:`Hold through 3 waves (${minDuration}s), ${parts.join(', ')}.`,minDuration,duration:goal.timed?minDuration+75:null,...goal,background:`./assets/backgrounds/${scenes[i]}.png`,cropTop:i<9?.17:0,enemies:['drone','scout',...(i>=1?['shieldBot']:[]),...(i>=2?['repairDrone','turret']:[]),...(i>=4?['heavyMech','laserDrone']:[]),...reinforcements.slice(0,Math.min(8,2+Math.floor(i/2)))],spawnRate:Math.max(.9,1.35-i*.018),bossFamily:families[i],bossTip:weaknesses[families[i]],bossHealth:500+i*32,weapon:weapons[Math.min(4,Math.floor((i+1)/2))],chapter:['Fort Nova','Command Circuit','Outer Works','Offworld Gate','Event Horizon'][Math.floor(i/5)]};
 });
 const SAVE_KEY='wga_neon_orb_campaign_v2',PREFS_KEY='wga_neon_orb_settings_v2',BEST_KEY='wga_neon_orb_base_defence_best_v1';
 const bound=(n,max)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
 function progress(v){return {unlocked:Math.max(1,bound(v?.unlocked,25)),stars:Array.from({length:25},(_,i)=>bound(v?.stars?.[i],3)),best:Array.from({length:25},(_,i)=>bound(v?.best?.[i],99999999))};}
 function record(v,index,score,health,orb=100,revives=0){const p=progress(v);if(!Number.isInteger(index)||index<0||index>=p.unlocked)return p;p.unlocked=Math.min(25,Math.max(p.unlocked,index+2));p.best[index]=Math.max(p.best[index],bound(score,99999999));p.stars[index]=Math.max(p.stars[index],revives?1:health>=80&&orb>=80?3:health>=50&&orb>=50?2:1);return p;}
 // Shared with My Arcade so the card always describes a loadable checkpoint.
 const inRange=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 const whole=(n,max=99999999)=>Number.isInteger(n)&&inRange(n,0,max);
 const numbers=(obj,keys)=>keys.split(' ').every(k=>inRange(obj?.[k],-1e8,1e8));
 const body=o=>numbers(o,'x y w h')&&o.w>0&&o.h>0;
 const list=(xs,max,check)=>Array.isArray(xs)&&xs.length<=max&&xs.every(check);
 const warning=o=>numbers(o,'age fire warning stun')&&(!o.aim||numbers(o.aim,'x y'))&&(!(o.warning>0)||!!o.aim);
 const bolt=o=>numbers(o,'x y vx vy r damage life')&&o.r>0&&o.life>0&&typeof o.color==='string';
 const counts=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.values(o).every(n=>whole(n));
 function validRun(point){
   const s=point.run,l=levels[point.index],p=s?.player,m=s?.mission;
   return inRange(point.width,1,16384)&&inRange(point.height,1,16384)&&
     numbers(s,'score time levelTime levelStartScore spawnClock itemClock rescueClock supplyClock goalClock repairClock attackClock orbStrikeCd formation revives')&&
     whole(s.score)&&whole(s.levelStartScore)&&s.score>=s.levelStartScore&&s.levelTime>=0&&s.wave===Math.min(3,1+Math.floor(s.levelTime/(l.minDuration/3)))&&
     body(p)&&numbers(p,'vy health armor reserves jumps fireCd dashCd dashT shield empCd invuln anim muzzle aimAngle stepPhase landT pulseT hitT')&&
     p.health>0&&p.health<=100&&[1,-1].includes(p.facing)&&['Blaster','Laser','Plasma','Spread','Pulse'].includes(p.weapon)&&
     body(s.orb)&&numbers(s.orb,'health invuln')&&(!l.orb||s.orb.health>0)&&
     whole(m?.kills)&&whole(m.rescued)&&counts(m.collected)&&m.complete===false&&
     numbers(s.stats,'spawned peakEnemies shotsTaken damageTaken bossShots')&&counts(s.stats.types)&&
     list(s.enemies,22,o=>body(o)&&l.enemies.includes(o.type)&&warning(o)&&numbers(o,'hp maxHp speed side entry baseY score repairClock repairBudget orbAttack'))&&
     list(s.items,14,o=>body(o)&&numbers(o,'age')&&['life','health','shield','energy','weapon','emp','key','chip','repair','armor'].includes(o.kind))&&
     list(s.npcs,4,o=>body(o)&&numbers(o,'age'))&&list(s.bullets,80,bolt)&&list(s.enemyBullets,128,bolt)&&
     (s.boss===null||(!s.bossDefeated&&body(s.boss)&&warning(s.boss)&&s.boss.family===l.bossFamily&&numbers(s.boss,'health maxHealth phase baseY open')));
 }
 function destination(raw){
   if(!whole(raw?.unlocked,25)||!raw.unlocked)return null;
   const campaign=progress(raw),point=raw.checkpoint;
   const stars=campaign.stars.slice(0,campaign.unlocked).reduce((a,b)=>a+b,0);
   if(point?.version===1&&whole(point.index,campaign.unlocked-1)){
     if(point.kind==='resume'&&validRun(point))return {...point,stars};
     if(['next','retry','replay'].includes(point.kind)&&whole(point.score))return {...point,stars};
   }
   if(!stars&&campaign.unlocked===1)return null;
   return {kind:campaign.stars[24]?'replay':'next',index:campaign.unlocked-1,score:0,stars};
 }
 const api={levels,progress,record,destination,SAVE_KEY,PREFS_KEY,BEST_KEY};if(typeof module==='object'&&module.exports)module.exports=api;else root.OrbLevels=api;
})(typeof window!=='undefined'?window:globalThis);
