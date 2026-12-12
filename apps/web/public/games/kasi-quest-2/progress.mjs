import {validLive,mergeLive} from "./eight-stages.mjs";
import {validRehearsal,mergeRehearsal} from "./last-rehearsal.mjs";
import {validLight,mergeLight} from "./light-courtyard.mjs";
import {validLead,mergeLead} from "./pass-lead.mjs";
import {validSoundcheck,mergeSoundcheck} from "./soundcheck.mjs";
import {validChoir,mergeChoir} from "./kite-choir.mjs";
import {validSignal,mergeSignal} from "./signal-clouds.mjs";
import {validWorkshop,mergeWorkshop} from "./tailwind.mjs";
import {validCrosswind} from "./crosswind.mjs";
import {validRoofs} from "./above-roofs.mjs";
import {validMetronome} from "./metronome.mjs";
import {validEchoBells,mergeEchoBells} from "./train-echo.mjs";
import {validRounds,mergeRounds} from "./three-rounds.mjs";
import {validRebound,mergeRebound} from "./rebound.mjs";
import {validClub,mergeClub} from "./footwork.mjs";
import {validWind,mergeWind} from "./wind-organ.mjs";
import {validRidge,mergeRidge} from "./ridge.mjs";
import {validDelivery,mergeDelivery} from "./delivery.mjs";
import {validValley,mergeValley} from "./valley.mjs";
import {validShower,mergeShower} from "./shower.mjs";
import {validMirror,mergeMirror} from "./mirror.mjs";
import {validBackstage,mergeBackstage} from "./backstage.mjs";
import { validSpin, mergeSpin } from "./spin.mjs";
import { validHold, mergeHold } from "./hold.mjs";
import { validCircle, mergeCircle } from "./circle.mjs";
import { validFinale, mergeFinale } from "./finale.mjs";
import { validExtra, mergeExtra } from "./extra.mjs";
import { validRelay, mergeRelay } from "./relay.mjs";
import { validStands, mergeStands } from "./stands.mjs";
import { validKick, mergeKick } from "./kickoff.mjs";
import { validAlex, mergeAlex } from "./alex.mjs";
import { validRuns, mergeRuns } from "./streets.mjs";
export const key = "wga.kasi2.orlando-east.v1";
export const fresh = () => ({
  v: 1,
  met: false,
  pads: 0,
  arena: false,
  round: 0,
  shade: false,
  poster: false,
  clean: true,
});

export const freshWest = () => ({
  bits: 0,
  stage: 0,
  poster: false,
  area: "shop",
});
export function validWest(w) {
  return (
    !!w &&
    Object.keys(w).length === 4 &&
    Number.isInteger(w.bits) &&
    w.bits >= 0 &&
    w.bits <= 3 &&
    Number.isInteger(w.stage) &&
    w.stage >= 0 &&
    w.stage <= 4 &&
    typeof w.poster === "boolean" &&
    ["east", "shop", "west"].includes(w.area) &&
    (!(w.stage || w.poster) || w.bits === 3) &&
    (w.area !== "west" || w.stage >= 1)
  );
}
export function westDetail(w) {
  if (w.stage === 4)
    return w.poster
      ? "Shortcut open · Balcony poster collected"
      : "Shortcut open · Find the East balcony poster";
  if (w.stage === 3) return "Rail Rumbler restored · Ride the lift";
  if (w.stage) return "Rail Rumbler · " + (w.stage - 1) + " of 2 brakes";
  return w.bits === 3
    ? "Air Dash earned · Cross to West"
    : "Workshop · " + Number(!!w.bits) + " of 2 switches";
}
export function encoreDetail(e) {
  return e.pin
    ? "Orlando relay pin earned · Encore available"
    : e.keys === 3
      ? "Collect the relay pin"
      : "Spaza Guard · " + e.keys + " of 3 keys";
}
function validEncore(e) {
  return (
    !!e &&
    Object.keys(e).length === 3 &&
    Number.isInteger(e.keys) &&
    e.keys >= 0 &&
    e.keys <= 3 &&
    typeof e.pin === "boolean" &&
    (!e.pin || e.keys === 3) &&
    typeof e.active === "boolean"
  );
}
export function marketDetail(m) {
  return m.locks === 3
    ? "Citrus trim · " +
        (m.clean ? "Clean climb earned" : "Market shortcut open")
    : m.parked === 3
      ? "Canopy Crab · " + m.locks + " of 3 catches"
      : "Market · " + m.parked + " of 3 stalls";
}
function validMarket(m) {
  return (
    !!m &&
    Object.keys(m).length === 4 &&
    [m.parked, m.locks].every((n) => Number.isInteger(n) && n >= 0 && n <= 3) &&
    typeof m.clean === "boolean" &&
    typeof m.active === "boolean" &&
    (!m.locks || m.parked === 3) &&
    (!m.clean || m.locks === 3)
  );
}
export const freshRoof = () => ({
  left: 0,
  right: 0,
  linked: false,
  hinted: false,
  star: false,
  tuned: 0,
  live: false,
  active: true,
});
export function roofDetail(r) {
  if (r.live)
    return (
      "Orlando on air · Alexandra pass earned" +
      (r.star ? " · Aerial star" : "")
    );
  if (!r.linked) return "Aim the two rooftop aerials";
  return r.tuned === 6
    ? "Go live at the centre mic"
    : "Dial Storm · " + r.tuned + " of 6 tuning steps";
}
function validRoof(r) {
  return (
    !!r &&
    Object.keys(r).length === 8 &&
    ["left", "right", "tuned"].every(
      (k) => Number.isSafeInteger(r[k]) && r[k] >= 0,
    ) &&
    ["linked", "hinted", "star", "live", "active"].every(
      (k) => typeof r[k] === "boolean",
    ) &&
    r.tuned <= 6 &&
    (!r.linked || (r.left % 4 === 3 && r.right % 4 === 2)) &&
    (!r.tuned || r.linked) &&
    (!r.star || r.linked) &&
    (!r.live || r.tuned === 6)
  );
}
export function valid(p) {
  return (
    !!p &&
    typeof p === "object" &&
    !Array.isArray(p) &&
    Object.keys(p).length ===
      8 +
        Number(Object.hasOwn(p, "eightLive")) + Number(Object.hasOwn(p, "rehearsal")) + Number(Object.hasOwn(p, "lightCourt")) + Number(Object.hasOwn(p, "passLead")) + Number(Object.hasOwn(p, "soundcheck")) + Number(Object.hasOwn(p, "kiteChoir")) + Number(Object.hasOwn(p, "signalClouds")) + Number(Object.hasOwn(p, "workshop")) + Number(Object.hasOwn(p, "crosswind")) + Number(Object.hasOwn(p, "roofs")) + Number(Object.hasOwn(p, "metronome")) + Number(Object.hasOwn(p, "echoBells")) + Number(Object.hasOwn(p, "rounds")) + Number(Object.hasOwn(p, "rebound")) + Number(Object.hasOwn(p, "club")) + Number(Object.hasOwn(p, "wind")) +
        Number(Object.hasOwn(p, "ridge")) +
        Number(Object.hasOwn(p, "delivery")) +
        Number(Object.hasOwn(p, "valley")) +
        Number(Object.hasOwn(p, "shower")) +
        Number(Object.hasOwn(p, "mirror")) +
        Number(Object.hasOwn(p, "backstage")) +
        Number(Object.hasOwn(p, "spin")) +
        Number(Object.hasOwn(p, "hold")) +
        Number(Object.hasOwn(p, "circle")) +
        Number(Object.hasOwn(p, "finale")) +
        Number(Object.hasOwn(p, "extra")) +
        Number(Object.hasOwn(p, "relay")) +
        Number(Object.hasOwn(p, "stands")) +
        Number(Object.hasOwn(p, "mamelodi")) +
        Number(Object.hasOwn(p, "alex")) +
        Number(Object.hasOwn(p, "runs")) +
        Number(Object.hasOwn(p, "west")) +
        Number(Object.hasOwn(p, "encore")) +
        Number(Object.hasOwn(p, "market")) +
        Number(Object.hasOwn(p, "roof")) &&
    (!Object.hasOwn(p, "roof") ||
      (p.market?.locks === 3 &&
        validRoof(p.roof) &&
        !(p.roof.active && (p.market.active || p.encore?.active)))) &&
    (!Object.hasOwn(p, "market") ||
      (p.encore?.pin &&
        validMarket(p.market) &&
        !(p.market.active && p.encore.active))) &&
    (!Object.hasOwn(p, "encore") ||
      (p.west?.stage === 4 && validEncore(p.encore))) &&
    (!Object.hasOwn(p, "west") || (p.round === 3 && validWest(p.west))) &&
    (!Object.hasOwn(p, "runs") || validRuns(p)) &&
    (!Object.hasOwn(p,"eightLive") || (p.rehearsal?.step===10 && validLive(p.eightLive) &&
      (!p.eightLive.active || (![p.rehearsal,p.lightCourt,p.passLead,p.soundcheck,p.kiteChoir,p.signalClouds,p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"rehearsal") || (p.lightCourt?.step===7 && validRehearsal(p.rehearsal) &&
      (!p.rehearsal.active || (![p.lightCourt,p.passLead,p.soundcheck,p.kiteChoir,p.signalClouds,p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"lightCourt") || (p.passLead?.step===10 && validLight(p.lightCourt) &&
      (!p.lightCourt.active || (![p.passLead,p.soundcheck,p.kiteChoir,p.signalClouds,p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&

    (!Object.hasOwn(p,"passLead") || (p.soundcheck?.step===13 && validLead(p.passLead) &&
      (!p.passLead.active || (![p.soundcheck,p.kiteChoir,p.signalClouds,p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&

    (!Object.hasOwn(p,"soundcheck") || (p.kiteChoir?.step===12 && validSoundcheck(p.soundcheck) &&
      (!p.soundcheck.active || (![p.kiteChoir,p.signalClouds,p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&

    (!Object.hasOwn(p,"kiteChoir") || (p.signalClouds?.step===10 && validChoir(p.kiteChoir) &&
      (!p.kiteChoir.active || (![p.signalClouds,p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&

    (!Object.hasOwn(p,"signalClouds") || (p.workshop?.step===10 && validSignal(p.signalClouds) &&
      (!p.signalClouds.active || (![p.workshop,p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&

    (!Object.hasOwn(p,"workshop") || (p.crosswind?.step===6 && validWorkshop(p.workshop) &&
      (!p.workshop.active || (![p.crosswind,p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&

    (!Object.hasOwn(p,"crosswind") || (p.roofs?.step===6 && validCrosswind(p.crosswind) &&
      (!p.crosswind.active || (![p.roofs,p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"roofs") || (p.metronome?.step===10 && validRoofs(p.roofs) &&
      (!p.roofs.active || (![p.metronome,p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"metronome") || (p.echoBells?.step===6 && validMetronome(p.metronome) &&
      (!p.metronome.active || (![p.echoBells,p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"echoBells") || (p.rounds?.step===11 && validEchoBells(p.echoBells) &&
      (!p.echoBells.active || (![p.rounds,p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"rounds") || (p.rebound?.step===5 && validRounds(p.rounds) &&
      (!p.rounds.active || (![p.rebound,p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"rebound") || (p.club?.step===11 && validRebound(p.rebound) &&
      (!p.rebound.active || (![p.club,p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"club") || (p.wind?.tuned===7 && validClub(p.club) &&
      (!p.club.active || (![p.wind,p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"wind") || (p.ridge?.step===9 && validWind(p.wind) &&
      (!p.wind.active || (![p.ridge,p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"ridge") || (p.delivery?.step===4 && validRidge(p.ridge) &&
      (!p.ridge.active || (![p.delivery,p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"delivery") || (p.valley?.step===5 && validDelivery(p.delivery) &&
      (!p.delivery.active || (![p.valley,p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"valley") || (p.shower?.step===10 && validValley(p.valley) &&
      (!p.valley.active || (![p.shower,p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"shower") || (p.mirror?.step===36 && validShower(p.shower) &&
      (!p.shower.active || (![p.mirror,p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"mirror") || (p.backstage?.step===14 && validMirror(p.mirror) &&
      (!p.mirror.active || (![p.backstage,p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p,"backstage") || (p.spin?.moves?.length===15 && validBackstage(p.backstage) &&
      (!p.backstage.active || (![p.spin,p.hold,p.circle,p.finale,p.extra,p.relay,p.stands,p.mamelodi,p.alex,p.roof,p.market,p.encore].some(v=>v?.active) && !(p.runs?.active>=0))))) &&
    (!Object.hasOwn(p, "spin") ||
      (p.hold?.step === 5 &&
        validSpin(p.spin) &&
        (!p.spin.active ||
          (![
            p.hold,
            p.circle,
            p.finale,
            p.extra,
            p.relay,
            p.stands,
            p.mamelodi,
            p.alex,
            p.roof,
            p.market,
            p.encore,
          ].some((v) => v?.active) &&
            !(p.runs?.active >= 0))))) &&
    (!Object.hasOwn(p, "hold") ||
      (p.circle?.step === 4 &&
        validHold(p.hold) &&
        (!p.hold.active ||
          (![
            p.circle,
            p.finale,
            p.extra,
            p.relay,
            p.stands,
            p.mamelodi,
            p.alex,
            p.roof,
            p.market,
            p.encore,
          ].some((v) => v?.active) &&
            !(p.runs?.active >= 0))))) &&
    (!Object.hasOwn(p, "circle") ||
      (p.finale?.step === 6 &&
        validCircle(p.circle) &&
        (!p.circle.active ||
          (![
            p.finale,
            p.extra,
            p.relay,
            p.stands,
            p.mamelodi,
            p.alex,
            p.roof,
            p.market,
            p.encore,
          ].some((v) => v?.active) &&
            !(p.runs?.active >= 0))))) &&
    (!Object.hasOwn(p, "finale") ||
      (p.extra?.step === 6 &&
        validFinale(p.finale) &&
        (!p.finale.active ||
          (![
            p.extra,
            p.relay,
            p.stands,
            p.mamelodi,
            p.alex,
            p.roof,
            p.market,
            p.encore,
          ].some((v) => v?.active) &&
            !(p.runs?.active >= 0))))) &&
    (!Object.hasOwn(p, "extra") ||
      (p.relay?.step === 6 &&
        validExtra(p.extra) &&
        (!p.extra.active ||
          !(
            p.relay.active ||
            p.stands?.active ||
            p.mamelodi?.active ||
            p.alex?.active ||
            p.roof?.active ||
            p.market?.active ||
            p.encore?.active ||
            p.runs?.active >= 0
          )))) &&
    (!Object.hasOwn(p, "relay") ||
      (p.stands?.step === 8 &&
        validRelay(p.relay) &&
        (!p.relay.active ||
          !(
            p.stands.active ||
            p.mamelodi?.active ||
            p.alex?.active ||
            p.roof?.active ||
            p.market?.active ||
            p.encore?.active ||
            p.runs?.active >= 0
          )))) &&
    (!Object.hasOwn(p, "stands") ||
      (p.mamelodi?.desk &&
        validStands(p.stands) &&
        (!p.stands.active ||
          !(
            p.mamelodi.active ||
            p.alex?.active ||
            p.roof?.active ||
            p.market?.active ||
            p.encore?.active ||
            p.runs?.active >= 0
          )))) &&
    (!Object.hasOwn(p, "mamelodi") ||
      (p.alex?.voices?.live &&
        validKick(p.mamelodi) &&
        (!p.mamelodi.active ||
          !(
            p.alex.active ||
            p.roof?.active ||
            p.market?.active ||
            p.encore?.active ||
            p.runs?.active >= 0
          )))) &&
    (!Object.hasOwn(p, "alex") ||
      (p.roof?.live &&
        validAlex(p.alex) &&
        !(
          p.alex.active &&
          (p.roof.active ||
            p.market.active ||
            p.encore.active ||
            p.runs?.active >= 0)
        ))) &&
    p.v === 1 &&
    ["met", "arena", "shade", "poster", "clean"].every(
      (k) => typeof p[k] === "boolean",
    ) &&
    [p.pads, p.round].every((n) => Number.isInteger(n) && n >= 0 && n <= 3) &&
    (!p.pads || p.met) &&
    (!p.arena || p.pads === 3) &&
    (!p.round || p.arena) &&
    (!p.poster || p.shade)
  );
}
export function load(store) {
  try {
    const raw = store.getItem(key);
    if (!raw) return { p: fresh() };
    const p = JSON.parse(raw);
    if (valid(p)) return { p, exists: true };
  } catch {}
  return {
    p: fresh(),
    warning:
      "Save unavailable or unreadable. Check browser storage before leaving.",
    blocked: true,
  };
}
// All achievements are monotonic. A stale tab must never roll a completed level back.
export function save(store, p) {
  try {
    const old = load(store);
    if (old.blocked || !valid(p)) return false;
    const prev = old.p,
      merged = {
        ...p,
        pads: Math.max(prev.pads, p.pads),
        round: Math.max(prev.round, p.round),
      };
    for (const k of ["met", "shade", "poster", "arena"]) merged[k] ||= prev[k];
    merged.clean =
      prev.pads === 3
        ? prev.clean || (prev.round === 3 && p.round === 3 && p.clean)
        : prev.clean && p.clean;

    if (prev.west) {
      const a = prev.west,
        b = p.west;
      merged.west = b
        ? {
            bits: a.bits | b.bits,
            stage: Math.max(a.stage, b.stage),
            poster: a.poster || b.poster,
            area: a.stage > b.stage ? a.area : b.area,
          }
        : a;
    }
    if (prev.encore) {
      const a = prev.encore,
        b = p.encore;
      merged.encore = b
        ? {
            keys: Math.max(a.keys, b.keys),
            pin: a.pin || b.pin,
            active: b.active,
          }
        : a;
    }
    if (prev.market) {
      const a = prev.market,
        b = p.market;
      merged.market = b
        ? {
            parked: Math.max(a.parked, b.parked),
            locks: Math.max(a.locks, b.locks),
            clean: a.clean || b.clean,
            active: b.active,
          }
        : a;
      if (merged.market.active) merged.encore.active = false;
    }
    if (prev.roof) {
      const a = prev.roof,
        b = p.roof;
      if (!b) merged.roof = a;
      else {
        const locked = a.linked ? a : b.linked ? b : null;
        merged.roof = {
          left: locked?.left ?? Math.max(a.left, b.left),
          right: locked?.right ?? Math.max(a.right, b.right),
          linked: !!locked,
          hinted: a.hinted || b.hinted,
          star: a.star || b.star,
          tuned: Math.max(a.tuned, b.tuned),
          live: a.live || b.live,
          active: b.active,
        };
      }
      if (merged.roof.active) {
        merged.market.active = false;
        merged.encore.active = false;
      }
    }
    if (prev.runs || p.runs) merged.runs = mergeRuns(prev.runs, p.runs);
    if (prev.alex || p.alex) merged.alex = mergeAlex(prev.alex, p.alex);
    if (prev.mamelodi || p.mamelodi)
      merged.mamelodi = mergeKick(prev.mamelodi, p.mamelodi);
    if(prev.eightLive||p.eightLive)merged.eightLive=mergeLive(prev.eightLive,p.eightLive);
    if(prev.rehearsal||p.rehearsal)merged.rehearsal=mergeRehearsal(prev.rehearsal,p.rehearsal);
    if(prev.lightCourt||p.lightCourt)merged.lightCourt=mergeLight(prev.lightCourt,p.lightCourt);
    if(prev.passLead||p.passLead)merged.passLead=mergeLead(prev.passLead,p.passLead);
    if(prev.soundcheck||p.soundcheck)merged.soundcheck=mergeSoundcheck(prev.soundcheck,p.soundcheck);
    if(prev.kiteChoir||p.kiteChoir)merged.kiteChoir=mergeChoir(prev.kiteChoir,p.kiteChoir);
    if(prev.signalClouds||p.signalClouds)merged.signalClouds=mergeSignal(prev.signalClouds,p.signalClouds);
    if(prev.workshop||p.workshop)merged.workshop=mergeWorkshop(prev.workshop,p.workshop);
    if(prev.crosswind||p.crosswind)merged.crosswind=mergeRounds(prev.crosswind,p.crosswind);
    if(prev.roofs||p.roofs)merged.roofs=mergeRounds(prev.roofs,p.roofs);
    if(prev.metronome||p.metronome)merged.metronome=mergeRounds(prev.metronome,p.metronome);
    if(prev.echoBells||p.echoBells)merged.echoBells=mergeEchoBells(prev.echoBells,p.echoBells);
    if(prev.rounds||p.rounds)merged.rounds=mergeRounds(prev.rounds,p.rounds);
    if(prev.rebound||p.rebound)merged.rebound=mergeRebound(prev.rebound,p.rebound);
    if(prev.club||p.club)merged.club=mergeClub(prev.club,p.club);
    if(prev.wind||p.wind)merged.wind=mergeWind(prev.wind,p.wind);
    if(prev.ridge||p.ridge)merged.ridge=mergeRidge(prev.ridge,p.ridge);
    if(prev.delivery||p.delivery)merged.delivery=mergeDelivery(prev.delivery,p.delivery);
    if(prev.valley||p.valley)merged.valley=mergeValley(prev.valley,p.valley);
    if(prev.shower||p.shower)merged.shower=mergeShower(prev.shower,p.shower);
    if(prev.mirror||p.mirror)merged.mirror=mergeMirror(prev.mirror,p.mirror);
    if(prev.backstage||p.backstage)merged.backstage=mergeBackstage(prev.backstage,p.backstage);
    if (prev.spin || p.spin) merged.spin = mergeSpin(prev.spin, p.spin);
    if (prev.hold || p.hold) merged.hold = mergeHold(prev.hold, p.hold);
    if (prev.circle || p.circle)
      merged.circle = mergeCircle(prev.circle, p.circle);
    if (prev.finale || p.finale)
      merged.finale = mergeFinale(prev.finale, p.finale);
    if (prev.extra || p.extra) merged.extra = mergeExtra(prev.extra, p.extra);
    if (prev.relay || p.relay) merged.relay = mergeRelay(prev.relay, p.relay);
    if (prev.stands || p.stands)
      merged.stands = mergeStands(prev.stands, p.stands);
    if (!valid(merged)) return false;
    store.setItem(key, JSON.stringify(merged));
    return true;
  } catch {
    return false;
  }
}
