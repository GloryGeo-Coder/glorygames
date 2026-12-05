// Read only the games' own return points. Never write a second copy of a save.
const cityKey = "gg_city_quest_guardian_save_v2";
const jungleKey = "wga_lost_jungle_2d_save_v1";
const climateKey = "gg_climate_rescue_quest_campaign_v3";
const climateLegacy = "gg_climate_rescue_quest_v2_save";
const storyKey = "wga_recycle_restore_v1";
const fruitKey = "gg_fruit_slice_progress_v1";
const pilotKeys = [
  "asterion",
  "vulcanis",
  "luminara",
  "cryon",
  "verdantis",
  "novax",
  "campaign",
].map((name) => "wga_space_pilot_" + name + "_v1");
const starfallKey = "wga_starfall_campaign_v4";
const orbKey = "wga_neon_orb_campaign_v2";
export const adventureKeys = [
  starfallKey,
  orbKey,
  "high-spead-racer-city-legends-v1",
  "high-spead-racer-profile-v1",
  fruitKey,
  "wga_space_pilot_last_v1",
  ...pilotKeys,
  cityKey,
  jungleKey,
  climateKey,
  climateLegacy,
  storyKey,
];

function read(storage, key) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}
function card(slug, game, title, detail) {
  return { slug, game, title, detail, href: "/games/" + slug + "/index.html" };
}
const between = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
function validLevel(save, unlocked) {
  return (
    between(unlocked, 1, 25) &&
    between(save.levelIndex, 0, unlocked - 1) &&
    between(save.completedLevels, 0, 25)
  );
}

// Checked against the generated districts in my-arcade.test.ts. Keep the game engine out of the library bundle.
/** @type {[string, number][]} */
const districts = [
  ["Rooftop Dawn", 10],
  ["Main Street Dash", 9],
  ["Market Maze", 12],
  ["Taxi Rank Run", 12],
  ["Hidden Cave", 12],
  ["Guardian Showdown", 9],
  ["Rail Yard Chase", 12],
  ["Skyline Bridge", 12],
  ["Underground Vault", 12],
  ["Final Guardian Trial", 13],
  ["Ubuntu Park Rooftops", 10],
  ["Sunrise Taxi Exchange", 10],
  ["Spaza Street Sprint", 10],
  ["Schoolyard Heights", 10],
  ["Mural Square Stand", 10],
  ["Community Garden Bridges", 11],
  ["Clinic Crossing", 11],
  ["Commuter Rail Run", 11],
  ["Recycling Works", 11],
  ["Reservoir Guardian", 11],
  ["Festival Avenue", 12],
  ["Solar Ridge", 12],
  ["Water Tower Heights", 12],
  ["Night Market Lights", 12],
  ["Guardian Homecoming", 12],
];
function cityCard(save) {
  if (!validLevel(save, save?.unlockedLevels)) return;
  const n = save.levelIndex + 1,
    run = save.missionReturn;
  if (
    run &&
    (run.version !== 1 ||
      run.level !== n ||
      !between(run.beacon, 0, districts[n - 1][1] - 1) ||
      !Array.isArray(run.coins) ||
      !Array.isArray(run.tokens))
  )
    return;
  if (!run && (n === 1 || save.completedLevels >= n)) return;
  const point = run?.beacon ? "Beacon " + run.beacon : "Stage entrance";
  return card(
    "city-quest-rise-of-the-guardian",
    "City Quest",
    n + ". " + districts[n - 1][0],
    point + " · Choose Continue Story",
  );
}

async function jungleCard(save) {
  if (!validLevel(save, save?.unlockedLevel) || save.expeditionWon) return;
  const trail = save.trail,
    index = save.levelIndex;
  if (!trail && (!index || save.completedLevels > index)) return;
  const { default: jungle } = await import(
    "../../public/games/lost-jungle-3d-temple-of-the-sun/jungle-campaign.js"
  );
  const level = jungle.levels[index];
  if (
    trail &&
    (trail.version !== 1 ||
      trail.level !== index ||
      !Array.isArray(trail.items) ||
      !between(trail.flag, 0, jungle.build(level).checkpoints.length - 1))
  )
    return;
  return card(
    "lost-jungle-3d-temple-of-the-sun",
    "Lost Jungle",
    level.title,
    (trail?.flag ? "Flag " + trail.flag : "Trailhead") +
      " · Choose Continue Expedition",
  );
}

async function climateCard(raw, legacy) {
  if (!raw && !legacy) return;
  if (raw && (!between(raw.unlocked, 2, 25) || !Array.isArray(raw.stars)))
    return;
  const { default: rules } = await import(
    "../../public/games/climate-rescue-quest/climate-levels.js"
  );
  const progress = rules.progress(raw, legacy);
  const i = progress.unlocked - 1;
  if (i < 1 || progress.stars[i]) return;
  return card(
    "climate-rescue-quest",
    "Climate Rescue Quest",
    rules.levels[i].title,
    "Region " + (i + 1) + " · Choose Start Mission at the region entrance",
  );
}

async function storyCard(raw) {
  if (raw?.version !== 1) return;
  // Load the larger Story validator only when a guest actually has a Story save.
  const { default: story } = await import(
    "../../public/games/recycle-rush/story-data.js"
  );
  const save = story.normalize(raw);
  const current = save.session && !save.session.complete ? save.session : null;
  const mission = current
    ? story.missions.find((m) => m.id === current.mission)
    : story.missions[save.unlocked];
  if (!mission || (!current && (save.unlocked === 0 || save.stars[mission.id])))
    return;
  const session = current || save.checkpoints[mission.id];
  const action = current ? "Continue Story" : "Next Story Mission";
  let detail = "New mission unlocked";
  if (session) {
    const progress = story.progress(session);
    detail =
      "Area " +
      (session.stop + 1) +
      " · " +
      progress.done +
      "/" +
      progress.total +
      " tasks";
  }
  return card(
    "recycle-rush",
    "Recycle Rush",
    mission.title,
    detail + " · Choose " + action,
  );
}

export async function adventureCards(storage) {
  // A damaged save or an unavailable optional chunk must not hide other games.
  const readers = [
    async () => {
      const saved = read(storage, starfallKey);
      if (!saved) return;
      const { default: rules } = await import("../../public/games/space-dodger/starfall-systems.js");
      const point = rules.destination(saved);
      if (!point) return;
      const label = {resume:"Resume", entry:"Continue", retry:"Retry", replay:"Replay"}[point.kind];
      const detail = point.flight
        ? Math.floor(point.flight.elapsed) + "s · " + point.flight.cores + " cores · "
        : "";
      return card("space-dodger", "Space Dodger 3D",
        label + " · Sector " + (point.level + 1) + "/18", detail + point.medals + "/18 medals");
    },
    async () => {
      const saved = read(storage, orbKey);
      if (!saved) return;
      const { default: rules } = await import("../../public/games/neon-orb-defender/orb-levels.js");
      const point = rules.destination(saved);
      if (!point) return;
      const label = {resume:"Resume", next:"Next", retry:"Retry", replay:"Replay"}[point.kind];
      const detail = point.kind === "resume"
        ? "Wave " + point.run.wave + "/3 · " + Math.floor(point.run.levelTime) + "s · "
        : "";
      const item = card("neon-orb-defender","Neon Orb: Base Defence",
        label + " · " + (point.index + 1) + ". " + rules.levels[point.index].name,
        detail + point.stars + "/75 stars");
      return { ...item, href: item.href + "?resume=1" };
    },
    async () => {
      if (!storage.getItem("high-spead-racer-city-legends-v1") &&
          !storage.getItem("high-spead-racer-profile-v1")) return;
      const { default: racer } = await import(
        "../../public/games/high-spead-racer/racer-career.js"
      );
      const point = racer.destination(storage);
      if (!point) return;
      const item = card("high-spead-racer", "High Speed Racer", point.title, point.detail);
      return { ...item, href: item.href + "?resume=1" };
    },
    () => cityCard(read(storage, cityKey)),
    () => jungleCard(read(storage, jungleKey)),
    () => climateCard(read(storage, climateKey), read(storage, climateLegacy)),
    () => storyCard(read(storage, storyKey)),
    async () => {
      if (!pilotKeys.some((key) => storage.getItem(key))) return;
      const { pilotCard } = await import("./pilotReturns.mjs");
      return pilotCard(storage);
    },
    async () => {
      const saved = read(storage, fruitKey);
      if (!saved) return;
      const { default: campaign } = await import(
        "../../public/games/fruit-slice/fruit-levels.js"
      );
      const point = campaign.destination(saved);
      if (!point) return;
      const { level, stars, retry } = point;
      const item = card(
        "fruit-slice",
        "Fruit Slice",
        "Trial " + level.id + " \u00b7 " + level.title,
        stars +
          " star" +
          (stars === 1 ? "" : "s") +
          " \u00b7 " +
          (retry ? "Retry with a full timer" : "Next trial unlocked"),
      );
      return { ...item, href: item.href + "?resume=1" };
    },
  ];
  const cards = await Promise.all(
    readers.map(async (load) => {
      try {
        return await load();
      } catch {
        return undefined;
      }
    }),
  );
  return cards.filter(Boolean);
}
