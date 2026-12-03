import { GAME_CATALOG } from "./gameCatalog";
import { selectRelated } from "./relatedGames";

export const libraryKey = "wga.my-arcade.v1";
export type Library = { favourites: string[]; recent: string[]; remember: boolean };
export const emptyLibrary: Library = { favourites: [], recent: [], remember: true };
export const known = (slug: string) => Object.hasOwn(GAME_CATALOG, slug);

function valid(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(s => typeof s === "string" && known(s)))] : [];
}

export function decodeLibrary(raw: string | null): Library {
  try {
    const data = JSON.parse(raw || "{}");
    const remember = data?.remember !== false;
    return { favourites: valid(data?.favourites), recent: remember ? valid(data?.recent).slice(0, 8) : [], remember };
  } catch { return emptyLibrary; }
}

export type Change = { type: "favourite" | "launch"; slug: string } | { type: "clear" | "history" };
export function changeLibrary(old: Library, change: Change): Library {
  if (change.type === "clear") return { ...old, recent: [] };
  if (change.type === "history") return { ...old, remember: !old.remember, recent: [] };
  if (!("slug" in change) || !known(change.slug)) return old;
  const slug = change.slug;
  if (change.type === "launch") return old.remember
    ? { ...old, recent: [slug, ...old.recent.filter(s => s !== slug)].slice(0, 8) } : old;
  return { ...old, favourites: old.favourites.includes(slug)
    ? old.favourites.filter(s => s !== slug) : [slug, ...old.favourites] };
}

export function suggest(library: Library, progress: string[]) {
  const seeds = [...new Set([...library.favourites, ...library.recent, ...progress])].filter(known);
  const pool = Object.entries(GAME_CATALOG).filter(([slug]) => !seeds.includes(slug))
    .map(([slug, game]) => ({ slug, category: game.category }));
  if (!seeds.length) return ["kasi-quest", "word-dash", "recycle-rush", "brick-blaster"]
    .map(slug => ({ slug, seed: "" }));
  const picks: { slug: string; seed: string }[] = [];
  // Give each interest a turn before filling the shelf from the same game.
  const lists = seeds.map(seed => selectRelated(seed, GAME_CATALOG[seed].category, pool, 4));
  for (let rank = 0; rank < 4; rank++) {
    for (const [i, list] of lists.entries()) {
      const game = list[rank];
      if (game && !picks.some(p => p.slug === game.slug)) picks.push({ slug: game.slug, seed: seeds[i] });
      if (picks.length === 4) return picks;
    }
  }
  return picks;
}
