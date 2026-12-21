import planet from "../../public/games/planet-builders/campaign.js";
import { safariKeys, safariCard } from "./safariCard.mjs";
import {liveDetail} from "../../public/games/kasi-quest-2/eight-stages.mjs";
import {rehearsalDetail} from "../../public/games/kasi-quest-2/last-rehearsal.mjs";
import {lightDetail} from "../../public/games/kasi-quest-2/light-courtyard.mjs";
import {leadDetail} from "../../public/games/kasi-quest-2/pass-lead.mjs";
import {soundcheckDetail} from "../../public/games/kasi-quest-2/soundcheck.mjs";
import {choirDetail} from "../../public/games/kasi-quest-2/kite-choir.mjs";
import {signalDetail} from "../../public/games/kasi-quest-2/signal-clouds.mjs";
import {workshopDetail} from "../../public/games/kasi-quest-2/tailwind.mjs";
import {crosswindDetail} from "../../public/games/kasi-quest-2/crosswind.mjs";
import {roofsDetail} from "../../public/games/kasi-quest-2/above-roofs.mjs";
import {exhibitionDetail} from "../../public/games/kasi-quest-2/metronome.mjs";
import {echoBellDetail} from "../../public/games/kasi-quest-2/train-echo.mjs";
import {roundsDetail} from "../../public/games/kasi-quest-2/three-rounds.mjs";
import {reboundDetail} from "../../public/games/kasi-quest-2/rebound.mjs";
import {clubDetail} from "../../public/games/kasi-quest-2/footwork.mjs";
import {windDetail} from "../../public/games/kasi-quest-2/wind-organ.mjs";
import {ridgeDetail} from "../../public/games/kasi-quest-2/ridge.mjs";
import {deliveryDetail} from "../../public/games/kasi-quest-2/delivery.mjs";
import {valleyDetail} from "../../public/games/kasi-quest-2/valley.mjs";
import {showerDetail} from "../../public/games/kasi-quest-2/shower.mjs";
import {mirrorDetail} from "../../public/games/kasi-quest-2/mirror.mjs";
import {backstageDetail} from "../../public/games/kasi-quest-2/backstage.mjs";
import {spinDetail} from "../../public/games/kasi-quest-2/spin.mjs";
import {holdDetail} from "../../public/games/kasi-quest-2/hold.mjs";
import {circleDetail} from "../../public/games/kasi-quest-2/circle.mjs";
import {finaleDetail} from "../../public/games/kasi-quest-2/finale.mjs";
import {extraDetail} from "../../public/games/kasi-quest-2/extra.mjs";
import {relayDetail} from "../../public/games/kasi-quest-2/relay.mjs";
import {standsDetail} from "../../public/games/kasi-quest-2/stands.mjs";
import {kickoffDetail} from "../../public/games/kasi-quest-2/kickoff.mjs";
import {voicesDetail} from "../../public/games/kasi-quest-2/voices.mjs";
import {quietDetail} from "../../public/games/kasi-quest-2/quiet.mjs";
import {paintDetail} from "../../public/games/kasi-quest-2/paint.mjs";
import {alleyDetail} from "../../public/games/kasi-quest-2/alley.mjs";
import {alexDetail} from "../../public/games/kasi-quest-2/alex.mjs";
import {routes,runDetail} from "../../public/games/kasi-quest-2/streets.mjs";
import academy from "../../public/games/cyber-shield-academy/cyber-progress.js";
import chapters from "./academyChapters.json" with {type:"json"};
import neon from "../../public/games/neon-hover-runner/checkpoint.js";
import brick from "../../public/games/brick-blaster/brick-campaign.js";
import kasi from "../../public/games/kasi-quest/campaign-progress.js";
import { key as orlandoKey, valid as validOrlando, westDetail, encoreDetail, marketDetail, roofDetail } from "../../public/games/kasi-quest-2/progress.mjs";
import { CAMPAIGN_WORLD_PATHS, CAMPAIGN_WORLD_TITLES, resumableWorld } from "../../public/games/sky-temple-3d-rise-of-the-relic-master/preview3d/campaign-save.mjs";

const sky = "sky-temple-3d-rise-of-the-relic-master";
const kasiPrefix = "wga_kasi_quest_v3_";

export function isResumeKey(key) {
  if (key === planet.key || key === orlandoKey || safariKeys.includes(key)) return true;
  return Object.values(academy.keys).includes(key) || key === neon.key || key === "wga.word-dash.salvage.v1" || key === null || key === brick.SAVE_KEY || key.startsWith("wga_skytemple_") ||
    ["campaign", "campaign_run", "stars"].some(suffix => key === kasiPrefix + suffix);
}

function read(storage, key) {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
}

export function readResumeCards(storage) {
  const cards = [];
  const settlement = planet.card(storage);
  if (settlement) cards.push(settlement);
  const reserve = safariCard(storage);
  if (reserve) cards.push(reserve);
  const east = read(storage, orlandoKey);
  if (validOrlando(east)) cards.push({
    slug: "kasi-quest-2", game: "Kasi Quest 2", title: east.eightLive?.active ? "Langa · Eight Stages Live" : east.rehearsal?.active ? "Langa · The Last Rehearsal" : east.lightCourt?.active ? "Langa · Light the Courtyard" : east.passLead?.active ? "Langa · Pass the Lead" : east.soundcheck?.active ? "Langa · Soundcheck Together" : east.kiteChoir?.active ? "Khayelitsha · Kite Choir" : east.signalClouds?.active ? "Khayelitsha · A Signal in the Clouds" : east.workshop?.active ? "Khayelitsha · Tailwind Workshop" : east.crosswind?.active ? "Khayelitsha · Crosswind" : east.roofs?.active ? "Khayelitsha · Above the Roofs" : east.metronome?.active ? "Mdantsane · The Metronome" : east.echoBells?.active ? "Mdantsane · Train the Echo" : east.rounds?.active ? "Mdantsane · Three Rounds" : east.rebound?.active ? (east.rebound.terrace ? "Mamelodi · Upper Terrace" : "Mdantsane · On the Rebound") : east.club?.active ? "Mdantsane · Footwork Club" : east.wind?.active ? "Umlazi · Wind Organ" : east.ridge?.active ? "Umlazi · Rainbreak Ridge" : east.delivery?.active ? "Umlazi · Market Delivery" : east.valley?.active ? "Umlazi · Catch the Valley" : east.shower?.active ? "Umlazi · After the Shower" : east.mirror?.active ? "Thembisa · The Mirror Crew" : east.backstage?.active ? "Thembisa · Backstage Double" : east.spin?.active ? "Thembisa · The Floor Is Yours" : east.hold?.active ? "Thembisa · Hold That Step" : east.circle?.active ? "Thembisa · Step into the Circle" : east.finale?.active ? "Mamelodi · Boots and Banners" : east.extra?.active ? "Mamelodi · Extra Time" : east.relay?.active ? "Mamelodi · Floodlight Relay" : east.stands?.active ? "Mamelodi · Under the Stands" : east.mamelodi?.active ? "Mamelodi · Before Kickoff" : east.alex?.active ? east.alex.voices?.active ? "Alexandra · Two Voices" : east.alex.quiet?.active ? "Alexandra · The Quiet Balcony" : east.alex.paint?.active ? "Alexandra · Paint the Phrase" : east.alex.alley?.active ? "Alexandra · Up the Alley" : "Alexandra · A Reply from Alex" : east.runs?.active >= 0 ? "Orlando · "+routes[east.runs.active][0] : east.roof?.active ? "Orlando · The Rooftop Broadcast" : east.market?.active ? "Orlando · Market on the Move" : east.encore?.active ? "Orlando · Spaza Guard’s Encore" : east.west && east.west.area !== "east" ? "Orlando · The Missing Downbeat" : "Orlando East · Warm-Up Returns",
    detail: east.eightLive?.active ? liveDetail(east.eightLive) : east.rehearsal?.active ? rehearsalDetail(east.rehearsal) : east.lightCourt?.active ? lightDetail(east.lightCourt) : east.passLead?.active ? leadDetail(east.passLead) : east.soundcheck?.active ? soundcheckDetail(east.soundcheck) : east.kiteChoir?.active ? choirDetail(east.kiteChoir) : east.signalClouds?.active ? signalDetail(east.signalClouds) : east.workshop?.active ? workshopDetail(east.workshop) : east.crosswind?.active ? crosswindDetail(east.crosswind) : east.roofs?.active ? roofsDetail(east.roofs) : east.metronome?.active ? exhibitionDetail(east.metronome) : east.echoBells?.active ? echoBellDetail(east.echoBells) : east.rounds?.active ? roundsDetail(east.rounds) : east.rebound?.active ? reboundDetail(east.rebound) : east.club?.active ? clubDetail(east.club) : east.wind?.active ? windDetail(east.wind) : east.ridge?.active ? ridgeDetail(east.ridge) : east.delivery?.active ? deliveryDetail(east.delivery) : east.valley?.active ? valleyDetail(east.valley) : east.shower?.active ? showerDetail(east.shower) : east.mirror?.active ? mirrorDetail(east.mirror) : east.backstage?.active ? backstageDetail(east.backstage) : east.spin?.active ? spinDetail(east.spin) : east.hold?.active ? holdDetail(east.hold) : east.circle?.active ? circleDetail(east.circle) : east.finale?.active ? finaleDetail(east.finale) : east.extra?.active ? extraDetail(east.extra) : east.relay?.active ? relayDetail(east.relay) : east.stands?.active ? standsDetail(east.stands) : east.mamelodi?.active ? kickoffDetail(east.mamelodi) : east.alex?.active ? east.alex.voices?.active ? voicesDetail(east.alex.voices) : east.alex.quiet?.active ? quietDetail(east.alex.quiet) : east.alex.paint?.active ? paintDetail(east.alex.paint) : east.alex.alley?.active ? alleyDetail(east.alex.alley) : alexDetail(east.alex) : east.runs?.active >= 0 ? runDetail(east) : east.roof?.active ? roofDetail(east.roof) : east.market?.active ? marketDetail(east.market) : east.encore?.active ? encoreDetail(east.encore) : east.west ? westDetail(east.west) : east.round === 3 ? "Level cleared · Revisit the courtyard" : east.arena ?
      `Bass Bouncer · ${east.round} of 3 channels restored` : `Rehearsal · ${east.pads} of 3 sound checks`,
    href: "/games/kasi-quest-2/index.html?resume=1"
  });
  const progress = brick.readProgress(read(storage, brick.SAVE_KEY));
  const mission = progress.unlocked - 1;
  if (mission > 0 && !progress.stars[mission]) {
    cards.push({ slug: "brick-blaster", game: "Brick Blaster", title: brick.missions[mission].title,
      detail: `Neon Grid · Mission ${mission + 1} of ${brick.missions.length} · Start this board`,
      href: "/games/brick-blaster/index.html?resume=1" });
  }
  const saved = resumableWorld(storage);
  if (saved) {
    const path = CAMPAIGN_WORLD_PATHS[saved.world].slice(2);
    cards.push({ slug: sky, game: "Sky Temple 3D", title: CAMPAIGN_WORLD_TITLES[saved.world],
      detail: saved.score === null ? "Next world unlocked · Start at the entrance" : `Saved checkpoint · ${saved.score.toLocaleString("en")} points`,
      href: `/games/${sky}/preview3d/${path}index.html?resume=1` });
  }
  const { run, canContinue, unlocked } = kasi.read(read(storage, kasiPrefix + "campaign"),
    read(storage, kasiPrefix + "stars"), read(storage, kasiPrefix + "campaign_run"));
  if (canContinue) {
    const level = run?.level ?? unlocked;
    cards.push({ slug: "kasi-quest", game: "Kasi Quest", title: `Campaign · Level ${level}`,
      detail: run && !run.freshStage
        ? `${run.lives} ${run.lives === 1 ? "life" : "lives"} · ${Math.floor(run.score).toLocaleString("en")} points`
        : "Next stage unlocked · Start at the entrance",
      href: "/games/kasi-quest/index.html?resume=1" });
  }
  const flight = read(storage, "wga.word-dash.salvage.v1");
  const goals = [6, 8, 10, 12];
  const goal = Number.isInteger(flight?.sector) && goals[flight.sector];
  if (goal && Number.isInteger(flight.done) && flight.done >= 0 && flight.done <= goal &&
      Number.isInteger(flight.hull) && flight.hull >= 0 && flight.hull <= 3 &&
      Number.isSafeInteger(flight.base) && flight.base >= 0 && Number.isSafeInteger(flight.score) &&
      flight.score >= flight.base && !(flight.sector === 3 && flight.done === goal)) {
    const action = !flight.hull ? "Retry sector" : flight.done === goal ? "Next sector" : "Continue flight";
    cards.push({ slug: "word-dash", game: "Word Dash", title: "Letter Salvage · Sector " + (flight.sector + 1),
      detail: flight.done + " of " + goal + " targets · Choose " + action + " in the game",
      href: "/games/word-dash/index.html" });
  }
  const district = neon.card(storage);
  if (district) cards.push(district);
  const investigation = academy.card(storage,chapters);
  if (investigation) cards.push(investigation);
  return cards;
}
