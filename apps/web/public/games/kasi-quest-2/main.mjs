import {EightStages,liveDetail,stages as festivalStages} from "./eight-stages.mjs";
import {LastRehearsal,rehearsalDetail} from "./last-rehearsal.mjs";
import {CourtyardLight,lightDetail} from "./light-courtyard.mjs";
import {PassLead,leadDetail,desks as mixDesks} from "./pass-lead.mjs";
import {Soundcheck,soundcheckDetail} from "./soundcheck.mjs";
import {soundcheckScene,passLeadScene,courtyardScene,rehearsalScene,eightScene} from "./soundcheck-scene.mjs";
import {KiteChoir,choirDetail} from "./kite-choir.mjs";
import {SignalClouds,signalDetail} from "./signal-clouds.mjs";
import {Tailwind,workshopDetail} from "./tailwind.mjs";
import {Crosswind,crosswindDetail} from "./crosswind.mjs";
import {AboveRoofs,roofsDetail} from "./above-roofs.mjs";
import {aboveRoofsScene,crosswindScene,workshopScene,cloudsScene,choirScene} from "./above-roofs-scene.mjs";
import {Metronome,exhibitionDetail} from "./metronome.mjs";
import {metronomeScene} from "./three-rounds-scene.mjs";
import {TrainEcho,echoBellDetail,bellNames} from "./train-echo.mjs";
import {trainEchoScene} from "./train-echo-scene.mjs";
import {ThreeRounds,roundsDetail} from "./three-rounds.mjs";
import {threeRoundsScene} from "./three-rounds-scene.mjs";
import {Rebound,reboundDetail} from "./rebound.mjs";
import {reboundScene} from "./rebound-scene.mjs";
import {FootworkClub,clubDetail} from "./footwork.mjs";
import {footworkScene} from "./footwork-scene.mjs";
import {WindOrgan,windDetail,pipes as windPipes} from "./wind-organ.mjs";
import {windOrganScene} from "./wind-organ-scene.mjs";
import {Ridge,ridgeDetail} from "./ridge.mjs";
import {ridgeScene} from "./ridge-scene.mjs";
import {Delivery,deliveryDetail} from "./delivery.mjs";
import {deliveryScene} from "./delivery-scene.mjs";
import {Valley,valleyDetail,names as valleyNames,phrases as fluteLines} from "./valley.mjs";
import {valleyScene} from "./valley-scene.mjs";
import {Shower,showerDetail,stalls,wind} from "./shower.mjs";
import {showerScene} from "./shower-scene.mjs";
import {Mirror,mirrorDetail,names as mirrorNames} from "./mirror.mjs";
import {mirrorScene} from "./mirror-scene.mjs";
import {Backstage,backstageDetail} from "./backstage.mjs";
import {backstageScene} from "./backstage-scene.mjs";
import { Spin, spinDetail } from "./spin.mjs";
import { spinScene } from "./spin-scene.mjs";
import { Hold, holdDetail } from "./hold.mjs";
import { holdScene } from "./hold-scene.mjs";
import { Circle, circleDetail } from "./circle.mjs";
import { circleScene } from "./circle-scene.mjs";
import { Finale, finaleDetail } from "./finale.mjs";
import { finaleScene } from "./finale-scene.mjs";
import { Extra, extraDetail } from "./extra.mjs";
import { extraScene } from "./extra-scene.mjs";
import { Relay, relayDetail } from "./relay.mjs";
import { relayScene } from "./relay-scene.mjs";
import { Stands, standsDetail } from "./stands.mjs";
import { standsScene } from "./stands-scene.mjs";
import { Kickoff, kickoffDetail } from "./kickoff.mjs";
import { kickoffScene } from "./kickoff-scene.mjs";
import { phrases, bandNotes, Voices, voicesDetail } from "./voices.mjs";
import { Quiet, quietDetail } from "./quiet.mjs";
import { Paint, paintDetail } from "./paint.mjs";
import { Alley, alleyDetail } from "./alley.mjs";
import { Alex, alexDetail } from "./alex.mjs";
import { alexScene } from "./alex-scene.mjs";
import { StreetRun, areas, unlocked, routes, total, bits } from "./streets.mjs";
import { streetScene } from "./street-scene.mjs";
import { Broadcast } from "./broadcast.mjs";
import { roofScene } from "./roof-scene.mjs";
import { roofDetail } from "./progress.mjs";
import { Market } from "./market.mjs";
import { marketScene } from "./market-scene.mjs";
import { marketDetail } from "./progress.mjs";
import { Encore } from "./encore.mjs";
import { encoreScene } from "./encore-scene.mjs";
import { encoreDetail } from "./progress.mjs";
import { Crossing, startDash } from "./crossing.mjs";
import { westScene } from "./west-scene.mjs";
import { load, save, freshWest, westDetail } from "./progress.mjs";
import { Level } from "./level.mjs";
import { createScene } from "./scene.mjs";
const $ = (id) => document.getElementById(id),
  overlay = $("overlay"),
  keys = new Set(),
  pointers = new Map();
let store;
try {
  store = localStorage;
} catch {}

const initial = load(store);
function soundtrack(g) {
  if(g.eightLive)return $("eightSong");
  if(g.rehearsal)return $("rehearsalSong");
  if(g.lightCourt)return $("lightCourtSong");
  if(g.passLead)return $("passLeadSong");
  if(g.soundcheck)return $("soundcheckSong");
  if(g.kiteChoir)return $("choirSong");
  if(g.signalClouds)return $("cloudsSong");
  if(g.workshop)return $("workshopSong");
  if(g.crosswind)return $("crosswindSong");
  if(g.roofs)return $("roofsSong");
  if(g.metronome)return $("roundsSong");
  if(g.echoBells)return $("echoBellsSong");
  if(g.rounds)return $("roundsSong");
  if(g.rebound)return $("reboundSong");
  if(g.club)return $("clubSong");
  if(g.windOrgan)return $("windSong");
  if(g.ridge)return $("ridgeSong");
  if(g.delivery)return $("deliverySong");
  if(g.valley)return $("valleySong");
  if(g.shower)return $("showerSong");
  if(g.mirror)return $("mirrorSong");
  if(g.backstage)return $("backstageSong");
  if (g.spin) return $("spinSong");
  if (g.holdStage) return $("holdSong");
  if (g.circle) return $("circleSong");
  if (g.finale) return $("finaleSong");
  if (g.extraTime) return $("extraSong");
  if (g.relay) return $("relaySong");
  if (g.stands) return $("standsSong");
  if (g.kickoff) return $("kickoffSong");
  if (g.voices) return $("voicesSong");
  if (g.quiet) return $("quietSong");
  if (g.paint) return $("paintSong");
  if (g.alley) return $("alleySong");
  if (g.alex) return $("alexSong");
  if (g.run)
    return $(
      ["song", "crossingSong", "encoreSong", "marketSong", "roofSong"][g.i],
    );
  if (g.roof) return $("roofSong");
  return $(
    g.market
      ? "marketSong"
      : g.encore
        ? "encoreSong"
        : g.west
          ? "crossingSong"
          : "song",
  );
}
function renderer(g) {
  if(g.eightLive)return eightScene;
  if(g.rehearsal)return rehearsalScene;
  if(g.lightCourt)return courtyardScene;
  if(g.passLead)return passLeadScene;
  if(g.soundcheck)return soundcheckScene;
  if(g.kiteChoir)return choirScene;
  if(g.signalClouds)return cloudsScene;
  if(g.workshop)return workshopScene;
  if(g.crosswind)return crosswindScene;
  if(g.roofs)return aboveRoofsScene;
  if(g.metronome)return metronomeScene;
  if(g.echoBells)return trainEchoScene;
  if(g.rounds)return threeRoundsScene;
  if(g.rebound)return reboundScene;
  if(g.club)return footworkScene;
  if(g.windOrgan)return windOrganScene;
  if(g.ridge)return ridgeScene;
  if(g.delivery)return deliveryScene;
  if(g.valley)return valleyScene;
  if(g.shower)return showerScene;
  if(g.mirror)return mirrorScene;
  if(g.backstage)return backstageScene;
  if (g.spin) return spinScene;
  if (g.holdStage) return holdScene;
  if (g.circle) return circleScene;
  if (g.finale) return finaleScene;
  if (g.extraTime) return extraScene;
  if (g.relay) return relayScene;
  if (g.stands) return standsScene;
  if (g.kickoff) return kickoffScene;
  if (g.alex) return alexScene;
  if (g.run) return streetScene;
  if (g.roof) return roofScene;
  return g.market
    ? marketScene
    : g.encore
      ? encoreScene
      : g.west
        ? westScene
        : createScene;
}
// Both the first trip from Orlando (no Alex save yet) and a resumed trip
// use the same chapter selection.
function openAlex(p) {
  const chapter = p.alex;
  if (chapter?.voices?.active) return new Voices(p, event);
  if (chapter?.quiet?.active) return new Quiet(p, event);
  if (chapter?.paint?.active) return new Paint(p, event);
  if (chapter?.alley?.active) return new Alley(p, event);
  return new Alex(p, event);
}
let g = initial.p.eightLive?.active ? new EightStages(initial.p,event) : initial.p.rehearsal?.active ? new LastRehearsal(initial.p,event) : initial.p.lightCourt?.active ? new CourtyardLight(initial.p,event) : initial.p.passLead?.active ? new PassLead(initial.p,event) : initial.p.soundcheck?.active ? new Soundcheck(initial.p,event) : initial.p.kiteChoir?.active ? new KiteChoir(initial.p,event) : initial.p.signalClouds?.active ? new SignalClouds(initial.p,event) : initial.p.workshop?.active ? new Tailwind(initial.p,event) : initial.p.crosswind?.active ? new Crosswind(initial.p,event) : initial.p.roofs?.active ? new AboveRoofs(initial.p,event) : initial.p.metronome?.active ? new Metronome(initial.p,event) : initial.p.echoBells?.active ? new TrainEcho(initial.p,event) : initial.p.rounds?.active ? new ThreeRounds(initial.p,event) : initial.p.rebound?.active ? new Rebound(initial.p,event) : initial.p.club?.active ? new FootworkClub(initial.p,event) : initial.p.wind?.active ? new WindOrgan(initial.p,event) : initial.p.ridge?.active ? new Ridge(initial.p,event) : initial.p.delivery?.active ? new Delivery(initial.p,event) : initial.p.valley?.active ? new Valley(initial.p,event) : initial.p.shower?.active ? new Shower(initial.p,event) : initial.p.mirror?.active ? new Mirror(initial.p,event) : initial.p.backstage?.active ? new Backstage(initial.p,event) : initial.p.spin?.active
  ? new Spin(initial.p, event)
  : initial.p.hold?.active
    ? new Hold(initial.p, event)
    : initial.p.circle?.active
      ? new Circle(initial.p, event)
      : initial.p.finale?.active
        ? new Finale(initial.p, event)
        : initial.p.extra?.active
          ? new Extra(initial.p, event)
          : initial.p.relay?.active
            ? new Relay(initial.p, event)
            : initial.p.stands?.active
              ? new Stands(initial.p, event)
              : initial.p.mamelodi?.active
                ? new Kickoff(initial.p, event)
                : initial.p.alex?.active
                  ? openAlex(initial.p)
                  : initial.p.runs?.active >= 0
                    ? new StreetRun(initial.p, event, initial.p.runs.active)
                    : !initial.exists
                      ? new StreetRun(initial.p, event, 0)
                      : initial.p.roof?.active
                        ? new Broadcast(initial.p, event)
                        : initial.p.market?.active
                          ? new Market(initial.p, event)
                          : initial.p.encore?.active
                            ? new Encore(initial.p, event)
                            : initial.p.west && initial.p.west.area !== "east"
                              ? new Crossing(initial.p, event)
                              : new Level(initial.p, event);
if (
  !g.eightLive && !g.rehearsal && !g.lightCourt && !g.passLead && !g.soundcheck && !g.kiteChoir && !g.signalClouds && !g.workshop && !g.crosswind && !g.roofs && !g.metronome && !g.echoBells && !g.rounds && !g.rebound && !g.club && !g.windOrgan && !g.ridge && !g.delivery && !g.valley && !g.shower && !g.mirror && !g.backstage && !g.spin &&
  !g.holdStage &&
  !g.circle &&
  !g.finale &&
  !g.extraTime &&
  !g.relay &&
  !g.stands &&
  !g.kickoff &&
  !g.alex &&
  !g.run &&
  !g.roof &&
  !g.market &&
  !g.encore &&
  g.p.west?.area === "east"
)
  g.x = 0.5;
let song = soundtrack(g);
function swap(next) {
  const assist = g.assist;
  song.pause();
  release();
  const engine = view.engine;
  view.scene.dispose();
  g = next;
  g.assist = assist;
  lastBeat = -1;
  acc = 0;
  song = soundtrack(g);
  view = renderer(g)($("view"), engine, g);
  view.render(g, 1, $("reduce").checked);
  bank();
  panel("play");
}
function travel(area, story = false) {
  if (
    (area === "roof" && g.p.market?.locks !== 3) ||
    (area === "market" && !g.p.encore?.pin) ||
    (area !== "east" && g.p.round !== 3) ||
    (area === "encore" && g.p.west?.stage !== 4)
  )
    return;
  const p = g.p,
    i = areas.indexOf(area);
  if (
    !story &&
    i > 0 &&
    ![true, p.west, p.encore, p.market, p.roof][i] &&
    p.runs?.entries[i]?.done !== 3
  )
    return swap(new StreetRun(p, event, i));
  swap(destination(p, area));
  g.say(
    area === "roof"
      ? "Orlando Radio · Turn both aerials towards gold."
      : area === "market"
        ? "Market · Check the stalls and climb the awnings."
        : area === "encore"
          ? "Follow the Guard and restore the keys."
          : area === "east"
            ? "Meet Lebo by the courtyard sound pads."
            : area === "west"
              ? "Orlando West · Festival stage"
              : "Workshop · Fit two switches to power Air Dash.",
    2.8,
  );
}
function destination(p, area) {
  if (p.alex) p.alex.active = false;
  if (p.runs) {
    p.runs.active = -1;
    p.runs.replay = false;
  }
  if (p.round === 3) p.west ??= freshWest();
  if (p.encore) p.encore.active = area === "encore";
  if (p.roof) p.roof.active = area === "roof";
  if (p.market) p.market.active = area === "market";
  if (p.west && area !== "encore" && area !== "market" && area !== "roof")
    p.west.area = area;
  delete p.runs?.leg;
  const next =
    area === "roof"
      ? new Broadcast(p, event)
      : area === "market"
        ? new Market(p, event)
        : area === "encore"
          ? new Encore(p, event)
          : area === "east"
            ? new Level(p, event)
            : new Crossing(p, event);
  if (area === "east" && p.round === 3) next.x = 0.5;
  return next;
}

let screen = "loading",
  view,
  ctx,
  muted = false,
  warning = initial.warning || "",
  savedUntil = 0,
  notes = 0,
  lastBeat = -1,
  last = 0,
  acc = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
$("reduce").checked = reduced;
function tone(f, d, type = "sine", end = f, volume = 0.14, delay = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(),
    a = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(end, t + d);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(
    (volume * Number($("effects").value)) / 100,
    t + 0.012,
  );
  a.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(a).connect(ctx.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
function sound() {
  song.muted = muted;
  song.volume = (Number($("music").value) / 100) * (g.fight ? 0.62 : 0.82);
  if (screen === "play" && !muted) {
    if (!ctx && window.AudioContext) ctx = new AudioContext();
    ctx?.resume().catch(() => {});
    const requested = song,
      player = g;
    requested.play().catch((error) => {
      // A pause or chapter change cancels a pending play request normally.
      if (
        error?.name === "AbortError" ||
        requested !== song ||
        player !== g ||
        screen !== "play" ||
        muted
      )
        return;
      player.say("Music unavailable. Tap the music control to retry.");
    });
  } else {
    song.pause();
    ctx?.suspend().catch(() => {});
  }
  $("mute").textContent = muted ? "×♫" : "♫";
  $("mute").setAttribute("aria-label", muted ? "Enable audio" : "Mute audio");
}
function bank() {
  if (g.roof && g.replay) return;
  warning = save(store, g.p)
    ? ""
    : "Could not save. Allow browser storage and retry before leaving.";
  savedUntil = g.t + 2;
}
function horn(k, d = 0) {
  const f = [349.23, 415.3, 523.25][k];
  tone(f, 0.49, "triangle", f, 0.21, d);
  tone(2 * f, 0.37, "sine", 2 * f, 0.07, d + 0.026);
  tone(f * 0.997, 0.52, "sine", f, 0.11, d);
}
function event(kind) {
  switch (kind) {
    case "liveVoice": {
      const hz=festivalStages[g.voice].hz;
      tone(hz,.43,"triangle",hz,.12*Number($("music").value)/100);break;
    }
    case "echoChime":{
      const pitch=[293.66,369.99,440][g.lastSound];
      tone(pitch,.46,"sine",pitch,.17);tone(pitch*2.72,.23,"sine",pitch*2.72,.05);
      break;
    }
    case "clubBell":
      horn(2);break;
    case "clubPlayback":
      g.record.forEach((time,i)=>horn(i%3,.45+time-g.record[0]));
      break;
    case "windBeat":
      tone([293.66,369.99,440][g.lane],.19,"triangle",undefined,.10*Number($("music").value)/100);
      break;
    case "windChord":
      [293.66,369.99,440].slice(0,g.count).forEach((f,i)=>tone(f,.46,"sine",f,.14,i*.06));
      break;
    case "windFlute":
      [587.33,739.99,880,739.99,587.33].forEach((f,i)=>tone(f,.31,"sine",f*1.004,.18,i*30/114));
      break;
    case "organ":
      [293.66,369.99,440,587.33].forEach((f,i)=>tone(f,.64,"sine",f,.17,i*30/113));
      break;
    case "flute":
      fluteLines[g.step].forEach((f,i)=>{
        const delay=i*30/110;
        tone(f,.48,"sine",f*1.003,.22,delay);
        tone(f*2,.18,"sine",2*f,.04,delay+.014);
      });
      break;
    case "circleWin":
      [311.13, 392, 466.16, 622.26].forEach((f, i) =>
        tone(f, 0.5, "triangle", f, 0.18, i * 0.16),
      );
      break;
    case "shape0":
    case "shape1":
    case "shape2": {
      const f = [311.13, 392, 466.16][Number(kind.at(-1))];
      tone(f, 0.38, "sine", f, 0.28);
      tone(f * 3, 0.095, "triangle", f * 2.9, 0.13);
      break;
    }
    case "wrongShape":
      tone(185, 0.22, "triangle", 138, 0.13);
      break;
    case "giantJump":
    case "giantSlide":
    case "giantLeft":
    case "giantRight": {
      const f = {
        giantJump: 784,
        giantSlide: 147,
        giantLeft: 294,
        giantRight: 440,
      }[kind];
      tone(392, 0.22, "triangle", f, 0.22);
      tone(f, 0.17, "sine", f, 0.2, 0.18);
      break;
    }
    case "trio0":
    case "trio1":
    case "trio2": {
      const f = [523.25, 196, 392][Number(kind.at(-1))];
      tone(f, 0.29, "triangle", f, 0.25);
      tone(f * 2, 0.12, "sine", f, 0.08);
      break;
    }
    case "solo0":
      horn(0);
      horn(1, 0.32);
      break;
    case "solo1":
      for (const f of [261, 329, 392]) tone(f, 0.84, "triangle", f, 0.28);
      break;
    case "solo2":
      for (const delay of [0, 0.32, 0.49])
        tone(165, 0.34, "sine", 75, 0.09, delay);
      break;
    case "railHit":
      stopAtCheckpoint();
      break;
    case "rail":
      tone(180, 0.33, "triangle", 52, 0.09);
      tone(790, 0.15, "sine", 325, 0.038);
      break;
    case "bell":
      tone(880, 0.81, "sine", 880, 0.19);
      tone(1318, 0.62, "sine", 1318, 0.08);
      break;
    case "bark":
      for (const delay of [0, 0.15])
        tone(185, 0.16, "triangle", 74, 0.22, delay);
      break;
    case "horn":
      g.pattern.forEach((k, n) => horn(k, n * 0.66));
      break;
    case "fanCall":
    case "fanReply": {
      const reply = kind === "fanReply";
      phrases[g.a.round].forEach((n, i) => {
        const f = [392, 466.16, 523.25][n],
          delay = i * 0.23;
        tone(f, 0.28, reply ? "triangle" : "sine", f, 0.17, delay);
        if (reply) tone(f * 2, 0.22, "sine", f * 2, 0.055, delay + 0.02);
      });
      break;
    }
    case "duet":
      [0, 2, 1, 0, 1, 2].forEach((k, n) => horn(k, n * 0.275));
      break;
    case "reply0":
    case "reply1":
    case "reply2":
      horn(+kind.at(-1));
      break;
    case "alexCoin":
      tone(1046, 0.23);
      tone(1568, 0.21, "sine", 1568, 0.08, 0.07);
      break;
    case "streetWin":
      if (g.j === 2) destination(g.p, areas[g.i]);
      bank();
      panel("streetWin");
      break;
    case "pad0":
    case "pad1":
    case "pad2": {
      const root = [146.83, 164.81, 174.61, 196, 130.81][g.i],
        f = root * [1, 1.25, 1.5][Number(kind.at(-1))];
      tone(f, 0.55, "sine", f, 0.23);
      tone(f * 2, 0.4, "triangle", f * 2, 0.12);
      tone(f * 3, 0.21, "sine", f * 3, 0.08, 0.08);
      break;
    }
    case "coin": {
      const f = [587, 659, 784, 880, 1175][g.count % 5];
      tone(f, 0.23);
      tone(f * 2, 0.22, "sine", f * 2, 0.08, 0.05);
      break;
    }
    case "spring":
      tone(271, 0.28, "triangle", 850);
      break;
    case "pulse":
      tone(165, 0.35, "triangle", 42, 0.35);
      tone(440, 0.25, "sine", 90);
      break;
    case "rehearse":
      for (const [i, f] of [146.83, 220, 349.23, 440, 523.25].entries())
        tone(f, 0.7, "sine", f, 0.19, i * 0.13);
      break;
    case "static":
      tone(145, 0.68, "triangle", 780, 0.08);
      tone(235, 0.82, "sine", 68, 0.13);
      break;
    case "stage":
      // A held run button must not carry the player into the first ripple.
      stopAtCheckpoint();
      break;
    case "market":
      travel("market");
      break;
    case "roll":
      for (let i = 0; i < 6; i++)
        tone(120 + i * 12, 0.085, "triangle", 63, 0.1, i * 0.15);
      break;
    case "catch1":
    case "catch2":
    case "catch3": {
      const f = [293.66, 349.23, 440][Number(kind.at(-1)) - 1];
      tone(f, 0.46, "sine", f, 0.21);
      tone(f * 1.5, 0.4, "sine", f * 1.5, 0.12, 0.1);
      break;
    }
    case "encore":
      travel("encore");
      break;
    case "key0":
    case "key1":
    case "key2": {
      const f = [293.66, 349.23, 440][Number(kind.at(-1))];
      tone(f, 0.72, "sine", f, 0.25);
      tone(f * 2, 0.31, "sine", f * 2, 0.09);
      break;
    }
    case "phrase":
      [293.66, 349.23, 440, 523.25, 440, 349.23, 293.66].forEach((f, i) =>
        tone(f, 0.52, "sine", f, 0.23, 0.25 * i),
      );
      break;
    case "east":
      travel("east");
      break;
    case "workshop":
      travel("shop");
      break;
    case "shortcut":
      travel("west");
      break;
    case "downbeat":
      [147, 220, 294, 440].forEach((f, i) =>
        tone(f, 0.4, "sine", f, 0.15, (i * 30) / 111),
      );
      break;
    case "dash":
      tone(240, 0.19, "triangle", 1160, 0.16);
      tone(490, 0.26, "sine", 125, 0.11, 0.03);
      break;
    case "save":
      bank();
      break;
    case "jump":
      tone(174, 0.18, "sine", 470, 0.085);
      break;
    case "land":
      tone(103, 0.08, "triangle", 47, 0.08);
      break;
    case "talk":
      tone(525, 0.16);
      break;
    case "echoChimeLead":tone(330,.24,"sine",495,.10);tone(660,.28,"sine",660,.07,.09);break;
    case "leadFader":case "leadPass":case "leadOpening":{
      const f=kind==="leadOpening"?mixDesks[g.a.opening].hz:g.receiver.hz;
      tone(f,.32,"triangle",f,.055+.025*g.a.level);if(kind==="leadPass")tone(f*2,.24,"sine",f*2,.085,.14);break;
    }
    case "relayMix":{
      const order=mixDesks.map((_,i)=>mixDesks[(i+g.a.opening)%4]);
      for(let i=0;i<8;i++){const f=order[i%4].hz;tone(f,.32,"triangle",f,.11,i*30/115)}
      break;
    }
    case "langaDial":{
      const f=[196,130.81,65.41][g.a.dial];tone(f*1.5,.36,"sine",f,.18);break;
    }
    case "langaBass":tone(132,.39,"sine",55,.23);tone(176,.065,"triangle",83,.10);break;
    case "langaJam":{
      const pitches=[55,110,164.81,220,293.66,329.63,440,65.41];
      pitches.forEach((f,i)=>tone(i===7?f*2:f,i===7?.58:.24,"sine",f,.13,i*30/111));break;
    }
    case "choirDial":
      tone([440,293.66,369.99][g.a.dial],.17);break;
    case "choirVoice":{
      const f=g.voice.pitch;tone(f,.42,"triangle",f,.105);tone(f*2,.5,"sine",f*2,.065,.06);break;
    }
    case "choirRehearsal":{
      const beat=60/116;
      // Seven parts enter in turn and meet on one final chord.
      [73.42,110,146.83,220,293.66,369.99,440].forEach((f,i)=>{
        tone(f,.26,i<2?"triangle":"sine",f,.075,i*beat*.7);
        tone(f,.92,"sine",f,.046,beat*5);
      });break;
    }
    case "note": {
      let f = [392, 466.16, 587.33, 698.46][notes++ % 4];
      tone(f, 0.42);
      tone(f * 2, 0.29, "sine", f * 2, 0.06, 0.08);
      break;
    }
    case "warn":
      tone(185, 0.21, "triangle", 247);
      break;
    case "wave":
      tone(115, 0.46, "triangle", 38, 0.32);
      break;
    case "hit":
      tone(190, 0.32, "sawtooth", 52, 0.065);
      break;
    case "retry":
      panel("retry");
      break;
    case "win":
      if (g.eightLive || g.rehearsal || g.lightCourt || g.passLead || g.soundcheck || g.kiteChoir || g.signalClouds || g.workshop || g.crosswind || g.roofs || g.metronome || g.echoBells || g.rounds || g.rebound || g.club || g.windOrgan || g.ridge || g.delivery || g.valley || g.shower || g.mirror || g.backstage || g.spin || g.holdStage) view.render(g, 1, $("reduce").checked);
      panel("win");
      break;
  }
}
// Keep tracking the physical input so a player knows why running has stopped.
let waitingForRunRelease = false;
function stopAtCheckpoint() {
  waitingForRunRelease = held("left") || held("right");
  g.buffer = 0;
}
const padHeld=new Set();
function release() {
  padHeld.clear();
  waitingForRunRelease = false;
  keys.clear();
  pointers.clear();
  g.buffer = 0;
  document.querySelectorAll(".down").forEach((b) => b.classList.remove("down"));
}
function missionStart(number, checkpoint) {
  return (checkpoint ? "Continue " : "Play ") + number;
}
function panel(which) {
  screen = which;
  release();
  const p = g.p;
  $("hud").classList.toggle("mirror", !!g.mirror);
  overlay.hidden = which === "play";
  $("hud").hidden = which !== "play";
  overlay.classList.toggle("intro", which === "intro");
  overlay.classList.toggle("alex", !!g.alex);
  overlay.classList.toggle("circle", !!(g.circle || g.holdStage || g.spin || g.backstage || g.mirror || g.shower || g.valley || g.delivery || g.ridge || g.windOrgan || g.club || g.rebound || g.rounds || g.echoBells || g.metronome || g.roofs || g.crosswind || g.workshop || g.signalClouds || g.kiteChoir || g.soundcheck || g.passLead || g.lightCourt || g.rehearsal || g.eightLive));
  const middle = document.querySelector('[data-key="jump"]');
  middle.classList.toggle("middle-tile", !!g.spin);
  middle.textContent = g.spin ? "Mid" : "↑";
  middle.setAttribute("aria-label", g.spin ? "Select middle tile" : g.club ? "Jump" : g.windOrgan || g.ridge || g.valley || g.delivery ? "Jump and hold to glide" : "Jump");
  if (which === "play") {
    $("view").focus();
    sound();
    return;
  }
  song.pause();
  if (which !== "win") ctx?.suspend().catch(() => {});

  $("extra").hidden =
    which === "retry" || !(g.extraTime || (g.relay && p.relay.step === 6));
  $("assistDefault").hidden = !!(g.circle || g.holdStage || g.spin || g.backstage || g.mirror || g.shower || g.valley || g.delivery || g.ridge || g.windOrgan || g.club || g.rebound || g.rounds || g.echoBells || g.metronome || g.roofs || g.crosswind || g.workshop || g.signalClouds || g.kiteChoir || g.soundcheck || g.passLead || g.lightCourt || g.rehearsal || g.eightLive);
  $("assistLive").hidden=!g.eightLive;
  $("eightLive").hidden=which==="retry" || !(g.eightLive || g.rehearsal&&g.won&&!g.replay);
  $("eightLive").textContent=g.eightLive?"Back to The Last Rehearsal · 8.4":"Eight Stages Live · 8.5";
  $("tourMenu").hidden=g.p.eightLive?.step!==10 || which==="retry";
  $("assistRehearsal").hidden=!g.rehearsal;
  $("rehearsal").hidden=which==="retry"||!(g.rehearsal||g.lightCourt&&g.won&&!g.replay);
  $("rehearsal").textContent=g.rehearsal?"Back to Light the Courtyard · 8.3":"The Last Rehearsal · 8.4";
  $("assistCourt").hidden=!g.lightCourt;
  $("lightCourt").hidden=which==="retry"||!(g.lightCourt||g.passLead&&g.won&&!g.replay);
  $("lightCourt").textContent=g.lightCourt?"Back to Pass the Lead · 8.2":"Light the Courtyard · 8.3";
  $("passLead").hidden=which==="retry"||!(g.passLead||g.soundcheck&&g.won&&!g.replay);
  $("passLead").textContent=g.passLead?"Back to Soundcheck Together · 8.1":"Pass the Lead · 8.2";
  $("assistLead").hidden=!g.passLead;
  $("soundcheck").hidden=which==="retry"||!(g.soundcheck||g.kiteChoir&&g.won&&!g.replay);
  $("soundcheck").textContent=g.soundcheck?"Back to Kite Choir · 7.5":"To Langa · Soundcheck Together";
  $("assistSoundcheck").hidden=!g.soundcheck;
  $("choir").hidden=which==="retry"||!(g.kiteChoir||g.signalClouds&&g.won&&!g.replay);
  $("choir").textContent=g.kiteChoir?"Back to A Signal in the Clouds · 7.4":"Kite Choir · 7.5";
  $("assistChoir").hidden=!g.kiteChoir;
  $("clouds").hidden=which==="retry"||!(g.signalClouds||g.workshop&&g.won&&!g.replay);
  $("clouds").textContent=g.signalClouds?"Back to Tailwind Workshop · 7.3":"A Signal in the Clouds · 7.4";
  $("assistClouds").hidden=!g.signalClouds;
  $("workshop").hidden=which==="retry"||!(g.workshop||g.crosswind&&g.won&&!g.replay);
  $("workshop").textContent=g.workshop?"Back to Crosswind · 7.2":"Tailwind Workshop · 7.3";
  $("assistWorkshop").hidden=!g.workshop;
  $("crosswind").hidden=which==="retry" || !(g.crosswind || (g.roofs && g.won && !g.replay));
  $("crosswind").textContent=g.crosswind?"Back to Above the Roofs · 7.1":"Crosswind · 7.2";
  $("assistCrosswind").hidden=!g.crosswind;
  $("roofs").hidden=which==="retry" || !(g.roofs || (g.metronome && g.won && !g.replay));
  $("roofs").textContent=g.roofs?"Back to The Metronome · 6.5":"Above the Roofs · 7.1";
  $("assistRoofs").hidden=!g.roofs;
  $("metronome").hidden=which==="retry" || !(g.metronome || (g.echoBells && g.won && !g.replay));
  $("metronome").textContent=g.metronome?"Back to Train the Echo · 6.4":"The Metronome · 6.5";
  $("assistEchoBells").hidden=!g.echoBells;
  $("echoBells").hidden=which==="retry" || !(g.echoBells || (g.rounds && g.won && !g.replay));
  $("echoBells").textContent=g.echoBells?"Back to Three Rounds · 6.3":"Train the Echo · 6.4";
  $("assistRounds").hidden=!(g.rounds||g.metronome);
  $("rounds").hidden=which==="retry" || !(g.rounds || (g.rebound && !g.replay && p.rebound.step===5));
  $("rounds").textContent=g.rounds?"Back to On the Rebound · 6.2":"Three Rounds · 6.3";
  $("assistRebound").hidden=!g.rebound;
  $("rebound").hidden=which==="retry" || !(g.rebound || (g.club && g.won));
  $("rebound").textContent=g.rebound?"Return to Footwork Club · 6.1":"On the Rebound · 6.2";
  $("upper").hidden=which==="retry" || g.replay || p.rebound?.step!==5 || !(g.relay || (g.rebound && !g.replay));
  $("upper").textContent=g.rebound && g.a.terrace?"Visit Floodlight Relay · 3.3":"Travel to Mamelodi upper terrace";
  $("assistClub").hidden=!g.club;
  $("club").hidden=which==="retry" || !(g.club || (g.windOrgan && g.won));
  $("club").textContent=g.club?"Return to Wind Organ · 5.5":"Travel to Mdantsane · 6.1";
  $("assistWind").hidden=!g.windOrgan;
  $("wind").hidden=which==="retry" || !(g.windOrgan || (g.ridge && g.won));
  $("wind").textContent=g.windOrgan?"Back to Rainbreak Ridge · 5.4":"Wind Organ · 5.5";
  $("assistRidge").hidden=!g.ridge;
  $("ridge").hidden=which==="retry" || !(g.ridge || (g.delivery && g.won));
  $("ridge").textContent=g.ridge?"Back to Market Delivery · 5.3":"Rainbreak Ridge · 5.4";
  $("assistDelivery").hidden=!g.delivery;
  $("delivery").hidden=which==="retry" || !(g.delivery || (g.valley && g.won));
  $("delivery").textContent=g.delivery?"Back to Catch the Valley · 5.2":"Market Delivery · 5.3";
  $("assistValley").hidden=!g.valley;
  $("valley").hidden=which==="retry"||!(g.valley||(g.shower&&p.shower.step===10));
  $("valley").textContent=g.valley?"Back to After the Shower · 5.1":"Catch the Valley · 5.2";
  $("assistShower").hidden=!g.shower;
  $("shower").hidden=which==="retry"||!(g.shower||(g.mirror&&p.mirror.step===36));
  $("shower").textContent=g.shower?"Back to The Mirror Crew · 4.5":"Travel to Umlazi · 5.1";
  $("assistMirror").hidden=!g.mirror;
  $("mirror").hidden=which==="retry"||!(g.mirror||(g.backstage&&p.backstage.step===14));
  $("mirror").textContent=g.mirror?"Back to Backstage Double · 4.4":"The Mirror Crew · 4.5";
  $("assistBackstage").hidden=!g.backstage;
  $("backstage").hidden=which==="retry"||!(g.backstage||(g.spin&&p.spin.moves.length===15));
  $("backstage").textContent=g.backstage?"Back to The Floor Is Yours · 4.3":"Backstage Double · 4.4";
  $("assistSpin").hidden = !g.spin;
  $("spin").hidden =
    which === "retry" || !(g.spin || (g.holdStage && p.hold.step === 5));
  $("spin").textContent = g.spin
    ? "Back to Hold That Step · 4.2"
    : "The Floor Is Yours · 4.3";
  $("assistHold").hidden = !g.holdStage;
  $("hold").hidden =
    which === "retry" || !(g.holdStage || (g.circle && p.circle.step === 4));
  $("hold").textContent = g.holdStage
    ? "Back to the Circle · 4.1"
    : "Hold That Step · 4.2";
  $("assistCircle").hidden = !g.circle;
  $("circle").hidden =
    which === "retry" || !(g.circle || (g.finale && p.finale.step === 6));
  $("circle").textContent = g.circle
    ? "Back to Mamelodi · 3.5"
    : "Step into the Circle · 4.1";
  $("finale").hidden =
    which === "retry" || !(g.finale || (g.extraTime && p.extra.step === 6));
  $("finale").textContent = g.finale
    ? "Back to 3.4"
    : "Boots and Banners · 3.5";
  $("extra").textContent = g.extraTime ? "Back to 3.3" : "Extra Time · 3.4";
  $("relay").hidden =
    which === "retry" || !(g.relay || (g.stands && p.stands.step === 8));
  $("relay").textContent = g.relay ? "Back to 3.2" : "Floodlight Relay · 3.3";
  $("stands").hidden =
    which === "retry" || !(g.stands || (g.kickoff && p.mamelodi.desk));
  $("stands").textContent = g.stands
    ? "Return to Before Kickoff · 3.1"
    : "Under the Stands · 3.2";
  $("kickoff").hidden =
    which === "retry" || !(g.kickoff || (g.voices && p.alex.voices.live));
  $("kickoff").textContent = g.kickoff
    ? "Return to Alexandra · 2.5"
    : "Travel to Mamelodi · 3.1";
  if (
    g.eightLive || g.rehearsal || g.lightCourt || g.passLead || g.soundcheck || g.kiteChoir || g.signalClouds || g.workshop || g.crosswind || g.roofs || g.metronome || g.echoBells || g.rounds || g.rebound || g.club || g.windOrgan || g.ridge || g.delivery || g.valley || g.shower || g.mirror || g.backstage || g.spin ||
    g.holdStage ||
    g.circle ||
    g.kickoff ||
    g.stands ||
    g.relay ||
    g.extraTime ||
    g.finale
  ) {
    for (const id of [
      "voices",
      "quiet",
      "paint",
      "paintHint",
      "alley",
      "alex",
      "roof",
      "hint",
      "market",
      "encore",
      "travel",
      "leaveRun",
      "streets",
    ])
      $(id).hidden = true;
    $("options").hidden = which === "intro" || which === "win";
    $("secondary").hidden = !warning;
    $("secondary").textContent = "Retry save";
    $("full").hidden = !document.fullscreenEnabled || which === "win";
    $("full").textContent = document.fullscreenElement
      ? "Exit full screen"
      : "Full screen";
    if(g.eightLive){
      $("eyebrow").textContent="LANGA  /  8.5  /  EVERYBODY IN";
      $("title").textContent=g.won?"Signal Conductor":"Eight Stages Live";
      $("description").textContent=g.won?"All eight towns can hear each other. Return to Master to hear your chosen lead start the encore, or visit a township for a remix.":"The Solo Engine has swallowed the mix. Count in at Master. Jump and sync the first three receivers above the wave. At the next three, jump, open your glider and sync in mid-air. Leave an Echo Hold on the seventh and answer at the eighth. Return to Master to pick your encore lead.";
      $("notice").textContent=warning||liveDetail(g.a);
      $("again").hidden=!g.won;$("again").textContent="Replay 8.5";
      $("primary").hidden=false;$("primary").textContent=which==="pause"?"Resume":g.won?"Play the encore":g.step?"Continue 8.5":"Play 8.5";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.rehearsal){
      $("eyebrow").textContent="LANGA  /  8.4  /  HANDS ACROSS THE STAGE";
      $("title").textContent=g.won?"The finale pass is yours":"The Last Rehearsal";
      $("description").textContent=g.won?"All four channels are ready for the finale. Visit the ensemble or replay for a Clean Duet star.":"Count in at Master. Leave an Echo Hold at the named instrument, cross to its partner, then answer with Downbeat (E) or Offbeat (X). After two warm-ups the Relay Twins cross the channels. Watch the named baton and answer on its raised cue. A missed answer keeps your call.";
      $("notice").textContent=warning||rehearsalDetail(g.a);$("again").hidden=!g.won;$("again").textContent="Replay 8.4";
      $("primary").hidden=false;$("primary").textContent=which==="pause"?"Resume":g.won?"Visit the ensemble":g.step?"Continue 8.4":"Play 8.4";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.lightCourt){
      $("eyebrow").textContent="LANGA  /  8.3  /  CERAMIC GLOW";
      $("title").textContent=g.won?"The courtyard is lit":"Light the Courtyard";
      $("description").textContent=g.won?"The artists have fitted your festival trim. Play an encore at Prism Keeper or replay for a three-turn star.":"Light the lamp, then follow its beam. Turn Sunburst, Chevron and Diamond left or right until each lights the next stand. Trace the illuminated tiles back from Diamond and pulse each facet when its shutters open. Three turns earn the star.";
      $("notice").textContent=warning||lightDetail(g.a);$("again").hidden=!g.won;$("again").textContent="Replay 8.3";
      $("primary").hidden=false;$("primary").textContent=which==="pause"?"Resume":g.won?"Visit the courtyard":g.step?"Continue 8.3":"Play 8.3";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.passLead){
      $("eyebrow").textContent="LANGA  /  8.2  /  NO SOLO";
      $("title").textContent=g.won?"The crews share the lead":"Pass the Lead";
      $("description").textContent=g.won?"Relay Mix is open. Use Opener at the master desk to choose the first crew, then play the mix.":"First pass: Drum, Bass, Keys, Horn. Start at Master. Echo Hold pins the current fader while you walk to the named desk. Use Fader + to cycle its four notches, then Pass lead at the requested level. Leave the next echo there. In the second sequence, pass when Solo Shadow lifts its hand. If it copies an unheld move, return to the last desk and use Counter.";
      $("notice").textContent=warning||leadDetail(g.a);
      $("again").hidden=!g.won;$("again").textContent="Replay 8.2";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Visit Relay Mix":g.step?"Continue 8.2":"Play 8.2";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.soundcheck){
      $("eyebrow").textContent="LANGA  /  8.1  /  LAST CABLE";
      $("title").textContent=g.won?"Eight channels, one courtyard":"Soundcheck Together";
      $("description").textContent=g.won?"The log drum is in the mix. Your backstage checkpoint and full mixing desk are open. Play the eight-channel soundcheck or replay for a clean run.":"Meet the crews at the mixing desk. Collect the clay shell, slide under the set and tune the bass voice. At the striped rig, jump and press Jump again beside the wall to reach the patch lead. Glide back to assemble the drum. Slide across each marked cable, then plug in while Cable Crawler unwinds.";
      $("notice").textContent=warning||soundcheckDetail(g.a);
      $("again").hidden=!g.won;$("again").textContent="Replay 8.1";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Visit backstage":g.step?"Continue 8.1":"Play 8.1";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.kiteChoir){
      $("eyebrow").textContent="KHAYELITSHA  /  7.5  /  SKY IN HARMONY";
      $("title").textContent=g.won?"Langa answers":"Kite Choir";
      $("description").textContent=g.won?"Aphiwe banks the high melody and your Langa route pass. Try the seven-part rehearsal at her stand, or replay and match every call on the first try.":"Meet Aphiwe, then jump right from each striped mat. Your wing opens on descent. Follow the lead kite’s symbol, change the receiver dial and press Tune. Leave an Echo Hold on the final switch. Jump back to the left and press Sing in mid-air beside each calling kite.";
      $("notice").textContent=warning||choirDetail(g.a);
      $("again").hidden=!g.won;$("again").textContent="Replay 7.5";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Visit the rehearsal":g.step?"Continue 7.5":"Play 7.5";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.signalClouds){
      $("eyebrow").textContent="KHAYELITSHA  /  7.4  /  RIBBON ROUTE";
      $("title").textContent=g.won?"The lookout answers":"A Signal in the Clouds";
      $("description").textContent=g.won?"The three relays hold steady. Your launch ramp is open. Replay to catch all three centre pennants.":"Jump right from each striped mat. Your wing opens as you descend. Aim for the centre pennant, land by the wheel and turn the frame toward the lookout. At the last roof, Lift and fly past Ribbon Racer. Lock each relay as the kite passes its post.";
      $("notice").textContent=warning||signalDetail(g.a);
      $("again").hidden=!g.won;$("again").textContent="Replay 7.4";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Visit the launch ramp":g.step?"Continue 7.4":"Play 7.4";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.workshop){
      $("eyebrow").textContent="KHAYELITSHA  /  7.3  /  PATCHWORK SKY";
      $("title").textContent=g.won?"The makers take flight":"Tailwind Workshop";
      $("description").textContent=g.won?"Your patchwork trim and workshop shortcut are ready. Use the shortcut at either end of the boardwalk.":"At each bench, cycle Tail to match the sail, then Attach. Walk to the rising ribbons and Launch. Steer against each gust until the needle reaches green, then let go. Carry both kites to the launch deck. Jump to release the Patchwork Giant’s raised loops.";
      $("notice").textContent=warning||workshopDetail(g.a);
      $("again").hidden=!g.won;$("again").textContent="Replay 7.3";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Visit the launch deck":g.step?"Continue 7.3":"Play 7.3";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.crosswind){
      $("eyebrow").textContent="KHAYELITSHA  /  7.2  /  SECOND BREATH";
      $("title").textContent=g.won?"Side by side at the summit":"Crosswind";
      $("description").textContent=g.won?"Cloud Skater answers the call from the high landing ring. Lift is yours. Replay for an unbroken flight.":"Meet Aphiwe at the chart. Jump toward a rising ribbon and press Lift as you enter it. Your wing glides automatically. Practise on two relay decks, then chain both currents alongside Cloud Skater. At the high ring, stop moving and float down, or fold the wing to descend faster.";
      $("notice").textContent=warning||crosswindDetail(g.a)+(g.replay?" · Replay keeps your earned Lift.":" · Each relay and race ribbon saves.");
      $("again").hidden=!g.won;$("again").textContent="Replay 7.2";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Play the summit call":g.step?"Continue 7.2":"Play 7.2";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.roofs){
      $("eyebrow").textContent="KHAYELITSHA  /  7.1  /  LONG HORIZON";
      $("title").textContent=g.won?"The lookout answers":"Above the Roofs";
      $("description").textContent=g.won?"Aphiwe opens the wind chart. Play the lookout call or replay all three flights for the Clear Skies mark.":"Meet Aphiwe at the kite table. Jump and land on a striped mat, then jump again and hold Jump while moving right to glide across the gap. Land beside each matching flag and tie it. At the lookout, release Tail Tangle’s two knots when its ribbons go slack.";
      $("notice").textContent=warning||roofsDetail(g.a)+(g.replay?" · Replay keeps your earned wind chart.":" · The meeting, flags and knots each save.");
      $("again").hidden=!g.won;$("again").textContent="Replay 7.1";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Open the wind chart":g.step?"Continue 7.1":"Play 7.1";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.metronome){
      $("eyebrow").textContent="MDANTSANE  /  6.5  /  EXHIBITION FINAL";
      $("title").textContent=g.won?"The three corners are live":"The Metronome";
      $("description").textContent=g.won?"Luvo sends the corner bells out on the relay. Play the three-note call, or try a perfect-time replay.":"Follow the arrows into the ring. At each clock, stay grounded and strike as the brass weight crosses the centre stripe. Switch lanes to slip a padded arm, jump the low sweep on its cue, then rebound from the striped mat and ring the high bell.";
      $("notice").textContent=warning||exhibitionDetail(g.a)+(g.replay?" · Replay keeps your earned finish.":" · Every mark saves. A missed beat can be retried here.");
      $("again").hidden=!g.won;$("again").textContent="Replay 6.5";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Play the relay":g.step?"Continue 6.5":"Play 6.5";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.echoBells){
      $("eyebrow").textContent="MDANTSANE  /  6.4  /  SECONDS OUT";
      $("title").textContent=g.won?"The exhibition ring opens":"Train the Echo";
      $("description").textContent=g.won?"The Bell Keeper lifts the curtain. Play the three saved notes, or replay to earn the unaided match star.":"Stand at the low bell and tap Echo (E) to leave your copy holding its note. Find the high bell with the same number of bars. Land on its mat, jump again when it lights up, and tap Ring (E) while the felt hood is raised.";
      $("notice").textContent=warning||echoBellDetail(g.a)+(g.replay?" · Replay keeps the earned finish.":" · Each recording and match saves. Using Hint gives up this run’s star.");
      $("again").hidden=!g.won;$("again").textContent="Replay 6.4";$("primary").hidden=false;
      $("primary").textContent=which==="pause"?"Resume":g.won?"Enter the ring":g.step?"Continue 6.4":"Play 6.4";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.rounds){
      $("eyebrow").textContent="MDANTSANE  /  6.3  /  CORNER BELL";
      $("title").textContent=g.won?"The crew invites you in":"Three Rounds";
      $("description").textContent=g.won?"You earned the Corner Bell. Play it with the crew, or replay the circuit for a clean finish.":"Follow the floor lights. Jump on the rope cue. Press X or tap Lane to sidestep the padded arm. At each bell, land on the mat, jump again and ring at the top. Finish a turn in each lane with the Double Dutch Duo.";
      $("notice").textContent=warning||roundsDetail(g.a)+(g.replay?" · Practice keeps your earned finish.":" · Every mark saves. Pause for slower ropes.");
      $("again").hidden=!g.won;$("again").textContent="Replay 6.3";
      $("primary").hidden=false;$("primary").textContent=which==="pause"?"Resume":g.won?"Play the bell":g.step?"Continue 6.3":"Play 6.3";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.rebound){
      const terrace=g.a.terrace;
      $("eyebrow").textContent=terrace?"MAMELODI  /  UPPER TERRACE":"MDANTSANE  /  6.2  /  SPRING STEP";
      $("title").textContent=terrace?"The upper terrace":g.won?"Spring Jack bows":"On the Rebound";
      $("description").textContent=g.won?(terrace?"Both chimes answered. Visit the pitch from here.":"Luvo sends two spring mats to the Mamelodi stands. Take the upper route to try them."):"Walk to the striped mat. Jump once to land on it. When it glows, tap Jump again to rebound. Press E or tap Ring near the bell at the top of your arc. Watch for Spring Jack tilting the mat and closing the ring.";
      $("notice").textContent=warning||reboundDetail(g.a)+" · Each bell saves. Pause for automatic rebounds.";
      $("again").hidden=terrace||!g.won;$("again").textContent="Replay 6.2";
      $("primary").hidden=false;$("primary").textContent=which==="pause"?"Resume":g.won?"Explore":g.step?"Continue":"Start";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.club){
      $("eyebrow").textContent="MDANTSANE  /  6.1  /  ROPE COUNT";
      $("title").textContent=g.won?"The corner bells answer":"Footwork Club";
      $("description").textContent=g.won?"The gym shortcut is open. Use either corner bell to cross the gym. Away from the gates, tap four beats to record and hear your own bell rhythm.":"Follow Luvo to each pair of footprints. Jump the three low sweeps, slide under the practice bag, then ring the corner bell. Rope Rocket runs a return relay through both ends of the ring.";
      $("notice").textContent=warning||clubDetail(g.a)+(g.replay?" · Replay keeps your earned rewards.":" · Each cleared mark saves. Pause for slower sweeps.");
      $("again").hidden=!g.won;$("again").textContent="Replay 6.1";
      $("primary").hidden=false;$("primary").textContent=g.won?"Enter the open gym":which==="pause"?"Resume":g.step?"Continue 6.1":"Play 6.1";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.windOrgan){
      $("eyebrow").textContent="UMLAZI  /  5.5  /  THREE OPEN PIPES";
      $("title").textContent=g.won?"The flute takes the lead":"Wind Organ";
      $("description").textContent=g.won?"The fans quiet down. Amahle brings in the flute player. Switching Solo off also disconnects the relay. Play the flute with the band, or replay the three pipes in a different order.":"Choose any launch arch. Hold Jump to rise straight up. On GLIDE RIGHT, steer onto the valve balcony and release Jump. Tap Pulse or press E during REST, then Drop to walk to another pipe. Watch for suction at the Bellows.";
      $("notice").textContent=warning||windDetail(g.a)+(g.replay?" · Reopening returns to the completed finale.":" · Landings and tuned valves save. Pause for longer rests.");
      $("again").hidden=!g.won;$("again").textContent="Replay 5.5";
      $("primary").hidden=false;$("primary").textContent=g.won?"Play the flute":which==="pause"?"Resume":g.a.reached?"Continue 5.5":"Play 5.5";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.ridge){
      $("eyebrow").textContent="UMLAZI  /  5.4  /  SUN THROUGH RAIN";
      $("title").textContent=g.won?"The ridge organ is singing":which==="retry"?"Return to the last rim":g.fight?"Wheel of Rain":"Rainbreak Ridge";
      $("description").textContent=g.won?"Three valves are sealed. Choose Wind Organ to tune the three pipes, or follow the brass pipes to play the ridge organ.":g.fight?"The wheel sprays the numbered valves. Stand just outside the red patch until the water stops, move in on GAP, then press E or tap Valve. Each sealed valve saves.":"Open the brass gutter beside each fan with E or Gutter. On LIFT, hold right and Jump together. Fold the wing over the next deck by releasing Jump. Land in the gold centre to collect its rim.";
      $("notice").textContent=warning||ridgeDetail(g.a)+(g.replay?" · Reopening returns to the finished ridge.":" · Every gutter, landing and valve saves.");
      $("again").hidden=!g.won;$("again").textContent="Replay 5.4";
      $("primary").hidden=false;$("primary").textContent=which==="retry"?"Retry":g.won?"Visit the organ":which==="pause"?"Resume":g.step?"Continue 5.4":"Play 5.4";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.delivery){
      $("eyebrow").textContent="UMLAZI  /  5.3  /  BASKET SWING";
      $("title").textContent=g.won?"Lower market open!":which==="retry"?"Back to the hillside":"Market Delivery";
      $("description").textContent=g.won?"Both deliveries are in. The vendors unpack the lower market and stitch a woven trim onto your glider. Choose Rainbreak Ridge to follow the water uphill, or replay for a first-swing star.":"Basket Baron is lowering produce, then flowers. Hold right and Jump to glide through the rising arrows. Release Jump above the next deck. Steer left or right to tow its net under the striped line before the basket lands.";
      $("notice").textContent=warning || deliveryDetail(g.a)+(g.replay?" · Reopening returns to your completed market.":g.won?"":" · Each landing and catch saves. Pause for longer swings.");
      $("again").hidden=!g.won;$("again").textContent="Replay 5.3";
      $("primary").hidden=false;$("primary").textContent=which==="retry"?"Retry":g.won?"Visit the market":which==="pause"?"Resume":g.step?"Continue 5.3":"Play 5.3";
      $("primary").focus({preventScroll:true});return;
    }
    if(g.valley){
      $("eyebrow").textContent="UMLAZI  /  5.2  /  FOLD OUT";
      $("title").textContent=g.won?"Glide unlocked!":which==="retry"?"Take flight again":g.step?valleyNames[g.step]:"Catch the Valley";
      $("description").textContent=g.won?"The flute player finishes the tune. Thermal Ray carries your last landing home. Choose Market Delivery to glide ahead of Basket Baron, or walk the hillside return path.":g.fight?"Watch Thermal Ray’s fins. Launch on UP. Hold right and Jump through the rising arrows. Release both over the gold centre. Land on both perches, then the Ray’s back. Pause for steady lift.":"Unfold the recorder’s fabric wing. Hold right and Jump together through the rising arrows. Keep holding until you are over the next gold pad, then release both to land. Follow two currents to the flute player.";
      $("notice").textContent=warning||valleyDetail(g.a)+(g.replay?" · Reopening returns to your win.":g.won?" · Collect 15 notes for a halo. Finish without a fall for a star.":" · Each landing saves. Reset returns to the last pad.");
      $("again").hidden=!g.won;$("again").textContent="Replay 5.2";
      $("primary").hidden=false;
      $("primary").textContent=which==="retry"?"Retry":g.won?"Walk the hillside":which==="pause"?"Resume":g.step?"Continue 5.2":"Play 5.2";
      $("primary").focus({preventScroll:true});return;
    }
    if (g.shower) {
      $("eyebrow").textContent="UMLAZI  /  5.1  /  RAIN ON CANVAS";
      $("title").textContent=g.won?"The market is open!":which==="retry"?"Catch the next calm":g.step?stalls[g.lane]:"After the Shower";
      $("description").textContent=g.won?"Amahle pulls the last line tight. The vendors bring out their goods and the drying deck opens. Your new wind indicator reads the valley breeze. Choose Catch the Valley to learn Glide.":g.fight?"Gust Gecko guards two sails. Stay by the striped post when its tail lifts. On GO, run right, jump the gap and latch while the sock hangs down. Pause for steady air.":"Help Amahle secure three canopies. Run right and jump at the striped edge. Jump again in midair to reach the shelter post. At each gold ring, press Latch or E when the windsock hangs down.";
      $("notice").textContent=warning||showerDetail(g.a)+(g.replay?" · Reopening returns to your win.":g.won?" · Replay without falling or getting blown back for a star.":" · Posts, latches and suns save here. Reset returns to your last flag.");
      $("again").hidden=!g.won;
      $("again").textContent="Replay 5.1";
      $("primary").hidden=false;
      $("primary").textContent=which==="retry"?"Retry":g.won?"Visit drying deck":which==="pause"?"Resume":g.step?"Continue 5.1":"Play 5.1";
      $("primary").focus({preventScroll:true});
      return;
    }
    if (g.mirror) {
      $("eyebrow").textContent = "THEMBISA FINALE  /  4.5  /  CALL ME BACK";
      $("title").textContent = g.won
        ? "Harmony Keeper!"
        : which === "retry"
          ? "Try that call again"
          : g.step
            ? mirrorNames[g.duet]
            : "The Mirror Crew";
      $("description").textContent = g.won
        ? "Neo lowers the backing track. Both crews can finally hear each other. Lebo steps up to the mixer. “I switched on Solo to make the broadcast easier. I didn’t realise it would silence the other dancers. Let’s bring everyone back in.” You restored the percussion and finished Thembisa! Travel to Umlazi to help Amahle reopen the market."
        : g.duet === 0
          ? "Copy the crew’s two numbers. Stand on the first pad and tap Echo or E. Jump and land on the second pad, then tap Sync. Walk with arrows or A and D. Jump twice with ↑ or Space. Short hops and jumping in place both count. Return brings you back to your echo."
          : g.duet === 1
            ? "Read the call backwards. Leave Echo on the second number and jump onto the first. When the crew poses, tap Sync or E. Gold earns an extra note."
            : "Reflect BOTH numbers across pad 3. Swap 1 with 5 and 2 with 4. Keep 3. Leave Echo on the first reflected pad, land on the other and tap Sync.";
      $("notice").textContent =
        warning ||
        mirrorDetail({ ...g.a, notes: g.noteMask }) +
          (g.replay
            ? " · Reopening returns to your win."
            : g.won
              ? " · Take the lead with Dance or replay for missed gold notes."
              : " · Echo, landing and Sync each save. Hint or X shows the answer. Pause for steady gold.");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 4.5";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry"
          : g.won
            ? "Dance together"
            : which === "pause"
              ? "Resume"
              : g.step
                ? "Continue 4.5"
                : "Play 4.5";
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.backstage) {
      $("eyebrow").textContent = "THEMBISA  /  4.4  /  SHADOW PARTNER";
      $("title").textContent = g.won
        ? "Stage Director!"
        : which === "retry"
          ? "Try the crossing again"
          : g.fight
            ? "Curtain Caller"
            : "Backstage Double";
      $("description").textContent = g.won
        ? "The hall is open! Choose The Mirror Crew for the Thembisa finale. Take a bow or replay for the gold halo and a clean star."
        : g.fight
          ? "Cut the three curtain ties. Jump over the moving pink hems. Pin each lift. At the rope, wait for GOLD and tap Pull or Open. Pause for a clear path and a steady gold cue."
          : "Raise the sun and moon for the dancers. Tap Echo or press E on blue. Run to the lift, jump aboard and choose Pin to extend the bridge. Use the gold switch. Each raised set changes the way back. Jump twice with ↑ or Space.";
      $("notice").textContent =
        warning ||
        backstageDetail(g.a) +
          (g.replay
            ? " · Reopening returns to your win."
            : g.won
              ? ""
              : " · Each pin and gold switch saves. Reset or X returns to your checkpoint.");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 4.4";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry"
          : g.won
            ? "Take a bow"
            : which === "pause"
              ? "Resume"
              : g.step
                ? "Continue 4.4"
                : "Play 4.4";
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.spin) {
      $("eyebrow").textContent = "THEMBISA  /  4.3  /  HEEL TO TOE";
      $("title").textContent = g.won
        ? "Floor Captain!"
        : which === "retry"
          ? "Try that step again"
          : g.fight
            ? "Spin Master"
            : "The Floor Is Yours";
      $("description").textContent = g.won
        ? "Choose Backstage Double for 4.4. You earned split-colour soles. Watch the crowd repeat your moves, then tap Dance to lead, or replay for missing notes and the clean star."
        : g.fight
          ? "Match the shape on your partner’s floor when following. When leading, choose a different shape. Remember your final two leads and repeat them backwards. Hint reveals the next tile. Pause for untimed turns and hints."
          : "You dance on the left. Follow by matching Neo’s shape. Lead by choosing a different shape for Neo to copy. Tap a tile or move one place with ◀ ▶ or A/D. Mid or Space selects the middle. Confirm with Step, Lead or E. Watch where the shapes move after each turn.";
      $("notice").textContent =
        warning ||
        spinDetail({ ...g.a, notes: g.noteMask }) +
          (g.replay
            ? " · Reopening returns to your win."
            : g.won
              ? ""
              : " · Every correct step saves. Answer before the eight gold lights fade to earn a note.");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 4.3";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry"
          : g.won
            ? "Practice circle"
            : which === "pause"
              ? "Resume"
              : g.step
                ? "Continue 4.3"
                : "Play 4.3";
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.holdStage) {
      $("eyebrow").textContent = "THEMBISA  /  4.2  /  A LITTLE LONGER";
      $("title").textContent = g.won
        ? "Echo Keeper!"
        : which === "retry"
          ? "Back to the last link"
          : g.fight
            ? "Twin Deck"
            : "Hold That Step";
      $("description").textContent = g.won
        ? "You linked both decks and earned Echo Hold. The crew can dance together again! Replay to collect missed notes or earn a clean star."
        : g.fight
          ? "Leave a copy on ECHO. Twin Deck drops the striped section first. Jump twice to cross, then tap Link on the gold switch. The next round reverses direction. Pause for more time."
          : "Stand on ECHO and tap Echo or press E. Your copy holds the switch. Run across the rising bridge and tap Link or E on the gold pad before time runs out. Jump twice with ↑ or Space. Reset or X returns you to the starting pad.";
      $("notice").textContent =
        warning ||
        holdDetail(g.a) +
          (g.replay
            ? " · Practice. Reopening returns to your win."
            : g.won
              ? " · Choose The Floor Is Yours for 4.3."
              : " · Each link saves. Reopening restarts the current crossing.");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 4.2";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry"
          : g.won
            ? "Celebrate"
            : which === "pause"
              ? "Resume"
              : g.step
                ? "Continue 4.2"
                : "Play 4.2";
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.circle) {
      $("eyebrow").textContent = "THEMBISA  /  4.1  /  THREE SHAPES";
      $("title").textContent = g.won
        ? "Circle Leader!"
        : which === "retry"
          ? "Back to the last dance"
          : g.fight
            ? "Step Captain"
            : "Step into the Circle";
      $("description").textContent = g.won
        ? "Choose Hold That Step to learn Echo Hold. Rehearse to collect missed notes or earn a clean star. Your campaign win stays saved."
        : g.fight
          ? "Copy the Captain. Stand on each shape and tap Step or E. On the last shape, release both arrows and stay still until the count ends. Show or X repeats the routine."
          : "Meet Neo on the first dance floor. Watch the shapes. Move with arrows or A/D, stop on each pad and tap Step or E. Show or X repeats the dance. Jump twice with ↑ or Space to cross the moving decks. Pause for a slower demonstration.";
      $("notice").textContent =
        warning ||
        circleDetail(g.a) +
          (g.replay
            ? " · Rehearsal. Reload returns to your win."
            : " · Each correct step saves.");
      $("again").hidden = !g.won;
      $("again").textContent = "Rehearse 4.1";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry"
          : g.won
            ? "Celebrate"
            : which === "pause"
              ? "Resume"
              : g.a.arrived || g.step
                ? "Continue 4.1"
                : "Play 4.1";
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.finale) {
      $("eyebrow").textContent = "MAMELODI  /  3.5  /  FLAG LINE";
      $("title").textContent = g.won
        ? "Mamelodi lights up!"
        : which === "retry"
          ? "Try the checkpoint again"
          : g.fight
            ? "Floodlight Giant"
            : "Boots and Banners";
      $("description").textContent = g.won
        ? "The final whistle blows under all three banks of lights. You earned Mamelodi Lightkeeper! Choose Step into the Circle to travel to Thembisa. Collect all 15 notes for a halo or finish a clean run for the star."
        : g.fight
          ? "Start on the gold circle. Hold the green side for arrows. For Jump or Slide, wait for NOW. After each sequence return to the circle and tap Light (E). Each bank saves. Pause for slower timing."
          : "The lights went out before the final whistle! Run through three flags to raise them automatically, then face Floodlight Giant. Run with arrows or A/D. Double jump with Space, slide with X and cross light curtains on GO. Each banner saves.";
      $("notice").textContent =
        warning ||
        finaleDetail(g.a) +
          (g.replay ? " · Reload returns to your completed run." : "");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 3.5";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry checkpoint"
          : g.won
            ? "Celebrate"
            : which === "pause"
              ? "Resume"
              : missionStart("3.5", g.step);
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.extraTime) {
      $("eyebrow").textContent = "MAMELODI   /   3.4   /   TURNSTILE GROOVE";
      $("title").textContent = g.won
        ? "The gates are open!"
        : which === "retry"
          ? "Try this checkpoint again"
          : g.fight
            ? "Turnstile Trio"
            : "Extra Time";
      $("description").textContent = g.won
        ? "The supporters are inside. You earned Gate Maestro. Find all 15 notes for the halo and finish without a mistake for the star."
        : g.fight
          ? "Stand on the gold circle and press Start. Copy the moves from left to right. The first move starts the timer. Use Jump, Slide and Stamp (Space, X and E). Pause for slower timing."
          : "Get three tickets before extra time. Run with the arrows or A/D. Jump cases with Space, slide under rails with X and cross each stripe on GO. Jump onto the booth and tap Punch or press E. Each ticket saves.";
      $("notice").textContent =
        warning ||
        extraDetail(g.a) +
          (g.replay
            ? " · Reload returns to your completed run. Rewards carry over."
            : "");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 3.4";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry checkpoint"
          : g.won
            ? "Join the crowd"
            : which === "pause"
              ? "Resume"
              : missionStart("3.4", g.step);
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.relay) {
      $("eyebrow").textContent = "MAMELODI   /   3.3   /   FULL STAND";
      $("title").textContent = g.won
        ? "The stands sing together!"
        : which === "retry"
          ? "Back to the last flag"
          : g.fight
            ? "Kit King"
            : "Floodlight Relay";
      $("description").textContent = g.won
        ? "The kit trunks unfold into seats. Orlando calls and Alexandra answers. You earned Stand Conductor. Collect 15 notes for the halo and finish without a hit for the star."
        : g.fight
          ? "Jump up the rolling trunks. Land beside the crown. When the arms lift, tap Crown or E. Take both crowns to open the new seats. Tap Jump twice for more height."
          : "Help Palesa record three supporter groups. Run with ◀ ▶ or A/D. Jump hurdles with ↑ or Space. Slide under rails with X. Cross the stripe on a bright arrow, then jump to the microphone and tap Record or E. Raise the centre flag to meet Kit King. Pause for slower lights.";
      $("notice").textContent =
        warning ||
        relayDetail(g.a) +
          (g.replay
            ? " · Reopening returns to the completed run. Rewards carry over."
            : "");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 3.3";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry checkpoint"
          : g.won
            ? "Join the crowd"
            : which === "pause"
              ? "Resume"
              : missionStart("3.3", g.step);
      $("primary").focus({ preventScroll: true });
      return;
    }
    if (g.stands) {
      $("eyebrow").textContent = "MAMELODI   /   3.2   /   LOW RAIL SHUFFLE";
      $("title").textContent = g.won
        ? "The tunnel is open!"
        : g.fight
          ? "Roller Gate"
          : "Under the Stands";
      $("description").textContent = g.won
        ? "The groundskeeper waves the band onto the pitch. You keep Slide and the Tunnel Keeper badge. Find all 15 notes for a halo or replay without a hit or fall for the Clean Run star."
        : g.fight
          ? "Jump each rolling kit case. The last shutter makes a short false lift. Stop on each gold mat and tap Slide when the arrow appears. After the second shutter, step onto the stop pad when its cover opens. Each crossing saves."
          : "Help Palesa power the west and east stands. Run with ◀ ▶ or A/D. Jump over rolling cases. On each gold mat, wait for the arrow and tap Slide or X. Jump the gaps with ↑ or Space. Tap again for height. Land beside each lamp and press Power or E. Pause to slow the shutters.";
      $("notice").textContent =
        warning ||
        standsDetail(g.a) +
          (g.replay
            ? " · Reopening returns to your completed run. Rewards carry over."
            : "");
      $("again").hidden = !g.won;
      $("again").textContent = "Replay 3.2";
      $("primary").hidden = false;
      $("primary").textContent =
        which === "retry"
          ? "Retry checkpoint"
          : g.won
            ? "Join the band"
            : which === "pause"
              ? "Resume"
              : missionStart("3.2", g.step);
      $("primary").focus({ preventScroll: true });
      return;
    }
    $("eyebrow").textContent = "MAMELODI   /   3.1   /   OPEN STAND";
    $("title").textContent = g.won
      ? "The stand lights up!"
      : g.fight
        ? "Pennant Hawk"
        : "Before Kickoff";
    $("description").textContent = g.won
      ? "Gold sun, blue wave, pink star. Palesa has the flag order for the lighting desk. Replay without taking a hit for the Clean Sheet star, or find all 15 notes for the gold halo."
      : g.fight
        ? "Draw the striped shadow away from the marked flag. When it locks, run back, jump the glowing ripple and raise the flag while the Hawk turns. Gold first, then blue. Each flag saves."
        : g.a.round === 2
          ? "Meet Palesa at the lighting desk on the right. Press Light to start the friendly."
          : "Palesa needs three flags up before the neighbourhood friendly. Jump the football and striped hurdles, ride the rolling stand and kick off the striped wall. Move with ◀ ▶ or A/D. Jump twice with ↑ or Space, dash with X and raise flags with E or the action button. Each flag saves.";
    $("notice").textContent =
      warning ||
      kickoffDetail(g.a) +
        (g.replay
          ? " · Reopening returns to the completed match. Collectibles carry over."
          : "");
    $("again").hidden = !g.won;
    $("again").textContent = "Replay 3.1";
    $("primary").hidden = false;
    $("primary").textContent =
      which === "retry"
        ? "Retry checkpoint"
        : g.won
          ? "Join the crowd"
          : which === "pause"
            ? "Resume"
            : missionStart("3.1", g.a.order);
    $("primary").focus({ preventScroll: true });
    return;
  }
  let config = {
    intro: [
      "Orlando East",
      "Meet Lebo, wake three sound pads and face Bass Bouncer. Move with ◀ ▶ or A / D. Jump with ↑ or Space. Use the turquoise button or E to interact.",
      initial.exists
        ? g.won
          ? "Revisit courtyard"
          : "Continue"
        : "Start level",
    ],
    pause: [
      "Take a breather",
      "Talk to Lebo with E or the turquoise button. Light all three pads, then run through the cyan flag. At Bass Bouncer, wait for Jump now, press Space or ↑, then stand on the lit pad. The last round has two ripples. Each round saves.",
      "Resume",
    ],
    retry: [
      "Try the next wave",
      "Your sound checks and cleared rounds are safe. Watch the speaker crouch. Jump just before the ripple reaches your feet.",
      "Retry round",
    ],
    win: [
      "Orlando is back on air!",
      "Lebo hands you the recorder. Enter the workshop for Level 1.2, or explore the courtyard and return to the flag for an encore.",
      "Explore courtyard",
    ],
  }[which];

  if (g.west)
    config = {
      intro: [
        "The Missing Downbeat",
        "The West stage has lost its downbeat. Power Air Dash in the workshop and stop Rail Rumbler. Jump with Space or ↑, dash with X or Dash, and use E or the turquoise prompt.",
        "Continue 1.2",
      ],
      pause: [
        "The Missing Downbeat",
        "Jump, then tap Dash, press X or jump again in midair. Aim with left or right. Land to recharge. Cross the centre on the turquoise arrows and use E or the brake prompt at the far pad. Switches, crossings and brakes save automatically.",
        "Resume",
      ],
      retry: [
        "Back on track",
        "Your switches and locked brakes are safe. Jump from the edge, wait a moment and Dash across. Turn on longer bridge windows below for extra time.",
        "Retry checkpoint",
      ],
      win: [
        "East and West connected!",
        "Rail Rumbler is now a lift. The shortcut runs both ways between Lebo and the West stage. " +
          (g.w.poster
            ? "You collected the balcony poster and keep Air Dash."
            : "Keep Air Dash and revisit the high East balcony for the poster."),
        "Explore West",
      ],
    }[which];
  if (g.encore)
    config = {
      intro: [
        "Spaza Guard’s Encore",
        g.won
          ? "The relay pin opens Market on the Move. Enter 1.4, replay the set or return to West."
          : "Lebo can barely hear the piano. Cue the Guard on the lit pad. Jump two pink waves, dash through gold and pulse the far key.",
        "Continue 1.3",
      ],
      pause: [
        "Follow the baton",
        "Use arrows or A/D to run. Jump with Space or ↑ when pink approaches. When gold appears, run towards the other pad, jump and press X or tap Dash in midair. Use E or the turquoise prompt to pulse. Each key saves. Assist slows waves and extends the opening.",
        "Resume",
      ],
      retry: [
        "Take it from the top",
        "Your restored keys are safe. Stay on the lit pad and jump each approaching ripple. Wait for gold before you cross. Try slower waves below.",
        "Retry round",
      ],
      win: [
        "The keys are back!",
        "Lebo plays the complete phrase. The Guard bows and opens the gate. Your Orlando relay pin is saved. Market on the Move is unlocked.",
        "Explore stage",
      ],
    }[which];
  if (g.market)
    config = {
      intro: [
        "Market on the Move",
        g.won
          ? "The market is open. Take the shortcut or retry the climb for a clean run."
          : "Roll the numbered stalls into shade, then outsmart Canopy Crab. Move with arrows or A/D. Press E or tap the turquoise action near a stall or catch.",
        "Continue 1.4",
      ],
      pause: [
        "Watch the claw",
        "Roll each stall from street level. Call Crab, then jump right onto the open stripes. Release each catch near its centre before the cloth folds. For longer gaps, jump and press X or Dash near the top. Each catch saves. Clear the whole climb without falling or reloading for a clean climb.",
        "Resume",
      ],
      retry: [
        "Back to the market",
        "Your secured catches stay open. Wait for the next awning to unroll, then jump and release its catch. Slow the awnings below for more time.",
        "Retry climb",
      ],
      win: [
        "Shade for the market!",
        "The stalls can stay open. You earned citrus suit trim and a shortcut between the alley and the roof. " +
          (g.m.clean
            ? "Clean climb earned!"
            : "Retry at stall 1 for a clean climb."),
        "Explore market",
      ],
    }[which];
  if (g.roof)
    config = {
      intro: [
        "The Rooftop Broadcast",
        g.won
          ? "Orlando is live. Rehearse on the left or replay on the right."
          : "Aim both aerials at the gold diamond. Use E or tap Turn at each dish. Link them at the centre mic, then shelter from Dial Storm. Pause for a hint.",
        "Continue 1.5",
      ],
      pause: [
        "Orlando Radio",
        "Use E or tap the action. Turn each aerial until both beams meet. Link at centre. Stand on the striped panel until the static passes, then tune the opposite radio. Repeat three times and go live at centre. Each turn saves. Replay runs are temporary.",
        "Resume",
      ],
      retry: [
        "Back to the airwaves",
        "Your tuning is safe. Stand still on the marked panel until the sweep passes. Select more time below for a slower storm.",
        "Retry sweep",
      ],
      win: [
        "Orlando is on air!",
        "All five Orlando missions complete. The rehearsal studio is open on the left. You earned the Alexandra travel pass. Travel to Alexandra to answer Zee’s horn call.",
        "Explore the roof",
      ],
    }[which];
  $("hint").hidden = !(
    g.roof &&
    !g.r.linked &&
    !g.r.hinted &&
    which === "pause"
  );
  $("roof").hidden = g.roof || p.market?.locks !== 3 || which === "retry";
  $("roof").textContent = p.roof ? "Return to 1.5" : "Enter 1.5 · Broadcast";
  $("market").hidden =
    g.roof || g.market || !p.encore?.pin || which === "retry";
  $("market").textContent = p.market ? "Return to 1.4" : "Enter 1.4 · Market";
  $("encore").hidden =
    g.roof || g.market || g.encore || p.west?.stage !== 4 || which === "retry";
  $("encore").textContent = p.encore
    ? "Return to 1.3"
    : "Enter 1.3 · Spaza Guard";
  $("travel").hidden = !(
    p.round === 3 &&
    (which === "intro" || which === "pause" || which === "win")
  );
  $("travel").textContent = g.roof
    ? "Return to market"
    : g.market
      ? "Return to 1.3"
      : g.encore
        ? "Return to West"
        : g.west
          ? "Visit Lebo"
          : "Enter 1.2 workshop";
  if (g.run) {
    for (const k of ["roof", "market", "travel", "encore"]) $(k).hidden = true;
    config =
      which === "streetWin"
        ? [
            g.name + " cleared!",
            g.count +
              "/10 coins · " +
              g.t.toFixed(1) +
              " seconds this visit" +
              (g.e.best[g.j]
                ? " · Best " + (g.e.best[g.j] / 1000).toFixed(1) + " s"
                : " · Replay without reopening to set a time") +
              (g.clean ? " · Clean run!" : "") +
              " · " +
              (g.j === 2
                ? "The crew is ready for the story mission."
                : routes[g.i][g.j + 2] + " is next."),
            g.j === 2 ? "Enter " + routes[g.i][4] : "Next street →",
          ]
        : which === "retry"
          ? [
              "Catch the beat",
              "Your music coins and cleared bots are safe for this crossing. Jump twice to cross gaps. Wait for blue shells to open before using Pulse.",
              "Retry street",
            ]
          : [
              g.name,
              "Run with ◀ ▶ or A/D. Tap Jump or Space twice to climb higher. Stomp or use Pulse (E) near all three bots, then land on the glowing pads to open the flag. Gold notes unlock street powers. Your coins, defeated bots and correct pads save here.",
              which === "pause"
                ? "Resume"
                : initial.exists
                  ? "Continue"
                  : "Start run",
            ];
  }
  $("alex").hidden = !!g.run || !p.roof?.live || which === "retry";
  $("alex").textContent = g.alex
    ? "Return to Orlando"
    : p.alex
      ? "Return to Alexandra"
      : "Travel to Alexandra · 2.1";
  $("again").hidden = !(g.alex && g.won);
  if (g.alex) {
    for (const id of ["travel", "market", "encore", "roof"])
      $(id).hidden = true;
    config =
      which === "win"
        ? [
            "Alex answers Orlando!",
            "You opened Zee’s balcony and silenced Shutter Snap. The horn duet is yours to replay. Choose Up the Alley to learn Wall Kick.",
            "Visit Zee",
          ]
        : which === "retry"
          ? [
              "Take it from the checkpoint",
              "Your notes and completed replies are safe. Turn on slower shutters for more time.",
              "Retry",
            ]
          : [
              g.fight ? "Shutter Snap" : "A Reply from Alex",
              g.won
                ? "Play the duet again, revisit Orlando or replay the street."
                : g.fight
                  ? "Start at the microphone. Double jump to the open balcony and press E or Answer while standing on it. Finish the sequence before time runs out. Jump the pink ripple in round two."
                  : "Zee heard Orlando on the radio. Help the balcony band answer back! Move with arrows or A/D. Play the blue microphone with E or Call. Pulse near the drum bot, jump twice with Space or ↑, then answer on the matching street symbols. Use ♫ Call or R to hear the pattern again. Find 15 notes for a gold halo.",
              which === "pause" ? "Resume" : g.won ? "Visit Zee" : missionStart("2.1", g.a.answered || g.a.heard || g.a.bots),
            ];
  }
  $("title").textContent = config[0];
  $("description").textContent = config[1];
  $("primary").textContent = config[2];
  $("primary").hidden = false;
  $("eyebrow").textContent =
    which === "win"
      ? "LEVEL CLEARED   /   " +
        (1 + Number(p.poster) + Number(p.clean)) +
        " OF 3 STARS"
      : "KASI QUEST 2   /   SIGNAL RUN   /   1.1";

  if (g.west)
    $("eyebrow").textContent =
      which === "win"
        ? "LEVEL 1.2 CLEARED"
        : "KASI QUEST 2   /   SIGNAL RUN   /   1.2";
  $("options").hidden = which === "intro" || which === "win";
  $("secondary").hidden = !warning;
  $("secondary").textContent = "Retry save";
  $("full").hidden = !document.fullscreenEnabled || which === "win";
  $("full").textContent = document.fullscreenElement
    ? "Exit full screen"
    : "Full screen";
  $("notice").textContent =
    warning ||
    (which === "win"
      ? (p.poster
          ? "Poster collected. "
          : "Find the poster above the fruit stall. ") +
        (p.clean
          ? "Clean crossing earned."
          : "Retry the clean crossing from the raised second pad.")
      : initial.exists && which === "intro"
        ? g.won
          ? "Completed · Workshop access earned"
          : g.fight
            ? "Bass Bouncer · " + p.round + " of 3 channels restored"
            : "Sound checks · " + p.pads + " of 3"
        : "Guest progress stays in this browser.");

  if (g.west && which === "intro" && g.w.stage >= 3)
    $("description").textContent = g.won
      ? "East and West are connected. Ride Rail Rumbler or revisit the workshop balcony."
      : "Both brakes are locked. Ride Rail Rumbler up and jump right to open the shortcut.";
  if (!warning && g.west) $("notice").textContent = westDetail(g.w);
  if (
    !warning &&
    !g.market &&
    !g.west &&
    !g.encore &&
    p.round === 3 &&
    which === "intro"
  )
    $("notice").textContent =
      p.west?.stage === 4
        ? p.encore?.pin
          ? "Market on the Move is unlocked"
          : "Spaza Guard’s Encore is unlocked"
        : "Level 1.1 complete · The Missing Downbeat is unlocked";
  if (g.encore) {
    $("eyebrow").textContent =
      which === "win"
        ? "LEVEL 1.3 CLEARED"
        : "ORLANDO   /   1.3   /   KEYS FOR ORLANDO";
    if (!warning) $("notice").textContent = encoreDetail(g.e);
  }
  if (g.market) {
    $("eyebrow").textContent =
      which === "win"
        ? "LEVEL 1.4 CLEARED"
        : "ORLANDO   /   1.4   /   ORANGE AWNING";
    if (!warning) $("notice").textContent = marketDetail(g.m);
  }
  if (g.roof) {
    $("eyebrow").textContent = g.won
      ? "ORLANDO COMPLETE · 5 / 5"
      : "ORLANDO · 1.5 · AERIAL SWING";
    if (!warning)
      $("notice").textContent =
        (g.replay ? "Practice · Original victory safe" : roofDetail(g.r)) +
        (g.r.star && !g.won ? " · Aerial star" : "");
  }
  if (g.market && p.market.locks === 3 && !warning)
    $("notice").textContent = "The Rooftop Broadcast is unlocked";
  const n = total(p);
  if (g.run) {
    $("eyebrow").textContent =
      "1." +
      (g.i + 1) +
      "   /   " +
      routes[g.i][0] +
      "   /   " +
      (g.j + 1) +
      " of 3";
    $("notice").textContent =
      warning ||
      n +
        "/150 music coins · " +
        bits(g.mask) +
        "/3 bots · " +
        (g.replay
          ? "Replay restarts this street on reopening"
          : n < 30
            ? "Wider Pulse at 30"
            : n < 75
              ? "Faster Pulse at 75"
              : n < 120
                ? "Fourth heart at 120"
                : "All street powers earned");
  }
  $("leaveRun").hidden = !(
    g.run &&
    (g.replay || [p.met, p.west, p.encore, p.market, p.roof][g.i]) &&
    which !== "streetWin"
  );
  $("streets").hidden = !!g.run || which === "retry";
  $("streets").open = false;
  $("perks").textContent =
    n +
    "/150 music coins. Street upgrades unlock at 30 (wider Pulse), 75 (faster recharge) and 120 (fourth heart). Clear a street without a hit or restart for a star. Find all ten notes on a street to unlock a gold trail. Replays keep coins and restart that street when reopened.";
  $("routeList").replaceChildren();
  if (!$("streets").hidden)
    routes.forEach(([name], i) => {
      if (!unlocked(p, i)) {
        const locked = document.createElement("small");
        locked.textContent =
          "1." + (i + 1) + " · " + name + " · Finish 1." + i + " to unlock";
        $("routeList").append(locked);
        return;
      }
      const b = document.createElement("button"),
        e = p.runs?.entries[i];
      b.textContent =
        "1." +
        (i + 1) +
        "  " +
        name +
        " · " +
        (e?.coins.reduce((s, c) => s + bits(c), 0) || 0) +
        "/30 ♪ · " +
        bits(e?.clean || 0) +
        "/3 ★" +
        (e?.done === 3
          ? " · Replay · Best splits " +
            e.best.map((t) => (t ? (t / 1000).toFixed(1) : "–")).join(" / ") +
            " s"
          : "");
      b.onclick = () =>
        swap(new StreetRun(p, event, i, e?.done === 3 ? 0 : undefined));
      $("routeList").append(b);
      if (e?.done === 3)
        for (let j = 0; j < 3; j++) {
          const pick = document.createElement("button");
          pick.className = "split";
          pick.textContent =
            routes[i][j + 1] +
            " · " +
            bits(e.coins[j]) +
            "/10 ♪ " +
            (e.clean & (1 << j) ? "★" : "");
          pick.onclick = () => swap(new StreetRun(p, event, i, j));
          $("routeList").append(pick);
        }
    });
  if (g.alex) {
    $("streets").hidden = true;
    $("eyebrow").textContent = "ALEXANDRA   /   2.1   /   WINDOW ANSWER";
    $("notice").textContent =
      warning ||
      alexDetail(g.a) +
        (g.replay ? " · Practice. Only new notes carry over." : "");
  }

  $("alley").hidden =
    !g.alex ||
    g.voices ||
    g.quiet ||
    g.paint ||
    !p.alex.live ||
    which === "retry";
  $("alley").textContent = g.alley ? "Back to Zee · 2.1" : "Up the Alley · 2.2";
  $("again").textContent = g.alley ? "Replay 2.2" : "Replay 2.1";
  if (g.alley) {
    $("eyebrow").textContent = "ALEXANDRA   /   2.2   /   UP THE ALLEY";
    $("title").textContent =
      which === "retry"
        ? "Back to the checkpoint"
        : g.won
          ? "The band is back on air!"
          : g.fight
            ? "The Bellows"
            : "Up the Alley";
    $("description").textContent = g.won
      ? "Zee opened the roof hatch. Wall Kick and the stair shortcut are yours. Choose Paint the Phrase to meet the mural crew."
      : g.fight
        ? "Stay in the centre as the walls close. When they open, jump onto the lit side pad and press Release or E. Free both tabs, then double jump to the centre hatch. Each tab saves."
        : "The Bellows is drowning out Zee’s band. Hold right against a striped wall. Jump, tap Jump again to kick away, then steer right and jump once more. Dash with X or Dash. Follow the roofs or cross below and use Pulse near a fan. Open each brass vent with E or Vent to save.";
    $("notice").textContent =
      warning ||
      alleyDetail(g.a) +
        (!g.won
          ? " · ★ Finish in four kicks or fewer · " +
            g.a.kicks +
            (g.a.kicks === 5 ? "+" : "") +
            " used"
          : "") +
        (g.replay
          ? " · Replay restarts on reopening. Collectibles carry over."
          : "");
    $("primary").textContent =
      which === "retry"
        ? "Retry"
        : g.won
          ? "Jam with the band"
          : which === "pause"
            ? "Resume"
            : missionStart("2.2", g.a.vents || g.a.kicks);
  }
  $("paint").hidden =
    !g.alex ||
    g.voices ||
    g.quiet ||
    p.alex.alley?.round !== 3 ||
    which === "retry";
  $("paint").textContent = g.paint
    ? "Back to Up the Alley · 2.2"
    : "Paint the Phrase · 2.3";
  $("paintHint").hidden =
    !g.paint || g.a.tins !== 3 || g.a.raised === 3 || g.a.hinted;
  if (g.paint) {
    $("eyebrow").textContent = "ALEXANDRA   /   2.3   /   WET PAINT WALTZ";
    $("title").textContent = g.won
      ? "The rehearsal yard is open!"
      : g.fight
        ? "Stencil Spinner"
        : "Paint the Phrase";
    $("description").textContent = g.won
      ? "The painters stitched a mural patch for you. Choose The Quiet Balcony to meet the musicians, or replay for the star."
      : g.a.locked === 3
        ? "The mural is complete. Run right through the arch to earn your patch."
        : g.fight
          ? "Stay above the roller. When the wheel opens, land on the matching platform and press Lock or E. Each lock saves. Use the slower hazards option for extra time."
          : g.a.tins === 3
            ? "Read the three pictures from left to right. Jump onto the platform named for each picture and press Raise or E. Each panel saves. Solve without the hint for a star."
            : "Bring three paint tins to the mural crew. Jump twice over gaps, dash with X and use Pulse near a roller to stop it. Wall Kick up the striped tower. Land beside each tin and press Take or E to save.";
    $("notice").textContent =
      warning ||
      paintDetail(g.a) +
        (g.replay
          ? " · Practice restarts on reopening. Rewards carry over."
          : "");
    $("again").textContent = "Replay 2.3";
    $("primary").textContent =
      which === "retry"
        ? "Retry"
        : g.won
          ? "Jam with the crew"
          : which === "pause"
            ? "Resume"
            : missionStart("2.3", g.a.tins || g.a.raised);
  }
  $("quiet").hidden =
    !g.alex || g.voices || !p.alex.paint?.patch || which === "retry";
  $("quiet").textContent = g.quiet
    ? "Back to Paint the Phrase · 2.3"
    : "The Quiet Balcony · 2.4";

  $("voices").hidden = !g.alex || !p.alex.quiet?.solo || which === "retry";
  $("voices").textContent = g.voices
    ? "Back to The Quiet Balcony · 2.4"
    : "Two Voices · 2.5";
  if (g.voices) {
    $("eyebrow").textContent = "ALEXANDRA / 2.5 / ROOFTOP FINALE";
    $("title").textContent = g.won
      ? "Alexandra is on air!"
      : g.fight
        ? "Echo Fan"
        : "Two Voices";
    $("description").textContent = g.won
      ? "“The mixer copied the loudest voice,” says Zee. “Now we can hear everyone.” Your Duet badge marks the route to Mamelodi for Before Kickoff. Replay without falling or losing a call for the star."
      : g.fight
        ? "Call from the gold mic. Jump through the ring and Reply at the blue mic before the echo fades. Watch the wind arrows. The second call reverses direction and the last ring needs two jumps. Each reply saves and brings back drums, keys, then brass."
        : g.a.round === 3
          ? "Echo Fan is still. Go right and press Live beside Zee."
          : "Carry Zee’s solo across three windy roofs. Jump twice or dash across gaps. Tune each raised aerial and press Next. Each relay saves. Finish without falls or expired calls for the star.";
    $("notice").textContent =
      warning ||
      voicesDetail(g.a) +
        (g.replay
          ? " · Replay restarts on reopening. Rewards carry over."
          : "");
    $("again").textContent = "Replay 2.5";
    $("primary").textContent =
      which === "retry"
        ? "Retry"
        : g.won
          ? "Play the duet"
          : which === "pause"
            ? "Resume"
            : missionStart("2.5", g.a.masts);
  }
  if (g.quiet) {
    $("eyebrow").textContent = "ALEXANDRA   /   2.4   /   SOFTEST NOTE";
    $("title").textContent = g.won
      ? "Zee saved the solo!"
      : g.fight
        ? "Hush Hound"
        : "The Quiet Balcony";
    $("description").textContent = g.won
      ? "Zee is ready. Choose Two Voices to take the lift to the Alexandra finale."
      : g.a.round === 2
        ? "Walk right into the backstage lift and press Lift or E to save the solo."
        : g.fight
          ? "Ring the bell to draw the pup away. Run along the woven mats, jump over the striped metal and press Solo or E at the opposite microphone before time runs out. Dashing makes noise. The second crossing reverses direction."
          : g.a.heard === 3
            ? "Compare the bars above each musician. Stand on the gold pad below the softest one and press Pick or E. A correct first choice earns a star when you finish."
            : "Jump twice to reach each balcony. Press Ask or E as the shutters open. Watch the bars above the musician. Fewer bars mean softer music. Each reply saves. Choose Next to move on.";
    $("notice").textContent =
      warning ||
      quietDetail(g.a) +
        (g.replay
          ? " · Replay restarts on reopening. Rewards carry over."
          : "");
    $("again").textContent = "Replay 2.4";
    $("primary").textContent =
      which === "retry"
        ? "Retry"
        : g.won
          ? "Jam with the band"
          : which === "pause"
            ? "Resume"
            : missionStart("2.4", g.a.heard);
  }
  $("primary").focus({ preventScroll: true });
}
$("tourVisit").onclick=()=>{
  const p=g.p, i=$("tourTown").selectedIndex;
  if(p.eightLive?.step!==10 || i<0 || i>=festivalStages.length)return;
  for(const part of Object.values(p))if(part && part.active===true)part.active=false;
  if(p.runs){p.runs.active=-1;p.runs.replay=false;delete p.runs.leg}
  const finals=[null,Voices,Finale,Mirror,WindOrgan,Metronome,KiteChoir,EightStages];
  swap(i===0?destination(p,"roof"):new finals[i](p,event));panel("intro");
};
$("eightLive").onclick=()=>{
  if(g.eightLive){g.p.eightLive.active=false;swap(new LastRehearsal(g.p,event))}
  else if(g.rehearsal&&g.won&&!g.replay)swap(new EightStages(g.p,event));
  panel("intro");
};
$("rehearsal").onclick=()=>{
  if(g.rehearsal){g.p.rehearsal.active=false;swap(new CourtyardLight(g.p,event))}
  else if(g.lightCourt&&g.won&&!g.replay)swap(new LastRehearsal(g.p,event));
  panel("intro");
};
$("lightCourt").onclick=()=>{
  if(g.lightCourt){g.p.lightCourt.active=false;swap(new PassLead(g.p,event))}
  else if(g.passLead&&g.won&&!g.replay)swap(new CourtyardLight(g.p,event));
  panel("intro");
};
$("passLead").onclick=()=>{
  if(g.passLead){g.p.passLead.active=false;swap(new Soundcheck(g.p,event))}
  else if(g.soundcheck&&g.won&&!g.replay)swap(new PassLead(g.p,event));
  panel("intro");
};
$("soundcheck").onclick=()=>{
  if(g.soundcheck){g.p.soundcheck.active=false;swap(new KiteChoir(g.p,event))}
  else if(g.kiteChoir&&g.won&&!g.replay)swap(new Soundcheck(g.p,event));
  panel("intro");
};
$("choir").onclick=()=>{
  if(g.kiteChoir){g.p.kiteChoir.active=false;swap(new SignalClouds(g.p,event))}
  else if(g.signalClouds&&g.won&&!g.replay)swap(new KiteChoir(g.p,event));
  panel("intro");
};
$("clouds").onclick=()=>{
  if(g.signalClouds){g.p.signalClouds.active=false;swap(new Tailwind(g.p,event))}
  else if(g.workshop&&g.won&&!g.replay)swap(new SignalClouds(g.p,event));
  panel("intro");
};
$("workshop").onclick=()=>{
  if(g.workshop){g.p.workshop.active=false;swap(new Crosswind(g.p,event))}
  else if(g.crosswind&&g.won&&!g.replay)swap(new Tailwind(g.p,event));
  panel("intro");
};
$("crosswind").onclick=()=>{
  if(g.crosswind){g.p.crosswind.active=false;swap(new AboveRoofs(g.p,event))}
  else if(g.roofs && g.won && !g.replay)swap(new Crosswind(g.p,event));
  panel("intro");
};
$("roofs").onclick=()=>{
  if(g.roofs){g.p.roofs.active=false;swap(new Metronome(g.p,event))}
  else if(g.metronome && g.won && !g.replay)swap(new AboveRoofs(g.p,event));
  panel("intro");
};
$("metronome").onclick=()=>{
  if(g.metronome){g.p.metronome.active=false;swap(new TrainEcho(g.p,event))}
  else if(g.echoBells && g.won && !g.replay)swap(new Metronome(g.p,event));
  panel("intro");
};
$("echoBells").onclick=()=>{
  if(g.echoBells){g.p.echoBells.active=false;swap(new ThreeRounds(g.p,event))}
  else if(g.rounds && g.won && !g.replay)swap(new TrainEcho(g.p,event));
  panel("intro");
};
$("rounds").onclick=()=>{
  if(g.rounds){g.p.rounds.active=false;g.p.rebound.terrace=false;swap(new Rebound(g.p,event))}
  else if(g.rebound && !g.replay && g.p.rebound.step===5)swap(new ThreeRounds(g.p,event));
  panel("intro");
};
$("rebound").onclick=()=>{
  if(g.rebound){g.p.rebound.active=false;g.p.rebound.terrace=false;swap(new FootworkClub(g.p,event))}
  else if(g.club && g.won)swap(new Rebound(g.p,event));
  panel("intro");
};
$("upper").onclick=()=>{
  if(g.p.rebound?.step!==5 || g.replay)return;
  if(g.rebound && g.a.terrace){g.a.terrace=false;g.a.active=false;swap(new Relay(g.p,event))}
  else if(g.rebound || g.relay){
    if(g.relay)g.p.relay.active=false;
    g.p.rebound.terrace=true;swap(new Rebound(g.p,event));
  }
  panel("intro");
};
$("club").onclick=()=>{
  if(g.club){g.p.club.active=false;swap(new WindOrgan(g.p,event));panel("intro")}
  else if(g.windOrgan && g.won){swap(new FootworkClub(g.p,event));panel("intro")}
};
$("wind").onclick=()=>{
  if(g.windOrgan){g.p.wind.active=false;swap(new Ridge(g.p,event))}
  else if(g.ridge && g.won){swap(new WindOrgan(g.p,event));panel("intro")}
};
$("ridge").onclick=()=>{
  if(g.ridge){g.p.ridge.active=false;swap(new Delivery(g.p,event))}
  else if(g.delivery && g.won){swap(new Ridge(g.p,event));panel("intro")}
};
$("delivery").onclick=()=>{
  if(g.delivery){g.p.delivery.active=false;swap(new Valley(g.p,event))}
  else if(g.valley && g.won){swap(new Delivery(g.p,event));panel("intro")}
};
$("valley").onclick=()=>{
  if(g.valley){g.p.valley.active=false;swap(new Shower(g.p,event))}
  else if(g.shower&&g.p.shower.step===10){swap(new Valley(g.p,event));panel("intro")}
};
$("shower").onclick=()=>{
  if(g.shower){g.p.shower.active=false;swap(new Mirror(g.p,event))}
  else if(g.mirror&&g.p.mirror.step===36){swap(new Shower(g.p,event));panel("intro")}
};
$("mirror").onclick = () => {
  if (g.mirror) {
    g.p.mirror.active = false;
    swap(new Backstage(g.p, event));
  } else if (g.backstage && g.p.backstage.step === 14) {
    swap(new Mirror(g.p, event));
    panel("intro");
  }
};
$("backstage").onclick = () => {
  if (g.backstage) {
    g.p.backstage.active = false;
    swap(new Spin(g.p, event));
  } else if (g.spin && g.p.spin.moves.length === 15) {
    swap(new Backstage(g.p, event));
    panel("intro");
  }
};
$("spin").onclick = () => {
  if (g.spin) {
    g.p.spin.active = false;
    swap(new Hold(g.p, event));
  } else if (g.holdStage && g.p.hold.step === 5) {
    swap(new Spin(g.p, event));
    panel("intro");
  }
};
$("hold").onclick = () => {
  if (g.holdStage) {
    g.p.hold.active = false;
    swap(new Circle(g.p, event));
  } else if (g.circle && g.p.circle.step === 4) swap(new Hold(g.p, event));
};
$("circle").onclick = () => {
  if (g.circle) {
    g.p.circle.active = false;
    swap(new Finale(g.p, event));
  } else if (g.finale && g.p.finale.step === 6) swap(new Circle(g.p, event));
};
$("finale").onclick = () => {
  if (g.finale) {
    g.p.finale.active = false;
    swap(new Extra(g.p, event));
  } else if (g.extraTime && g.p.extra.step === 6) swap(new Finale(g.p, event));
};
$("extra").onclick = () => {
  if (g.extraTime) {
    g.p.extra.active = false;
    swap(new Relay(g.p, event));
  } else if (g.relay && g.p.relay.step === 6) swap(new Extra(g.p, event));
};
$("relay").onclick = () => {
  if (g.relay) {
    g.p.relay.active = false;
    swap(new Stands(g.p, event));
  } else if (g.stands && g.p.stands.step === 8) swap(new Relay(g.p, event));
};
$("stands").onclick = () => {
  if (g.stands) {
    g.p.stands.active = false;
    swap(new Kickoff(g.p, event));
  } else if (g.kickoff && g.p.mamelodi.desk) swap(new Stands(g.p, event));
};
$("kickoff").onclick = () => {
  if (g.kickoff) {
    g.p.mamelodi.active = false;
    swap(new Voices(g.p, event));
  } else if (g.voices && g.p.alex.voices.live) swap(new Kickoff(g.p, event));
};
$("voices").onclick = () => {
  if (g.alex && g.p.alex.quiet?.solo)
    swap(g.voices ? new Quiet(g.p, event) : new Voices(g.p, event));
};
$("quiet").onclick = () => {
  if (g.alex && g.p.alex.paint?.patch)
    swap(g.quiet ? new Paint(g.p, event) : new Quiet(g.p, event));
};
$("paint").onclick = () => {
  if (g.alex && g.p.alex.alley?.round === 3)
    swap(g.paint ? new Alley(g.p, event) : new Paint(g.p, event));
};
$("paintHint").onclick = () => {
  if (g.paint) {
    g.hint();
    panel("play");
  }
};
$("alley").onclick = () => {
  if (g.alex && g.p.alex.live)
    swap(g.alley ? new Alex(g.p, event) : new Alley(g.p, event));
};
$("alex").onclick = () => {
  if (g.alex) return travel("roof", true);
  if (g.p.roof?.live) swap(openAlex(g.p));
};
$("again").onclick = () => {
  if(g.eightLive&&g.won)return swap(new EightStages(g.p,event,true));
  if(g.rehearsal&&g.won)return swap(new LastRehearsal(g.p,event,true));
  if(g.lightCourt&&g.won)return swap(new CourtyardLight(g.p,event,true));
  if(g.passLead&&g.won)return swap(new PassLead(g.p,event,true));
  if(g.soundcheck&&g.won)return swap(new Soundcheck(g.p,event,true));
  if(g.kiteChoir&&g.won)return swap(new KiteChoir(g.p,event,true));
  if(g.signalClouds&&g.won)return swap(new SignalClouds(g.p,event,true));
  if(g.workshop&&g.won)return swap(new Tailwind(g.p,event,true));
  if(g.crosswind&&g.won)return swap(new Crosswind(g.p,event,true));
  if(g.roofs&&g.won)return swap(new AboveRoofs(g.p,event,true));
  if(g.metronome&&g.won)return swap(new Metronome(g.p,event,true));
  if(g.echoBells&&g.won)return swap(new TrainEcho(g.p,event,true));
  if(g.rounds&&g.won)return swap(new ThreeRounds(g.p,event,true));
  if(g.rebound&&g.won&&!g.a.terrace)return swap(new Rebound(g.p,event,true));
  if(g.club&&g.won)return swap(new FootworkClub(g.p,event,true));
  if(g.windOrgan&&g.won)return swap(new WindOrgan(g.p,event,true));
  if(g.ridge&&g.won)return swap(new Ridge(g.p,event,true));
  if(g.delivery&&g.won)return swap(new Delivery(g.p,event,true));
  if(g.valley&&g.won)return swap(new Valley(g.p,event,true));
  if(g.shower&&g.won)return swap(new Shower(g.p,event,true));
  if(g.mirror&&g.won)return swap(new Mirror(g.p,event,true));
  if(g.backstage&&g.won)return swap(new Backstage(g.p,event,true));
  if (g.spin && g.won) return swap(new Spin(g.p, event, true));
  if (g.holdStage && g.won) return swap(new Hold(g.p, event, true));
  if (g.circle && g.won) return swap(new Circle(g.p, event, true));
  if (g.finale && g.won) return swap(new Finale(g.p, event, true));
  if (g.extraTime && g.won) return swap(new Extra(g.p, event, true));
  if (g.relay && g.won) return swap(new Relay(g.p, event, true));
  if (g.stands && g.won) return swap(new Stands(g.p, event, true));
  if (g.kickoff && g.won) return swap(new Kickoff(g.p, event, true));
  if (g.alex && g.won)
    swap(
      g.voices
        ? new Voices(g.p, event, true)
        : g.quiet
          ? new Quiet(g.p, event, true)
          : g.paint
            ? new Paint(g.p, event, true)
            : g.alley
              ? new Alley(g.p, event, true)
              : new Alex(g.p, event, true),
    );
};
$("listen").onclick = () => {
  if (g.alex && screen === "play") {
    g.replayCall();
    $("view").focus();
  }
};
$("roof").onclick = () => travel("roof");
$("hint").onclick = () => {
  if (g.roof) {
    g.hint();
    panel("play");
  }
};
$("market").onclick = () => travel("market");
$("encore").onclick = () => travel("encore");
$("travel").onclick = () =>
  travel(
    g.roof
      ? "market"
      : g.market
        ? "encore"
        : g.encore
          ? "west"
          : g.west
            ? "east"
            : "shop",
  );
$("leaveRun").onclick = () =>
  travel(g.i === 1 && g.p.west?.area === "west" ? "west" : areas[g.i], true);
$("primary").onclick = () => {
  if (screen === "streetWin")
    return g.j < 2
      ? swap(new StreetRun(g.p, event, g.i, g.j + 1))
      : travel(areas[g.i], true);
  if (g.run && screen === "intro") bank();
  let old = screen;
  if (old === "retry") g.spawn();
  if (g.voices && g.won) event("duet");
  if(g.eightLive&&g.won&&old!=="pause")g.conduct();
  panel("play");
  if (
    old === "win" &&
    !g.eightLive && !g.rehearsal && !g.lightCourt && !g.passLead && !g.soundcheck && !g.kiteChoir && !g.signalClouds && !g.workshop && !g.crosswind && !g.roofs && !g.metronome && !g.echoBells && !g.rounds && !g.rebound && !g.club && !g.windOrgan && !g.ridge && !g.delivery && !g.valley && !g.shower && !g.mirror && !g.backstage && !g.spin &&
    !g.holdStage &&
    !g.circle &&
    !g.finale &&
    !g.extraTime &&
    !g.relay &&
    !g.stands &&
    !g.kickoff &&
    !g.encore &&
    !g.alex
  ) {
    if (!g.roof && !g.market && !g.west)
      g.say("The courtyard remembers. Walk left to visit the neighbours.", 3);
    [294, 349, 440, 587].forEach((f, i) =>
      tone(f, 0.6, "sine", f, 0.18, i * 0.16),
    );
  }
};
$("secondary").onclick = () => {
  bank();
  panel(screen);
};
$("assist").onchange = (e) => (g.assist = e.target.checked);
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("game").requestFullscreen();
    panel(screen);
  } catch {
    $("notice").textContent = "Full screen is unavailable in this browser.";
  }
};
$("music").oninput = () =>
  (song.volume = (Number($("music").value) / 100) * 0.8);
$("pause").onclick = () => panel("pause");
$("mute").onclick = () => {
  muted = !muted;
  sound();
  // Return Space to Jump after toggling audio during play.
  if (screen === "play") $("view").focus({ preventScroll: true });
};
$("view").addEventListener("pointerdown", (e) => {
  if (screen === "play" && g.spin) view.pick(g, e.clientX, e.clientY);
});
function press(k) {
  if (g.spin && screen === "play" && (k === "left" || k === "right")) {
    g.move(k === "left" ? -1 : 1);
    return;
  }
  if (
    g.eightLive || g.rehearsal || g.lightCourt || g.passLead || g.soundcheck || g.kiteChoir || g.signalClouds || g.workshop || g.crosswind || g.roofs || g.metronome || g.echoBells || g.rounds || g.rebound || g.club || g.windOrgan || g.ridge || g.delivery || g.valley || g.shower || g.mirror || g.backstage || g.spin ||
    g.holdStage ||
    g.circle ||
    g.kickoff ||
    g.stands ||
    g.relay ||
    g.extraTime ||
    g.finale
  ) {
    if (screen === "play" && ["jump", "dash", "use"].includes(k)) g[k]();
    return;
  }
  if (screen !== "play") return;

  if ((g.voices || g.alley || g.paint || g.quiet) && k === "dash")
    return g.dash();
  if (
    k === "dash" ||
    (k === "jump" && g.canDash && !g.on && !g.spent && g.coyote <= 0)
  ) {
    const dir = Number(held("right")) - Number(held("left"));
    if (dir && !g.dashing) g.face = dir;
    startDash(g);
    return;
  }
  if ((g.voices || g.alley || g.paint || g.quiet) && k === "listen") return;
  if (g.alex && k === "listen") return g.replayCall();
  if ((g.run || g.alex) && k === "jump") return g.jump();
  if ((g.run || g.alex) && k === "dash") return;
  if (k === "jump") g.buffer = 0.14;
  if (k === "use") g.use();
}
const bindings = {
  KeyR: "listen",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "jump",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyX: "dash",
  ShiftLeft: "dash",
  ShiftRight: "dash",
  KeyE: "use",
  Enter: "use",
};
addEventListener("keydown", (e) => {
  if (e.code === "Escape" || e.code === "KeyP") {
    if (!e.repeat) {
      if (screen === "play") panel("pause");
      else if (screen === "pause") panel("play");
    }
    return;
  }
  const k = bindings[e.code];
  if (!k || screen !== "play" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (
    e.target instanceof HTMLButtonElement &&
    ["Space", "Enter"].includes(e.code) &&
    e.target.matches(":focus-visible")
  )
    return;
  e.preventDefault();
  keys.add(e.code);
  if (!e.repeat) press(k);
});
// A quick release and re-press can happen between simulation ticks on a busy phone.
function releaseCheckpointHold() {
  if (held("left") || held("right")) return;
  waitingForRunRelease = false;
  if (g.releaseDirection) g.releaseDirection = false;
}
addEventListener("keyup", (e) => {
  keys.delete(e.code);
  releaseCheckpointHold();
});
function held(k) {
  if(padHeld.has(k))return true;
  return (
    [...keys].some((code) => bindings[code] === k) ||
    [...pointers.values()].includes(k)
  );
}
document.querySelectorAll("[data-key]").forEach((b) => {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, b.dataset.key);
    b.classList.add("down");
    press(b.dataset.key);
  };
  b.onlostpointercapture =
    b.onpointercancel =
    b.onpointerup =
      (e) => {
        pointers.delete(e.pointerId);
        releaseCheckpointHold();
        if (!held(b.dataset.key)) b.classList.remove("down");
      };
  b.onclick = (e) => {
    if (e.detail === 0) press(b.dataset.key);
  };
});
function suspend() {
  release();
  if (screen === "play") panel("pause");
}
addEventListener("blur", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
function label(id, value) {
  if (
    id === "speech" &&
    (waitingForRunRelease || g.releaseDirection) &&
    (held("left") || held("right"))
  )
    value = "Release the arrow, then press again to run";
  if ($(id).textContent !== value) $(id).textContent = value;
}
function ui() {
  $("hud").classList.toggle(
    "stands",
    !!(
      g.eightLive || g.rehearsal || g.lightCourt || g.passLead || g.soundcheck || g.kiteChoir || g.signalClouds || g.workshop || g.crosswind || g.roofs || g.metronome || g.echoBells || g.rounds || g.rebound || g.club || g.windOrgan || g.ridge || g.delivery || g.valley || g.shower || g.mirror || g.backstage || g.spin ||
      g.holdStage ||
      g.circle ||
      g.stands ||
      g.relay ||
      g.extraTime ||
      g.finale
    ),
  );
  if (g.spin) {
    $("listen").hidden = true;
    $("dash").hidden = false;
    $("dash").classList.remove("used");
    $("use").classList.remove("unavailable");
    $("hud").classList.remove("street");
    label("dash", "Hint");
    label("use", g.context());
    label(
      "place",
      g.won
        ? "FLOOR CAPTAIN"
        : g.fight
          ? "SPIN MASTER · " + (g.round - 1) + "/3"
          : "THEMBISA · 4.3",
    );
    label("hearts", "♥".repeat(g.hp));
    label("count", bits(g.noteMask) + "/15 ♫ · " + g.step + "/15 steps");
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label("keys", "A D   Move · Space   Middle · E   Confirm · X   Hint");
    return;
  }
  if(g.echoBells){
    $("listen").hidden=true;$("dash").hidden=g.won;$("hud").classList.remove("street");$("use").classList.remove("unavailable");$("dash").classList.remove("used");
    label("use",g.context());label("dash","Hint");label("place",g.won?"EXHIBITION RING":"BELL KEEPER");
    label("count",Math.floor(g.step/2)+"/3 pairs");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:g.won?"Luvo · Your ring":(g.recorded?"Echo holds ":"Low bell ")+bellNames[g.note]);
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump / rebound · E   Echo / ring · X   Hint");return;
  }
  if(g.eightLive){
    $("listen").hidden=true;$("dash").hidden=!(g.flight||g.step>=9);$("hud").classList.remove("street");
    $("use").classList.toggle("unavailable",!g.ready);$("dash").classList.remove("used");
    label("use",g.context());label("dash",g.flight?"Glide":"Next lead");label("place",g.won?"SIGNAL CONDUCTOR":"SOLO ENGINE");
    label("count",g.lit+"/8 on air");label("hearts","");
    label("cue",g.objective());label("speech",g.guidance());
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump · E   Sync / echo / conduct · X   Glide / next lead");return;
  }
  if(g.rehearsal){
    $("listen").hidden=true;$("dash").hidden=!g.carrying;$("hud").classList.remove("street");
    $("use").classList.toggle("unavailable",!g.ready);$("dash").classList.remove("used");
    label("use",g.context());label("dash","Offbeat");label("place",g.boss?"RELAY TWINS":"THE LAST REHEARSAL");
    label("count",Math.min(4,Math.max(0,Math.floor((g.step-1)/2)))+"/4 pairs");label("hearts","");
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:rehearsalDetail(g.a));
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump · E   Echo / Downbeat · X   Offbeat");return;
  }
  if(g.lightCourt){
    $("listen").hidden=true;$("dash").hidden=!g.aligning;$("hud").classList.remove("street");$("use").classList.toggle("unavailable",!g.ready);
    label("use",g.context());label("dash","Turn right");label("place",g.boss?"PRISM KEEPER":"LIGHT THE COURTYARD");
    label("count",g.a.moves+" turns");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:lightDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · X   Turn right · E   Turn left / pulse");return;
  }
  if(g.passLead){
    $("listen").hidden=true;$("dash").hidden=g.step===0;$("hud").classList.remove("street");$("use").classList.toggle("unavailable",!g.ready);
    label("use",g.context());label("dash",g.secondary());label("place",g.step>=9?"RELAY MIX":g.step>=5?"SOLO SHADOW":"PASS THE LEAD");
    label("count",g.step>=9?"2/2 sequences":g.step===0?"Soundcheck complete":(g.step<=4?"I":"II")+" · "+((g.step-1)%4)+"/4 passed");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:leadDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · X   Adjust / counter / opener · E   Echo Hold / pass");return;
  }
  if(g.soundcheck){
    $("listen").hidden=true;$("dash").hidden=!g.on;$("hud").classList.remove("street");
    $("use").classList.toggle("unavailable",!g.ready&&g.step!==2);
    label("use",g.context());label("dash",g.step===3?"Dial":"Slide");label("place",g.won?"BACKSTAGE":g.boss?"CABLE CRAWLER":g.step<3?"CLAY STUDIO":g.step===4?"PATCH BAY":"SOUNDCHECK");
    label("count",g.step<6?Number(g.step>=2)+Number(g.step>=4)+Number(g.step>=5)+"/3 parts":g.step<9?(g.step-6)+"/3 fitted":g.step<12?(g.step-9)+"/3 sockets":(g.won?"8":"7")+"/8 channels");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:soundcheckDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump / wall-kick · X   Slide / dial · E   Action");return;
  }
  if(g.kiteChoir){
    $("listen").hidden=true;$("dash").hidden=g.on&&!g.tuning;$("hud").classList.remove("street");$("use").classList.toggle("unavailable",!g.ready);
    label("use",g.context());label("dash",g.tuning&&g.on?"Dial":g.tucked?"Spread":"Fold");label("place",g.won?"LANGA REPLIES":g.echo?"CHOIR OF KITES":"KITE RECEIVERS");
    label("count",g.echo?Math.min(3,g.step-8)+"/3 replies":Math.min(3,Math.max(0,Math.floor((g.step-1)/2)))+"/3 tuned");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:choirDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump · X   Dial / fold · E   Tune / echo / sing");return;
  }
  if(g.signalClouds){
    $("listen").hidden=true;$("dash").hidden=g.on;$("hud").classList.remove("street");$("use").classList.toggle("unavailable",!g.ready);
    label("use",g.context());label("dash",g.tucked?"Spread":"Fold");label("place",g.step<6?"SIGNAL FRAMES":g.won?"LOOKOUT":"RIBBON RACER");
    label("count",g.step<6?Math.floor(g.step/2)+"/3 aligned":Math.max(0,g.step-7)+"/3 locked");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:signalDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump · X   Fold / spread · E   Turn / lift / lock");return;
  }
  if(g.workshop){
    $("listen").hidden=true;$("dash").hidden=!(g.fitting||g.step===1||g.step===5);$("hud").classList.remove("street");$("use").classList.remove("unavailable");
    label("use",g.context());label("dash","Tail");label("place",g.step>=8?"PATCHWORK GIANT":"KITE WORKSHOP");
    label("count",Math.min(2,Math.floor(g.step/4))+"/2 delivered");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:workshopDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Walk / trim · X   Choose tail · E   Action · Space   Jump");return;
  }
  if(g.crosswind){
    $("listen").hidden=true;$("dash").hidden=g.on;$("hud").classList.remove("street");$("use").classList.remove("unavailable");
    label("use",g.context());label("dash",g.tucked?"Spread":"Fold");label("place",g.step<3?"WIND SCHOOL":g.won?"SUMMIT":"CLOUD SKATER");
    label("count",g.step<3?Math.max(0,g.step-1)+"/2 relays":Math.min(2,g.step-3)+"/2 race ribbons");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:crosswindDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump · E   Lift · X   Fold / spread");return;
  }
  if(g.roofs){
    $("listen").hidden=$("dash").hidden=true;$("hud").classList.remove("street");$("use").classList.remove("unavailable");
    label("use",g.context());label("place",g.step<4?"LOOKOUT FLAGS":g.won?"WIND CHART":"TAIL TANGLE");
    label("count",Math.max(0,Math.min(3,g.step-1))+"/3 flags");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:roofsDetail(g.a));label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump / hold to glide · E   Meet / tie / release");return;
  }
  if(g.rounds||g.metronome){
    $("listen").hidden=true;$("dash").hidden=g.won;$("hud").classList.remove("street");$("use").classList.remove("unavailable");$("dash").classList.remove("used");
    label("use",g.context());label("dash","Lane");label("place",g.metronome?(g.won?"RELAY LIVE":"CORNER "+(1+g.corner)+" / 3"):g.roundName);label("count",g.step+"/"+g.course.length+" marks");label("hearts","");
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:g.won?(g.metronome?"Luvo · All corners in time":"Luvo · Take the bell"):(g.lane?"Outside":"Inside")+" lane · "+g.target.name);
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump / rebound · X   Lane · E   Strike / ring");return;
  }
  if(g.rebound){
    $("listen").hidden=$("dash").hidden=true;$("hud").classList.remove("street");$("use").classList.remove("unavailable");
    label("use",g.context());label("place",g.a.terrace?"MAMELODI TERRACE":g.fight?"SPRING JACK":"SPRING STEP");
    label("count",g.step+"/"+g.course.length+" bells");label("hearts","");
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:g.target?.name??"Luvo · Nicely landed");
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump / rebound · E   Ring");return;
  }
  if(g.club){
    $("listen").hidden=true;$("dash").hidden=g.won;
    $("dash").classList.remove("used");$("use").classList.remove("unavailable");$("hud").classList.remove("street");
    label("dash","Slide");label("use",g.context());
    label("place",g.won?"OPEN GYM":g.fight?"ROPE ROCKET":"FOOTWORK CLUB");
    label("count",g.step+"/11 marks");label("hearts","");label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:g.won?"Luvo · Your turn":g.fight?"Ring both corner bells":"Luvo · Follow the footprints");
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Space   Jump · X   Slide · E   Ring");return;
  }
  if(g.windOrgan){
    $("listen").hidden=true;$("dash").hidden=g.won||(g.on && g.rail<0);
    $("dash").classList.remove("used");$("use").classList.remove("unavailable");$("hud").classList.remove("street");
    label("dash",g.rail>=0?"Drop":"Return");label("use",g.context());
    label("place",g.won?"UMLAZI FINALE":"WIND ORGAN");label("count",g.count+"/3 tuned");label("hearts","");
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:g.won?"Flute earned":windPipes[g.lane].name+" · "+(g.rail>=0?"Valve balcony":"Launch arch"));
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Steer · Hold Space   Ride · E   Pulse · X   Drop");return;
  }
  if(g.ridge){
    $("listen").hidden=true;$("dash").hidden=g.won||g.fight;
    $("dash").classList.remove("used");$("use").classList.remove("unavailable");$("hud").classList.remove("street");
    label("dash","Reset");label("use",g.context());
    label("place",g.won?"RIDGE ORGAN":g.fight?"WHEEL OF RAIN":"RAINBREAK RIDGE");
    label("count",g.gates+"/3 gutters · "+bits(g.a.rims)+"/3 rims");label("hearts","♥".repeat(g.hp));
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:g.won?"Sun Through Rain":g.fight?(g.step-6)+"/3 valves sealed":"Fan "+(g.deck+1)+" · "+(g.climb?"Powered":"Open the gutter"));
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Move · Hold Space   Glide · E   Gutter / valve · X   Reset");return;
  }
  if(g.delivery){
    $("listen").hidden=true;$("dash").hidden=g.catching||g.won;
    $("dash").classList.remove("used");$("use").classList.remove("unavailable");$("hud").classList.remove("street");
    label("dash","Reset");label("use",g.context());
    label("place",g.won?"LOWER MARKET":g.catching?"BASKET BARON":"UMLAZI · DELIVERY "+g.destination);
    label("count",Math.floor(g.step/2)+"/2 baskets"+(g.a.star?" ★":""));label("hearts","♥".repeat(g.hp));
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:g.won?"Woven wing trim":g.destination===1?"Produce · left line":"Flowers · right line");
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Steer / tow · Hold Space   Glide · Release   Land · E   Hint");return;
  }
  if(g.valley){
    $("listen").hidden=true;$("dash").hidden=false;
    $("dash").classList.remove("used");$("use").classList.remove("unavailable");$("hud").classList.remove("street");
    label("dash","Reset");label("use",g.context());
    label("place",g.won?"HILLSIDE OPEN":g.fight?"THERMAL RAY · "+(g.step-1)+"/3":"UMLAZI · "+(g.step+1)+"/2");
    label("hearts","♥".repeat(g.hp));label("count",bits(g.a.notes)+"/15 ♫ · "+bits(g.a.centres)+"/5 ◎");
    label("cue",g.objective());label("speech",g.t<g.until?g.msg:valleyNames[g.step]+" · "+(g.won?"Fold Out":g.gliding?"Wing open":"Hold ↑ to glide"));
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));$("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Steer · Hold Space   Glide · Release   Land · X   Reset");
    return;
  }
  if(g.shower){
    $("listen").hidden=true;
    $("dash").hidden=g.won;
    $("dash").classList.remove("used");
    $("use").classList.remove("unavailable");
    $("hud").classList.remove("street");
    label("dash","Reset");label("use",g.context());
    label("place",g.won?"UMLAZI · DRYING DECK":g.fight?"GUST GECKO · "+(g.lane-2)+"/2":"UMLAZI · "+(g.lane+1)+"/3");
    label("hearts","♥".repeat(g.hp));
    label("count",bits(g.a.suns)+"/20 ☀ · "+Math.floor(g.step/2)+"/5");
    label("cue",g.objective());
    label("speech",g.t<g.until?g.msg:g.won?"Wind indicator · "+wind(4,g.clock).state:stalls[g.lane]+" · "+({calm:"Sock down",warning:"Wind rising",gust:"Strong gust ←"})[g.weather.state]);
    label("saved",warning||(g.t<savedUntil?"✓ Saved here":""));
    $("saved").classList.toggle("bad",!!warning);
    label("keys","A D   Run · Space   Jump twice · E   Latch · X   Reset");
    return;
  }
  if (g.mirror) {
    $("listen").hidden = true;
    $("dash").hidden = g.won;
    $("dash").classList.remove("used");
    $("use").classList.remove("unavailable");
    $("hud").classList.remove("street");
    label("dash", "Hint");
    label("use", g.context());
    label(
      "place",
      g.won
        ? "HARMONY KEEPER"
        : "DUET " +
            (g.duet + 1) +
            "/3 · " +
            ["COPY", "REVERSE", "MIRROR"][g.duet],
    );
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.noteMask) + "/24 ♫ · " + Math.floor(g.step / 3) + "/12",
    );
    label("cue", g.objective());
    label(
      "speech",
      g.t < g.until
        ? g.msg
        : g.won
          ? "Call Me Back · Percussion restored"
          : g.phase === 2
            ? "Hold your pose · Gold earns an extra note"
            : "Crew   " + g.call.join(" → ") + (g.pad ? " · You " + g.pad : ""),
    );
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      "A D   Move · Space   Jump twice · E   Echo / Return / Sync · X   Hint",
    );
    return;
  }
  if (g.backstage) {
    $("listen").hidden = true;
    $("dash").hidden = g.won;
    $("dash").classList.remove("used");
    $("use").classList.remove("unavailable");
    $("hud").classList.remove("street");
    label("dash", "Reset");
    label("use", g.context());
    label(
      "place",
      g.won
        ? "STAGE DIRECTOR"
        : g.fight
          ? "CURTAIN CALLER · " + (g.leg - 3) + "/3"
          : g.title,
    );
    label("hearts", "♥".repeat(g.hp));
    label("count", bits(g.a.notes) + "/21 ♫ · " + g.step + "/14");
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      "A D   Run · Space   Jump twice · E   Echo / Pin / Switch · X   Reset",
    );
    return;
  }
  if (g.holdStage) {
    $("listen").hidden = true;
    $("dash").hidden = g.won;
    $("dash").classList.remove("used");
    $("use").classList.remove("unavailable");
    $("hud").classList.remove("street");
    label("dash", "Reset");
    label("use", g.context());
    label(
      "place",
      g.won
        ? "ECHO KEEPER"
        : g.fight
          ? "TWIN DECK · " + (g.step - 1) + "/3"
          : "THEMBISA · 4.2",
    );
    label("hearts", "♥".repeat(g.hp));
    label("count", bits(g.a.notes) + "/15 ♫ · " + g.step + "/5 links");
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label("keys", "A D   Run · Space   Jump · E   Echo / Link · X   Reset");
    return;
  }
  if (g.circle) {
    $("listen").hidden = true;
    $("dash").hidden = g.won || !g.a.arrived;
    $("dash").classList.remove("used");
    $("use").classList.remove("unavailable");
    $("hud").classList.remove("street");
    label("dash", "Show");
    label("use", g.context());
    label(
      "place",
      g.won
        ? "CIRCLE LEADER"
        : g.fight
          ? "STEP CAPTAIN · " + (g.step - 1) + "/2"
          : "THEMBISA · 4.1",
    );
    label("hearts", "♥".repeat(g.hp));
    label("count", bits(g.a.notes) + "/15 ♫ · " + g.step + "/4 dances");
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label("keys", "A D   Run · Space   Jump · E   Step · X   Show");
    return;
  }
  if (g.finale) {
    $("listen").hidden = true;
    $("dash").hidden = false;
    $("hud").classList.remove("street");
    $("dash").classList.toggle("used", g.sliding);
    $("use").classList.remove("unavailable");
    label("dash", "Slide");
    label(
      "place",
      g.fight
        ? g.engaged && g.attack !== "Light"
          ? "MOVE " + (g.cursor + 1) + " / " + g.sequence.length
          : "GIANT  /  " + (g.step - 2)
        : "MAMELODI · 3.5",
    );
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.a.notes) +
        "/15 ♫ · " +
        (g.won
          ? "Lightkeeper"
          : g.fight
            ? g.step - 3 + "/3 lit"
            : g.step + "/3 flags"),
    );
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label("keys", "A D   Run · Space   Jump · X   Slide · E   Start / Light");
    label("use", g.context());
    return;
  }
  if (g.extraTime) {
    $("listen").hidden = true;
    $("dash").hidden = false;
    $("hud").classList.remove("street");
    $("dash").classList.toggle("used", g.sliding);
    $("use").classList.remove("unavailable");
    label("dash", "Slide");
    label("place", g.fight ? "TRIO   /   " + (g.step - 2) : "MAMELODI · 3.4");
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.a.notes) +
        "/15 ♫ · " +
        (g.won
          ? "Maestro"
          : g.fight
            ? g.step - 3 + "/3 gates"
            : g.step + "/3 tickets"),
    );
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      "A D   Run · Space   Jump · X   Slide · E   Punch / Start / Stamp",
    );
    label("use", g.context());
    return;
  }
  if (g.stands || g.relay) {
    $("listen").hidden = true;
    $("dash").hidden = false;
    label("dash", "Slide");
    $("dash").classList.toggle("used", !g.on || g.sliding);
    $("hud").classList.remove("street");
    label(
      "place",
      g.relay
        ? g.fight
          ? "KIT KING"
          : "MAMELODI · 3.3"
        : g.fight
          ? "ROLLER GATE"
          : "MAMELODI · 3.2",
    );
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.a.notes) +
        "/15 ♫ · " +
        (g.won
          ? g.relay
            ? "Conductor"
            : "Tunnel Keeper"
          : g.relay
            ? g.fight
              ? g.step - 4 + "/2 crowns"
              : Math.min(3, g.step) + "/3 groups"
            : g.fight
              ? g.step - 5 + "/2 gates"
              : (g.step >= 3 ? 1 : 0) + "/2 lights"),
    );
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      g.relay
        ? "A D   Run · Space   Jump twice · X   Slide · E   Interact"
        : "A D   Run · Space   Jump twice · X   Slide · E   Power / Hint",
    );
    label("use", g.context());
    $("use").classList.toggle("unavailable", g.context() === "Lamp");
    return;
  }
  if (g.kickoff) {
    $("listen").hidden = true;
    $("dash").hidden = false;
    label("dash", g.spent ? "Spent" : "Dash");
    $("dash").classList.toggle("used", g.spent);
    $("hud").classList.remove("street");
    label("place", g.fight ? "PENNANT HAWK" : "MAMELODI · 3.1");
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.a.notes) +
        "/15 ♫ · " +
        (g.stage < 3
          ? g.stage + "/3 flags"
          : g.won
            ? "Stand Leader"
            : g.a.round + "/2 dives"),
    );
    label("cue", g.objective());
    label("speech", g.t < g.until ? g.msg : "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      "A D   Run · Space   Jump / Wall kick · X   Dash · E   Raise / Light",
    );
    label("use", g.context());
    $("use").classList.toggle(
      "unavailable",
      !["Raise", "Light", "Cheer"].includes(g.context()),
    );
    return;
  }
  if (g.voices || g.alley || g.paint || g.quiet) {
    $("listen").hidden = true;
    $("dash").hidden = false;
    label("dash", g.spent ? "Spent" : "Dash");
    $("dash").classList.toggle("used", g.spent);
    $("hud").classList.remove("street");
    label(
      "place",
      g.voices
        ? g.won
          ? "ALEXANDRA LIVE"
          : g.fight
            ? "ECHO FAN"
            : "ALEXANDRA · 2.5"
        : g.quiet
          ? g.won
            ? "SOLO SAVED"
            : g.fight
              ? "HUSH HOUND"
              : "ALEXANDRA · 2.4"
          : g.paint
            ? g.won
              ? "MURAL CREW"
              : g.fight
                ? "STENCIL SPINNER"
                : "ALEXANDRA · 2.3"
            : g.won
              ? "BAND LIVE"
              : g.fight
                ? "THE BELLOWS"
                : "ALEXANDRA · 2.2",
    );
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.a.notes) +
        "/15 ♪ · " +
        (g.voices
          ? g.a.masts < 3
            ? g.a.masts + "/3 relays"
            : g.a.round + "/3 replies"
          : g.quiet
            ? g.a.selected
              ? g.a.round + "/2 solos"
              : g.a.heard + "/3 calls"
            : g.paint
              ? g.a.tins < 3
                ? g.a.tins + "/3 tins"
                : g.a.raised < 3
                  ? g.a.raised + "/3 panels"
                  : g.a.locked + "/3 locks"
              : g.a.vents === 3
                ? g.won
                  ? "Roof open"
                  : g.a.round + "/3 locks"
                : g.a.vents + "/3 vents"),
    );
    label("cue", g.objective());
    label("speech", "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      g.voices || g.quiet
        ? "A D   Run · Space   Jump · X   Dash · E   Action"
        : "A D   Run · Space   Jump / Wall Kick · X   Dash · E   Action",
    );
    label("use", g.context());
    $("use").classList.toggle(
      "unavailable",
      g.context() === "Wait" || (g.context() === "Pulse" && !!g.cool),
    );
    return;
  }
  $("listen").hidden = !g.alex || !(g.timed || g.a.heard & (1 << g.a.answered));
  if (g.alex) {
    $("hud").classList.remove("street");
    $("dash").hidden = true;
    label(
      "place",
      g.won ? "ZEE’S BALCONY" : g.fight ? "SHUTTER SNAP" : "ALEXANDRA · 2.1",
    );
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      bits(g.a.notes) +
        "/15 ♪ · " +
        (g.a.answered === 3
          ? g.a.round + "/2 rounds"
          : g.a.answered + "/3 calls"),
    );
    label("cue", g.objective());
    label("speech", "");
    label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
    $("saved").classList.toggle("bad", !!warning);
    label(
      "keys",
      "A D   Run · Space twice   Double jump · E   Action · R   Replay call",
    );
    label("use", g.context());
    $("use").classList.toggle(
      "unavailable",
      !!g.cool && g.x < g.a.answered * 32 + 18 && g.a.answered < 3,
    );
    return;
  }
  $("hud").classList.toggle("street", !!g.run);
  if (g.run) {
    const effect = g.shield
      ? "Shield"
      : g.magnet
        ? "Magnet " + Math.ceil(g.magnet)
        : g.slow
          ? "Slow " + Math.ceil(g.slow)
          : "";
    label("place", routes[g.i][0] + "  " + (g.j + 1) + "/3");
    label("hearts", "♥".repeat(g.hp));
    label(
      "count",
      "♪ " +
        g.count +
        "/10 · " +
        (g.ready ? g.keys + "/3 pads" : bits(g.mask) + "/3 bots") +
        " " +
        effect,
    );
    $("distance").style.width =
      Math.round(100 * Math.min(1, g.x / g.map.end)) + "%";
    label("cue", g.objective());
    label("speech", "");
    label(
      "saved",
      warning || (g.t < savedUntil ? "✓ " + total(g.p) + "/150 saved" : ""),
    );
    $("saved").classList.toggle("bad", !!warning);
    $("dash").hidden = true;
    label("use", g.context());
    $("use").classList.toggle("unavailable", g.cool > 0);
    label(
      "keys",
      "A D   Run   ·   Space twice   Double jump   ·   E   Pulse   ·   Esc   Pause",
    );
    return;
  }
  label(
    "place",
    g.roof
      ? g.fight
        ? "DIAL STORM"
        : g.jam
          ? "REHEARSAL"
          : g.won
            ? "ON AIR"
            : "ORLANDO FM"
      : g.market
        ? g.fight
          ? "CANOPY CRAB"
          : "ORLANDO MARKET"
        : g.encore
          ? "SPAZA GUARD"
          : g.west
            ? g.fight
              ? "RAIL RUMBLER"
              : g.w.area === "shop"
                ? "EAST WORKSHOP"
                : "ORLANDO WEST"
            : g.fight
              ? "BASS BOUNCER"
              : "ORLANDO EAST",
  );
  $("dash").hidden = !g.canDash;
  $("dash").classList.toggle("used", !!g.spent);
  label("dash", g.spent ? "Spent" : "Dash");
  label(
    "keys",
    g.canDash
      ? "A D   Move   ·   Space   Jump   ·   X   Dash   ·   E   Use   ·   Esc   Pause"
      : "A D   Move   ·   Space   Jump   ·   E   Interact   ·   Esc   Pause",
  );

  label("hearts", "♥".repeat(g.hp) + "♡".repeat(3 - g.hp));
  label(
    "count",
    g.roof
      ? g.won
        ? "5/5 levels"
        : g.r.linked
          ? g.r.tuned + "/6 tuned"
          : Number(g.aligned(0)) + Number(g.aligned(1)) + "/2 aerials"
      : g.market
        ? g.won
          ? "Citrus trim"
          : g.climbing
            ? g.round + "/3 catches"
            : g.m.parked + "/3 stalls"
        : g.encore
          ? g.won
            ? "Relay pin"
            : g.round + "/3 keys"
          : g.west
            ? g.w.area === "shop"
              ? g.canDash
                ? "Air Dash"
                : Number(!!g.w.bits) + "/2 switches"
              : g.w.stage >= 3
                ? "Lift ready"
                : g.w.stage - 1 + "/2 brakes"
            : g.fight
              ? g.round + "/3 tuned"
              : g.won
                ? "Workshop earned"
                : g.p.pads + "/3 checks",
  );
  const speech = g.t < g.until ? g.msg : "";
  // The market camera shows the overhead rail, placing the street runner
  // behind the usual dialogue strip. Keep timed climbing instructions visible.
  const marketMessage =
    g.market && g.rolling < 0 && (!g.fight || (!g.open && g.on)) && speech;
  label("cue", marketMessage || g.objective());
  label("speech", g.roof || g.market ? "" : speech);
  label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
  $("saved").classList.toggle("bad", !!warning);
  let action = g.context();
  label("use", action);
  $("use").classList.toggle("unavailable", !action);
}
function holdPad(key,value){
  if(value)padHeld.add(key);
  else if(padHeld.delete(key) && (key==='left'||key==='right'))releaseCheckpointHold();
}
const expedition = window.MovementPad?.({
  storageKey:'wga_signal_pad_v1', south:'Jump twice / hold to Glide',west:'Pulse / interact / Echo Hold',east:'Dash or ability when unlocked',north:'Listen when available',
  activePlay:()=>screen==='play',
  selectable:()=>screen==='intro',
  menu:()=>overlay.hidden ? null : overlay,
  preferred:()=>$('primary'),
  back:()=>{if(screen==='pause')panel('play');},
  setPaused:()=>panel('pause'),
  move(x){
    const left=x<-.16, right=x>.16;
    if(left&&!padHeld.has('left'))press('left');
    if(right&&!padHeld.has('right'))press('right');
    holdPad('left',left);holdPad('right',right);
  },
  jumpHeld:v=>holdPad('jump',v), fire:v=>holdPad('use',v),
  jump:()=>press('jump'),dash:()=>{if(!g.run)press('dash');},use:()=>press('use'),openMap:()=>press('listen')
});
function frame(ms) {
  expedition?.poll();
  let dt = Math.min(0.1, (ms - last) / 1000 || 0);
  last = ms;
  if (screen === "play") {
    acc += dt;
    while (acc >= 1 / 120 && screen === "play") {
      const dir = Number(held("right")) - Number(held("left"));
      if(g.roofs||g.windOrgan||g.ridge||g.valley||g.delivery) g.update(1/120,waitingForRunRelease?0:dir,held("jump"));
      else g.update(1 / 120, waitingForRunRelease ? 0 : dir);
      acc -= 1 / 120;
    }
    if(g.windOrgan){
      const phrasing=g.rail>=0 && !g.tunedHere;
      const gain=phrasing?(g.rest?0:.48):.82;
      song.volume=Number($("music").value)/100*gain;
    }
    // Follow the recording when it advances. Silent and stalled audio retain playable visual cues.
    if(g.mirror && !song.paused && song.currentTime!==g.lastAudio){g.clock=song.currentTime;g.lastAudio=song.currentTime}
    let beat = Math.floor(
      (song.currentTime *
        (g.rehearsal || g.eightLive ? 118 : g.passLead || g.lightCourt ? 115 : g.soundcheck ? 111 : g.kiteChoir ? 116 : g.signalClouds ? 115 : g.workshop || g.crosswind ? 112 : g.roofs ? 107 : g.echoBells ? 117 : g.metronome || g.rounds ? 118 : g.rebound ? 112 : g.club ? 110 : g.windOrgan ? 114 : g.ridge ? 113 : g.valley || g.delivery ? 110 : g.shower ? 106 : g.mirror || g.backstage ? 118 : g.spin || g.holdStage
          ? 115
          : g.circle
            ? 112
            : g.finale
              ? 120
              : g.extraTime
                ? 116
                : g.relay
                  ? 117
                  : g.stands
                    ? 118
                    : g.kickoff
                      ? 116
                      : g.alex
                        ? g.voices
                          ? 120
                          : g.quiet
                            ? 115
                            : g.alley || g.paint
                              ? 112
                              : 109
                        : g.run
                          ? [108, 111, 120, 111, 114][g.i]
                          : g.roof
                            ? 114
                            : g.market
                              ? 111
                              : g.encore
                                ? 120
                                : g.west
                                  ? 111
                                  : 108)) /
        30,
    );
    if (beat !== lastBeat) {
      if(g.mirror && !muted && !song.paused){
        const part=beat%8,volume=Number($("music").value)/100;
        if(g.duet>=1&&part===3)tone(420,.09,"sine",120,.085*volume);
        if(g.duet>=2&&part===6)tone(670,.065,"triangle",180,.06*volume);
        if(g.won&&[0,5].includes(part))tone(160,.23,"sine",51,.13*volume);
      }
      if (g.relay && !muted && [1, 3, 6].slice(0, g.step).includes(beat % 8)) {
        const f = { 1: 246.94, 3: 369.99, 6: 587.33 }[beat % 8];
        tone(f, 0.38, "triangle", f, (0.08 * Number($("music").value)) / 100);
      }
      if (g.stands && !muted && g.step >= 3) {
        const part = beat % 8;
        if (part === 3 || (g.step >= 5 && part === 6)) {
          const f = part === 3 ? 329.63 : 493.88;
          tone(
            f,
            0.29,
            "triangle",
            f,
            (0.075 * Number($("music").value)) / 100,
          );
        }
      }
      if (
        g.kickoff &&
        !muted &&
        [0, 3, 6].slice(0, g.stage).includes(beat % 8)
      ) {
        const f = [293.66, 369.99, 440][[0, 3, 6].indexOf(beat % 8)];
        tone(f, 0.24, "triangle", f, (0.07 * Number($("music").value)) / 100);
      }
      if (g.voices && !muted)
        for (const [f, d, type, end, vol] of bandNotes(g.a.round, beat))
          tone(f, d, type, end, (vol * Number($("music").value)) / 100);
      // Each restored key rejoins the repeating answer on the next two-bar phrase.
      const muralBeat = [0, 3, 6].indexOf(beat % 8);
      if (g.paint && !muted && muralBeat >= 0 && muralBeat < g.a.raised) {
        const f = [349.23, 415.3, 523.25][muralBeat];
        tone(f, 0.26, "triangle", f, (0.08 * Number($("music").value)) / 100);
      }
      if (g.alley && g.won && beat % 2 === 1) {
        const f = [174.61, 220, 261.63, 196][Math.floor(beat / 2) % 4];
        tone(f, 0.19, "triangle", f, (0.095 * Number($("music").value)) / 100);
      }
      if (g.alex && g.a.answered && beat % 8 === 6) {
        const f = g.fight ? 87.31 : 130.81;
        tone(f, 0.34, "sine", f / 2, (0.14 * Number($("music").value)) / 100);
      }
      if (g.run && g.mask && !muted) {
        const vol = Number($("music").value) / 100,
          base = [146.83, 164.81, 174.61, 196, 130.81][g.i];
        if (g.mask & 1 && beat % 4 === 2)
          tone(base / 2, 0.19, "sine", base / 4, 0.13 * vol);
        if (g.mask & 2 && beat % 8 === 5)
          tone(base * 3, 0.17, "triangle", base * 3, 0.045 * vol);
        if (g.mask & 4 && beat % 8 === 7)
          tone(base * 2, 0.25, "sine", base * 2, 0.1 * vol);
      }
      const answer = [0, 3, 6].indexOf(beat % 16);
      // Match the C Dorian loop. Entering the studio hands both parts to the player.
      if (g.roof && g.won) {
        const gain = Number($("music").value) / 100;
        if (g.jam && g.bass && beat % 2 === 0) {
          const f = [65.41, 98, 77.78, 87.31][Math.floor(beat / 2) % 4];
          tone(f, 0.31, "triangle", f, 0.16 * gain);
        }
        if ((!g.jam || g.keys) && answer >= 0) {
          const f = [261.63, 311.13, 392][answer];
          tone(f, 0.38, "sine", f, 0.1 * gain);
          tone(2 * f, 0.18, "sine", 2 * f, 0.035 * gain);
        }
      }
      if (g.market && answer >= 0 && answer < g.m.parked) {
        const f = [293.66, 349.23, 440][answer];
        tone(f, 0.32, "sine", f, (0.085 * Number($("music").value)) / 100);
      }
      if (g.encore && answer >= 0 && answer < g.round) {
        const f = [293.66, 349.23, 440][answer];
        tone(f, 0.38, "sine", f, (0.11 * Number($("music").value)) / 100);
      }
      lastBeat = beat;
      if (
        g.west &&
        g.w.stage >= 3 &&
        beat % 8 === 0 &&
        Number($("music").value) > 0
      ) {
        tone(146, 0.32, "sine", 48, (0.25 * Number($("music").value)) / 100);
      } else if (
        !g.alex &&
        !g.roof &&
        !g.market &&
        !g.encore &&
        g.fight &&
        beat % 2 === 0
      )
        tone(beat % 8 ? 92 : 138, 0.2, "sine", 46, 0.18);
      else if (
        !g.alex &&
        !g.roof &&
        !g.market &&
        !g.encore &&
        !g.eightLive && !g.rehearsal && !g.lightCourt && !g.passLead && !g.soundcheck && !g.kiteChoir && !g.signalClouds && !g.workshop && !g.crosswind && !g.roofs && !g.metronome && !g.echoBells && !g.rounds && !g.rebound && !g.club && !g.windOrgan && !g.ridge && !g.delivery && !g.valley && !g.shower && !g.mirror && g.won &&
        beat % 4 === 0
      )
        tone([392, 466, 587, 698][(beat / 4) % 4], 0.3, "sine", 392, 0.055);
    }
    ui();
    view.render(g, dt, $("reduce").checked);
  }
  requestAnimationFrame(frame);
}
try {
  view = renderer(g)($("view"), undefined, g);
  view.render(g, 1, true);
  panel("intro");
  requestAnimationFrame(frame);
} catch (err) {
  $("title").textContent = "The courtyard needs WebGL";
  $("description").textContent =
    "Enable hardware acceleration or try a current browser, then reload. Your previous save is untouched.";
  console.error(err);
}
