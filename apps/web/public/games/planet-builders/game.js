(async function(){
  'use strict';
  const $=id=>document.getElementById(id),canvas=$('world');
  const {key,sites,fresh}=PlanetCampaign;
  const labels={solar:['North','East'],pump:['Inlet','Cove'],garden:['Meadow','Terrace']};
  let s=fresh(),memory=true,resumed=false,notice,pending=null,busy=false,scouting=false;
  function read(){
    let raw;
    try{raw=localStorage.getItem(key)}catch{memory=false;return}
    const campaign=PlanetCampaign.parse(raw);
    if(campaign){s=campaign;resumed=true}
  }
  function recordChapters(){
    if(!s.done)return;
    try{PlanetCampaign.remember(localStorage,s)}catch{/* The active save takes priority. */}
  }
  function tell(msg){
    clearTimeout(notice);
    $('save').textContent=memory?msg:'Storage blocked • session only';
    if(memory)notice=setTimeout(()=>$('save').textContent='',2200);
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify(s));memory=true}catch{memory=false}
    if(memory)recordChapters();
    tell('Saved on this device');
  }
  read();
  if(resumed)recordChapters();
  const view=await createValley(canvas);
  let sound=null,music=0;
  function tone(pitch,duration=.32,gain=.074,delay=0){
    if(!sound)return;
    const now=sound.currentTime+delay,osc=sound.createOscillator(),vol=sound.createGain();
    osc.frequency.value=pitch;
    vol.gain.setValueAtTime(.0001,now);vol.gain.exponentialRampToValueAtTime(gain,now+duration*.14);
    vol.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(vol).connect(sound.destination);osc.start(now);osc.stop(now+duration);
  }
  $('sound').onclick=()=>{
    if(sound){sound.close();sound=null;clearInterval(music)}
    else{
      sound=new AudioContext();sound.resume();tone(440);
      let i=0;
      const chord=()=>{const f=[146.83,110,130.81,98][i++%4];[1,1.5,2,3,4.5].forEach((n,k)=>tone(f*n,5,.026,k*.36))};
      chord();music=setInterval(chord,4300);
    }
    $('waves').setAttribute('d',sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'m16 10 5 5m0-5-5 5');
    $('sound').setAttribute('aria-pressed',!!sound);
  };
  const dialog=$('sheet');
  function sheet(type){
    const reset=type==='reset',hint=type==='hint';
    $('tag').textContent=hint?'PIP  /  FIELD GUIDE':'1.1  /  FIRST LIGHT';
    $('heading').textContent=hint?'A note from Pip':reset?'Clear this build?':'Mission paused';
    $('message').textContent=hint?(s.zone?'Recover both supply caches. Start with a turbine, then add crew quarters and a relay. Reuse any kit by replacing its building. The light switch changes the view only.':tips[stage()]):reset?'This replaces your First Light save on this device.':'Drag to orbit. Pinch or use + and − to zoom. Tap a marker or use Tab and Enter to act. Ask Pip for a hint. '+(memory?'Completed steps save on this browser.':'Storage unavailable. Keep this tab open.');
    if(s.night.active){
      if(!hint)$('tag').textContent='1.2  /  NIGHT SHIFT';
      if(hint)$('message').textContent='One turbine powers a test circuit. In each hour, add the wind forecast to your battery, then subtract 4 Wh for the habitat. A transmission costs 8 Wh more. Anything above 16 Wh is lost. Send two signals with a quiet hour between them. Use Undo to try a different schedule.';
    }
    if(s.water.active){
      if(!hint)$('tag').textContent='1.3  /  WATERWORKS';
      if(hint)$('message').textContent=s.water.stage<5?'Screen out grit before it clogs the membrane. The membrane removes dissolved salts. Fit two tanks for 28 litres of clean storage.':
        s.water.stage===5?'Viewed from the front, turn the left bend up and right, run the middle pipe across, then bend back up into the tank on the right. Teal means aligned.':
        'Each person needs 1 L per shift. Supply them first and store the rest. Boost twice, with a cooling shift between runs. The pump stops on shift 4. Keep 4 L after shift 5. Undo lets you change an earlier order.';
    }
    if(s.flight.active){
      if(!hint)$('tag').textContent='1.4  /  HOMECOMING';
      if(hint)$('message').textContent='The arrows show the wind on each turn. A dot means calm. Wind and steering each move the ship one lane. Stay within two lanes of centre and finish turns 3 and 6 in the centre. Each gate uses 2 L automatically. Coasting charges 4 Wh, up to 12. Steering uses 4 Wh. Undo restores the previous turn.';
    }
    if(s.bloom.active){
      if(!hint)$('tag').textContent='2.1  /  FIRST BLOOM';
      if(hint)$('message').textContent=s.bloom.stage<4?'Sunbells need 1 L on the ridge, star cuttings 2 L in the grove and tide lilies 3 L at the shore.':s.bloom.stage===4?'Keep one litre at the top. Send five downhill to the grove, then three from there to the shore. Undo reverses one pour.':'The sunwing call is '+callText+'. A wrong note keeps your progress.';
    }
    if(s.reef.active){
      if(!hint)$('tag').textContent='2.2  /  THE LIVING REEF';
      if(hint)$('message').textContent=!LivingReef.flow(s.reef.jets).clear?'Watch the arrow. A pulse sends one unit downstream even when only one remains. From a fresh survey try Pool, Arch, Crest, Pool, Crest, Arch. Undo restores a pulse.':s.reef.beds!==7?'The arch suits a fan, the pool a shelf and the crest branching antlers.':'Select each species, follow the turquoise ring and log the sighting. Surface returns to First Bloom.';
    }
    if(s.passage.active){
      if(!hint)$('tag').textContent='2.3  /  TURTLE PASSAGE';
      else $('message').textContent=!TurtlePassage.pumps(s.passage.taps).built?
        'Work left to right. Set Dune to 2, then Bend to 1, then Cove to 2. A pump turns its own dial and the one to its right. Each wraps from 3 to 0. Reset only clears the pump settings.':
        'The numbers show energy per swim. Rest at steps 2 and 4 to recover up to 3 energy. Between shelters you recover only 1. Try two swims, rest, two swims, rest, then two swims.';
    }
    if(s.lantern.active){
      if(!hint)$('tag').textContent='2.4  /  LANTERN TIDE';
      else $('message').textContent=lanternHint();
    }
    if(s.harbour.active){
      if(!hint)$('tag').textContent=s.aurora.active?'3.4  /  AURORA PASSAGE':s.rail.active?'3.3  /  SKYRAIL CROSSING':s.nursery.active?'3.2  /  WIND NURSERY':'3.1  /  CLOUD HARBOUR';
      else $('message').textContent=s.aurora.active?auroraHint():s.rail.active?railHint():s.nursery.active?nurseryHint():harbourHint();
    }
    if(s.thaw.active){
      if(!hint)$('tag').textContent='4.1  /  FIRST THAW';
      else $('message').textContent=thawHint();
    }
    if(s.bridge.active){
      if(!hint)$('tag').textContent='4.2  /  LANTERN BRIDGE';
      else $('message').textContent=bridgeHint();
    }
    if(s.ridge.active){
      if(!hint)$('tag').textContent='4.3  /  SNOWBREAK RIDGE';
      else $('message').textContent=ridgeHint();
    }
    if(s.convoy.active){
      if(!hint)$('tag').textContent='4.4  /  BEACON RUN';
      else $('message').textContent=convoyHint();
    }
    if(s.summit.active){
      if(!hint)$('tag').textContent='5.4  /  SUMMIT LIFT';
      else $('message').textContent=summitHint();
    }else if(s.foundry.active){
      if(!hint)$('tag').textContent='5.3  /  FOUNDRY LINE';
      else $('message').textContent=foundryHint();
    }else if(s.steam.active){
      if(!hint)$('tag').textContent='5.2  /  STEAMWORKS';
      else $('message').textContent=steamHint();
    }else if(s.springs.active){
      if(!hint)$('tag').textContent='5.1  /  TWIN SPRINGS';
      else $('message').textContent=springsHint();
    }
    if(reset)$('message').textContent='This clears your settlement and all missions in Helios Valley, Living Shores, Sky Islands, Frostline Basin and Ember Isles on this device. Your Passport and chapter awards stay earned.';
    $('resume').textContent=reset?'Keep playing':hint?'Got it':'Resume';
    document.querySelector('.padSetup').hidden=reset||hint;
    $('restartGame').hidden=hint||busy;
    $('restartGame').textContent=reset?'Clear and restart':'Start over';
    $('restartGame').onclick=reset?()=>{dialog.close();s=fresh();pending=null;scouting=false;$('task').hidden=false;view.visit(0);commit()}:()=>sheet('reset');
    if(!dialog.open)dialog.showModal();
    $('resume').focus();
  }
  $('resume').onclick=()=>dialog.close();
  $('pause').onclick=()=>sheet('pause');
  $('pip').onclick=()=>sheet('hint');
  $('dockHelp').onclick=()=>sheet('hint');
  const stage=()=>s.done?6:s.garden?5:s.pump?4:s.solar?3:s.quartz&&s.copper?2:s.quartz||s.copper?1:0;
  const tips=[
    'Look for blue quartz and amber copper beside the rover. Quartz supplies silicon for solar cells. Copper carries current.',
    'Send the rover to the other deposit. You need both minerals before you can build.',
    'The north site sits near the landing craft. The east site puts the array closer to the intake. Tap either site to preview it.',
    'The sun is 30° above the horizon. For direct light, tilt the panel 60° up from horizontal. Watch the power meter.',
    'Both intakes touch the lake. Pick the one closest to the garden site you want. The orange cable carries power.',
    'Choose a garden site. The blue pipe will carry fresh water from the pump once you start the system.',
    'The pump uses 80 watts. Your array supplies 84 watts in direct light. That leaves four watts to spare.'
  ];
  const power=()=>s.solar?Math.round(84*Math.cos((60-s.angle)*Math.PI/180)):0;
  function commit(growing=false){
    pending=null;save();tone(523);tone(784,.32,.052,.105);
    view.show(s,null,growing);hud();
  }
  const anchors=[];
  function action(label,fn){
    const b=document.createElement('button');
    b.textContent=label;b.onclick=fn;$('actions').append(b);return b;
  }
  function marker(label,point,fn,warm=true){
    const b=document.createElement('button');
    b.textContent=label;b.className='pin'+(warm?' warm':'');b.onclick=fn;
    $('pins').append(b);anchors.push([b,point]);
  }
  // A v1 garden is already a working power station. Add districts without
  // altering its layout, tilt or inventory when loading a pre-expansion save.
  const names=['Landing','Wind Ridge','South Basin','Valley map'];
  const machines={wind:['Turbine',12,'A wind turbine supplies 12 W around the clock.'],hab:['Habitat',-4,'Crew quarters house four settlers and use 4 W.'],relay:['Relay',-8,'A tracking dish links the settlement to orbit and uses 8 W.']};
  const surplus=()=>s.lots.reduce((w,k)=>w+(machines[k]?.[1]||0),4);
  const kits=()=>3*s.salvage.filter(Boolean).length-s.lots.filter(Boolean).length;
  function nav(){
    document.querySelector('main').classList.toggle('night',s.night.active);
    const flight=s.flight.active,shore=s.bloom.active||s.reef.active||s.passage.active||s.lantern.active||s.harbour.active;
    document.querySelector('main').classList.toggle('harbour',s.harbour.active);
    document.querySelector('main').classList.toggle('diving',s.reef.active||s.passage.active||s.lantern.active);
    document.querySelector('main').classList.toggle('lantern',s.lantern.active);
    document.querySelector('main').classList.toggle('passage',s.passage.active);
    document.querySelector('main').classList.toggle('shore',shore);
    document.querySelector('#brand small').textContent=s.springs.active?'05  /  EMBER ISLES':s.thaw.active?'04  /  FROSTLINE BASIN':s.harbour.active?'03  /  SKY ISLANDS':shore?'02  /  LIVING SHORES':'01  /  HELIOS VALLEY';
    $('forecast').setAttribute('aria-label',s.water.active?'Shift demand':flight?'Wind forecast':'Hourly wind forecast');
    document.querySelector('main').classList.toggle('water',s.water.active||flight);
    document.querySelector('main').classList.toggle('flight',flight);
    $('dockHelp').hidden=!s.water.active&&!flight&&!shore;
    const mission=s.summit.active?'Summit Lift':s.foundry.active?'Foundry Line':s.steam.active?'Steamworks':s.springs.active?'Twin Springs':s.convoy.active?'Beacon Run':s.ridge.active?'Snowbreak Ridge':s.bridge.active?'Lantern Bridge':s.thaw.active?'First Thaw':s.aurora.active?'Aurora Passage':s.rail.active?'Skyrail Crossing':s.nursery.active?'Wind Nursery':s.harbour.active?'Cloud Harbour':s.lantern.active?'Lantern Tide':s.passage.active?'Turtle Passage':s.reef.active?'The Living Reef':shore?'First Bloom':flight?'Homecoming':'Waterworks';
    $('dockHelp').title=mission+' guide';
    $('dockHelp').setAttribute('aria-label','Ask Pip about '+mission);
    $('zones').hidden=!s.done||scouting||s.night.active||s.water.active||flight||shore;
    $('twilight').hidden=s.night.active||flight&&s.flight.stage<4;
    for(const [i,b] of [...$('zones').children].entries()){
      b.disabled=busy;
      b.setAttribute('aria-pressed',i===s.zone);
    }
    $('inventory').classList.toggle('expanded',s.done);
    $('ore').hidden=s.done;$('ore2').hidden=s.done;
    $('stats').hidden=!s.done;
    // Camera and lighting controls can refresh navigation in the middle of
    // a shift. Leave the mission's battery or tank readout intact.
    if(s.done&&!s.night.active&&!s.water.active&&!flight&&!shore){
      $('stats').textContent=kits()+' kits  ·  '+s.lots.filter(k=>k==='hab').length*4+(s.water.crew?' beds':' crew');
      $('watts').textContent='+'+surplus()+' W';
    }
    $('twilight').setAttribute('aria-pressed',!!s.dusk);
    view.lighting(flight&&s.flight.stage<4?s.flight.stage===1:s.night.active?!s.night.site:!!s.dusk);
  }
  function travel(i,onArrival){
    if(busy||!s.done)return;
    view.show(s);pending=null;
    const arrive=()=>{busy=false;s.zone=i;onArrival?.();save();view.show(s);hud()};
    if(i===s.zone&&onArrival){view.reset();arrive();return}
    if(i===s.zone){view.reset();hud();return}
    busy=true;clear();nav();
    $('title').textContent='To '+names[i];$('copy').textContent='Pip is scouting the route.';
    view.visit(i,arrive);
  }
  for(const [i,name] of names.entries()){
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>travel(i);$('zones').append(b);
  }
  $('twilight').onclick=()=>{s.dusk=!s.dusk;save();nav()};
  function clear(){
    $('forecast').hidden=true;
    $('pins').replaceChildren();$('actions').replaceChildren();anchors.length=0;
  }
  let reefSite=-1,observing=-1,visitors=false;
  function dive(){
    travel(0,()=>{
      s.bloom.active=false;s.passage.active=false;s.reef.active=true;
      reefSite=observing=-1;visitors=false;echo=null;tone(330,.59);
    });
  }
  function enterPassage(){
    if(!TurtlePassage.ready(s))return;
    travel(0,()=>{s.reef.active=false;s.lantern.active=false;s.passage.active=true;tone(392,.66)});
  }
  function enterLantern(){
    if(!LanternTide.ready(s))return;
    travel(0,()=>{
      s.passage.active=false;s.harbour.active=false;s.lantern.active=true;
      tone(587,.75);tone(880,.66,.04,.22);
    });
  }
  function enterHarbour(){
    if(!CloudHarbour.ready(s))return;
    travel(0,()=>{s.lantern.active=false;s.harbour.active=true;tone(587,.78)});
  }
  function harbourHint(){
    const h=s.harbour,lift=CloudHarbour.lift(h.cells),route=CloudHarbour.trip(h.legs);
    if(!h.started)return 'The Shore Compass found a broken beacon. Fly the Skylark to three islands to gather its parts. A working beacon guides sky whales home.';
    if(!lift.full){
      if(lift.stuck)return 'There is no one-unit cell. Undo the last cell, then split the gap into twos and threes.';
      return 'Fill the front first, then the rear. Try a +'+(lift.left%2?3:2)+' cell next. Leave no gap of one.';
    }
    if(!route.done){
      const path=CloudHarbour.guide(h.legs);
      return path?'Fly to '+CloudHarbour.names[path[0]]+' next. Pine and Falls fit together. A tailwind makes Pine to Falls cost only 1. Take Ember alone. Returning to Dock unloads automatically.':
        'You cannot finish on this charge. Undo a flight or retry the route. Fly from Pine to Falls before unloading, and make a separate return trip to Ember.';
    }
    return ['The frame anchors the beacon. Install it first.','Fit the lens before sealing the roof.','The crown keeps the wind out. Attach it to light the beacon.','Follow a whale, then use the crosshair to return.'][h.built];
  }
  const pairName=i=>WindNursery.pairs[i].map(k=>k+1).join(' + ');
  function nurseryHint(){
    const {started,sails,orders}=s.nursery;
    if(!started)return 'The three towers take turns sending warm air to the deck. Fit the sails first, then warm the three eggs until they hatch.';
    if(sails.length<3){
      const w=WindNursery.wind[sails.length];
      return 'Each section catches the same wind. At '+WindNursery.names[sails.length]+', '+w+' × '+6/w+' makes 6. Fit sail '+6/w+'.';
    }
    const route=WindNursery.advice(orders);
    if(route===null)return 'The remaining gusts cannot fill every nest from here. Undo the last gust, then check with me again.';
    if(!route)return 'Follow a ray or explore the sanctuary. Use the crosshair to return to the deck.';
    return 'Try nests '+pairName(route[0])+' next. Both get the full gust. A pair needs one turn to cool and no nest can exceed its goal. The winds blow 1, 2, 1, 1, 2, 1.';
  }
  function summitHint(){
    const f=s.summit,p=SummitLift.read(f.moves);
    if(p.done)return 'The counterweight falls when the lift rises. The gears send power in opposite directions. Try Summit view to see the drive and beacon.';
    if(!f.started)return 'Use Sun to climb one notch and gain two steam. Reef climbs two for one steam. Flame climbs three for two steam. Each gear rests for one shift.';
    if(p.fault)return 'Undo the last shift or retry this leg from its dock. Steam must stay between 0 and 6. Cross red vents without landing on them.';
    if(p.ready)return 'Dock now to unload and save this delivery. The next tank is already filled.';
    const path=SummitLift.hint(f.moves);
    if(!path)return 'No safe route remains. Undo one shift and ask again. A retry keeps every cargo already delivered.';
    const o=p.options.find(v=>v.gear.key===path[0]);
    return 'Try '+o.gear.name+' to reach '+o.height+' with '+o.steam+' steam. Land exactly at '+p.stop.at+' with at least '+p.stop.min+' steam for braking. Jump over any red vents.';
  }
  function summitMission(row,title){
    const f=s.summit,p=SummitLift.read(f.moves),d=p.stop;
    function move(next){
      const after=SummitLift.read(next);
      if(!after)return;
      f.started=true;f.moves=next;
      if(after.done&&(!f.best||next.length<f.best.length))f.best=next;
      commit();
      if(after.fault)tone(87,.64,.07,.12);
      else if(after.stage>p.stage){
        [165,247,330,494,659,831,988,1318].slice(0,after.done?8:3).forEach((hz,i)=>tone(hz,.87,.047,.1+i*.152));
      }else if(after.height>p.height)tone(124+after.height*12,.54,.051,.14);
    }
    $('step').firstElementChild.textContent='5.4  /  SUMMIT LIFT';
    $('tracks').innerHTML=SummitLift.stops.map((_,i)=>'<i class="'+(i<p.stage?'lit':'')+'"></i>').join('');
    $('stats').textContent='Cargo';$('watts').textContent=p.stage+' / 3';
    if(!f.started){
      title('Summit Lift','Take water, seeds and a beacon up the island lift. Land exactly at each dock. Gears rest for one turn. Keep steam between 0 and 6.');
      action('Load water',()=>move(''));
    }else if(p.done){
      const best=SummitLift.read(f.best);
      title('Ember Isles complete','The summit beacon is lit. You earned Liftmaster in '+p.shifts+' shifts. '+(best.star?'Ten-shift star earned!':'Best run · '+best.shifts+' shifts. Try for 10.'));
      for(const [label,mode] of [['Summit view','summit'],['Lift car','ride'],['Full tower','overview']])
        action(label,()=>{scouting=true;$('task').hidden=true;view.springs.look(mode);tell('Use the crosshair to return')});
      action('Replay lift',()=>move(''));
    }else{
      row('Lift and landing requirements',[['Height',p.height+' / '+d.at,p.ready],['Steam',p.steam+' / 6',p.steam>=d.min],['Brake','≥ '+d.min,p.ready]]);
      if(p.ready){
        title(d.name+' at dock '+d.at,'Brake pressure is good. Unload the '+d.name.toLowerCase()+(p.stage===2?' to light the summit.':' to lock in this delivery and refill.'));
        action('Unload '+d.name.toLowerCase(),()=>move(f.moves+'D'));
      }else if(p.fault){
        const why={'Past dock':'The car would pass the dock. Use a smaller rise.','No steam':'The drive needs more steam. Sun restores two.','Overpressure':'The tank would exceed 6 steam. Spend steam first.','Hot vent':'A steam jet blocks this notch. Leap over it.','Brake locked':'Too little steam to brake. Approach with more in the tank.'};
        title(p.fault,why[p.fault]+' The safety catch held.');
        action('Retry leg',()=>move(f.moves.slice(0,p.checkpoint)));
      }else{
        title(d.name+' · dock '+d.at,(d.vents.length?'Skip '+d.vents.join(' and ')+'. ':'')+'Reach '+d.at+' with '+d.min+'+ steam. Sun adds 2 steam, Reef costs 1, Flame costs 2.');
        for(const o of p.options){
          const g=o.gear,b=action(g.name+' +'+g.rise,()=>move(f.moves+g.key));
          b.disabled=p.last===g.key;
          b.title=b.disabled?'Cooling for one turn':o.fault||'Height '+o.height+', steam '+o.steam;
          if(o.fault&&!b.disabled)b.classList.add('tooHot');
        }
      }
      action('Undo',()=>move(f.moves.slice(0,-1))).disabled=f.moves.length===p.checkpoint;
    }
    action('Foundry',()=>travel(0,()=>{f.active=false}));
  }

  function foundryHint(){
    const {moves,started}=s.foundry,p=FoundryLine.read(moves);
    if(!started)return 'The presses work together. Choose a press to add 2 heat there and 1 at the next press in the loop. The third cools by 1, down to zero. Match all three targets at once.';
    if(p.done)return 'The three gears mesh. Each reverses the direction of its neighbour. Use Gear train to inspect the teeth up close.';
    if(p.match)return 'All three billets are at their target heat. Forge the '+p.recipe.name+' gear now. The shaft holds each finished gear.';
    const path=FoundryLine.hint(moves);
    if(!path)return 'This batch cannot reach the targets with the steam left. Undo one stroke and ask again. A retry only resets this gear.';
    const result=p.previews[FoundryLine.letters.indexOf(path[0])];
    return 'Try press '+path[0]+'. Heat will be '+result.join(' · ')+'. The selected press gains 2, the next gains 1 and the third cools by 1. Watch the flow direction. Heat above 6 trips the press.';
  }
  function foundryMission(row,title){
    const f=s.foundry,{moves}=f,p=FoundryLine.read(moves);
    const {recipe,gear,turn,heat}=p;
    function play(next){
      const after=FoundryLine.read(next);
      if(!after)return;
      f.started=true;f.moves=next;commit();
      if(after.failed)tone(98,.67,.05,.17);
      else if(after.gear>gear){
        [131,196,330,392,494,659].slice(0,after.done?6:3).forEach((hz,i)=>tone(hz,.82,.052,.12*i));
      }else if(next.length>moves.length)tone(130+37*after.heat[FoundryLine.letters.indexOf(next.at(-1))],.37,.05,.12);
    }
    $('step').firstElementChild.textContent='5.3  /  FOUNDRY LINE';
    $('tracks').innerHTML=FoundryLine.recipes.map((_,i)=>'<i class="'+(i<gear?'lit':'')+'"></i>').join('');
    $('stats').textContent='Gears';$('watts').textContent=gear+' / 3';
    if(!f.started){
      title('Foundry Line','Forge three gears for the island lift. Match each heat reading to its target. The buttons preview all three readings after a stroke.');
      action('Fire up',()=>play(''));
    }else if(p.done){
      title('Lift drive ready','You earned Gearsmith. '+(p.perfect?'Efficiency star! You used just 15 strokes. ':'All three gears are turning. ')+'The lift now has a working drive.');
      action('Summit Lift',()=>travel(0,()=>{s.summit.active=true}));
      for(const [label,mode] of [['Gear train','gears'],['Follow drone','drone'],['Explore','wide']])
        action(label,()=>{scouting=true;$('task').hidden=true;view.springs.look(mode);tell('Use the crosshair to return')});
    }else{
      row('Heat and target for each press',heat.map((h,i)=>['Press '+FoundryLine.letters[i],h+' / '+recipe.target[i],h===recipe.target[i]]));
      if(p.failed){
        title(p.failed,p.failed==='Overheated'?'A press crossed 6 heat. Undo the last stroke or retry this gear.':'Out of steam. Undo a stroke or retry this gear. Your finished gears stay on the rack.');
        action('Retry gear',()=>play(moves.slice(0,-turn)));
      }else if(p.match){
        title(recipe.name+' ready','All three targets match. Forge the gear to lock it onto the drive shaft.');
        action('Forge '+recipe.name,()=>play(moves+'F'));
      }else{
        const loop=p.step===1?'A → B → C → A':'A → C → B → A';
        const left=recipe.limit-turn;
        title(recipe.name+' · '+left+(left===1?' stroke left':' strokes left'),
          (gear===2?'Flow flips. ':'')+loop+'. Chosen press +2, next +1, third −1. Match all targets. Max 6.');
        p.previews.forEach((values,i)=>{
          const letter=FoundryLine.letters[i];
          const b=action(letter+' → '+values.join('·'),()=>play(moves+letter));
          b.title='Press '+letter+' gives '+values.join(', ');
          if(values.some(v=>v>6))b.classList.add('tooHot');
        });
      }
      action('Undo',()=>play(moves.slice(0,-1))).disabled=!turn;
    }
    action('Steamworks',()=>travel(0,()=>{f.active=false}));
  }

  const steamKeys={W:'West −4',S:'Split −2/−2',E:'East −4'};
  function steamHint(){
    const {moves,started}=s.steam,p=Steamworks.read(moves);
    if(!started)return 'The coolant now runs below deck. Each eruption sends steam to two drums. Open one valve per surge. Settle both gauges at 4 after eight surges.';
    if(p.done)return 'The flywheel stores energy between surges. Inspect the gears or follow one of the two inspection drones. Use the crosshair to return.';
    const path=Steamworks.hint(moves);
    if(!path)return 'There is no balanced finish from here. Undo a surge and ask again. A valve needs one turn to cool.';
    const [w,e]=Steamworks.read(moves+path[0]).pressure;
    return 'Try '+steamKeys[path[0]]+'. West will read '+w+' and east '+e+'. Add the surge first, then subtract 4 on one side or 2 on both. The last valve needs a turn to cool.';
  }
  function steamMission(row,title){
    const v=s.steam,{moves}=v,n=moves.length,p=Steamworks.read(moves),[w,e]=p.pressure;
    const {surges}=Steamworks,stopped=p.trip||p.miss;
    function play(next){
      const after=Steamworks.read(next);
      if(!after)return;
      v.started=true;v.moves=next;commit();
      if(after.done)[196,247,294,392,494,587,784].forEach((hz,i)=>tone(hz,1.3,.041,.15*i));
      else if(after.trip||after.miss)tone(98,.72,.06,.17);
      else if(next.length>n)tone(220+after.pressure[0]*33,.5,.04,.18);
    }
    $('step').firstElementChild.textContent='5.2  /  STEAMWORKS';
    $('tracks').innerHTML=surges.map((_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('');
    $('stats').textContent='Surges';$('watts').textContent=n+' / 8';
    if(!v.started){
      title('Steamworks','Twin Springs is surging. Keep both gauges between 1 and 7 for eight surges. Finish at 4 each to power the foundry.');
      action('Start shift',()=>play(''));
    }else if(p.done){
      title('Foundry online','You earned Steamkeeper. '+(p.peak<=1?'Precision star! Both gauges stayed between 3 and 5.':'Both gauges are steady at 4. The island can now forge parts.'));
      action('Foundry Line',()=>travel(0,()=>{s.foundry.active=true}));
      for(const [name,mode] of [['Flywheel','wheel'],['Follow drone','drone'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.springs.look(mode);tell('Use the crosshair to return')});
    }else if(stopped){
      title(p.trip?'Safety cutoff':'Final imbalance',p.trip?'West hit '+w+' and east hit '+e+'. Stay within 1–7 after venting. Undo to try a different valve.':'West ended at '+w+' and east at '+e+'. Both must finish at 4. Undo or retry the shift.');
      action('Undo',()=>play(moves.slice(0,-1)));action('Retry',()=>play(''));
    }else{
      const [a,b]=surges[n],look=surges[n+1];
      title('Surge '+(n+1)+' / 8',n===0?'Add the surge, then vent one side or split. Keep both at 1–7. Each valve cools for one turn.':
        'After venting, stay at 1–7. Finish at 4 each. '+({W:'West',E:'East',S:'Split'})[p.last]+' is cooling.');
      row('Pressure plus this surge and next forecast',[
        ['West',w+' + '+a,'lit'],['East',e+' + '+b,'lit'],
        look?['Next W/E','+'+look[0]+' / +'+look[1]]:['Goal','4 / 4']]);
      for(const k of Object.keys(steamKeys))action(steamKeys[k],()=>play(moves+k)).disabled=!p.next.includes(k);
      action('Undo',()=>play(moves.slice(0,-1))).disabled=!n;
    }
    action('Twin Springs',()=>travel(0,()=>{v.active=false}));
  }


  function springsHint(){
    const {layout,taps,online}=s.springs,{capacity,hint,read}=TwinSprings;
    if(layout.length<3)return 'Build the tanks in any order. The 8 L tank starts full. Use the small tank as a measuring cup. Each pour runs until the source empties or the other tank fills.';
    const p=read(layout,taps),route=hint(layout,taps);
    if(online)return 'Heat from the volcano makes steam spin both turbines. Your coolant stays in a separate loop and carries heat away.';
    if(p.ready)return 'Both loops have four litres. Start the turbines to generate power.';
    if(!route)return 'Undo until a route fits your remaining charge, or refill to get ten fresh pours. Keep your tank layout.';
    const from=p.from??Number(route[0]),to=Number(route[p.from===null?1:0]);
    return 'Pour from '+capacity[from]+' L into '+capacity[to]+' L. That moves '+Math.min(p.water[from],capacity[to]-p.water[to])+' L. You can finish in '+Math.ceil(route.length/2)+' more pour'+(route.length>2?'s':'')+'.';
  }
  function springsMission(row,title){
    const v=s.springs,{layout,taps,online}=v,{capacity,limit,read}=TwinSprings;
    const p=read(layout,taps),left=limit-p.used;
    function change(fields){
      Object.assign(v,fields);commit();
      if(fields.online)[196,294,392,494,587,784].forEach((hz,i)=>tone(hz,1.38,.043,i*.17));
      else if(fields.taps&&fields.taps.length>taps.length&&p.from!==null){
        tone(330,.44,.036,.18);tone(494,.55,.034,.46);
      }
    }
    function undo(){
      if(taps)change({taps:taps.slice(0,p.from===null?-2:-1)});
      else change({layout:layout.slice(0,-1)});
    }
    $('step').firstElementChild.textContent='5.1  /  TWIN SPRINGS';
    const step=online?5:p.ready?4:layout.length;
    $('tracks').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<step?'lit':'')+'"></i>').join('');
    $('stats').textContent=online?'Turbines':layout.length<3?'Tanks':'Pours left';
    $('watts').textContent=online?'2 / 2':layout.length<3?layout.length+' / 3':left+' / 10';
    if(!v.started){
      title('Twin Springs','The beacon found a volcanic island. Build a cooling loop to start two steam turbines. Each needs exactly 4 L of coolant.');
      action('Build station',()=>change({started:true}));
    }else if(layout.length<3){
      title('Fit the '+['west','centre','east'][layout.length]+' tank','Choose any order. The 8 L tank starts full. The other two start empty. Use all three to split the coolant.');
      capacity.forEach((c,i)=>action(c+' L',()=>change({layout:layout+i})).disabled=layout.includes(String(i)));
      action('Undo',undo).disabled=!layout;
    }else{
      row('Coolant by tank, west to east',[...layout].map((k,i)=>[['West','Centre','East'][i],p.water[k]+' / '+capacity[k]+' L',p.from===Number(k)]));
      if(online){
        title('Twin Springs online',(p.used===7?'Perfect split · 7 pours. ':'Balanced in '+p.used+' pours. ')+'You earned Steamwright. Both turbines are powering the island.');
        action('Steamworks',()=>travel(0,()=>{s.steam.active=true}));
        for(const [label,mode] of [['Turbines','fans'],['Follow skimmer','bird'],['Explore','wide']])
          action(label,()=>{scouting=true;$('task').hidden=true;view.springs.look(mode);tell('Use the crosshair to return')});
      }else if(p.ready){
        title('Two equal loops','Each turbine now has 4 L of coolant. The small tank is empty. Start the station to earn Steamwright.');
        action('Start turbines',()=>change({online:true}));action('Undo',undo);
      }else if(p.empty){
        title('Pump out of charge','All ten pours used. Undo a transfer or refill the 8 L tank to try again with this layout.');
        action('Refill',()=>change({taps:''}));action('Undo',undo);
      }else{
        title(p.from===null?'Choose a source':'From '+capacity[p.from]+' L · choose target',
          p.from===null?'Leave 4 L in each large tank. Pour until the source empties or the target fills. '+(p.used?'Last pour moved '+p.litres+' L.':'You have ten pours.'):
          'Which tank should receive the coolant? Aim for 4 L in the 8 L and 5 L tanks.');
        for(const k of layout)action(capacity[k]+' L',()=>change({taps:taps+k})).disabled=!p.next.includes(k);
        action(p.from===null?'Undo':'Cancel',undo);
      }
    }
    action('Beacon Run',()=>travel(0,()=>{v.active=false}));
  }

  function convoyHint(){
    const {cells,moves}=s.convoy,{names,hint,pack}=BeaconRun;
    const plan=hint(cells,moves);
    if(plan===null)return 'Undo until Pip finds a route. Try a different pair or move the coldest snowcat before a cold front.';
    if(!plan)return 'The beacon is lit. Select Beacon view to see its rotating lens, or watch the herd on the shore.';
    if(!pack(cells).ready)return 'Load cell '+plan[0]+' next. Use each number once. Make 6, 7 and 8 with two cells each. The larger number in each pair sets starting heat.';
    return 'Move '+names[plan[0]]+' next. Each needs three moves. A move adds 2 heat up to 6. Waiting costs 1, or 3 on turns 3 and 7. Keep heat above zero. Parked vehicles stay warm.';
  }
  function convoyMission(row,title){
    const v=s.convoy,{pack,drive,targets,names}=BeaconRun;
    const {cells,moves}=v,load=pack(cells),d=drive(cells,moves);
    const change=(patch)=>{
      Object.assign(v,patch);commit();
      if(d&&v.moves.length>moves.length){
        const i=Number(v.moves.at(-1));
        tone([294,370,440][i],.48,.037,.16);
        if(d.legs[i]===2)tone(880,.61,.04,.49);
        if(drive(v.cells,v.moves).done)
          [294,370,440,587,740,880,1175].forEach((hz,k)=>tone(hz,1.38,.048,1.18+k*.19));
      }
    };
    $('step').firstElementChild.textContent='4.4  /  BEACON RUN';
    $('tracks').innerHTML=Array.from({length:d?9:6},(_,i)=>'<i class="'+(i<(d?moves.length:cells.length)?'lit':'')+'"></i>').join('');
    $('stats').textContent=d?'Arrived':'Cells';
    $('watts').textContent=d?d.legs.filter(n=>n===3).length+' / 3':cells.length+' / 6';
    if(!v.started){
      title('Beacon Run','With the roads clear, deliver six heat cells across the lake. All three snowcats must reach the beacon before their engines freeze.');
      action('Load convoy',()=>change({started:true}));
    }else if(!d){
      const lane=load.failed?(cells.length>>1)-1:cells.length>>1;
      title(load.failed?'Load mismatch':'Load '+names[lane]+' · '+targets[lane],
        load.failed?names[lane]+' needs '+targets[lane]+'. Undo the last cell or repack all three sleds.':
        'Use two cells per sled. Match each total exactly. The larger cell sets starting heat.');
      row('Cell totals and target',names.map((n,i)=>[n,load.sums[i]+' / '+targets[i],i===lane]));
      if(load.failed)action('Repack',()=>change({cells:''}));
      else for(const k of '123456')action('Cell '+k,()=>change({cells:cells+k})).disabled=cells.includes(k);
      action('Undo',()=>change({cells:cells.slice(0,-1)})).disabled=!cells;
    }else if(view.frost.convoy.moving){
      const k=moves.at(-1);
      title(names[k]+' · '+d.legs[k]+' / 3',d.legs[k]===3?'Sled delivered. The beacon takes its heat cells.':'The engine warms up as the tracks grip the deck.');
      action('Skip animation',()=>{view.frost.convoy.skip();hud()});
      return;
    }else if(d.done){
      title('Frostline Basin complete','Keeper of the North earned. The beacon shines across the lake. All six cells arrived and the winter road is open.');
      action('Twin Springs',()=>travel(0,()=>{s.springs.active=true}));
      for(const [name,mode] of [['Beacon view','tower'],['Watch herd','watch'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.frost.look(mode);tell('Use the crosshair to return')});
    }else{
      const frozen=d.frozen>=0;
      title(frozen?'Engine frozen':'Turn '+(moves.length+1)+' / 9 · Wait −'+d.loss,
        frozen?names[d.frozen]+' ran out of heat. Undo a move or restart with your cargo intact.':
        'Move three times each. Moving adds 2 heat (max 6). Waiting costs 1, or 3 on turns 3 and 7. Stay above 0.');
      row('Heat and distance',names.map((n,i)=>[n,d.legs[i]===3?'Safe':Math.max(0,d.heat[i])+' heat · '+d.legs[i]+'/3',d.legs[i]<3&&d.heat[i]<=d.loss]));
      if(frozen)action('Restart run',()=>change({moves:''}));
      else names.forEach((name,i)=>action(name,()=>change({moves:moves+i})).disabled=d.legs[i]===3);
      action('Undo',()=>change(moves?{moves:moves.slice(0,-1)}:{cells:cells.slice(0,-1)}));
    }
    action('Snowbreak Ridge',()=>travel(0,()=>{v.active=false}));
  }
  function ridgeHint(){
    const {fence,runs}=s.ridge,{path,names,weather,storm}=Snowbreak;
    if(!fence)return 'All three sites can work. Try the centre first. The fence catches 1 unit whenever 2 or more fall on its road.';
    const plan=path(fence,runs);
    if(plan===null)return 'Undo until you can finish. You cannot jump from west to east in one shift. Plan a stop in the centre first.';
    if(!plan)return 'The ridge is clear. The lodge can receive the winter supplies.';
    const rest=storm.slice(runs.length+1).map((_,i)=>weather(fence,runs.length+i+1).join(' / '));
    return 'Plough '+names[plan[0]]+' next. Each pass removes up to 3 after snowfall. '+
      (rest.length?'Later snowfall after the fence (west / centre / east) by shift: '+rest.join(' · ')+'.':'Finish with at most 2 on each road.');
  }
  function ridgeMission(row,title){
    const v=s.ridge,{names,read,storm}=Snowbreak;
    const d=read(v.fence,v.runs),i=v.runs.length;
    const update=patch=>{
      Object.assign(v,patch);commit();
      if(read(v.fence,v.runs).done)[330,440,554,659,880].forEach((hz,j)=>tone(hz,.9,.045,.24+j*.18));
    };
    $('step').firstElementChild.textContent='4.3  /  SNOWBREAK RIDGE';
    $('tracks').innerHTML=Array.from({length:8},(_,j)=>'<i class="'+(j<i+Number(!!v.fence)?'lit':'')+'"></i>').join('');
    $('stats').textContent=v.fence?'Fence':'Storm';
    $('watts').textContent=v.fence?names[v.fence]:'7 shifts';
    if(!v.started){
      title('Snowbreak Ridge','The herd is home, but snow threatens the supply roads. Build one windbreak and plough three roads over seven shifts.');
      action('Survey ridge',()=>update({started:true}));
    }else if(!v.fence){
      title('Build a windbreak','Pick one road. The fence catches 1 whenever 2 or more fall there. The forecast shows all seven shifts.');
      row('Snowfall by shift',names.map((name,j)=>[name,storm.map(w=>w[j]).join(' ')]));
      names.forEach((name,j)=>action(name,()=>update({fence:String(j)})));
    }else if(view.frost.ridge.moving){
      title('Clearing '+names[d.at], 'Shift '+i+' of 7. The blade removes up to 3 after snowfall.');
      action('Skip animation',()=>{view.frost.ridge.skip();hud()});
      return;
    }else if(d.done){
      title('Snowbreak Ridge complete','All three roads are clear for the supply convoy. Deliver six heat cells to the lake beacon.');
      action('Beacon Run',()=>travel(0,()=>{s.convoy.active=true}));
      for(const [name,mode] of [['Watch herd','watch'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.frost.look(mode);tell('Use the crosshair to return')});
    }else{
      if(d.failed){
        title(d.depth.some(x=>x>4)?'Road buried':'Convoy delayed','Keep each road at 4 or less after a pass. Finish at 2 or less. Undo a move or try a new fence.');
        row('Final depths',names.map((name,j)=>[name,d.depth[j],d.depth[j]>(d.last?2:4)]));
        action('Rebuild',()=>update({runs:'',fence:''}));
      }else{
        title('Shift '+(i+1)+' / 7 · '+names[d.at],i===6?'Last pass! Clear 3 from one road after snowfall. All three must finish at 2 or less.':
          'Depth + snow. Plough up to 3 here or next door. Keep each road at 4 or less. Finish at 2 or less.');
        row('Depth plus snowfall after windbreak',names.map((name,j)=>[name,d.depth[j]+' + '+d.snow[j]+' = '+d.load[j],j===d.at]));
        names.forEach((name,j)=>action(name,()=>update({runs:v.runs+j})).disabled=!d.next.includes(String(j)));
      }
      action('Undo',()=>update(i?{runs:v.runs.slice(0,-1)}:{fence:''}));
    }
    action('Lantern Bridge',()=>travel(0,()=>{v.active=false}));
  }
  function bridgeHint(){
    const {spans,trips,started}=s.bridge,{build,cross,hint,kits,names}=LanternBridge;
    if(!started)return 'Build from west to east. Save enough metal for an arch in the middle. Its wide base braces both neighbouring spans.';
    const laying=!build(spans).done,path=laying?hint(spans,build):hint(trips,cross);
    if(path===null)return laying?'Undo until you can place a centre arch. Planks on both sides will then carry 3.':
      'Undo the last choice or relight the lantern. The two fastest harts can take turns bringing the light back.';
    if(laying)return 'Choose '+kits[path[0]]+' next. Plank, Truss and Arch carry 2, 3 and 4. Each arch adds 1 to its neighbours. Meet all three loads with just 3 metal.';
    if(!path)return 'The four travellers have reached the lodge. Watch the herd or use Explore to orbit the gorge.';
    return 'Choose '+names[path[0]]+' next. Two go east at the slower pace. One carries the light back. Let the slowest harts travel together. No charge drains while you think.';
  }
  function bridgeMission(row,title){
    const v=s.bridge,{build,cross,kits,cost,sites,loads,names,times}=LanternBridge;
    const b=build(v.spans),p=cross(v.trips),n=v.spans.length;
    function update(key,value){
      v[key]=value;commit();
      if(key==='trips'&&cross(value).done)[330,494,554,659,830,988].forEach((hz,j)=>tone(hz,1,.052,.18+j*.17));
    }
    $('step').firstElementChild.textContent='4.2  /  LANTERN BRIDGE';
    const journeys=Math.floor(v.trips.length/3)*2+Number(v.trips.length%3===2);
    $('tracks').innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i<n+journeys?'lit':'')+'"></i>').join('');
    $('stats').textContent=b.done?p.east.length+'/4 east':'Metal';
    $('watts').textContent=b.done?p.done?'Safe':p.charge+' light':b.left+' / 3';
    if(!v.started){
      title('Lantern Bridge','Meltwater swept away the crossing. Build three spans, then guide four star harts to the lodge with a single lantern.');
      action('Start bridge',()=>update('started',true));
    }else if(!b.done){
      const stuck=n===3;
      title(stuck?'Load test failed':sites[n]+' span',stuck?
        sites[b.weak]+' needs '+loads[b.weak]+'. Brace it with an arch next door or choose a stronger span.':
        'Match each load. Plank holds 2, truss 3, arch 4. An arch adds 1 next door. Buttons show metal cost.');
      row('Strength and required load',sites.map((name,j)=>[name,(b.strength[j]||'–')+' / '+loads[j],j===(stuck?b.weak:n)]));
      if(stuck)action('Rebuild',()=>update('spans',''));
      else for(const [k,name] of Object.entries(kits)){
        const btn=action(name+' · '+cost[k],()=>update('spans',v.spans+k));
        btn.disabled=!b.next.includes(k);
      }
      action('Undo',()=>update('spans',v.spans.slice(0,-1))).disabled=!n;
    }else if(view.frost.bridge.moving){
      const party=[...p.last].map(k=>names[k]).join(' and ');
      title(p.last.length===1?'Heading west':'Heading east',party+' '+(p.last.length===1?'brings the lantern back.':'follow the lantern across.'));
      action('Skip animation',()=>{view.frost.bridge.skip();hud()});
      return;
    }else if(p.done){
      title('Lantern Bridge complete','All four harts are safe on the east bank. Head up to Snowbreak Ridge to keep the supply roads open.');
      action('Snowbreak Ridge',()=>travel(0,()=>{s.ridge.active=true}));
      for(const [name,mode] of [['Watch herd','watch'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.frost.look(mode);tell('Use the crosshair to return')});
    }else{
      const stuck=!p.next.length;
      title(stuck?'Lantern too dim':p.returning?'Bring back the light':p.first?'Choose a companion':'Light the crossing',
        stuck?'You need more light for the next trip. Relight to start the crossing again with the bridge intact.':
        p.returning?'Send one hart west with the lantern. The number is the light it uses.':
        p.first?names[p.first]+' is ready. Choose a second hart. Pay only the higher number.':
        'Send two east, then one back. A pair uses the higher number. Get all four across with 15 light.');
      row('Crossing status',[['West',String(4-p.east.length)],['Light',String(p.charge),true],['East',String(p.east.length)]]);
      if(stuck)action('Relight',()=>update('trips',''));
      else for(const k of p.here)action(names[k]+' · '+times[k],()=>update('trips',v.trips+k)).disabled=!p.next.includes(k);
      action('Undo',()=>update('trips',v.trips.slice(0,-1))).disabled=!v.trips;
    }
    action('First Thaw',()=>travel(0,()=>{v.active=false}));
  }
  function thawHint(){
    const {started,pipe,heat}=s.thaw,{hint,route,shift,names,valves}=FirstThaw;
    if(!started)return 'Use the North Star medallion to find the spring. Lay pipes through both gold coils before reaching the lodge.';
    const building=!route(pipe).done;
    const path=building?hint(pipe,route):hint(heat,shift);
    if(path===null)return 'Undo the last choice. There is no safe finish from here. Retry to start this part again.';
    if(building)return 'Go '+names[path[0]]+' next. A to D run west to east. Row 1 is north. Connect both gold coils before D2. You can only visit each pad once.';
    if(!path)return 'Both reserves survived. Follow a star hart or explore the basin at twilight. The crosshair brings back the controls.';
    return 'Choose '+valves[path[0]]+' next. Lodge or Pool sends 3 heat to one place. Split sends 1 to each. After losses, keep both at 1–5 and finish at 3 or more each.';
  }
  function thawMission(row,title){
    const t=s.thaw,{route,shift,names,directions,label,valves}=FirstThaw;
    const r=route(t.pipe),h=shift(t.heat),n=t.heat.length;
    function update(k,v){
      t[k]=v;commit();
      if(k==='heat'&&shift(v).done)[277,330,415,494,554,659].forEach((hz,j)=>tone(hz,1.4,.043,.23+.2*j));
    }
    $('step').firstElementChild.textContent='4.1  /  FIRST THAW';
    $('tracks').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(i<r.coils+Number(r.done)+n?'lit':'')+'"></i>').join('');
    $('stats').textContent=h.done?'Basin':r.done?'Shift '+Math.min(6,n+1)+'/6':'Pipes';
    $('watts').textContent=h.done?'Warm':r.done?'Heat':7-t.pipe.length+' left';
    if(!t.started){
      title('First Thaw','The North Star leads to a frozen basin. Connect a hot spring to the lodge and thaw a drinking pool for the star harts.');
      action('Lay pipes',()=>update('started',true));
    }else if(!r.done){
      const stuck=!r.next.length;
      title(stuck?'Line blocked':'Connect the coils',stuck?'Reach D2 only after both gold coils. Undo or reroute from A2.':
        'Visit B1 and C3, then D2. Use each pad once. Row 1 is north. Tap a marker or choose a direction.');
      row('Pipeline route',[['Here',label(r.at),true],['Coils',r.coils+' / 2'],['Lodge','D2']]);
      if(stuck)action('Reroute',()=>update('pipe',''));
      else for(const k of r.next){
        const at=r.at+directions[k],go=()=>{if(s.thaw===t&&t.active&&route(t.pipe).at===r.at)update('pipe',t.pipe+k)};
        marker(label(at),view.frost.pin(at),go,at===1||at===10);
        action(names[k]+' '+label(at),go);
      }
      action('Undo',()=>update('pipe',t.pipe.slice(0,-1))).disabled=!t.pipe;
    }else if(!h.done){
      const stuck=!h.next.length;
      title(stuck?'Too cold at dawn':'Share the heat',stuck?'Both reserves must finish at 3 or higher. Undo or retry the storm. Your pipes stay connected.':
        'Send 3 to one site or 1 to each. After losses, stay at 1–5. Finish with 3+ each.');
      const reading=j=>h.stocks[j]+(stuck?'':' − '+h.loss[j]);
      row('Current heat minus loss',[['Lodge',reading(0)],['Pool',reading(1)],['Goal','3+ each',true]]);
      if(stuck)action('Retry storm',()=>update('heat',''));
      else for(const k of Object.keys(valves)){
        const b=action(valves[k]+' '+h.options[k].join('/'),()=>update('heat',t.heat+k));
        b.disabled=!h.next.includes(k);
        b.title='After losses, lodge '+h.options[k][0]+', pool '+h.options[k][1];
      }
      action('Undo',()=>update('heat',t.heat.slice(0,-1))).disabled=!n;
    }else{
      title('First Thaw complete','The lodge is warm. The meltwater has cut off the winter trail. Head to Lantern Bridge or stay with the herd.');
      action('Lantern Bridge',()=>travel(0,()=>{s.bridge.active=true}));
      for(const [name,mode] of [['Follow herd','herd'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.frost.look(mode);tell('Use the crosshair to return')});
    }
    action('Sky Islands',()=>travel(0,()=>{t.active=false}));
  }
  function auroraHint(){
    const {dials,guides,started}=s.aurora,{align,escort,hint,pairs,rays}=AuroraPassage;
    if(!started)return 'Start at the dials. The three sky rays you raised can then guide the calf from arch to arch.';
    if(!align(dials).done){
      const route=hint(dials,align);
      return route?'Turn '+pairs[route[0]]+' next. Both pointers move clockwise together. Aim for north on all three dials within six turns.':'Undo a turn or reset the dials. This route needs more turns than you have left.';
    }
    const flight=escort(guides),route=hint(guides,escort);
    if(flight.done)return 'Chapter 3 complete. Follow the calf and its parent or use the crosshair to return to the mission.';
    return route?'Send '+rays[route[0]]+' to reach height '+flight.options[route[0]]+'. Add the ray’s lift to your height and subtract the wind drop. Each ray rests for one turn. Match the target on the second turn of each gate.':'Undo the last flight. You need a different ray available at the gate.';
  }
  function auroraMission(row,title){
    const a=s.aurora,{align,escort,limit,pairs,rays,goals}=AuroraPassage;
    const d=align(a.dials),f=escort(a.guides),i=a.guides.length;
    function update(key,value){
      a[key]=value;commit();
      if(key==='guides'&&value.length>i&&i%2===1){
        const notes=i===5?[330,494,554,659,831,988,1318]:[392,494,587];
        notes.forEach((hz,j)=>tone(hz,1.3,.043,.24+.18*j));
      }
    }
    $('step').firstElementChild.textContent='3.4  /  AURORA PASSAGE';
    const lit=d.turns.filter(v=>v%4===0).length+i;
    $('tracks').innerHTML=Array.from({length:9},(_,j)=>'<i class="'+(j<lit?'lit':'')+'"></i>').join('');
    $('stats').textContent=f.done?'Chapter 3':d.done?'Gate '+(1+(i>>1))+'/3':'Turns';
    $('watts').textContent=f.done?'Complete':d.done?'Height '+f.height:(limit-a.dials.length)+' left';
    if(!a.started){
      title('Aurora Passage','A sky whale calf is stranded beyond the line. Align the gates, then call your three rays to show it the way home.');
      action('Align gates',()=>update('started',true));
    }else if(!d.done){
      const stuck=!d.next.length;
      title(stuck?'Out of turns':'Point north',stuck?'Undo a turn or reset the three dials. Your skyrail stays open.':
        'Turn two pointers clockwise by one quarter. Get all three pointing north in six turns or fewer.');
      row('Compass bearings',d.turns.map((v,j)=>['ABC'[j],['↑ North','→ East','↓ South','← West'][v%4],v%4===0]));
      if(stuck)action('Reset dials',()=>update('dials',''));
      else pairs.forEach((pair,j)=>action('Turn '+pair,()=>update('dials',a.dials+j)));
      action('Undo',()=>update('dials',a.dials.slice(0,-1))).disabled=!a.dials;
    }else if(!f.done){
      const stuck=!f.next.length;
      title(stuck?'Missed approach':f.gate?'Cross at height '+f.target:'Guide the calf',
        stuck?'No available ray can reach the gate. Undo a flight or retry the escort. The dials stay aligned.':
        'Add lift, subtract wind. Stay at 1–5. Match the gate on turn 2. Each ray rests one turn.');
      const forecast=f.gate?'−'+f.drop:'−'+f.drop+' → −'+AuroraPassage.wind[i+1];
      row('Altitude forecast',[[f.gate?'Cross now':'Next gate','Height '+goals[i>>1],true],[f.gate?'Wind':'Now / next',forecast],['Turn',f.gate?'2 / 2':'1 / 2']]);
      if(stuck)action('Retry flight',()=>update('guides',''));
      else rays.forEach((ray,j)=>{
        const rest=a.guides[i-1]===String(j);
        action(ray+(rest?' rests':' +'+(j+1)),()=>update('guides',a.guides+j)).disabled=!f.next.includes(String(j));
      });
      action('Undo',()=>update('guides',a.guides.slice(0,-1))).disabled=!i;
    }else{
      title('Sky Islands complete','The calf is home. Follow the North Star medallion to Frostline Basin or explore the islands under the aurora.');
      action('First Thaw',()=>travel(0,()=>{s.thaw.active=true}));
      for(const [name,mode] of [['Follow calf','calf'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.harbour.look(mode);tell('Use the crosshair to return')});
    }
    action('Skyrail',()=>travel(0,()=>{a.active=false}));
  }
  const transfer=k=>k+' → '+Skyrail.tower[(Skyrail.tower.indexOf(k)+1)%3];
  function railHint(){
    const {started,rig,drive}=s.rail;
    if(!started)return 'Build the cable line, take seedlings to East and bring the empty cabin home. At each station, dock at speed 1.';
    const building=!Skyrail.build(rig).ready;
    const path=building?Skyrail.hint(rig,Skyrail.build):Skyrail.hint(drive,Skyrail.ride);
    if(path===null)return 'There is no safe route from here. Undo your last move and check again, or retry this section.';
    if(!path)return 'Select Ride line to follow the cabin. Tap the crosshair to return to the station.';
    if(building)return 'Try '+transfer(path[0])+'. Each move takes one section from the first tower and puts it on the second. Stay between 1 and 4. Match 2, 3, 2 in seven moves or fewer.';
    return 'Choose '+Skyrail.commands[path[0]]+' next. Speed changes by −1 uphill and +1 downhill, plus wind. Drive adds 1, Brake subtracts 1 and Coast adds nothing. Stay at 1–3 and dock at 1. The return trip starts at 2.';
  }
  function railMission(row,title){
    const r=s.rail,{tower,goal,commands}=Skyrail;
    const b=Skyrail.build(r.rig),trip=Skyrail.ride(r.drive),i=r.drive.length;
    function update(field,value){
      r[field]=value;commit();
      if(field==='drive'&&value.length>i&&value.length%4===0)
        [330,440,554,660].forEach((f,k)=>tone(f,.97,.045,.21+.17*k));
    }
    const lit=!r.started?0:b.ready?3:b.heights.filter((h,j)=>h===goal[j]).length;
    $('step').firstElementChild.textContent='3.3  /  SKYRAIL CROSSING';
    $('tracks').innerHTML=Array.from({length:11},(_,j)=>'<i class="'+(j<lit+i?'lit':'')+'"></i>').join('');
    $('stats').textContent=trip.done?'Skyrail':b.ready?(i<4?'East':'West')+' '+(i%4+1)+'/4':'Moves';
    $('watts').textContent=trip.done?'Open':b.ready?'Speed '+trip.speed:(7-r.rig.length)+' left';
    if(!r.started){
      title('Skyrail Crossing','The east island needs sunflowers. Balance the towers, carry seedlings across the gap and bring the cabin home.');
      action('Build line',()=>update('started',true));
    }else if(!b.ready){
      const stuck=!b.next.length;
      title(stuck?'Out of moves':'Balance the towers',stuck?'Undo or reset the towers. Your wind farm stays intact.':
        'Move one section along an arrow. Match each height to its target. Towers need 1 to 4 sections.');
      row('Tower height and target',tower.map((k,j)=>[k,b.heights[j]+' / '+goal[j],b.heights[j]===goal[j]]));
      if(stuck)action('Reset towers',()=>update('rig',''));
      else for(const k of tower)action(transfer(k),()=>update('rig',r.rig+k)).disabled=!b.next.includes(k);
      action('Undo',()=>update('rig',r.rig.slice(0,-1))).disabled=!r.rig;
    }else if(!trip.done){
      const sign=x=>x>0?'+'+x:String(x);
      const blocked=!trip.next.length;
      title(blocked?'Unsafe approach':i===4?'Seedlings delivered':i<4?'Take the seedlings':'Return to West',
        blocked?'No safe speed. Undo or retry this trip.':(i===4?'Restart at 2. ':'')+
        'Buttons show next speed. Stay at 1–3. Dock at 1. Drive adds 1, Brake takes 1 away.');
      row('Forces and target speed',[[trip.slope<0?'Climb':'Descent',sign(trip.slope)],['Wind',sign(trip.wind)],['Target',trip.dock?'Dock · 1':'1–3',trip.dock]]);
      if(blocked)action('Retry trip',()=>update('drive',r.drive.slice(0,i<4?0:4)));
      else for(const k of Object.keys(commands)){
        action(commands[k]+' '+trip.speeds[k],()=>update('drive',r.drive+k)).disabled=!trip.next.includes(k);
      }
      action('Undo',()=>update('drive',r.drive.slice(0,-1))).disabled=i%4===0;
    }else{
      title('Skyrail open','Sunflowers are blooming at East. Follow the sky rays to Aurora Passage or ride the line again.');
      action('Aurora Passage',()=>travel(0,()=>{s.aurora.active=true}));
      for(const [name,mode] of [['Ride line','ride'],['Explore','wide']])
        action(name,()=>{scouting=true;$('task').hidden=true;view.harbour.look(mode);tell('Use the crosshair to return')});
    }
    action('Wind Nursery',()=>travel(0,()=>{r.active=false}));
  }
  function nurseryMission(row,title){
    const n=s.nursery,{wind,names,gusts,targets}=WindNursery;
    const i=n.sails.length,t=n.orders.length,f=WindNursery.flow(n.orders);
    const update=(k,v)=>{n[k]=v;commit()};
    $('step').firstElementChild.textContent='3.2  /  WIND NURSERY';
    $('tracks').innerHTML=Array.from({length:9},(_,j)=>'<i class="'+(j<i+t?'lit':'')+'"></i>').join('');
    $('stats').textContent=i<3?'Towers':f.done?'Sky rays':'Gust '+(t+1)+'/6';
    $('watts').textContent=i<3?i+' / 3':f.done?'3 / 3':'+'+gusts[t]+' heat';
    if(!n.started){
      title('Wind Nursery','Three sky ray eggs have drifted into the harbour. Fit sails on the islands to power their warm nests before they hatch.');
      action('Survey wind',()=>update('started',true));
    }else if(i<3){
      title(names[i]+' · Fit a sail','Wind × sail size must equal 6. A larger sail catches more wind but too much power stalls the tower.');
      row('Tower output',names.map((name,j)=>[name,j<i?'6 · Ready':'Wind '+wind[j],i===j]));
      for(let k=1;k<=3;k++)action('Sail '+k,()=>{
        const power=k*wind[i];
        if(power!==6){
          $('copy').textContent=wind[i]+' × '+k+' = '+power+'. '+(power>6?'Overloaded. Try a smaller sail.':'Too little power. Try a larger sail.');
          tone(156);return;
        }
        update('sails',n.sails+k);
      });
    }else if(!f.done){
      const blocked=!f.next.length;
      title(blocked?'No safe pair':'Warm two nests',blocked?'No pair can take this gust. Undo a turn or retry the winds. Your towers stay built.':
        'Add '+gusts[t]+' to each nest in a pair. Switch pairs every turn. Fill exactly. Winds left: '+gusts.slice(t).join(' · ')+'.');
      row('Heat in each nest',targets.map((goal,j)=>['Nest '+(j+1),f.fill[j]===goal?'Hatched':f.fill[j]+' / '+goal,f.fill[j]===goal]));
      if(blocked)action('Retry winds',()=>update('orders',''));
      else for(const k of [0,1,2]){
        const b=action(pairName(k),()=>{
          update('orders',n.orders+k);
          const next=WindNursery.flow(n.orders);
          if(next.done)[330,494,659,831,988].forEach((v,j)=>tone(v,1.4,.05,.2+j*.18));
        });
        b.disabled=!f.next.includes(k);
      }
      action('Undo',()=>update('orders',n.orders.slice(0,-1))).disabled=!t;
    }else{
      title('First flight','All three sky rays have hatched. Follow a ray or build the Skyrail Crossing to East.');
      action('Skyrail Crossing',()=>travel(0,()=>{s.rail.active=true}));
      const look=mode=>{scouting=true;$('task').hidden=true;view.harbour.look(mode);tell('Use the crosshair to return')};
      ['Jade','Amber','Iris'].forEach((name,k)=>action(name,()=>look(k)));
      action('Explore',()=>look('wide'));
    }
    action('Harbour',()=>travel(0,()=>{n.active=false}));
  }
  function harbourMission(){
    const h=s.harbour,{names,costs,parts}=CloudHarbour;
    const l=CloudHarbour.lift(h.cells),r=CloudHarbour.trip(h.legs);
    const row=(label,values)=>{
      const strip=$('forecast');
      strip.hidden=false;strip.setAttribute('aria-label',label);strip.replaceChildren();
      for(const [name,value,focus] of values){
        const cell=document.createElement('span'),key=document.createElement('b');
        key.textContent=name;cell.className=focus?'now':'';cell.append(key,value);strip.append(cell);
      }
    };
    const title=(a,b)=>{$('title').textContent=a;$('copy').textContent=b};
    if(s.summit.active)return summitMission(row,title);
    if(s.foundry.active)return foundryMission(row,title);
    if(s.steam.active)return steamMission(row,title);
    if(s.springs.active)return springsMission(row,title);
    if(s.convoy.active)return convoyMission(row,title);
    if(s.ridge.active)return ridgeMission(row,title);
    if(s.bridge.active)return bridgeMission(row,title);
    if(s.thaw.active)return thawMission(row,title);
    if(s.aurora.active)return auroraMission(row,title);
    if(s.rail.active)return railMission(row,title);
    if(s.nursery.active)return nurseryMission(row,title);
    const update=(k,v)=>{h[k]=v;commit()};
    $('step').firstElementChild.textContent='3.1  /  CLOUD HARBOUR';
    const progress=Number(h.started)+Number(l.bow===8)+Number(l.full)+h.legs.split('0').slice(0,-1).join('').length+h.built;
    $('tracks').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(i<progress?'lit':'')+'"></i>').join('');
    $('stats').textContent=r.done?'Beacon':l.full?'Hold '+r.hold+' / 3':'Skylark';
    $('watts').textContent=r.done?h.built+' / 3':l.full?r.energy+' charge':'Lift '+(l.bow+l.stern)+'/16';
    if(!h.started){
      title('Cloud Harbour','The Shore Compass points to a silent sky beacon. Balance the Skylark, collect its missing parts and guide the sky whales home.');
      action('Board Skylark',()=>update('started',true));
    }else if(!l.full){
      const front=l.bow<8;
      title(l.stuck?'One unit short':front?'Balance the bow':'Balance the stern',l.stuck?
        'The smallest cell adds two. Undo a cell and try a different size.':
        'Fill the '+(front?'front':'rear')+' tank to exactly 8. Add lift in twos or threes. A gap of one leaves the ship grounded.');
      row('Lift cells',[['Bow',l.bow+' / 8',front],['Stern',l.stern+' / 8',!front],['Gap',l.left]]);
      for(const n of [2,3])action('Cell +'+n,()=>update('cells',h.cells+n)).disabled=n>l.left;
      action('Undo',()=>update('cells',h.cells.slice(0,-1))).disabled=!h.cells;
    }else if(!r.done){
      const blocked=!r.next.length;
      title(blocked?'Out of range':names[r.at]+' · Cargo run',blocked?
        'No flight fits your charge. Undo or retry with full power. Keep the balanced tanks.':
        'Collect all three parts. Hold limit 3. Return to Dock to unload. Buttons show charge cost. Pine to Falls has a tailwind.');
      row('Cargo weights and delivery status',names.slice(1).map((name,i)=>{
        const at=h.legs.indexOf(String(i+1)),aboard=at>h.legs.lastIndexOf('0');
        return [name,at<0?parts[i+1]+' · '+(i+1):aboard?'On board':'Delivered',aboard];
      }));
      for(const dest of r.next){
        const go=()=>update('legs',h.legs+dest);
        action(names[dest]+' −'+costs[r.at][dest],go);
        marker(names[dest],view.harbour.pins[dest],go);
      }
      if(blocked)action('Retry route',()=>update('legs',''));
      action('Undo',()=>update('legs',h.legs.slice(0,-1))).disabled=!h.legs;
    }else if(h.built<3){
      title('Raise the beacon',['Start with the part that carries the weight of the tower.','Fit the part that focuses the beam before closing the tower.','Seal the lantern against the wind to call the whales.'][h.built]);
      for(const i of [2,3,1])if(i>h.built)action(parts[i],()=>{
        if(i!==h.built+1){tell('Fit the '+parts[h.built+1].toLowerCase()+' first');tone(156);return}
        update('built',i);
        if(i===3)[196,294,392,587,784].forEach((v,j)=>tone(v,1.5,.05,.3+j*.22));
      });
    }else{
      title('Cloud Harbour open','The beacon is guiding the pod through the mist. Visit the Wind Nursery to care for three sky rays.');
      action('Wind Nursery',()=>travel(0,()=>{s.nursery.active=true}));
      const look=mode=>{scouting=true;$('task').hidden=true;view.harbour.look(mode);tell('Use the crosshair to return')};
      action('Follow whale',()=>look('follow'));action('Explore',()=>look('wide'));
      action('Landing',()=>travel(0,()=>{h.active=false}));
    }
    action('Lantern Tide',enterLantern);
  }
  function lanternHint(){
    const {route,charges,notes}=s.lantern;
    if(!route)return 'Link the seven lanterns, protect all three habitats during the storm, then signal the moon jellies.';
    if(route.length<7){
      const next=LanternTide.hint(route,true);
      return next?'Link to '+next+' next. Move one or two numbers in either direction. The span between 3 and 4 is broken. Keep 7 for the end.':
        'The cable cannot reach every station from here. Undo a link and ask again.';
    }
    if(!LanternTide.storm(charges).clear){
      const next=LanternTide.hint(charges,false);
      return next?'Charge '+LanternTide.places[next]+' next. Add 3 up to a maximum of 5, then subtract the displayed losses at every habitat. You cannot charge the same habitat twice in a row.':
        'No safe route remains from this point. Undo a wave and check the forecast again. A dark lantern can be relit by undoing the last wave.';
    }
    if(notes.length===4)return 'The Shore Compass marks a completed chapter. Follow a moon jelly or return to the nursery. Your habitats stay restored.';
    return 'The sunwing call is now a light signal. The next light is '+LanternTide.places[s.bloom.song[notes.length]]+'.';
  }
  function lanternMission(){
    const l=s.lantern,{route,charges,notes}=l,{places}=LanternTide;
    const run=LanternTide.storm(charges);
    const header=(name,copy)=>{$('title').textContent=name;$('copy').textContent=copy};
    const won=notes.length===4;
    const progress=(route.length===7?1:0)+charges.length-Number(run.out>=0)+Number(won);
    $('step').firstElementChild.textContent='2.4  /  LANTERN TIDE';
    $('tracks').innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<progress?'lit':'')+'"></i>').join('');
    $('stats').textContent=route.length+' / 7 linked';
    $('watts').textContent=won?'Compass':run.clear?notes.length+' / 4 notes':(progress>0?progress-1:0)+' / 8 waves';
    const row=(label,items)=>{
      const strip=$('forecast');
      strip.hidden=false;strip.setAttribute('aria-label',label);strip.replaceChildren();
      for(const [key,value,cls] of items){
        const cell=document.createElement('span'),name=document.createElement('b');
        name.textContent=key;cell.className=cls;cell.append(name,String(value));strip.append(cell);
      }
    };
    const lay=p=>{l.route=p;commit()};
    const supply=p=>{l.charges=p;commit()};
    if(!route){
      header('Lantern Tide','A storm has cut the moon jellies’ migration route. Link the lanterns from the garden to the turtle cove and keep them lit for eight waves.');
      action('Lay cable',()=>lay('1'));
    }else if(route.length<7){
      const {next}=LanternTide.links(route);
      header(next.length?'Station '+route.at(-1)+' · Lay cable':'Dead end',next.length?
        'Move ±1 or ±2. Visit each station once, ending at 7. The 3–4 link is broken.':
        'The remaining stations are out of reach. Undo a link or start a fresh cable.');
      row('Stations in cable order',Array.from({length:7},(_,i)=>['',route[i]||'·',i===route.length-1?'now':'']));
      next.forEach(n=>{
        const press=()=>lay(route+n);
        action('Link '+n,press);marker(n,view.reef.lantern.pins[n-1],press);
      });
      action('Undo',()=>lay(route.slice(0,-1))).disabled=route.length===1;
      action('Reset cable',()=>lay('1')).disabled=route.length===1;
    }else if(!run.clear){
      const fail=run.out>=0;
      header(fail?places[run.out]+' went dark':'Storm · Wave '+(charges.length+1),fail?
        'Keep every light above zero. Undo a wave or retry the storm with the cable intact.':
        'Charge one light by 3, up to 5. Then all three lose the amounts shown. Stay above zero. Each charge needs a wave to cool.');
      row('Stored energy and upcoming loss',places.map((name,i)=>[name,fail?run.power[i]:
        run.power[i]+' − '+run.loss[i],run.power[i]<=run.loss[i]?'danger':i===run.cooling?'past':'']));
      if(fail)action('Retry storm',()=>supply(''));
      else places.forEach((name,i)=>{
        const press=()=>supply(charges+i);
        action(name,press).disabled=i===run.cooling;
        if(i!==run.cooling)marker(name,view.reef.lantern.pins[1+2*i],press,false);
      });
      action('Undo',()=>supply(charges.slice(0,-1))).disabled=!charges;
    }else if(!won){
      header('Call the moon jellies','Play the sunwing call from First Bloom on the three lights. Follow the highlighted name from left to right.');
      row('Sunwing call',Array.from(s.bloom.song,(n,i)=>['Note '+(i+1),places[n],i<notes.length?'past':i===notes.length?'now':'']));
      places.forEach((name,i)=>{
        const signal=()=>{
          if(+s.bloom.song[notes.length]!==i){tone(147);tell('Try '+places[s.bloom.song[notes.length]]);return}
          l.notes=notes+i;commit();tone(pitches[i],.67);
          if(l.notes.length===4)[392,494,587,784,988,1175].forEach((v,j)=>tone(v,1.36,.05,.29+j*.22));
        };
        action(name,signal);marker(name,view.reef.lantern.pins[1+2*i],signal,false);
      });
    }else{
      header('Living Shores complete','The moon jellies are home. You earned the Shore Compass for restoring the garden, reef and nursery.');
      const watch=close=>{
        scouting=true;$('task').hidden=true;
        view.reef.lantern.showCompass(false);
        view.reef.watch(close?0:-1);tell('Use the crosshair to return');
      };
      action('Cloud Harbour',enterHarbour);
      action('Follow jelly',()=>watch(true));action('Explore',()=>watch(false));
      action('Landing',()=>travel(0,()=>{l.active=false}));
    }
    action('Nursery',enterPassage);
  }
  function passageMission(){
    const p=s.passage,{sites,goals,tides}=TurtlePassage;
    const {levels,built}=TurtlePassage.pumps(p.taps);
    const {energy,step,cost,rest,done,stranded}=TurtlePassage.cross(p.moves);
    const grown=levels.filter((n,i)=>n===goals[i]).length;
    const header=(title,copy)=>{$('title').textContent=title;$('copy').textContent=copy};
    $('step').firstElementChild.textContent='2.3  /  TURTLE PASSAGE';
    $('tracks').innerHTML=Array.from({length:9},(_,i)=>'<i class="'+(i<grown+step?'lit':'')+'"></i>').join('');
    $('stats').textContent=built?step+' / 6 swims':grown+' / 3 grown';
    $('watts').textContent=built?(done?'3 safe':energy+' / 4 energy'):(12-p.taps.length)+' turns';
    function row(name,items){
      const strip=$('forecast');
      strip.hidden=false;strip.setAttribute('aria-label',name);strip.replaceChildren();
      for(const [key,value,cls] of items){
        const cell=document.createElement('span'),label=document.createElement('b');
        label.textContent=key;cell.className=cls;cell.append(label,String(value));strip.append(cell);
      }
    }
    const pump=taps=>{p.taps=taps;commit()};
    const cross=moves=>{
      const next=TurtlePassage.cross(moves);
      if(!next)return;
      p.moves=moves;commit();
      if(next.done)[392,494,587,784].forEach((v,i)=>tone(v,.91,.064,.24+.22*i));
    };
    if(!p.started){
      header('Turtle Passage','Three hatchlings need a safe route to the nursery. Grow two kelp shelters and a gate at the cove, then guide the family home.');
      action('Build shelters',()=>{p.started=true;commit()});
    }else if(!built){
      const full=p.taps.length===12;
      header(full?'Pumps out of turns':'Grow the kelp gates',full?'Undo a turn or reset the pumps. Match Dune first, then Bend and finally Cove.':
        'Match each dial to its target. A pump adds 1 here and to its right. After 3 comes 0. Start at Dune.');
      row('Current dial and target',sites.map((name,i)=>[name,levels[i]+' → '+goals[i],levels[i]===goals[i]?'now':'']));
      if(!full)sites.forEach((name,i)=>{
        const press=()=>pump(p.taps+i);
        action(name,press);marker(name,view.reef.passage.pins[i],press,levels[i]!==goals[i]);
      });
      action('Undo',()=>pump(p.taps.slice(0,-1))).disabled=!p.taps;
      action('Reset pumps',()=>pump('')).disabled=!p.taps;
    }else if(done){
      header('Family reunited','All three hatchlings reached the nursery. Visit the family or light the coast in Lantern Tide.');
      action('Lantern Tide',enterLantern);
      const explore=follow=>{
        scouting=true;$('task').hidden=true;view.reef.watch(follow?0:-1);
        tell('Use the crosshair to return');
      };
      action('Explore nursery',()=>explore(false));
      action('Follow turtle',()=>explore(true));
    }else{
      const place=['Nest','Open water','Dune','Open water','Bend','Open water'][step];
      header(stranded?'Tide window closed':place+' · Tide '+(p.moves.length+1),stranded?
        'The family is safe. Undo a turn or retry the crossing with all gates intact. Rest under the arches on swims 2 and 4.':
        'Reach the cove in 6 swims over 8 tides. Numbers show swim costs. Rest gains 3 under kelp or 1 in open water.');
      row('Energy per swim by tide',tides.map((v,i)=>['T'+(i+1),p.moves[i]||v,i<p.moves.length?'past':i===p.moves.length?'now':'']));
      if(!stranded){
        action('Swim −'+cost,()=>cross(p.moves+'S')).disabled=energy<cost;
        action('Rest +'+Math.min(rest,4-energy),()=>cross(p.moves+'R')).disabled=energy===4;
      }else action('Retry crossing',()=>cross(''));
      action('Undo',()=>cross(p.moves.slice(0,-1))).disabled=!p.moves;
    }
    action('Reef',dive);
  }
  function reefMission(){
    const r=s.reef,sim=LivingReef.flow(r.jets);
    const {sites,fragments,species}=LivingReef;
    const header=(title,copy)=>{$('title').textContent=title;$('copy').textContent=copy};
    const count=mask=>sites.filter((_,i)=>mask&(1<<i)).length;
    const finished=r.seen===7;
    const progress=!r.started?0:!sim.clear?1:r.beds!==7?2+count(r.beds):5+count(r.seen);
    $('step').firstElementChild.textContent='2.2  /  THE LIVING REEF';
    $('tracks').innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i<progress?'lit':'')+'"></i>').join('');
    $('stats').textContent=count(r.beds)+' / 3 corals';
    $('watts').textContent=sim.clear?count(r.seen)+' / 3 logged':sim.remaining+' pulses';
    const surface=()=>{r.active=false;s.bloom.active=true;view.reset();commit()};
    const change=jets=>{r.jets=jets;commit()};
    if(!r.started){
      header('The Living Reef','A sediment surge buried three nursery beds below the terraces. Help Pip clear them, grow coral and log the returning wildlife.');
      action('Survey beds',()=>{r.started=true;commit()});
    }else if(!sim.clear){
      const strip=$('forecast');
      strip.hidden=false;strip.setAttribute('aria-label','Silt left on each bed');strip.replaceChildren();
      sites.forEach((name,i)=>{
        const cell=document.createElement('span'),label=document.createElement('b');
        label.textContent=name;cell.className=sim.silt[i]?'':'now';
        cell.append(label,sim.silt[i]||'Clean');strip.append(cell);
      });
      if(sim.remaining){
        header(sim.tide>0?'Current flows right →':'← Current flows left','Lift up to 2 silt. One drifts to the next bed or out to sea. Flow reverses each pulse.');
        for(const [i,name] of sites.entries()){
          const jet=()=>{if(sim.silt[i]){tone(233+i*110,.46);change(r.jets+i)}};
          action(name,jet).disabled=!sim.silt[i];
          if(sim.silt[i])marker(name,view.reef.pins[i],jet);
        }
      }else{
        header('Recharge the jets','Silt remains. Undo a pulse or recharge to try again. Aim for the outer beds when the current flows out to sea.');
        action('Recharge',()=>change(''));
      }
      if(r.jets)action('Undo',()=>change(r.jets.slice(0,-1)));
    }else if(r.beds!==7){
      if(reefSite<0){
        header(r.beds?'Grow the reef':'Clear water','Choose a clean bed. Match each coral to its habitat to bring wildlife back.');
        for(const [i,name] of sites.entries())if(!(r.beds&(1<<i))){
          const inspect=()=>{reefSite=i;hud()};
          action(name,inspect);marker(name,view.reef.pins[i],inspect,false);
        }
      }else{
        const i=reefSite;
        header(sites[i]+' nursery',[
          'A steady current runs through the arch. Choose a broad fan to catch drifting food.',
          'This deep pool is shaded. Choose wide, flat shelves to collect the available light.',
          'Young fish need shelter on this sunny ridge. Choose branching coral with antler-shaped gaps.'
        ][i]);
        fragments.forEach((label,j)=>{
          if(r.beds&(1<<j))return;
          action(label,()=>{
            if(i!==j){
              header('Try another coral',label+' suits the '+sites[j].toLowerCase()+'. Try '+fragments[i].toLowerCase()+' here.');
              tone(147);return;
            }
            r.beds|=1<<i;reefSite=-1;
            tone(659,.4,.065,.27);commit();
          });
        });
        action('Back',()=>{reefSite=-1;hud()});
      }
    }else if(observing>=0){
      const i=observing;
      header(species[i],[
        'White bands flash as this orange fish turns. The lanternfish shelters between the antler branches.',
        'Watch the blue body and yellow tail. These grazers clear algae from the hard surfaces near the pool.',
        'Follow the spotted wings. The sky ray glides above the reef and feeds on tiny drifting animals.',
        'Look for the dark spot on its golden flank. The false eye draws attention away from its head.',
        'The tall white streamer bends in the current. Look for the striped body just beneath it.',
        'Watch for streaks of turquoise and pink. The wrasse darts low across the sand between the beds.',
        'This round visitor fans its small side fins to hover above the sand. Watch it take a slow turn.'
      ][i]);
      action(finished||r.seen&(1<<i)?'Close entry':'Log sighting',()=>{
        observing=-1;view.reef.watch(-1);
        if(finished||r.seen&(1<<i)){hud();return}
        r.seen|=1<<i;commit();
        if(r.seen===7)[523,784,1046].forEach((v,j)=>tone(v,.87,.055,.25+j*.24));
      });
    }else if(finished&&visitors){
      header('Reef visitors','Four more species have arrived. Pick one to follow its swimming pattern.');
      species.slice(3).forEach((label,i)=>action(label,()=>{
        observing=i+3;view.reef.watch(observing);hud();
      }));
      action('Back',()=>{visitors=false;hud()});
    }else{
      header(finished?'Living Reef restored':'Reef field journal',finished?'Four new species have arrived. Meet the reef visitors or explore at twilight.':'Select a species to track its movement with the turquoise ring. Log all three sightings.');
      if(finished)action('Turtle Passage',enterPassage);
      if(finished)action('Explore reef',()=>{scouting=true;$('task').hidden=true;tell('Use the crosshair to return')});
      if(finished)action('Reef visitors',()=>{visitors=true;hud()});
      species.slice(0,3).forEach((label,i)=>action(label+(r.seen&(1<<i)?' ✓':''),()=>{
        observing=i;view.reef.watch(i);hud();
      }));
    }
    action('Surface',surface);
  }
  const bedNames=['Ridge','Grove','Shore'];
  const pitches=[523,659,784];
  const callText=Array.from(FirstBloom.call,i=>bedNames[i]).join(' → ');
  let echo=null;
  function enterBloom(){
    travel(0,()=>{
      s.flight.active=false;s.water.active=false;s.night.active=false;
      s.bloom.active=true;tone(880);
    });
  }
  function bloomLink(){
    if(FirstBloom.ready(s))action('First Bloom',enterBloom);
  }
  function bloomMission(){
    const b=s.bloom,run=FirstBloom.irrigate(b.flow);
    const header=(title,copy)=>{$('title').textContent=title;$('copy').textContent=copy};
    const advance=()=>{b.stage++;commit()};
    const exit=()=>{echo=null;b.active=false;view.reset();commit()};
    $('step').firstElementChild.textContent='2.1  /  FIRST BLOOM';
    $('tracks').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<b.stage?'lit':'')+'"></i>').join('');
    $('stats').textContent=Math.min(3,Math.max(0,b.stage-1))+' / 3 planted';
    $('watts').textContent=b.stage<4?'6 L stored':b.stage===4?'6 L shared':b.stage===5?b.song.length+' / 4 notes':'In bloom';
    if(!b.stage){
      header('Living Shores','Pip found a basalt shelf beyond the spaceport. Build three terraces for a cutting from your star tree and two native flowers.');
      action('Build terraces',advance);
    }else if(b.stage<4){
      const i=b.stage-1;
      const plants=['Sunbell','Star cutting','Tide lily'];
      header('Plant the '+bedNames[i].toLowerCase(),[
        'The highest bed dries first. Sunbells thrive on just 1 L. Which plant belongs here?',
        'The sheltered middle bed holds 2 L. Root a cutting from the tree you grew at the spaceport.',
        'The lowest bed collects 3 L. Plant the flower that floats on the water.'
      ][i]);
      const choose=j=>{
        if(i===j){view.chime(i);advance()}
        else{
          tone(196);
          $('copy').textContent=plants[j]+' needs '+(j+1)+' L. This bed holds '+(i+1)+' L. Try '+plants[i].toLowerCase()+'.';
        }
      };
      for(const j of [2,0,1])action(plants[j],()=>choose(j));
    }else if(b.stage===4){
      const strip=$('forecast');strip.hidden=false;strip.replaceChildren();
      strip.setAttribute('aria-label','Water held and target in litres');
      run.levels.forEach((amount,i)=>{
        const slot=document.createElement('span'),name=document.createElement('b');
        name.textContent=bedNames[i];
        slot.className=amount===FirstBloom.needs[i]?'now':'';
        slot.append(name,amount+' / '+FirstBloom.needs[i]+' L');strip.append(slot);
      });
      const change=flow=>{b.flow=flow;commit()};
      if(run.balanced){
        header('All roots watered','The flowers are ready. Listen for a sunwing and watch which plants light up.');
        action('Listen',()=>{advance();echo={time:0,next:0}});
      }else if(run.stranded){
        header('Water ran too far',run.levels[0]<1?'The sunbell needs its last litre. Undo to leave water on the ridge.':'The lily bed has too much water. Undo to leave more for the grove.');
        action('Refill ridge',()=>change(''));
      }else{
        header('Share the rain','Move 1 L downhill per tap. Leave 1 L at the ridge, 2 L in the grove and 3 L at the shore.');
        const pour=i=>{view.chime(i+1);change(b.flow+(i?'M':'R'))};
        for(const i of [0,1]){
          action(bedNames[i]+' → '+bedNames[i+1],()=>pour(i)).disabled=!run.levels[i];
          if(run.levels[i])marker('Pour '+(i+1),view.gardenPins[i],()=>pour(i));
        }
      }
      if(b.flow)action('Undo',()=>change(b.flow.slice(0,-1)));
    }else if(b.stage===5){
      header('Call the sunwings',b.song.length?'Continue the call from note '+(b.song.length+1)+'. Replay shows all four notes.':'Repeat the four glowing flowers in order. Use Replay to see the call again.');
      const answer=i=>{
        echo=null;view.chime(i);tone(pitches[i],.44);
        if(String(i)!==FirstBloom.call[b.song.length]){
          tone(185);
          $('copy').textContent='Keep your matching notes. Next, tap '+bedNames[FirstBloom.call[b.song.length]]+'.';
          return;
        }
        b.song+=i;
        if(b.song===FirstBloom.call){
          b.stage++;
          pitches.forEach((n,k)=>tone(n*2,.85,.05,k*.19));
        }
        commit();echo=null;
      };
      for(const [i,name] of bedNames.entries()){
        action(name,()=>answer(i));
        marker(name,view.gardenPins[i],()=>answer(i),false);
      }
      action('Replay',()=>{echo={time:0,next:0}});
      if(!echo)echo={time:0,next:0};
    }else{
      header('First Bloom complete','Sunwings now carry pollen between the terraces. Visit the flowers at twilight to see their glowing wings.');
      action('The Living Reef',dive);
      action('Explore garden',()=>{scouting=true;$('task').hidden=true;tell('Use the crosshair to return')});
      action('Spaceport',()=>{b.active=false;enterFlight()});
    }
    action('Exit',exit);
  }
  function sing(dt){
    if(!echo||!s.bloom.active||s.bloom.stage!==5){echo=null;return}
    echo.time+=dt;
    if(echo.time<.48+echo.next*.96)return;
    if(echo.next===4){
      $('copy').textContent='Your turn. Repeat the call from note '+(s.bloom.song.length+1)+'. Ask Pip for the sequence.';
      echo=null;return;
    }
    const i=Number(FirstBloom.call[echo.next++]);
    $('copy').textContent='Call '+echo.next+' of 4  ·  '+bedNames[i]+'. Watch the golden ring.';
    view.chime(i);tone(pitches[i],.68);
  }
  function enterFlight(){
    travel(0,()=>{
      s.night.active=false;s.water.active=false;s.flight.active=true;
      tone(784);
    });
  }
  function flightLink(){
    if(Homecoming.reserve(s))action('Homecoming',enterFlight);
  }
  function flightMission(){
    const f=s.flight,run=Homecoming.simulate(f.orders),turn=f.orders.length;
    const header=(title,copy)=>{$('title').textContent=title;$('copy').textContent=copy};
    const advance=()=>{f.stage++;view.reset();commit()};
    const change=orders=>{f.orders=orders;commit();tone(Homecoming.simulate(orders).miss?123:392,.44)};
    const undo=()=>change(f.orders.slice(0,-1));
    $('step').firstElementChild.textContent='1.4  /  HOMECOMING';
    $('tracks').innerHTML=Homecoming.wind.map((_,i)=>'<i class="'+(i<turn?'lit':'')+'"></i>').join('');
    $('stats').textContent=run.coolant+' L coolant';
    $('watts').textContent=run.charge+' / 12 Wh';
    if(f.stage===0){
      header('Homecoming','A courier is carrying the last starseed through a crosswind. Build a landing pad beside the pier before nightfall.');
      action('Build spaceport',advance);
    }else if(f.stage===1){
      header('Light the runway','Night Shift supplies 8 Wh. Route 4 L from Waterworks to cool two guidance gates. Cross the centre on turns 3 and 6.');
      action('Begin approach',advance);
    }else if(run.miss){
      header(run.miss==='edge'?'Outside the runway':'Missed the gate',
        'The courier drifted '+Math.abs(run.lane)+(run.lane<0?' left.':' right.')+' Undo or retry. Counter a gust by steering against its arrow.');
      action('Undo',undo);action('Retry flight',()=>change(''));
    }else if(!run.clear){
      const strip=$('forecast');
      strip.hidden=false;strip.replaceChildren();
      for(const [i,gust] of Homecoming.wind.entries()){
        const col=document.createElement('span'),label=document.createElement('b');
        const gate=i===2||i===5;
        label.textContent=i<turn?({L:'L',R:'R',C:'Coast'})[f.orders[i]]:gate?'Gate':'T'+(i+1);
        col.className=i<turn?'past':i===turn?'now':gate?'service':'';
        col.append(label,gust>0?'→':gust<0?'←':'•');strip.append(col);
      }
      const wind=Homecoming.wind[turn],gate=turn<3?3:6;
      const lane=run.lane?Math.abs(run.lane)+(run.lane<0?' left':' right'):'centre';
      header('Turn '+(turn+1)+' · '+lane,
        (wind?'Wind pushes 1 '+(wind>0?'right':'left')+'. ':'Calm. ')+
        'Centre on turn '+gate+'. '+(run.charge?'Steer −4 Wh or coast +4 Wh.':'Battery empty. Coast to recharge.'));
      for(const [cmd,label] of [['L','Left'],['C','Coast'],['R','Right']]){
        action(label,()=>change(f.orders+cmd)).disabled=cmd!=='C'&&!run.charge;
      }
      if(turn)action('Undo',undo);
    }else if(f.stage===2){
      header('Cleared to land','Both gates cooled. The ship is over the landing mark. Reduce thrust to bring the starseed home.');
      action('Touch down',advance);
    }else if(f.stage===3){
      header('One last seed','The seed is safe. Plant it in the gold cradle beside the ship. Your greenhouse will keep its roots watered.');
      action('Plant starseed',()=>{
        advance();
        [523,659,784,988,1046,1318].forEach((n,i)=>tone(n,.94,.06,.24+i*.19));
      });
    }else{
      $('stats').textContent=(s.water.crew+8)+' crew';
      $('watts').textContent='4 / 4 missions';
      header('Chapter 1 complete','The star tree is in bloom. Your crew has a garden, backup power, clean water and a link to orbit.');
      bloomLink();
      action('Explore port',()=>{scouting=true;$('task').hidden=true;tell('Use the crosshair to return')});
    }
    action('Exit',()=>{f.active=false;view.reset();commit()});
  }
  function enterWater(){
    travel(0,()=>{
      s.night.active=false;
      s.water.active=true;
      // The manifest stays fixed when a player visits the settlement mid-shift.
      if(!s.water.crew)s.water.crew=4*s.lots.filter(k=>k==='hab').length;
      tone(660);
    });
  }
  function waterLink(){
    bloomLink();
    flightLink();
    if(Waterworks.unlock(s)&&(s.water.crew||NightShift.ready(s)))action('Waterworks',enterWater);
  }
  function nightLink(){
    if(NightShift.ready(s))action('Night Shift',()=>{s.night.active=true;s.night.site=0;view.reset();commit()});
  }
  function waterMission(){
    const w=s.water,stage=w.stage,run=Waterworks.simulate(w.crew,w.orders);
    const h=w.orders.length;
    const header=(title,copy)=>{$('title').textContent=title;$('copy').textContent=copy};
    const advance=()=>{w.stage++;view.reset();commit()};
    const exit=()=>{w.active=false;view.reset();commit()};
    const update=orders=>{w.orders=orders;commit()};
    const undo=()=>update(w.orders.slice(0,-1));
    $('step').firstElementChild.textContent='1.3  /  WATERWORKS';
    const progress=stage<6?Math.floor(stage/2):run.won?5:h>=3?4:3;
    $('tracks').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<progress?'lit':'')+'"></i>').join('');
    $('stats').textContent=run.loads[Math.min(h,4)]+' crew';
    $('watts').textContent=stage<4?'Intake':stage===4?'0 / 14 L':(stage===5?0:run.litres)+' / 28 L';
    if(stage===0){
      header('Waterworks','More crew are arriving. Branch off the lake intake to build a purifier, then store clean water for a pump shutdown.');
      action('Build purifier',advance);
    }else if(stage===1||stage===2){
      const grit=stage===1;
      header(grit?'Grit in the intake':'Dissolved salts',grit?'Lake water carries sand and salt. Remove the grit first to protect the fine filter.':'The water looks clear, but salt passes through a screen. Fit the second treatment stage.');
      const miss=()=>{
        tone(165);
        $('copy').textContent=grit?'Sand would clog the membrane. Fit a coarse screen first.':'A second screen cannot catch dissolved salt. Use the membrane.';
      };
      action('Screen',grit?advance:miss);
      action('Membrane',grit?miss:advance);
    }else if(stage===3||stage===4){
      header(stage===3?'Build clean storage':'Double the reserve',stage===3?'The sample passed both stages. Build a 14 L tank for the first arrivals.':'One tank holds 14 L. Add a second for the shutdown and the last crew arrival.');
      action(stage===3?'Build tank A':'Build tank B',advance);
    }else if(stage===5){
      const aligned=Waterworks.aligned(w),done=aligned.every(Boolean);
      header(done?'Pipeline sealed':'Connect the pipeline',done?'Run 4 L through both filters to prime the tanks. Two more crew will arrive each shift.':'Turn the three pipe sections into a U from the purifier to the right tank. Teal lights mark a fit.');
      if(done)action('Prime · 4 L',advance);
      else for(const [i,name] of ['Left','Centre','Right'].entries()){
        const turn=()=>{
          w.turns[i]=(w.turns[i]+1)%(i===1?2:4);
          tone(Waterworks.aligned(w)[i]?880:220,.16);commit();
        };
        const label=name+(aligned[i]?' ✓':'');
        action(label,turn);
        marker(String(i+1),view.pipePins[i],turn,!aligned[i]);
      }
    }else if(run.won){
      header('Waterworks complete','All five shifts supplied. '+run.loads[4]+' crew are on site and '+run.litres+' L remain in clean storage.');
      flightLink();
      action('Inspect pier',()=>{scouting=true;$('task').hidden=true;tell('Use the crosshair to return')});
    }else{
      const strip=$('forecast');
      strip.hidden=false;strip.replaceChildren();
      run.loads.forEach((load,i)=>{
        const col=document.createElement('span'),label=document.createElement('b');
        label.textContent=i===3?'Off':i===h?'Now':'S'+(i+1);
        col.className=i<h?'past':i===h?'now':'';
        if(i===3)col.classList.add('service');
        col.append(label,load+' L');strip.append(col);
      });
      if(run.short||h===5){
        header('Review supply',run.short?'Short by '+run.short+' L on shift '+h+'. Undo to boost production before the shortage.':'The crew has water, but needs 4 L in reserve. Undo to use another boost.');
        action('Undo',undo);action('Rewind shifts',()=>update(''));
      }else if(h===3){
        header('Pump offline','Shift 4 needs '+run.loads[3]+' L. Supply the crew from storage while Pip services the purifier.');
        action('Draw from tanks',()=>update(w.orders+'M'));
        action('Undo',undo);
      }else{
        const cooling=w.orders.endsWith('B');
        const help=cooling?'Boost cooling.':run.boosts+' boost'+(run.boosts===1?'':'s')+' left.';
        header('Shift '+(h+1)+' of 5',help+' '+(h<3?'Store '+run.loads[3]+' L for the shutdown on shift 4.':'Keep 4 L after this delivery.'));
        action('Eco '+(w.crew+2)+' L',()=>update(w.orders+'E'));
        if(run.boosts&&!cooling)action('Boost '+(w.crew+14)+' L',()=>update(w.orders+'B'));
        if(h)action('Undo',undo);
      }
    }
    action('Exit',exit);
  }
  function nightMission(){
    const n=s.night,site=n.site;
    const header=(title,copy)=>{$('title').textContent=title;$('copy').textContent=copy};
    const select=()=>{n.site=0;view.reset();commit()};
    const exit=()=>{n.active=false;view.reset();commit()};
    const states=n.orders.map((log,i)=>NightShift.simulate(i+1,log));
    const medals=states.filter(b=>b.won).length;
    $('step').firstElementChild.textContent='1.2  /  NIGHT SHIFT';
    $('tracks').innerHTML='';
    $('stats').textContent=medals+' / 2 sites secured';
    $('watts').textContent='16 Wh max';
    if(!site){
      header('Night Shift','Keep a habitat warm and send two signals in four hours. Fit a battery where wind peaks early (Ridge) or late (Basin).');
      for(const i of [1,2]){
        const log=n.orders[i-1];
        action(names[i]+(states[i-1].won?' ✓':log?' · '+log.length+'/4':''),()=>travel(i,()=>{n.site=i}));
      }
      action('Exit',exit);
      return;
    }
    const orders=n.orders[site-1],h=orders.length,current=states[site-1];
    const forecast=NightShift.wind[site];
    const change=next=>{n.orders[site-1]=next;commit()};
    $('stats').textContent=names[site]+' · '+current.sent+'/2 sent';
    $('watts').textContent=current.won?'Solar':current.charge+' Wh';
    if(current.won)$('watts').setAttribute('aria-label','Solar charging');
    else $('watts').removeAttribute('aria-label');
    $('tracks').innerHTML=forecast.map((w,i)=>'<i class="'+(i<h?'lit':'')+'"></i>').join('');
    const strip=$('forecast');
    strip.hidden=false;
    strip.replaceChildren();
    for(const [i,w] of forecast.entries()){
      const slot=document.createElement('span');
      slot.className=i<h?'past':i===h?'now':'';
      const label=document.createElement('b');
      label.textContent=orders[i]==='T'?'Sent':orders[i]==='S'?'Held':i===h?'Now':'Hour '+(i+1);
      slot.append(label,'+'+w+' Wh');strip.append(slot);
    }
    if(current.won){
      header('Night Shift complete',medals===2?'Both sites secured. Your final signal reached orbit. Solar power is recharging both batteries.':'Two signals received. Solar power is back. Can you keep the crew warm at the other site?');
      action(medals===2?'Both sites':'Other site',select);
      waterLink();
      action('Settlement',exit);
      return;
    }
    const cooling=orders.endsWith('T'),need=2-current.sent;
    const available=current.charge+(forecast[h]||0)-4;
    const remaining=4-h;
    const tooLate=need*2-(cooling?0:1)>remaining;
    const short=available<0||(need===remaining&&available<8);
    if(tooLate||short||current.spill){
      header('Revise the schedule',current.spill?'The full battery lost '+current.spill+' Wh of wind energy. Send a signal while the wind is strong.':tooLate?'There is no time for two signals with a cooling hour between them. Undo a step or rewind this night.':'Not enough charge to finish. Try saving energy before the wind drops.');
      action('Undo',()=>change(orders.slice(0,-1)));
      action('Rewind night',()=>change(''));
      action('Sites',select);
      return;
    }
    const advice=!need?'Both signals sent. Hold until dawn.':cooling?'Relay cooling. Hold for one hour.':available<8?'Too little power to send. Hold for wind.':'Send for 8 Wh extra or hold. Cool one hour after sending.';
    header('Hour '+(h+1)+' of 4','Heat uses 4 Wh. '+advice);
    if(need&&!cooling&&available>=8)action('Send',()=>{change(orders+'T');tone(1175,.42,.05,.26)});
    action('Hold',()=>change(orders+'S'));
    if(h)action('Undo',()=>change(orders.slice(0,-1)));
    action('Sites',select);
  }
  function district(){
    const zone=s.zone;
    const setText=(a,b)=>{$('title').textContent=a;$('copy').textContent=b};
    const complete=NightShift.ready(s);
    $('step').firstElementChild.textContent='1.1  /  SETTLEMENT';
    $('tracks').innerHTML=s.lots.map(k=>'<i class="'+(k?'lit':'')+'"></i>').join('');
    if(zone===3){
      setText('Helios Valley','Drag the map to explore. Zoom in for a closer look or select a district.');
      for(let i=0;i<3;i++)marker(names[i],[...view.districts[i],2],()=>travel(i),i>0);
      action('Wind Ridge',()=>travel(1));action('South Basin',()=>travel(2));
      waterLink();
      nightLink();
      return;
    }
    const base=(zone-1)*3;
    const labels=zone===1?['Cliff','Pass','Trail']:['Spring','Dune','Rim'];
    if(!s.salvage[zone-1]){
      const recover=()=>{s.salvage[zone-1]=true;tone(620);commit();tell('Recovered 3 building kits')};
      setText(names[zone],'Recover the orange supply cache for three building kits. Each plot uses one kit.');
      marker('Recover',zone===1?[-12.2,-3,.99]:[-5.93,-12.78,.99],recover);
      action('Recover kits',recover);
      return;
    }
    function plot(i){
      clear();view.show(s);view.plan();
      const prev=s.lots[i],available=surplus()-(machines[prev]?.[1]||0);
      setText(labels[i-base]+' plot',prev?'Replace the '+machines[prev][0].toLowerCase()+' using its kit. Keep every building powered.':'Choose a building to preview. Turbines add power. Habitats and relays use it.');
      for(const [key,[name,change,desc]] of Object.entries(machines)){
        if(key===prev)continue;
        action(name,()=>{
          clear();
          const energy=available+change;
          view.show(s,{slot:i,kind:key});
          const ok=energy>=0&&(prev||kits()>0);
          setText(name+' preview',desc+' '+(energy<0?'Short by '+(-energy)+' W. Add a turbine first.':!ok?'Find more kits in the other district.':energy+' W will remain.'));
          if(ok)action(prev?'Replace':'Build here',()=>{s.lots[i]=key;commit()});
          action('Back',()=>plot(i));
        });
      }
      action('Cancel',()=>{view.show(s);hud()});
    }
    setText(complete?'Settlement online':names[zone],complete?Waterworks.unlock(s)?'Open Waterworks, revisit Night Shift or redesign a plot.':'Six buildings connected. Run Night Shift or redesign a plot.':
      'Fill all six plots across both districts. Include a habitat and a relay. Select a plot to build or replace.');
    if(Homecoming.reserve(s))setText('Settlement online',FirstBloom.ready(s)?'Open First Bloom to visit the terraces or select a plot to redesign it.':'Visit the spaceport in Homecoming or select a plot to redesign it.');
    waterLink();
    nightLink();
    for(let j=0;j<3;j++){
      const i=base+j;
      const go=()=>plot(i);
      marker(labels[j],[...view.lots[i],s.lots[i]?2.47:.31],go,!s.lots[i]);
      action(labels[j],go);
    }
  }
  function hud(){
    clear();
    const step=stage();
    $('step').firstElementChild.textContent="1.1  /  FIRST LIGHT";
    $('q').textContent=s.solar?0:+s.quartz;
    $('c').textContent=s.solar?0:+s.copper;
    $('watts').removeAttribute('aria-label');
    $('watts').textContent=power()+' W';
    $('tracks').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<step?'lit':'')+'"></i>').join('');
    $('pins').replaceChildren();$('actions').replaceChildren();anchors.length=0;
    function text(title,copy){$('title').textContent=title;$('copy').textContent=copy}
    if(busy){text('Rover on the move','Extracting minerals from the outcrop…');return}
    nav();
    if(s.harbour.active){harbourMission();return}
    if(s.lantern.active){lanternMission();return}
    if(s.passage.active){passageMission();return}
    if(s.reef.active){reefMission();return}
    if(s.bloom.active){bloomMission();return}
    if(s.flight.active){flightMission();return}
    if(s.water.active){waterMission();return}
    if(s.night.active){nightMission();return}
    if(s.done&&s.zone){district();return}
    if(step>=5){view.reset();view.orbit(.09,.11)}
    if(step<2){
      text(step?'One more mineral':'Power a living garden',step?'Collect the remaining mineral to build a solar array.':'Send your rover to collect quartz and copper. Drag to explore the valley.');
      for(const [k,x,name] of [['quartz',-3.75,'Quartz'],['copper',3.75,'Copper']]){
        if(s[k])continue;
        const collect=()=>{
          if(busy)return;
          view.reset();busy=true;tone(147,.9);hud();
          view.collect(Math.sign(x),()=>{busy=false;s[k]=true;commit()});
        };
        marker(name,[x,-2,1.56],collect,x>0);
        action('Mine '+name.toLowerCase(),collect);
      }
    }else if(step===3){
      if(s.powered)buildPump();
      else{
        view.plan(true);text('Tilt the solar array',s.angle+'° tilt  ·  '+power()+' / 80 W needed. Sun elevation is 30°. Aim the panel face into the light.');
        action(power()>=80?'Connect power':'Tilt +20°',()=>{
          if(power()>=80){s.powered=true;commit();return}
          s.angle=(s.angle+20)%100;commit();
        });
        action('Tilt −20°',()=>{s.angle=(s.angle+80)%100;commit()});
      }
    }else if(step===2)build('solar','Site the solar array','Preview a site for your solar cells. Building uses one quartz and one copper.');
    else if(step===4)build('garden','Plant the greenhouse','Choose where to grow your first crop. The water line connects automatically.');
    else if(step===5){
      text('Start irrigation','The pump is ready. Send lake water through the pipe to wake the seedlings.');
      action('Run the pump',()=>{s.done=true;window.WgaPassport?.award('planet-builders');commit(true);tone(1046,.66,.07,.29)});
    }else{
      text('First Light complete',NightShift.ready(s)?Waterworks.unlock(s)?'The lake platform is open. Visit Waterworks to supply the growing crew.':'Your settlement is online. Take the night shift or revisit your buildings.':'Your garden is growing on solar power. Expand to Wind Ridge and South Basin to build a settlement.');
      if(Homecoming.reserve(s))text(s.flight.stage===4?'Chapter 1 complete':'Homecoming',s.flight.stage===4?'Visit the star tree at the spaceport or explore the valley.':'The courier is approaching. Guide it to the spaceport in Homecoming.');
      if(Homecoming.reserve(s))$('step').firstElementChild.textContent='01  /  HELIOS VALLEY';
      if(FirstBloom.ready(s))$('copy').textContent=s.bloom.stage===6?'Dive into The Living Reef or return to the terraces in First Bloom.':'Start Chapter 2 with First Bloom. Take a cutting from your star tree to the new island.';
      if(CloudHarbour.ready(s))action('Cloud Harbour',enterHarbour);
      if(TurtlePassage.ready(s)){
        $('copy').textContent='Visit Turtle Passage beyond the reef or return to the restored coral beds.';
        action('Turtle Passage',enterPassage);
      }
      if(LanternTide.ready(s)){
        const won=s.lantern.notes.length===4;
        text(won?'Living Shores complete':'Lantern Tide',won?'Your Shore Compass is at the lanterns. Revisit the moon jellies or return to any habitat.':'Light the migration route from the garden to the cove. Start or resume the chapter finale.');
        $('step').firstElementChild.textContent='02  /  LIVING SHORES';
        action('Lantern Tide',enterLantern);
        if(won)$('copy').textContent=s.harbour.built===3?'Visit Cloud Harbour to reach the Wind Nursery or follow a sky whale.':'The Shore Compass points above the clouds. Select Cloud Harbour to enter Chapter 3.';
      }
      if(LivingReef.ready(s))action('The Living Reef',dive);
      waterLink();
      nightLink();
      action('Expand',()=>travel(1));
      action('Inspect build',()=>{scouting=true;nav();$('task').hidden=true;$('home').title='Show mission and reset camera';tell('Use the crosshair to return')});
      action('Build again',()=>sheet('reset'));
    }
  }
  function buildPump(){build('pump','Draw lake water','Choose an intake on the shore. The orange cable will connect the pump to your array.')}
  function build(k,title,description){
    view.plan();
    $('title').textContent=title;$('copy').textContent=description;
    $('pins').replaceChildren();$('actions').replaceChildren();anchors.length=0;
    for(const [i,p] of sites[k].entries()){
      const label=labels[k][i];
      const choose=()=>{
        pending={[k]:p};view.plan();view.show(s,pending);
        $('actions').replaceChildren();
        $('copy').textContent=label+' selected. Confirm the layout or try the other site.';
        action('Build here',()=>{s[k]=p;commit()});
        action('Change site',()=>{pending=null;view.show(s);build(k,title,description)});
        $('pins').replaceChildren();anchors.length=0;
        tone(330);
      };
      marker(label,[...p,.36],choose);action(label,choose);
    }
  }
  $('home').onclick=()=>{
    view.reset();
    if(s.passage.active||s.lantern.active)view.reef.watch(-1);
    if(s.lantern.active)view.reef.lantern.showCompass(true);
    if(s.springs.active)view.springs.look(null);
    if(s.thaw.active)view.frost.look(null);
    if(s.harbour.active)view.harbour.look(null);
    $('task').hidden=false;scouting=false;nav();
  };
  $('plus').onclick=()=>view.magnify(.87);
  $('minus').onclick=()=>view.magnify(1/.87);
  const points=new Map();
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)};
  canvas.onpointermove=e=>{
    const a=points.get(e.pointerId);if(!a)return;
    const b=[...points.values()].find(p=>p!==a);
    if(b){
      const distance=p=>Math.hypot(p.clientX-b.clientX,p.clientY-b.clientY);
      view.magnify(distance(a)/Math.max(1,distance(e)));
    }else view.orbit((e.clientX-a.clientX)*.008,(e.clientY-a.clientY)*.004);
    points.set(e.pointerId,e);
  };
  canvas.onlostpointercapture=e=>points.delete(e.pointerId);
  canvas.onwheel=e=>view.magnify(Math.exp(e.deltaY*.001));
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]'))return;
    const k=e.key;
    if(k==='Escape')sheet('pause');
    if(k==='Home')$('home').click();
    if(k==='ArrowLeft'||k==='ArrowRight')view.orbit(k==='ArrowLeft'?-.14:.14,0);
    if(k==='ArrowUp'||k==='ArrowDown')view.orbit(0,k==='ArrowUp'?.09:-.09);
    if(k==='+'||k==='-')view.magnify(k==='+'?.89:1.12);
  });
  const pad=window.MovementPad({storageKey:'wga_planet_pad_v1',steer:'Choose action',south:'Select',west:'Unused',east:'Back',north:'Back',
    activePlay:()=>false,menu:()=>dialog.open?dialog:document.querySelector('main'),
    preferred:()=>dialog.open?$('resume'):scouting?$('home'):$('actions').querySelector('button:enabled'),
    allowed:b=>!b.classList.contains('pin')||b.id==='pip',
    back:()=>dialog.open?dialog.close():sheet('pause'),move(){},fire(){},jump(){},dash(){},setPaused(){}});
  view.visit(s.zone);view.show(s);hud();
  $('load').remove();document.querySelector('main').hidden=false;
  if(resumed||!memory)tell('Build restored');
  let last=performance.now();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){sound?.suspend();if(busy&&!dialog.open)sheet('pause')}
    else sound?.resume();
  });
  view.engine.runRenderLoop(()=>{
    const now=performance.now(),dt=Math.min(.12,(now-last)/1000);last=now;
    pad.poll();
    const paused=document.querySelector('dialog[open]');
    if(paused)return;
    const moving=view.frost.bridge.moving||view.frost.ridge.moving||view.frost.convoy.moving;
    sing(dt);view.draw(dt);
    if(moving&&!view.frost.bridge.moving&&!view.frost.ridge.moving&&!view.frost.convoy.moving)hud();
    const occupied=[];
    const [cx,cy]=view.districts[s.zone];
    for(const [el,p] of [...anchors,[$('pip'),[cx-.75,cy+.3,2.32]]]){
      const [x,y,visible]=view.project(p);
      el.hidden=!visible||scouting||busy||el===$('pip')&&(s.harbour.active||s.lantern.active||s.passage.active||s.reef.active||s.bloom.active||s.water.active||s.flight.active||s.zone===3&&!s.night.active);
      const margin=el=== $('pip')?23:Math.ceil(el.offsetWidth/2)+5;
      if(!el.hidden){
        const left=Math.min(innerWidth-margin,Math.max(margin,x));
        let top=y;
        for(const box of occupied){
          if(Math.abs(left-box.left)<margin+box.margin && Math.abs(top-box.top)<50)top=box.top+(top>box.top?55:-55);
        }
        occupied.push({left,top,margin});
        el.style.left=left+'px';el.style.top=top+'px';
      }
    }
  });
})().catch(err=>{
  console.error(err);
  document.getElementById('load').textContent='Unable to start. Try a current browser with WebGL enabled.';
});
