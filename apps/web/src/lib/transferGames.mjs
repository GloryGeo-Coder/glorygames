// Only these game-owned slots can cross a browser boundary. Never match whole namespaces.
import planet from "../../public/games/planet-builders/campaign.js";
import { safariKeys, safariCard, safariProgress } from "./safariCard.mjs";
import neon from "../../public/games/neon-hover-runner/checkpoint.js";
import { key as orlandoKey, valid as validOrlando } from "../../public/games/kasi-quest-2/progress.mjs";
const tracks =
  "coast-palms desert-cactus metro-metro alpine-alpine jungle-jungle final-final harbour-harbour oldtown-oldtown industrial-factory tunnel-tunnel airport-airport skyway-bridge tour-coast tour-forest tour-mesa tour-ice tour-blossom tour-factory tour-acacia tour-aurora tour-marina tour-lava tour-wind tour-bamboo tour-salt tour-trestle tour-mill tour-rain tour-dunes tour-bridge tour-alpine tour-crown".split(
    " ",
  );
const worlds = ["garden", "crystal", "storm", "solar"];
const plots = [
  "free",
  "bridge",
  "garage",
  "canal",
  "district",
  "upstairs",
  "city",
];
const pilots = [
  "asterion",
  "vulcanis",
  "luminara",
  "cryon",
  "verdantis",
  "novax",
  "campaign",
].map((x) => "wga_space_pilot_" + x + "_v1");
const courses = ["harbour_duel", "frostline_pass"].flatMap((x) =>
  ["", ".sector0", ".sector1", ".sector2", ".win", ".clean", ".line"].map(
    (s) => "wga_" + x + "_preview_best_1" + s,
  ),
);
export const slots = {
  "planet-builders": [planet.key],
  "brick-blaster": ["gg_brick_blaster_campaign_v1"],
  "sky-temple-3d-rise-of-the-relic-master": [
    "wga_skytemple_progress_v1:last-world",
    ...worlds.flatMap((w) => [
      "wga_skytemple_progress_v1:" + w,
      "wga_skytemple_practice_v1:" + w,
      "wga.sky.star-atlas.v1." + w,
      "wga_skytemple_" + (w === "garden" ? "skygarden" : w) + "_complete",
    ]),
    "wga_sky_garden_best",
    "wga_crystal_caverns_best",
    "wga_storm_citadel_best",
    "wga_solar_sanctuary_best",
  ],
  "kasi-quest": [
    "best",
    "wallet",
    "upgrades",
    "stars",
    "daily_best",
    "campaign",
    "campaign_run",
  ].map((x) => "wga_kasi_quest_v3_" + x),
  "bioquest-guardians-of-life": ["bioquest.guardians.grade4.v1"],
  "brick-playground-3d": [
    "wga.brick.active",
    "wga.brick.edited.v1",
    ...plots.map((x) => "wga.brick-playground.v1." + x),
  ],
  "bubble-pop-arena": ["gg_bubble_pop_best_v2"],
  "city-quest-rise-of-the-guardian": [
    "gg_city_quest_guardian_save_v2",
    "gg_city_quest_guardian_best_v2",
  ],
  "climate-rescue-quest": [
    "gg_climate_rescue_quest_v2_save",
    "gg_climate_rescue_quest_v2_best",
    "gg_climate_rescue_quest_campaign_v3",
  ],
  "cyber-shield-academy": [
    "wga_cyber_shield_campaign_v1",
    "wga_cyber_shield_practice_v1",
  ],
  "fruit-slice": ["gg_fruit_slice_best_v2", "gg_fruit_slice_progress_v1"],
  "high-spead-racer": [
    "high-spead-racer-city-legends-v1",
    "high-spead-racer-profile-v1",
    ...tracks.flatMap((t) => [
      "high-speed-racer-stage-ms-v2-" + t,
      "high-speed-racer-podium-v1-" + t,
    ]),
  ],
  "lost-jungle-3d-temple-of-the-sun": [
    "wga_lost_jungle_2d_save_v1",
    "wga_lost_jungle_2d_best_v1",
  ],
  "map-master-africa": [
    "wga.map-master.regions.v1",
    "wga_map_master_world_progress_v1",
    "wga_map_master_world_learning_v1",
    "wga_map_master_africa_explorer_best_v1",
  ],
  "math-sprint-arena": [
    "wga_math_sprint_learning_v1",
    "wga_math_sprint_arena_v4_sprint",
    "wga_math_sprint_arena_v3_best",
  ],
  "neon-hover-runner": [
    "gg_neon_hover_runner_zone_v1",
    "gg_neon_hover_runner_best_v3",
  ],
  "neon-orb-defender": [
    "wga_neon_orb_campaign_v2",
    "wga_neon_orb_base_defence_best_v1",
  ],
  "physics-force-lab": [
    "wga_physics_adventure_v1",
    "wga_physics_revision_v1",
    "wga_physics_force_lab_v3_best",
  ],
  "recycle-rush": [
    "wga_recycle_restore_v1",
    "wga_recycle_rush_2_save_v1",
    "wga_recycle_rush_2_best",
  ],
  "science-lab-dash": [
    "wga_science_chemistry_v1",
    "wga_science_field_v1",
    "wga_science_lab_dash_2_save",
    "wga_science_lab_dash_2_best",
  ],
  "space-dodger": [
    "wga_starfall_campaign_v4",
    "wga_space_dodger_starfall_odyssey_v3",
  ],
  "space-pilot-platformer": ["wga_space_pilot_last_v1", ...pilots],
  "stack-tower": [
    "wga_stack_tower_best_v2",
    "wga_stack_tower_challenges_v1",
    "wga_stack_chain_v1",
  ],
  "swipe-racer": ["wga_duel_last_course", ...courses],
  "word-dash": [
    "wga.word-dash.salvage.v1",
    "wga.word-dash.salvage.best",
    "gg_word_dash_best_v2",
    "wga.word-dash.literacy.v1",
  ],
};
export const bestPrefix = "wga.my-arcade.best.v1:";
const owners = new Map(
  Object.entries(slots).flatMap(([slug, keys]) =>
    [...keys, bestPrefix + slug].map((k) => [k, slug]),
  ),
);
export function owner(key) {
  // The preview has a transferable save but no public Passport or score slot.
  if (key === portrait || safariKeys.includes(key)) return "safari-tycoon";
  if (key === orlandoKey) return "kasi-quest-2";
  return (
    owners.get(key) ||
    (/^wga\.brick\.blueprint\.v1\.\d{1,10}(-\d{1,10}){3}$/.test(key)
      ? "brick-playground-3d"
      : null)
  );
}
const enums = {
  "wga.brick.active": plots,
  wga_space_pilot_last_v1: pilots,
  "wga_skytemple_progress_v1:last-world": worlds,
  wga_duel_last_course: ["harbour", "frostline"],
};
export const valid = (
  ok,
  message = "This file contains unsupported or damaged progress.",
) => {
  if (!ok) throw Error(message);
};
const int = (n, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(n) && n >= 0 && n <= max;
export function safeTree(v, depth = 0) {
  valid(depth <= 22);
  if (typeof v === "number")
    valid(Number.isFinite(v) && Math.abs(v) <= Number.MAX_SAFE_INTEGER);
  if (typeof v === "string")
    valid(
      v.length <= 2048 &&
        !/[<>\u0000-\u0008]|(?:javascript|data|https?):/i.test(v),
    );
  if (v && typeof v === "object") {
    valid(Object.keys(v).length <= 50000);
    for (const [k, x] of Object.entries(v)) {
      valid(
        k.length <= 160 &&
          !/[<>]/.test(k) &&
          !/^(?:__proto__|prototype|constructor|password(?:hash)?|email|token|sessionid|cookie|authorization|invite|playername|arenaxp|access_token|refresh_token)$/i.test(
            k,
          ),
      );
      safeTree(x, depth + 1);
    }
  }
}
// Validate the parsed copy, never rewrite the original save. Only the game's
// photographic fields can carry JPEG frames larger than ordinary text.
const portrait = safariKeys[0] + ".portrait";
function checkJPEG(data) {
  const prefix = "data:image/jpeg;base64,";
  valid(typeof data === "string" && data.length <= 600000 &&
      data.startsWith(prefix + "/9j/") && (data.length - prefix.length) % 4 === 0 &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(data.slice(prefix.length)) &&
      atob(data.slice(-8)).endsWith("\xff\xd9"));
}

function validateSafari(k, v) {
  const index = safariKeys.indexOf(k);
  valid(v && typeof v === "object" && !Array.isArray(v));
  function frame(obj, field) {
    if (obj?.[field] == null || obj[field] === "") return;
    checkJPEG(obj[field]);
    obj[field] = "";
  }
  if (!index) {
    valid(safariCard({ getItem: key => key === k ? JSON.stringify(v) : null }));
  } else {
    valid(typeof v.active === "boolean" && Number.isFinite(v.base?.cash));
    if (index === 3) {
      valid(Array.isArray(v.photos) && v.photos.length <= 3);
      v.photos.forEach((_, i) => frame(v.photos, i));
    }
    if (index === 6) frame(v.trip, "image");
    if ([14,15,18].includes(index)) frame(v, "photo");
    if ([6,14,15,18].includes(index)) {
      valid(Array.isArray(v.log) && v.log.length <= 3);
      for (const row of v.log) frame(row, index === 6 ? "image" : "photo");
    }
  }
  safeTree(v);
}

export function validateSafariChain(values) {
  const end = safariKeys.findLastIndex(k => Object.hasOwn(values,k));
  if (end < 0) return valid(!Object.hasOwn(values, portrait));
  // These slots travel as one save. Partial chains could erase a valid reserve.
  valid(safariKeys.slice(0,end+1).every(k => Object.hasOwn(values,k)));
  const current = safariKeys.findIndex(k => values[k] && JSON.parse(values[k]).active === false);
  const last = current < 0 ? end : current-1;
  valid(safariProgress({ getItem:k => values[k] ?? null })?.index === last);
}

export function validateGame(k, raw) {
  valid(owner(k) && typeof raw === "string" && raw.length <= 3000000);
  if (k === portrait) return checkJPEG(raw);
  if (Object.hasOwn(enums, k)) {
    valid(enums[k].includes(raw));
    return;
  }
  let v;
  try {
    v = JSON.parse(raw);
  } catch {
    valid(false);
  }
  if (safariKeys.includes(k)) return validateSafari(k, v);
  safeTree(v);
  if (k === planet.key) return valid(planet.matches(raw));
  if (k === orlandoKey) return valid(validOrlando(v));
  valid(v !== null);
  const mode = recordMode(k);
  if (mode === "max" || mode === "min") valid(typeof v === "number" && v >= 0);
  if (k.startsWith("high-speed-racer-podium-")) valid(int(v, 3) && v > 0);
  if (k.startsWith("high-speed-racer-stage-")) valid(v > 0);
  if (k.startsWith("wga.sky.star-atlas.")) valid(int(v, 3));
  if (k.endsWith("_complete")) valid(v === 1);
  if (k === "wga.brick.edited.v1")
    valid(Array.isArray(v) && v.every((x) => plots.includes(x)));
  if (k === "wga_kasi_quest_v3_wallet") valid(int(v));
  if (!mode && k !== "wga_kasi_quest_v3_wallet") valid(typeof v === "object");
  if (k === "wga_space_pilot_campaign_v1")
    valid(v.version === 1 && Array.isArray(v.completed) && int(v.current, 7));
  if (k === "wga.map-master.regions.v1")
    valid(
      !Array.isArray(v) &&
        Object.values(v).every(
          (a) =>
            Array.isArray(a) &&
            a.every((x) => typeof x === "string" && /^[A-Z]{3}$/.test(x)),
        ),
    );
  if (k === "gg_neon_hover_runner_zone_v1")
    valid(neon.read({ getItem: () => raw }));
  if (k.startsWith(bestPrefix))
    valid(
      int(v?.score) &&
        v.score > 0 &&
        int(v.since) &&
        Object.keys(v).length === 2,
    );
  if (k === "gg_brick_blaster_campaign_v1")
    valid(
      int(v?.unlocked, 5) &&
        v.unlocked > 0 &&
        Array.isArray(v.stars) &&
        v.stars.length <= 5 &&
        v.stars.every((x) => int(x, 3)) &&
        (!v.best ||
          (Array.isArray(v.best) &&
            v.best.length <= 5 &&
            v.best.every((x) => int(x, 99999999)))),
    );
  if (k === "wga.word-dash.salvage.v1")
    valid(
      int(v?.sector, 3) &&
        int(v.done, [6, 8, 10, 12][v.sector]) &&
        int(v.hull, 3) &&
        int(v.base) &&
        int(v.score) &&
        v.score >= v.base,
    );
  if (k === "wga_kasi_quest_v3_campaign")
    valid(int(v?.unlocked, 20) && v.unlocked > 0);
  if (k === "wga_kasi_quest_v3_campaign_run")
    valid(
      v?.version === 1 &&
        int(v.level, 20) &&
        v.level > 0 &&
        Number.isFinite(v.score) &&
        v.score >= 0 &&
        (v.freshStage === true || (int(v.lives) && v.lives > 0)),
    );
  if (k.startsWith("wga_skytemple_progress_v1:"))
    valid(
      v?.version === 1 &&
        v.world === k.split(":")[1] &&
        int(v.score, 2000000) &&
        Array.isArray(v.relicIds),
    );
  if (k.startsWith("wga.brick-playground.v1."))
    valid(v?.version === 1 && Array.isArray(v.pieces));
  if (courses.includes(k))
    valid(
      /\.(win|clean|line)$/.test(k)
        ? v === true
        : typeof v === "number" && v > 0,
    );
}
export function recordMode(k) {
  if (k.startsWith(bestPrefix)) return "aggregate";
  if (k.startsWith("high-speed-racer-")) return "min";
  if (
    k.startsWith("wga.sky.star-atlas.") ||
    k.startsWith("wga_skytemple_practice_") ||
    k.endsWith("_complete") ||
    k === "wga_stack_chain_v1"
  )
    return "max";
  if (courses.includes(k))
    return /\.(win|clean|line)$/.test(k) ? "flag" : "min";
  if (/(?:_best(?:_v\d+)?|\.best)$/.test(k) && !k.endsWith("_daily_best"))
    return "max";
  return "";
}
