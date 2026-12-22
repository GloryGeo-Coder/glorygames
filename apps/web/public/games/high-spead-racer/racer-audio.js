/* Gesture-unlocked, sample-based racing mix. No sound is requested before Play. */
(() => {
  'use strict';
  const FILES={low:'engine_low.wav',high:'engine_high.wav',nitro:'nitro_air.wav',road:'road_air.wav',
    pursuit:'pursuit.mp3',summit:'summit.mp3',tyres:'tyres.wav',gravel:'gravel.wav',gear:'gear_shift.wav',lane:'pass_whoosh.wav',crash:'impact.wav',pickup:'pickup.wav',level:'finish.wav',
    midnight:'midnight_grid.mp3',sunset:'sunset_run.mp3',voltage:'high_voltage.mp3',skyline:'skyline_drive.mp3'};
  function create({window:win=window,getState=()=>({}),getRoute=()=>({}),getCar=()=>'',onSettings=()=>{},fetcher=win.fetch?.bind(win),storage}={}) {
    const settings={muted:false,music:.28,engine:.48,effects:.65};
    try { const p=JSON.parse(storage?.getItem('high-spead-racer-audio-v1')||'null');
      if(p){settings.muted=Boolean(p.muted);for(const k of ['music','engine','effects']) if(Number.isFinite(p[k]))settings[k]=Math.max(0,Math.min(1,p[k]));}
    } catch {}
    let ctx=null,master=null,musicBus=null,engineBus=null,effectsBus=null,compressor=null;
    let engineWanted=false,musicWanted=false,paused=false,disposed=false,token=0,track=null,musicVoice=null,gear=0,lastShift=-10;
    const buffers=new Map(),pending=new Map(),loops=new Map(),effects=new Set(),musicLRU=[],controllers=new Set();
    let fallback=null,air=null,boosting=false,drafting=false,lastPass=-10;
    // Short synthesized cues share the player's existing effects bus and limiter.
    // Reuse a single mono noise buffer. No extra downloads or autoplay.
    function sweep(kind,side=0){
      if(!ctx||disposed||paused||settings.muted||!ctx.createBiquadFilter||effects.size>=10)return;
      const now=ctx.currentTime, pass=kind==='pass', brake=kind==='lift';
      if(pass && now-lastPass<.18)return;
      if(pass){lastPass=now;effect('lane',.23,side);}
      const duration=pass?.46:brake?.29:.64;
      if(!air){
        air=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const data=air.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      const pan=ctx.createStereoPanner?.();
      source.buffer=air;filter.type='bandpass';filter.Q.value=brake?3:.85;
      filter.frequency.setValueAtTime(kind==='blast'?680:pass?2800:brake?4100:260,now);
      filter.frequency.exponentialRampToValueAtTime(kind==='blast'?48:pass?320:brake?650:4300,now+duration);
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(kind==='blast'?1:brake?.32:.70,now+(pass?.15:.05));
      gain.gain.exponentialRampToValueAtTime(.001,now+duration);
      source.connect(filter);filter.connect(gain);
      if(pan){pan.pan.value=Math.max(-1,Math.min(1,side));gain.connect(pan);pan.connect(effectsBus);}
      else gain.connect(effectsBus);
      const cue={stop:()=>source.stop()};
      effects.add(cue);
      source.onended=()=>{effects.delete(cue);source.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect();};
      source.start(now);source.stop(now+duration);
    }
    const active=()=>['running','countdown'].includes(getState().mode);
    function save(){try{storage?.setItem('high-spead-racer-audio-v1',JSON.stringify(settings));}catch{}}
    function ramp(param,value,seconds=.08){if(param&&ctx){param.cancelScheduledValues(ctx.currentTime);param.setTargetAtTime(value,ctx.currentTime,seconds);}}
    function mix(){if(!ctx)return;ramp(master.gain,settings.muted||paused?0:.82);ramp(musicBus.gain,settings.music);ramp(engineBus.gain,settings.engine);ramp(effectsBus.gain,settings.effects);}
    function notice(){onSettings({...settings,available:Boolean(ctx)});}
    async function load(key){
      const score=win.BayScore?.has(key);
      if(disposed||!ctx||(!score&&(!fetcher||!FILES[key])))return null;
      if(buffers.has(key))return buffers.get(key);
      if(pending.has(key))return pending.get(key);
      const request=Promise.resolve().then(async()=>{
        let controller,timer;
        try {
          let buffer;
          if(score){
            buffer=await win.BayScore.render(ctx,key,()=>disposed||!musicWanted||getRoute().music!==key);
            if(!buffer)return null;
          }else{
            controller=typeof AbortController==='function'?new AbortController():null;
            if(controller){controllers.add(controller);timer=setTimeout(()=>controller.abort(),10000);}
            const r=await fetcher(`assets/audio/racing/${FILES[key]}?v=4`,{signal:controller?.signal});
            if(!r.ok)throw Error('Audio unavailable');
            buffer=await ctx.decodeAudioData(await r.arrayBuffer());
          }
          if(disposed)return null;
          buffers.set(key,buffer);
          if(score||FILES[key].endsWith('.mp3')){
            const old=musicLRU.indexOf(key);if(old>=0)musicLRU.splice(old,1);musicLRU.push(key);
            while(musicLRU.length>2)buffers.delete(musicLRU.shift());
          }
          return buffer;
        } catch {return null;} finally {if(timer)clearTimeout(timer);controllers.delete(controller);pending.delete(key);}
      });pending.set(key,request);return request;
    }
    function voice(buffer,bus,loop=false,gain=1){
      if(!ctx||disposed)return null;
      const source=ctx.createBufferSource(),volume=ctx.createGain();source.buffer=buffer;source.loop=loop;volume.gain.value=gain;
      source.connect(volume);volume.connect(bus);source.start();
      const v={source,volume,stopped:false,stop(fade=.04){if(v.stopped)return;v.stopped=true;ramp(volume.gain,0,Math.max(.005,fade/3));try{source.stop(ctx.currentTime+fade);}catch{}},disconnect(){source.disconnect();volume.disconnect();}};
      source.onended=()=>{v.disconnect();effects.delete(v);};return v;
    }
    async function playMusic(){
      if(!ctx||disposed||!musicWanted||paused||settings.muted||!active())return;
      const key=getRoute().music||'midnight';
      if(track===key&&musicVoice)return;
      const request=++token;
      let b=await load(key);
      if(!b&&win.BayScore?.has(key)&&request===token)b=await load('midnight');
      if(!b||request!==token||disposed||paused||settings.muted||!musicWanted||!active())return;
      const old=musicVoice;track=key;musicVoice=voice(b,musicBus,true,0);
      ramp(musicVoice.volume.gain,1,.3);old?.stop(.6);
    }
    async function startLoop(key){
      const b=await load(key);
      if(!b||disposed||!engineWanted||paused||settings.muted||loops.has(key))return;
      loops.set(key,voice(b,['tyres','gravel'].includes(key)?effectsBus:engineBus,true,0));
      if(key==='low'&&fallback){try{fallback.osc.stop();fallback.osc.disconnect();fallback.volume.disconnect();}catch{}fallback=null;}
    }
    function ensure(){
      if(disposed)return false;
      if(!ctx)try{
        const Context=win.AudioContext||win.webkitAudioContext;if(!Context)return false;
        ctx=new Context();master=ctx.createGain();musicBus=ctx.createGain();engineBus=ctx.createGain();effectsBus=ctx.createGain();compressor=ctx.createDynamicsCompressor();
        compressor.threshold.value=-12;compressor.knee.value=12;compressor.ratio.value=6;compressor.attack.value=.003;compressor.release.value=.15;
        musicBus.connect(master);if(ctx.createDelay&&ctx.createStereoPanner&&ctx.createBiquadFilter)
          room=win.BaySoundscape?.acoustics(ctx,master);
        engineBus.connect(room?.input||master);effectsBus.connect(room?.input||master);master.connect(compressor);compressor.connect(ctx.destination);
        for(const key of ['low','high','nitro','road','gear','lane','crash','pickup','level'])void load(key);
      }catch{ctx=null;return false;}
      try{if(ctx.state==='suspended')Promise.resolve(ctx.resume()).catch(()=>{});}catch{}
      mix();notice();if(musicWanted)void playMusic();return true;
    }
    function startMusic(){musicWanted=true;paused=false;mix();void playMusic();}
    function stopMusic(){musicWanted=false;++token;musicVoice?.stop(.25);musicVoice=null;track=null;}
    function startEngine(){
      engineWanted=true;paused=false;if(!ensure()||settings.muted)return;
      // A quiet sine-body covers loading/network failure, never a harsh saw wave.
      if(!fallback&&!loops.has('low')){const osc=ctx.createOscillator(),volume=ctx.createGain();osc.type='sine';osc.frequency.value=96;volume.gain.value=.035;osc.connect(volume);volume.connect(engineBus);osc.start();fallback={osc,volume};}
      for(const key of ['low','high','nitro','road','tyres','gravel'])void startLoop(key);
      mix();
    }
    // A single continuous two-tone siren, mixed with effects and stopped with the motor.
    let siren=null;
    function patrol(level){
      if(!level){
        if(siren){siren.osc.stop();siren.osc.disconnect();siren.gain.disconnect();siren=null;}
        return;
      }
      if(!siren){
        const osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type='triangle';gain.gain.value=0;
        osc.connect(gain);gain.connect(effectsBus);osc.start();
        siren={osc,gain};
      }
      ramp(siren.osc.frequency,540+290*(.5+.5*Math.sin(ctx.currentTime*5)),.035);
      ramp(siren.gain.gain,.095*level,.09);
    }
    function stopEngine(){
      room?.update(false,false);soundscape?.dispose();soundscape=null;
      patrol(0);
      engineWanted=false;gear=0;boosting=false;drafting=false;
      for(const v of loops.values())v.stop();loops.clear();
      if(fallback){try{fallback.osc.stop();fallback.osc.disconnect();fallback.volume.disconnect();}catch{}fallback=null;}
    }
    function effect(key,level,side=0){
      if(!ctx||disposed||settings.muted||paused)return;
      const b=buffers.get(key);if(!b){void load(key);return;}
      if(effects.size>=10)return;
      const v=voice(b,effectsBus,false,level??(key==='crash'?.78:.52));effects.add(v);
      v.source.playbackRate.value=key==='level'?1:.96+Math.random()*.08;
      if(side&&ctx.createStereoPanner){
        v.source.playbackRate.setValueAtTime(1.21,ctx.currentTime);
        v.source.playbackRate.exponentialRampToValueAtTime(.76,ctx.currentTime+.4);
        const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,side));
        v.volume.disconnect();v.volume.connect(pan);pan.connect(effectsBus);
        const detach=v.disconnect;v.disconnect=()=>{detach();pan.disconnect()};
      }
    }
    let soundscape=null,room=null;
    function updateEngine(x=0,scene,rivals=[],z=8){
      if(!ctx||disposed||!engineWanted||paused||settings.muted)return;
      const state=getState(),running=state.mode==='running',route=getRoute();
      patrol(running && state.siren);
      const speed=Math.max(0,Number(state.roadSpeed)||0),nextGear=Math.max(1,Math.min(6,Math.floor((speed-28)/13)+1));
      if(running&&gear&&gear!==nextGear&&ctx.currentTime-lastShift>.55){effect('gear');lastShift=ctx.currentTime;}
      gear=nextGear;
      const character={starter:.91,mclaren:1.08,challenger:.79,porsche:1.14,audi:1}[getCar()]||1;
      const boost=running && state.boostFactor>1;
      if(running&&boost!==boosting)sweep(boost?'spool':'lift');
      boosting=boost;
      if(state.slingshot>0&&!drafting)effect('gear');
      drafting=state.slingshot>0;
      const rev=Math.min(1,gear===1?speed/41:(speed-28-(gear-1)*13)/(gear===6?38:13));
      const load=state.brakeHeld?0:boost?1:state.contactCooldown>.25?.28:.76;
      const rpm=running?Math.max(1150,Math.min(8050,(gear===1?1350:4100)+rev*(gear===1?5150:2450)+load*480)):1150;
      const lift=Math.max(0,Math.min(1,(rpm-2400)/4550));
      const duck=(ctx.currentTime-lastShift<.12?.54:1)*(.49+.58*load)*(state.contactCooldown>.25?.48:1);
      if(ctx.createStereoPanner&&ctx.createBiquadFilter){
        soundscape ||= win.BaySoundscape?.create(ctx,engineBus,effectsBus);
        const tunnel=scene?.route?.veyra?win.inBayTunnel?.(state.levelDistance):scene?.route?.landmark==='tunnel';
        room?.update(running&&state.insideCabin,running&&tunnel);
        soundscape?.update({x,scene,rivals,z,speed,s:state.roadS||0,running,rpm,load,duck,character,car:getCar()});
      }
      const surface=route.surface;
      const loose=['gravel','dirt','sand','snow'].includes(surface);
      const slip=running?Math.min(1,(state.corner?.slip||0)+Math.abs(state.steer||0)/21+(state.brakeHeld?.48:0)):0;
      const speedMix=running?Math.min(1,speed/65):0;
      const gains={
        low:(.12+.24*Math.sqrt(1-lift))*duck,high:.31*Math.sqrt(lift)*duck,
        nitro:boost?.23:0,road:speedMix*(.07+(state.drafting?.055:0)+(surface==='wet'||state.careerJob?.weather==='rain'?.065:0)),
        tyres:loose?0:slip*speedMix*.15,
        gravel:loose?speedMix*(.17+slip*.32)*(surface==='snow'?.45:1):0
      };
      // Both synthesised layers follow the same firing frequency through each shift.
      const rates={low:rpm/3000*character,high:rpm/6000*character,road:.68+speedMix*.64,
        tyres:.85+.25*slip,gravel:.69+speedMix*.63,nitro:boost?1.16:1};
      if(musicVoice&&running){const progress=Math.min(1,(state.lapDistance||0)/(route.targetDistance||1200));ramp(musicVoice.volume.gain,.68+progress*.32,.3);}
      for(const [key,v] of loops){
        ramp(v.volume.gain,gains[key],.055);
        ramp(v.source.playbackRate,Math.max(.2,rates[key]),.065);
      }
      if(fallback)ramp(fallback.osc.frequency,65+rpm/45,.08);
    }
    function pause(){paused=true;++token;stopEngine();if(musicVoice)ramp(musicVoice.volume.gain,0,.05);mix();try{Promise.resolve(ctx?.suspend()).catch(()=>{});}catch{}}
    function resume(){paused=false;ensure();if(musicVoice)ramp(musicVoice.volume.gain,1,.1);startEngine();void playMusic();}
    function toggleMute(){settings.muted=!settings.muted;save();mix();if(settings.muted){++token;stopEngine();}else{ensure();if(active()){startEngine();void playMusic();}}notice();}
    function setVolume(bus,value){if(!['music','engine','effects'].includes(bus))return;const n=Number(value);if(!Number.isFinite(n))return;settings[bus]=Math.max(0,Math.min(1,n));save();mix();notice();}
    function dispose(){disposed=true;++token;controllers.forEach(c=>c.abort());controllers.clear();stopEngine();stopMusic();effects.forEach(v=>v.stop(0));effects.clear();buffers.clear();pending.clear();try{ctx?.close();}catch{}}
    notice();
    return {ensure,startMusic,stopMusic,startEngine,stopEngine,updateEngine,pause,resume,toggleMute,setVolume,dispose,
      get muted(){return settings.muted;},settings:()=>({...settings}),
      sfxLane:()=>effect('lane',.075),sfxPass:side=>sweep('pass',side),sfxPickup:()=>effect('pickup'),sfxNearMiss:()=>sweep('pass'),sfxBlast:side=>{sweep('blast',side);effect('crash',.8,side)},sfxCrash:()=>effect('crash'),sfxLevel:()=>effect('level'),sfxHazard:()=>effect('gear'),
      state:()=>({unlocked:Boolean(ctx),track,loops:loops.size,musicBuffers:musicLRU.length,pending:pending.size,paused,disposed,gear})};
  }
  window.RacerAudio={create,FILES};
})();
