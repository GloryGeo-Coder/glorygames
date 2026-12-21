import type { Style } from "./profile";
import type { Rewards } from "./useRewards";
import type { Badge } from "./badgeCard";

type Rank = { id: string; name: string; minimum: number; style: Style };
export const ranks: readonly Rank[] = [
  {
    id: "rank/rookie",
    name: "Rookie",
    minimum: 0,
    style: ["Copper Circuit", "Rookie", "#ffddab", "#b75b32", "orbit"],
  },
  {
    id: "rank/explorer",
    name: "Explorer",
    minimum: 250,
    style: ["Jade Compass", "Explorer", "#acffdd", "#00a57c", "leaves"],
  },
  {
    id: "rank/challenger",
    name: "Challenger",
    minimum: 1250,
    style: ["Polar Flare", "Challenger", "#bafaff", "#3589ff", "rays"],
  },
  {
    id: "rank/champion",
    name: "Champion",
    minimum: 4000,
    style: ["Amethyst Crown", "Champion", "#f8caff", "#ac53ff", "crown"],
  },
  {
    id: "rank/master",
    name: "Arcade Master",
    minimum: 10000,
    style: ["Solar Crest", "Arcade Master", "#fff4a8", "#ff893b", "stars"],
  },
  {
    id: "rank/legend",
    name: "Arena Legend",
    minimum: 25000,
    style: ["Eternal Crown", "Arena Legend", "#fff7aa", "#00cbb5", "crown"],
  },
];

export const number = (n: number) => n.toLocaleString("en-US");
export const points = {
  stamp: 100,
  chapter: 50,
  learning: 100,
  goal: 100,
  cup: 150,
  collection: 500,
};
// Keep the published value of every edition already open at rollout.
const revisedCupStart = Date.UTC(2026, 11, 14) / 86400000;
const originalMinimums = [0, 100, 500, 1500, 5000, 10000];
export const learning = new Set([
  "math-sprint-arena",
  "science-lab-dash",
  "physics-force-lab",
  "map-master-africa",
  "bioquest-guardians-of-life",
  "climate-rescue-quest",
  "recycle-rush",
  "cyber-shield-academy",
]);

export function rankAt(total: number) {
  let index = 0;
  while (index + 1 < ranks.length && total >= ranks[index + 1].minimum) index++;
  const current = ranks[index],
    next = ranks[index + 1] ?? null;
  const fraction = next ? total / next.minimum : 1;
  return {
    total,
    index,
    current,
    next,
    fraction,
    remaining: next ? next.minimum - total : 0,
  };
}

export const planetMilestones = [
  ["Helios Valley", "Plant the starseed after landing the ship."],
  ["Living Shores", "Bring back the moon jellies in Lantern Tide."],
  ["Sky Islands", "Guide the calf through six winds."],
  ["Frostline Basin", "Deliver all six heat cells in Beacon Run."],
  ["Ember Isles", "Light the summit beacon and earn Liftmaster."],
] as const;

type Evidence = Pick<Rewards, "earned" | "season" | "shelf"> & { planetChapters?: number };
type Credit = { id: string; label: string; value: number };

// The validated Passport records are the ledger. A stamp's latest date can
// change on replay, so only edition-specific awards include an edition key.
// Never increment a separate balance on mount, navigation or a storage event.
export function progression(state: Evidence, catalogue: Badge[]) {
  const games = new Map(catalogue.map((g) => [g.slug, g]));
  const credits = new Map<string, Credit>();
  const add = (id: string, label: string, value: number) =>
    credits.set(id, { id, label, value });
  const owned = new Set(state.earned);
  const chapters = state.planetChapters ?? 0;
  if (Number.isInteger(chapters) && chapters > 0 && chapters <= planetMilestones.length) {
    for (let i = 0; i < chapters; i++)
      add("planet/chapter/" + (i + 1), "Planet Builders · " + planetMilestones[i][0], points.chapter);
  }
  for (const { slug, game, name } of games.values()) {
    if (!owned.has(slug)) continue;
    add("stamp/" + slug, game + " · " + name, points.stamp);
    if (learning.has(slug))
      add("learn/" + slug, game + " · Learning bonus", points.learning);
  }
  if ([...games.keys()].filter((k) => owned.has(k)).length >= 24)
    add("collection/v1", "Passport · First 24 stamps", points.collection);
  for (const season of [state.season.now, ...state.season.history]) {
    for (const slug of season.done) {
      const game = games.get(slug);
      if (game)
        add(
          "goal/" + season.start + "/" + slug,
          "Season " + season.number + " · " + game.game,
          points.goal,
        );
    }
  }
  for (const cup of state.shelf) {
    const date = new Date(cup.start * 86400000).toISOString().slice(0, 10);
    add("cup/" + cup.start, cup.name + " · Week of " + date,
      cup.start < revisedCupStart ? 300 : points.cup);
  }
  const entries = [...credits.values()];
  return { ...rankAt(entries.reduce((sum, c) => sum + c.value, 0)), entries };
}

// Older cosmetics remain wearable. They never increase the competitive rank or XP.
export function rankStyles(total: number, earlierXP = 0) {
  return ranks.map((rank, i) => ({
    id: rank.id,
    style: rank.style,
    title: rank.name,
    unlocked: total >= rank.minimum || Math.min(earlierXP, total) >= originalMinimums[i],
    retained: total < rank.minimum && Math.min(earlierXP, total) >= originalMinimums[i],
    goal: number(rank.minimum) + " earned XP",
  }));
}
