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
    minimum: 100,
    style: ["Jade Compass", "Explorer", "#acffdd", "#00a57c", "leaves"],
  },
  {
    id: "rank/challenger",
    name: "Challenger",
    minimum: 500,
    style: ["Polar Flare", "Challenger", "#bafaff", "#3589ff", "rays"],
  },
  {
    id: "rank/champion",
    name: "Champion",
    minimum: 1500,
    style: ["Amethyst Crown", "Champion", "#f8caff", "#ac53ff", "crown"],
  },
  {
    id: "rank/master",
    name: "Arcade Master",
    minimum: 5000,
    style: ["Solar Crest", "Arcade Master", "#fff4a8", "#ff893b", "stars"],
  },
  {
    id: "rank/legend",
    name: "Arena Legend",
    minimum: 10000,
    style: ["Eternal Crown", "Arena Legend", "#fff7aa", "#00cbb5", "crown"],
  },
];

export const number = (n: number) => n.toLocaleString("en-US");
export const points = {
  stamp: 100,
  learning: 100,
  goal: 100,
  cup: 300,
  collection: 500,
};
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

type Evidence = Pick<Rewards, "earned" | "season" | "shelf">;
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
    add("cup/" + cup.start, cup.name + " · Week of " + date, points.cup);
  }
  const entries = [...credits.values()];
  return { ...rankAt(entries.reduce((sum, c) => sum + c.value, 0)), entries };
}

export function rankStyles(total: number) {
  return ranks.map((rank) => ({
    id: rank.id,
    style: rank.style,
    title: rank.name,
    unlocked: total >= rank.minimum,
    goal: number(rank.minimum) + " earned XP",
  }));
}
