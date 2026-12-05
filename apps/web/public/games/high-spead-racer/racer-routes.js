(()=>{
// Keep the original route indices stable for existing career jobs and saves.
// Name, landmark, surface, length, bend wavelength/amplitude, sky, horizon,
// ground, ridge, accent and the first driving cue.
const worldStages = [
 ['Cape Ribbon','coast','asphalt',1680,236,14,'166eb0','ffcb88','689b63','385d76','ffbf42','Follow the cliff road. Take the inside lane as the lighthouse comes into view.'],
 ['Pine Ridge Rally','forest','gravel',2240,156,13,'397582','ffdb9c','59733d','234846','ff7336','Gravel slides wide. Brake before the chevrons and cut inside for a clean exit.'],
 ['Red Mesa Switchbacks','mesa','asphalt',1940,175,14,'52397a','ffad62','c96737','8d3d32','ffe579','Read the arrows between the sandstone towers. Save Nitro for the long exits.'],
 ['Glacier Run','ice','snow',1880,202,12,'3261aa','d3ffff','b3d6ef','547ca2','00dcff','Snow slows lane changes. Move early between the blue ice spires.'],
 ['Sakura River','blossom','asphalt',1750,251,15,'866399','ffe2c8','689786','655578','ff7bbd','Follow the blossom-lined river through the red gates. Draft on the gentle sweeps.'],
 ['Foundry Mile','factory','asphalt',1640,193,11,'242035','f28552','443233','39283b','ff852d','Slip past the furnaces and bank Nitro before the tighter second bend.'],
 ['Savanna Gold','acacia','dirt',2120,226,17,'ca6249','ffe48d','b68a38','805236','ffe565','Keep a clear exit between the thorn trees. Loose earth rewards a smooth line.'],
 ['Polar Signal','aurora','snow',2180,192,15,'101746','27bdaf','779aad','25395a','61ffbe','Watch the reflective posts under the northern lights. Ease off on snowy bends.'],
 ['Marina Grand Prix','marina','asphalt',2010,184,13,'115ba6','ffcda5','538a85','354e70','ff436d','Race past the sails and hotels. Set up an inside pass before the next corner.'],
 ['Basalt Caldera','lava','asphalt',2270,164,14,'241c38','ff6137','392c38','552934','ff541a','Use the glowing barriers to trace the road through the volcanic rock.'],
 ['Highveld Wind Farm','wind','asphalt',1760,273,16,'356ab6','fff3bc','94a849','4d765e','fff5cc','Build a draft on the long bends below the turbines. Pull out before boosting.'],
 ['Bamboo Narrows','bamboo','dirt',1940,149,12,'236263','ffedab','497239','214b47','ffcb45','Brake early in the bamboo slalom. Leave room for the car to slide.'],
 ['Salt Pan Express','salt','asphalt',2360,318,16,'389bcd','fff4d8','e6dac9','ab889e','f33672','Use the long sightlines across the salt flats to chain passes.'],
 ['Copper Canyon Rail','trestle','gravel',2150,184,15,'474077','ffb979','b15d38','633344','ffce48','Read the gravel bends under the railway spans. Brake before turning.'],
 ['Lavender Hills','mill','asphalt',1860,216,14,'7061ae','ffd2ab','8460aa','56538b','ffc556','Follow the alternating bends between windmills. Hold Nitro until the road opens.'],
 ['Monsoon Boulevard','rain','wet',2090,201,15,'101838','52578c','182137','212447','28fafa','Wet streets take longer to cross. Watch for tail lights in the reflected signs.'],
 ['Dune Rally Raid','dunes','sand',2390,198,17,'23789f','ffe8af','e5a254','ae6435','ff4023','Follow the striped route flags through deep sand. Slow for the tightest turns.'],
 ['Skybridge Circuit','bridge','asphalt',2210,232,17,'263c86','ff8093','27426c','302b5d','ffdc4c','Race between the cable towers. Pick an inside lane before the next span.'],
 ['Alpine Fir Pass','alpine','gravel',2460,157,14,'344589','ffc995','5c846c','465579','ffad38','Link the tight gravel bends below the snow line with short bursts of Nitro.'],
 ['Crown City Finale','crown','asphalt',2800,173,15,'120d35','9150b4','201938','332360','ffd541','Read the gold arrows through the skyline and time a final slingshot.']
];
const rgb=hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const tourRoutes=worldStages.map(([title,landmark,surface,targetDistance,period,amplitude,sky,fog,ground,ridge,accent,mission],i)=>({
 title,mission,targetDistance,period,amplitude,landmark,surface,accent,ground,ridge,skyHex:sky,horizon:fog,
 env:'tour',sky:rgb(sky),fog:rgb(fog),road:rgb('30313a'),shoulder:rgb(ground),terrainA:rgb(ground),terrainB:rgb(ridge),
 baseSpeed:surface==='asphalt'?39+i*.45:34+i*.32,maxSpeed:surface==='asphalt'?72:62,
 spawnBase:surface==='asphalt'?1.48:2.1,pickupRate:1.85,hazardRate:999,curve:amplitude,
 seed:i+1,bonus:2100+i*100,musicRoot:110,music:i%2?'summit':'pursuit'
}));
const classicRoutes = [
  {
    "title": "Coastal Sprint",
    "mission": "Palm trees, smooth roads, and light traffic.",
    "targetDistance": 1200,
    "baseSpeed": 36,
    "maxSpeed": 62,
    "spawnBase": 1.16,
    "pickupRate": 2,
    "hazardRate": 999,
    "curve": 1,
    "sky": [
      0.035,
      0.07,
      0.14
    ],
    "fog": [
      0.18,
      0.34,
      0.55
    ],
    "road": [
      0.11,
      0.115,
      0.13
    ],
    "shoulder": [
      0.16,
      0.28,
      0.16
    ],
    "terrainA": [
      0.1,
      0.4,
      0.18
    ],
    "terrainB": [
      0.45,
      0.34,
      0.2
    ],
    "env": "coast",
    "musicRoot": 110,
    "bonus": 800,
    "music": "sunset"
  },
  {
    "title": "Desert Boostway",
    "mission": "Cacti, rocks, faster traffic, and wider sightlines.",
    "targetDistance": 1500,
    "baseSpeed": 42,
    "maxSpeed": 72,
    "spawnBase": 0.98,
    "pickupRate": 1.85,
    "hazardRate": 4.4,
    "curve": 1.15,
    "sky": [
      0.09,
      0.06,
      0.035
    ],
    "fog": [
      0.55,
      0.38,
      0.18
    ],
    "road": [
      0.095,
      0.085,
      0.08
    ],
    "shoulder": [
      0.35,
      0.25,
      0.15
    ],
    "terrainA": [
      0.55,
      0.34,
      0.15
    ],
    "terrainB": [
      0.28,
      0.18,
      0.1
    ],
    "env": "desert",
    "musicRoot": 123.47,
    "bonus": 1100,
    "music": "sunset"
  },
  {
    "title": "Metro Night Run",
    "mission": "Neon towers, billboards, and hazard gates.",
    "targetDistance": 1800,
    "baseSpeed": 48,
    "maxSpeed": 80,
    "spawnBase": 0.86,
    "pickupRate": 1.7,
    "hazardRate": 3.4,
    "curve": 1.25,
    "sky": [
      0.018,
      0.025,
      0.07
    ],
    "fog": [
      0.12,
      0.2,
      0.55
    ],
    "road": [
      0.04,
      0.05,
      0.09
    ],
    "shoulder": [
      0.12,
      0.11,
      0.22
    ],
    "terrainA": [
      0.08,
      0.1,
      0.16
    ],
    "terrainB": [
      0.11,
      0.07,
      0.16
    ],
    "env": "metro",
    "musicRoot": 130.81,
    "bonus": 1500,
    "music": "midnight"
  },
  {
    "title": "Alpine Hyperpass",
    "mission": "Pine forests, cool colors, and sharper curves.",
    "targetDistance": 2100,
    "baseSpeed": 54,
    "maxSpeed": 88,
    "spawnBase": 0.78,
    "pickupRate": 1.6,
    "hazardRate": 2.8,
    "curve": 1.55,
    "sky": [
      0.045,
      0.07,
      0.09
    ],
    "fog": [
      0.4,
      0.55,
      0.68
    ],
    "road": [
      0.075,
      0.08,
      0.1
    ],
    "shoulder": [
      0.34,
      0.38,
      0.42
    ],
    "terrainA": [
      0.55,
      0.6,
      0.62
    ],
    "terrainB": [
      0.24,
      0.28,
      0.31
    ],
    "env": "alpine",
    "musicRoot": 146.83,
    "bonus": 1900,
    "music": "skyline"
  },
  {
    "title": "Jungle Storm Route",
    "mission": "Dense foliage, glowing pickups, and high pressure traffic.",
    "targetDistance": 2400,
    "baseSpeed": 58,
    "maxSpeed": 94,
    "spawnBase": 0.72,
    "pickupRate": 1.52,
    "hazardRate": 2.45,
    "curve": 1.7,
    "sky": [
      0.018,
      0.06,
      0.045
    ],
    "fog": [
      0.12,
      0.38,
      0.24
    ],
    "road": [
      0.05,
      0.065,
      0.055
    ],
    "shoulder": [
      0.1,
      0.23,
      0.12
    ],
    "terrainA": [
      0.08,
      0.32,
      0.1
    ],
    "terrainB": [
      0.03,
      0.16,
      0.08
    ],
    "env": "jungle",
    "musicRoot": 164.81,
    "bonus": 2300,
    "music": "skyline"
  },
  {
    "title": "Final Velocity",
    "mission": "Neon arches, hyper-road textures, and maximum speed.",
    "targetDistance": 2800,
    "baseSpeed": 64,
    "maxSpeed": 106,
    "spawnBase": 0.64,
    "pickupRate": 1.42,
    "hazardRate": 2.05,
    "curve": 1.85,
    "sky": [
      0.06,
      0.015,
      0.09
    ],
    "fog": [
      0.48,
      0.12,
      0.72
    ],
    "road": [
      0.05,
      0.04,
      0.07
    ],
    "shoulder": [
      0.18,
      0.08,
      0.24
    ],
    "terrainA": [
      0.18,
      0.08,
      0.25
    ],
    "terrainB": [
      0.08,
      0.06,
      0.12
    ],
    "env": "final",
    "musicRoot": 196,
    "bonus": 3000,
    "music": "voltage"
  },
  {
    "title": "Harbour Afterdark",
    "mission": "Race past freight cranes and stacked containers along the docks.",
    "env": "harbour",
    "music": "midnight",
    "targetDistance": 1800,
    "baseSpeed": 64,
    "maxSpeed": 100,
    "spawnBase": 0.76,
    "pickupRate": 1.6,
    "hazardRate": 2.8,
    "curve": 1.6,
    "sky": [
      0.025,
      0.055,
      0.085
    ],
    "fog": [
      0.05,
      0.15,
      0.19
    ],
    "road": [
      0.03,
      0.065,
      0.075
    ],
    "shoulder": [
      0.1,
      0.13,
      0.17
    ],
    "terrainA": [
      0.1,
      0.12,
      0.16
    ],
    "terrainB": [
      0.07,
      0.09,
      0.14
    ],
    "musicRoot": 110,
    "bonus": 3200
  },
  {
    "title": "Old Town Boulevard",
    "mission": "Warm arcades, terrace streets and amber lighting.",
    "env": "oldtown",
    "music": "sunset",
    "targetDistance": 1920,
    "baseSpeed": 66,
    "maxSpeed": 103,
    "spawnBase": 0.736,
    "pickupRate": 1.56,
    "hazardRate": 2.6999999999999997,
    "curve": 1.6500000000000001,
    "sky": [
      0.09,
      0.055,
      0.07
    ],
    "fog": [
      0.22,
      0.12,
      0.13
    ],
    "road": [
      0.075,
      0.055,
      0.06
    ],
    "shoulder": [
      0.1,
      0.13,
      0.17
    ],
    "terrainA": [
      0.1,
      0.12,
      0.16
    ],
    "terrainB": [
      0.07,
      0.09,
      0.14
    ],
    "musicRoot": 122,
    "bonus": 3450
  },
  {
    "title": "Industrial Ring",
    "mission": "Refinery towers, steel gantries and red warning beacons.",
    "env": "industrial",
    "music": "voltage",
    "targetDistance": 2040,
    "baseSpeed": 68,
    "maxSpeed": 106,
    "spawnBase": 0.712,
    "pickupRate": 1.52,
    "hazardRate": 2.5999999999999996,
    "curve": 1.7000000000000002,
    "sky": [
      0.055,
      0.045,
      0.065
    ],
    "fog": [
      0.16,
      0.09,
      0.08
    ],
    "road": [
      0.065,
      0.055,
      0.065
    ],
    "shoulder": [
      0.1,
      0.13,
      0.17
    ],
    "terrainA": [
      0.1,
      0.12,
      0.16
    ],
    "terrainB": [
      0.07,
      0.09,
      0.14
    ],
    "musicRoot": 134,
    "bonus": 3700
  },
  {
    "title": "Neon Tunnel",
    "mission": "Race beneath illuminated tunnel ribs and cyan ceiling strips.",
    "env": "tunnel",
    "music": "voltage",
    "targetDistance": 2160,
    "baseSpeed": 70,
    "maxSpeed": 109,
    "spawnBase": 0.688,
    "pickupRate": 1.48,
    "hazardRate": 2.5,
    "curve": 1.75,
    "sky": [
      0.008,
      0.015,
      0.03
    ],
    "fog": [
      0.018,
      0.045,
      0.08
    ],
    "road": [
      0.03,
      0.04,
      0.06
    ],
    "shoulder": [
      0.1,
      0.13,
      0.17
    ],
    "terrainA": [
      0.1,
      0.12,
      0.16
    ],
    "terrainB": [
      0.07,
      0.09,
      0.14
    ],
    "musicRoot": 146,
    "bonus": 3950
  },
  {
    "title": "Airport Express",
    "mission": "Terminal buildings, hangars and runway lighting at dusk.",
    "env": "airport",
    "music": "skyline",
    "targetDistance": 2280,
    "baseSpeed": 72,
    "maxSpeed": 112,
    "spawnBase": 0.664,
    "pickupRate": 1.4400000000000002,
    "hazardRate": 2.4,
    "curve": 1.8,
    "sky": [
      0.085,
      0.12,
      0.2
    ],
    "fog": [
      0.14,
      0.2,
      0.29
    ],
    "road": [
      0.065,
      0.08,
      0.11
    ],
    "shoulder": [
      0.1,
      0.13,
      0.17
    ],
    "terrainA": [
      0.1,
      0.12,
      0.16
    ],
    "terrainB": [
      0.07,
      0.09,
      0.14
    ],
    "musicRoot": 158,
    "bonus": 4200
  },
  {
    "title": "Grand Prix Skyway",
    "mission": "Bridge pylons, suspension stays and the city skyline.",
    "env": "skyway",
    "music": "midnight",
    "targetDistance": 2400,
    "baseSpeed": 74,
    "maxSpeed": 115,
    "spawnBase": 0.64,
    "pickupRate": 1.4000000000000001,
    "hazardRate": 2.3,
    "curve": 1.85,
    "sky": [
      0.025,
      0.035,
      0.09
    ],
    "fog": [
      0.09,
      0.1,
      0.21
    ],
    "road": [
      0.045,
      0.045,
      0.085
    ],
    "shoulder": [
      0.1,
      0.13,
      0.17
    ],
    "terrainA": [
      0.1,
      0.12,
      0.16
    ],
    "terrainB": [
      0.07,
      0.09,
      0.14
    ],
    "musicRoot": 170,
    "bonus": 4450
  },
 ];
// Each Classic lap closes on the same tangent. Keep the original route IDs for Career.
const circuits = [
  // bends per lap, width, landmark, sky, horizon, ground, ridge, trim
  [6,14,'palms','151438','fd906d','293940','483451','20f0ed'],
  [9,16,'cactus','236990','ffc273','d78742','893e28','ffbb40'],
  [11,17,'metro','080f29','393982','15172f','242143','19eaff'],
  [16,16,'alpine','416197','d0eeff','446452','364964','abedff'],
  [17,18,'jungle','16394b','72a790','234733','164339','d7ed45'],
  [22,18,'final','100f2e','8532af','171332','281754','ff3187'],
  [13,15,'harbour','091f36','336782','142a3a','152745','ffb537'],
  [15,16,'oldtown','503a64','fb9961','5e4140','8d5040','ffd177'],
  [16,16,'factory','20283b','cc6054','3c3339','453746','ff532a'],
  [17,17,'tunnel','080c20','263369','162138','142244','4af3ff'],
  [18,17,'airport','202746','f09777','323844','363352','75ecff'],
  [20,17,'bridge','13193a','825bb0','153342','30214a','ffd249']
];
window.RacerRoutes = Object.freeze([
  ...classicRoutes.map((r,i)=>{
    const [waves,amplitude,landmark,skyHex,horizon,ground,ridge,accent]=circuits[i];
    const targetDistance=r.targetDistance*1.5;
    return {...r,targetDistance,waves,period:targetDistance/(.92*waves),amplitude,
      landmark,skyHex,horizon,ground,ridge,accent,seed:101+i,
      surface:['metro','harbour','tunnel','jungle'].includes(landmark)?'wet':'asphalt'};
  }),
  ...tourRoutes.map(r=>({...r,targetDistance:Math.round(r.targetDistance*1.75)}))
].map(Object.freeze));

})();
