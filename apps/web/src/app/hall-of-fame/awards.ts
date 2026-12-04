import { games } from "@/lib/rooms.mjs";
export type Game = keyof typeof games;
export type Win = {
  id: string;
  alias: string;
  game: Game;
  size: number;
  reason: string;
  score: number | null;
  won: number;
  listed?: number;
};
export const medals: Record<Game, [string, string, string]> = {
  "word-dash": ["Lexicon Cup", "#54ecc9", "A"],
  "brick-blaster": ["Breaker Cup", "#ff9259", "▦"],
  "fruit-slice": ["Orchard Cup", "#ff799e", "◆"],
  "stack-tower": ["Summit Cup", "#c79aff", "▲"],
  "bubble-pop-arena": ["Prism Cup", "#6aceff", "◉"],
  "math-sprint-arena": ["Infinity Cup", "#f8dc60", "∞"],
};
export const titles = [
  [1, "Cup Champion"],
  [3, "Triple Crown"],
  [5, "Arena Master"],
  [10, "Knockout Legend"],
  [25, "Hall Immortal"],
] as const;
export const title = (n: number) =>
  [...titles].reverse().find(([min]) => n >= min)?.[1] || "Challenger";
export const day = (t: number) =>
  new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const result = (w: Win) =>
  w.reason === "score"
    ? w.score!.toLocaleString("en-GB") + " points in the final"
    : w.reason === "conceded"
      ? "Final won by concession"
      : "Final won by walkover";
const key = "wga_hall_owner_v1";
export function identity(create = false) {
  try {
    let value = localStorage.getItem(key);
    if (value && /^[a-f0-9]{32}$/.test(value)) return value;
    if (create) {
      value = crypto.randomUUID().replaceAll("-", "");
      localStorage.setItem(key, value);
      return value;
    }
  } catch {
    if (create)
      throw Error("Allow site storage to keep trophies in this browser.");
  }
  return null;
}
export async function request(action: string, fields: object = {}) {
  const r = await fetch("/api/rooms", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      player: identity(action === "hallClaim" || action === "worldEnter"),
      ...fields,
    }),
    signal: AbortSignal.timeout(action === "worldHonours" ? 30000 : 15000),
  });
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => null))?.error || "Please try again.",
    );
  return r.json();
}
