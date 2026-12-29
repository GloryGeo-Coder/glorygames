import { PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED } from "@/lib/launchPolicy";
import type { MetadataRoute } from "next";
import { gamePagePath } from "@/lib/gamePaths";
import { GAME_EDITORIALS } from "@/content/gameEditorials";

const SITE_URL = "https://webgamearena.com";
const CATEGORY_HUBS = ["educational", "adventure", "racing", "arcade"] as const;

// Dates of substantive published edits. Never use the build clock or a score refresh.
const revisedDec29 = new Set(["/categories/arcade", "/categories/educational", "/game-updates", "/quick-play", "/leaderboard", "/tournaments"]);
const revisedDec28 = new Set([
  "/play/bioquest-guardians-of-life", "/play/kasi-quest", "/play/sky-temple-3d-rise-of-the-relic-master",
  "/play/bubble-pop-arena", "/play/fruit-slice", "/play/space-dodger",
  "/play/physics-force-lab", "/play/planet-builders", "/play/safari-tycoon",
  "/categories/racing",
]);
const revised = new Set([
  "/game-saves", "/categories/adventure",
]);

/**
 * Generate a complete, deterministic sitemap without relying on a database
 * connection. Only canonical, indexable editorial game URLs are included.
 * Do not set lastModified to the current time on every request: it should
 * represent an actual page modification, not a sitemap regeneration.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/games`, changeFrequency: "weekly", priority: 0.9 },
    ...(PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED ? [{ url: `${SITE_URL}/leaderboard`, changeFrequency: "daily" as const, priority: 0.6 }] : []),
    { url: SITE_URL + "/tournaments", changeFrequency: "weekly", priority: 0.7 },
    ...["learning-arcade", "quick-play", "game-saves", "community", "game-updates"].map(path => ({ url: SITE_URL + "/" + path, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...CATEGORY_HUBS.map((category) => ({
      url: `${SITE_URL}/categories/${category}`,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/cookies`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/community-guidelines`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/parents-safety`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/accessibility`, changeFrequency: "yearly", priority: 0.4 },
  ];

  const gameRoutes: MetadataRoute.Sitemap = Object.keys(GAME_EDITORIALS)
    .sort()
    .map((slug) => ({
      url: `${SITE_URL}${gamePagePath(slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

  return [...pages, ...gameRoutes].map(page => {
    const path = new URL(page.url).pathname;
    if (revisedDec29.has(path)) return { ...page, lastModified: "2026-12-29" };
    if (revisedDec28.has(path)) return { ...page, lastModified: "2026-12-28" };
    return revised.has(path) ? { ...page, lastModified: "2026-12-27" } : page;
  });
}
