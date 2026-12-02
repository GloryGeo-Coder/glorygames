import brick from "../../public/games/brick-blaster/brick-campaign.js";
import kasi from "../../public/games/kasi-quest/campaign-progress.js";
import { CAMPAIGN_WORLD_PATHS, CAMPAIGN_WORLD_TITLES, resumableWorld } from "../../public/games/sky-temple-3d-rise-of-the-relic-master/preview3d/campaign-save.mjs";

const sky = "sky-temple-3d-rise-of-the-relic-master";
const kasiPrefix = "wga_kasi_quest_v3_";

export function isResumeKey(key) {
  return key === null || key === brick.SAVE_KEY || key.startsWith("wga_skytemple_") ||
    ["campaign", "campaign_run", "stars"].some(suffix => key === kasiPrefix + suffix);
}

function read(storage, key) {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
}

export function readResumeCards(storage) {
  const cards = [];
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
  return cards;
}
