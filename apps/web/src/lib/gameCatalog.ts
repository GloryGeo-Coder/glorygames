/** The reviewed public-game catalog is the canonical editorial classification. 
 * It corrects legacy database rows without requiring a production migration,
 * while a separate admin sync can persist categories to the database.
 * Unknown/new games retain their database category and description.
 */
export const GAME_CATEGORIES = ["ARCADE","ACTION","ADVENTURE","EDUCATIONAL","PUZZLE","RACING","WORD_TRIVIA","STRATEGY","SPORTS","SIMULATION","DEFENSE","PLATFORMER","CASUAL","MULTIPLAYER","KIDS_FAMILY"] as const;
export type GameCategoryValue = (typeof GAME_CATEGORIES)[number];

type CatalogEntry = { title?: string; category: GameCategoryValue; description: string };

export const GAME_CATALOG: Record<string, CatalogEntry> = {
  "brick-playground-3d": { title: "Brick Playground 3D", category: "SIMULATION", description: "Build a settlement across 64 city blocks. Lay streets, place homes and shops from blueprints, and move up to eight households into the streets you build. Follow residents to a spaza or community hall, then drive your own workshop buggy on delivery rounds with up to two drop-offs in any order. Supply a spaza, add a shopkeeper and reopen each settlement day as residents return for their shopping. Other worlds include bridge challenges and a working drawbridge." },
  "bioquest-guardians-of-life": { title: "BioQuest: Guardians of Life", category: "EDUCATIONAL", description: "Join Nala and Pip in 35 untimed Grades 4–10 biology missions across the nature reserve and Living Archive. Survey illustrated locations, sort specimens and collect field notes as you investigate plants, ecosystems, cells and body systems." },
  "brick-blaster": { category: "ARCADE", description: "Restore Neon Grid through five missions with interactive bricks, rescue drones, enemies and the Grid Warden, or chase high scores in Classic Arcade." },
  "bubble-pop-arena": { category: "CASUAL", description: "Pop and drag through a continuous score attack across six changing arenas. Chain combos, collect time, freeze and bonus bubbles, and avoid bombs." },
  "city-quest-rise-of-the-guardian": { category: "ADVENTURE", description: "Leap across the rooftops above the taxi rank, collect keepsakes and help the Guardian find a path through 25 township stages." },
  "climate-rescue-quest": { title: "Climate Rescue Quest", category: "EDUCATIONAL", description: "Restore the environment across 25 animated climate missions and five boss encounters, with nature-inspired level music, touch controls and saved progress." },
  "cyber-shield-academy": { category: "EDUCATIONAL", description: "Solve 16 fictional cybersecurity investigations with saved checkpoints, chapter retries, evidence-led choices, progressive hints and untimed practice." },
  "fruit-slice": { category: "ARCADE", description: "Slice animated fruit through 25 sunset trials or Endless Arcade, build combos and frenzy, avoid bombs and enjoy original stage music." },
  "high-spead-racer": { title: "High Speed Racer: City of Legends", category: "RACING", description: "Save the family garage in six story jobs or race for podiums across 12 Classic circuits and 20 World Tour stages. Read the bends, dodge barriers and save Nitro for police chases." },
  "planet-builders": { title: "Planet Builders", category: "SIMULATION", description: "Build a solar-powered settlement, restore a reef and pilot a cargo ship through floating islands across 20 construction and science missions." },
  "safari-tycoon": { title: "Safari Tycoon", category: "SIMULATION", description: "Guide an elephant family to water, schedule safari drives and lead the reserve through drought, night patrols and migration across 20 missions." },
  "kasi-quest-2": { title: "Kasi Quest 2: Signal Run", category: "ADVENTURE", description: "Wake the sound pads in Orlando East and carry a musical signal through eight South African townships. Jump, glide and leave echoes across 40 missions before conducting the encore in Langa." },
  "kasi-quest": { category: "ADVENTURE", description: "Explore 20 longer township campaign levels with animated heroes and enemies, shooting drones, NPC missions, collectibles, upgrades, bosses and a daily challenge." },
  "lost-jungle-3d-temple-of-the-sun": { category: "ADVENTURE", description: "Guide Ari through 25 jungle stages in 2.5D. Follow the trail of a missing mentor across five story chapters and recover the five Sun Seals." },
  "map-master-africa": { title: "Map Master Africa: World Explorer", category: "EDUCATIONAL", description: "Practise Grades 4–10 geography through 84 missions and 504 campaign tasks, with 56 alternate revision activities, world and province atlases, and printable learning summaries." },
  "math-sprint-arena": { category: "EDUCATIONAL", description: "Explore Grades 4–10 through seven independent maths paths: 140 untimed missions, 1 400 Adventure and practice activities, visual tools, saved checkpoints and focused revision, plus a 52-level Sprint." },
  "neon-hover-runner": { category: "RACING", description: "Carry the last backup signal through five neon districts, evade security drones and restore the city’s lights with help from engineer Aya." },
  "neon-orb-defender": { category: "DEFENSE", description: "Defend Fort Nova across 25 missions, with 15 robot and drone types, a boss in every mission, animated supplies, reserve lives and original level music." },
  "physics-force-lab": { title: "Physics Force Lab: Rise of the Young Physicist", category: "EDUCATIONAL", description: "Join Newtonia and Pip to restore Nova through 30 untimed missions and 90 investigations covering selected Grades 4–10 physics topics, with saved discoveries, 55 revision checks and 12 animated action labs." },
  "recycle-rush": { title: "Recycle Rush: Restore Verdale", category: "EDUCATIONAL", description: "Restore Verdale with Circuit through 25 untimed story missions and 450 recovery tasks, plus 20 arcade missions with animated bosses, material cards and power-ups." },
  "science-lab-dash": { title: "Science Lab Dash: The Element Core Mystery", category: "EDUCATIONAL", description: "Restore Nova Science Academy through 35 untimed adventure missions and 105 investigations covering selected Grades 4–10 chemistry topics, with animated characters, saved evidence and an element guide, plus the original 20-mission science dash." },
  "sky-temple-3d-rise-of-the-relic-master": { title: "Sky Temple 3D: Rise of the Relic Master", category: "ADVENTURE", description: "Explore four 3D worlds, collect five relics in each and defeat their Guardians using jumps, gliding and relic blasts, with world music and saved checkpoints." },
  "space-dodger": { category: "ACTION", description: "Command the Sunskipper across 18 sectors. Read alien flight patterns, rescue stranded crews and escort the Dawn Ark home." },
  "space-pilot-platformer": { title: "Space Pilot Platformer: The Starfall Rift", category: "PLATFORMER", description: "Join Pilot Nova across 30 Starfall Rift missions in six worlds, rescue the expedition, restore the portal network and face the NOVA-X Commander, with saved checkpoints, original level music and the separate eight-mission route." },
  "stack-tower": { category: "PUZZLE", description: "Build through three skylines, take on daily and timed construction challenges, and unlock tower styles." },
  "swipe-racer": { title: "Swipe Racer: Harbour Duel & Frostline Pass", category: "RACING", description: "Race Kai through Harbour Duel or chase Mara up Frostline Pass. Steer through gold gates, coast across ice to earn Boost, and beat your best time on each course." },
  "word-dash": { title: "Word Dash: Letter Salvage", category: "WORD_TRIVIA", description: "Shoot loose letters and spell drifting word comets to power four orbital beacons. Each correct key fires a bolt. Salvage checkpoints let you return to the same sector." },
};

export function catalogCategory(slug: string, fallback: string | null | undefined = "ARCADE"): GameCategoryValue {
  const known = GAME_CATALOG[slug]?.category;
  if (known) return known;
  return GAME_CATEGORIES.includes(fallback as GameCategoryValue) ? fallback as GameCategoryValue : "ARCADE";
}

export function catalogDescription(slug: string, fallback?: string | null): string | null {
  return GAME_CATALOG[slug]?.description ?? fallback ?? null;
}

export function catalogGame<T extends { slug: string; title?: string; category?: string | null; description?: string | null }>(game: T): T & { category: GameCategoryValue; description: string | null } {
  return {
    ...game,
    ...(GAME_CATALOG[game.slug]?.title ? { title: GAME_CATALOG[game.slug].title } : {}),
    category: catalogCategory(game.slug, game.category),
    description: catalogDescription(game.slug, game.description),
  };
}
