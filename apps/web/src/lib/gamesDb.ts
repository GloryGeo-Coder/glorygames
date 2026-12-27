import { publicLabel } from "@/lib/communityHttp";
import { selectRelated } from "@/lib/relatedGames";
// apps/web/src/lib/gamesDb.ts

import { getNeonSql, hasUsableNeonDatabaseUrl } from "@/lib/neon";
import { catalogGame } from "@/lib/gameCatalog";
import { PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED } from "@/lib/launchPolicy";

export type DbGameListItem = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  tags: string[];
};

export type DbSitemapGame = {
  slug: string;
  updatedAt: Date | string;
};

export type DbLeaderboardEntry = {
  rank: number;
  userId: string;
  displayName: string;
  score: number;
  gameSlug: string;
  gameTitle: string;
};

const HIDDEN_GAME_SLUGS = new Set([
  "_template",
  "template",
  "neon-dodger-template",
]);

export function isPublicGameSlug(slug?: string | null) {
  if (!slug) return false;

  const clean = slug.trim().toLowerCase();

  if (!clean) return false;
  if (clean.startsWith("_")) return false;
  if (HIDDEN_GAME_SLUGS.has(clean)) return false;
  if (clean.includes("template")) return false;

  return true;
}

function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.filter(Boolean).map((tag) => String(tag));
  }

  return [];
}

function normalizeGameRow(row: any): DbGameListItem {
  return catalogGame({
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: row.description ?? null,
    category: row.category ?? "ARCADE",
    tags: normalizeTags(row.tags),
  });
}

function normalizeLeaderboardRows(rows: any[]): DbLeaderboardEntry[] {
  return rows.map((row: any, index: number) => ({
    rank: index + 1,
    userId: row.userId ? String(row.userId) : "",
    displayName: publicLabel(row.displayName || row.playerName || "Player"),
    score: Number(row.score || 0),
    gameSlug: String(row.gameSlug),
    gameTitle: catalogGame({ slug: String(row.gameSlug), title: String(row.gameTitle) }).title,
  }));
}

export async function getGamesFromDatabase(): Promise<DbGameListItem[]> {
  if (!hasUsableNeonDatabaseUrl()) {
    return [];
  }

  const sql = getNeonSql();

  const rows = await sql`
    SELECT
      id,
      slug,
      title,
      description,
      category::text AS category,
      tags
    FROM "Game"
    WHERE
      LEFT(slug, 1) <> '_'
      AND LOWER(slug) NOT LIKE '%template%'
      AND LOWER(title) NOT LIKE '%template%'
    ORDER BY category ASC, title ASC
  `;

  const games = rows.map(normalizeGameRow).filter((game) => isPublicGameSlug(game.slug));
  // BioQuest is included immediately; a later admin sync can persist its catalogue row.
  if (!games.some((game) => game.slug === "bioquest-guardians-of-life")) {
    games.push(catalogGame({ id: "fallback-bioquest-guardians-of-life", slug: "bioquest-guardians-of-life", title: "BioQuest: Guardians of Life", description: null, category: "EDUCATIONAL", tags: ["biology", "science", "grade-4"] }));
  }
  if (!games.some((game) => game.slug === "brick-playground-3d")) {
    games.push(catalogGame({ id: "fallback-brick-playground-3d", slug: "brick-playground-3d", title: "Brick Playground 3D", description: null, category: "SIMULATION", tags: ["3d", "sandbox", "building"] }));
  }
  if (!games.some(game => game.slug === "planet-builders")) {
    games.push(catalogGame({ id: "fallback-planet-builders", slug: "planet-builders", title: "Planet Builders", description: null, category: "SIMULATION", tags: ["construction", "science", "space"] }));
  }
  if (!games.some(game => game.slug === "safari-tycoon")) {
    games.push(catalogGame({ id: "fallback-safari-tycoon", slug: "safari-tycoon", title: "Safari Tycoon", description: null, category: "SIMULATION", tags: ["wildlife", "management", "conservation"] }));
  }
  if (!games.some(game => game.slug === "kasi-quest-2")) {
    games.push(catalogGame({ id: "fallback-kasi-quest-2", slug: "kasi-quest-2", title: "Kasi Quest 2: Signal Run", description: null, category: "ADVENTURE", tags: ["platformer", "music", "township"] }));
  }
  return games.sort((a, b) => (a.category ?? "").localeCompare(b.category ?? "") || a.title.localeCompare(b.title));
}

export async function getGameFromDatabase(
  slug: string
): Promise<DbGameListItem | null> {
  if (!hasUsableNeonDatabaseUrl() || !isPublicGameSlug(slug)) {
    return null;
  }

  const sql = getNeonSql();

  const rows = await sql`
    SELECT
      id,
      slug,
      title,
      description,
      category::text AS category,
      tags
    FROM "Game"
    WHERE
      slug = ${slug}
      AND LEFT(slug, 1) <> '_'
      AND LOWER(slug) NOT LIKE '%template%'
      AND LOWER(title) NOT LIKE '%template%'
    LIMIT 1
  `;

  const game = rows[0] ? normalizeGameRow(rows[0]) : null;

  return game && isPublicGameSlug(game.slug) ? game : null;
}

export async function getRelatedGamesFromDatabase({
  slug,
  category,
  limit = 4,
}: {
  slug: string;
  category?: string | null;
  limit?: number;
}): Promise<DbGameListItem[]> {
  const games = await getGamesFromDatabase();
  return selectRelated(slug, category, games, limit);
}

export async function getSitemapGamesFromDatabase(): Promise<DbSitemapGame[]> {
  if (!hasUsableNeonDatabaseUrl()) {
    return [];
  }

  const sql = getNeonSql();

  const rows = await sql`
    SELECT
      slug,
      "updatedAt"
    FROM "Game"
    WHERE
      LEFT(slug, 1) <> '_'
      AND LOWER(slug) NOT LIKE '%template%'
      AND LOWER(title) NOT LIKE '%template%'
    ORDER BY title ASC
  `;

  return rows
    .map((row: any) => ({
      slug: String(row.slug),
      updatedAt: row.updatedAt ?? new Date(),
    }))
    .filter((game) => isPublicGameSlug(game.slug));
}

export async function getLeaderboardForGameFromDatabase({
  slug,
  mode = "global",
  limit = 10,
}: {
  slug: string;
  mode?: string;
  limit?: number;
}): Promise<DbLeaderboardEntry[]> {
  if (!PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED) return [];
  if (!hasUsableNeonDatabaseUrl() || !isPublicGameSlug(slug)) {
    return [];
  }

  const sql = getNeonSql();

  const rows = await sql`
    WITH combined AS (
      SELECT
        u.id::text AS "userId",
        COALESCE(u."displayName", 'Player') AS "displayName",
        MAX(s.value)::int AS score,
        g.slug AS "gameSlug",
        g.title AS "gameTitle"
      FROM "Score" s
      INNER JOIN "Game" g ON g.id = s."gameId"
      INNER JOIN "User" u ON u.id = s."userId"
      WHERE
        g.slug = ${slug}
        AND s.mode = ${mode}
        AND LEFT(g.slug, 1) <> '_'
        AND LOWER(g.slug) NOT LIKE '%template%'
        AND LOWER(g.title) NOT LIKE '%template%'
      GROUP BY u.id, u."displayName", g.slug, g.title

      UNION ALL

      SELECT
        NULL::text AS "userId",
        COALESCE(ds."playerName", 'Player') AS "displayName",
        MAX(ds.score)::int AS score,
        g.slug AS "gameSlug",
        g.title AS "gameTitle"
      FROM "DailyScore" ds
      INNER JOIN "Game" g ON g.id = ds."gameId"
      WHERE
        g.slug = ${slug}
        AND LEFT(g.slug, 1) <> '_'
        AND LOWER(g.slug) NOT LIKE '%template%'
        AND LOWER(g.title) NOT LIKE '%template%'
      GROUP BY ds."playerName", g.slug, g.title

      UNION ALL

      SELECT
        COALESCE(u.id::text, dcs."userId"::text) AS "userId",
        COALESCE(u."displayName", dcs."playerName", 'Player') AS "displayName",
        MAX(dcs.value)::int AS score,
        g.slug AS "gameSlug",
        g.title AS "gameTitle"
      FROM "DailyChallengeScore" dcs
      INNER JOIN "DailyChallenge" dc ON dc.id = dcs."challengeId"
      INNER JOIN "Game" g ON g.id = dc."gameId"
      LEFT JOIN "User" u ON u.id = dcs."userId"
      WHERE
        g.slug = ${slug}
        AND LEFT(g.slug, 1) <> '_'
        AND LOWER(g.slug) NOT LIKE '%template%'
        AND LOWER(g.title) NOT LIKE '%template%'
      GROUP BY u.id, dcs."userId", u."displayName", dcs."playerName", g.slug, g.title
    )
    SELECT
      COALESCE(MAX("userId"), '') AS "userId",
      "displayName",
      MAX(score)::int AS score,
      "gameSlug",
      "gameTitle"
    FROM combined
    GROUP BY "displayName", "gameSlug", "gameTitle"
    ORDER BY score DESC
    LIMIT ${limit}
  `;

  return normalizeLeaderboardRows(rows);
}

export async function getGlobalLeaderboardFromDatabase(
  limit = 50
): Promise<DbLeaderboardEntry[]> {
  if (!PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED) return [];
  if (!hasUsableNeonDatabaseUrl()) {
    return [];
  }

  const sql = getNeonSql();

  const rows = await sql`
    WITH combined AS (
      SELECT
        u.id::text AS "userId",
        COALESCE(u."displayName", 'Player') AS "displayName",
        MAX(s.value)::int AS score,
        g.slug AS "gameSlug",
        g.title AS "gameTitle"
      FROM "Score" s
      INNER JOIN "Game" g ON g.id = s."gameId"
      INNER JOIN "User" u ON u.id = s."userId"
      WHERE
        LEFT(g.slug, 1) <> '_'
        AND LOWER(g.slug) NOT LIKE '%template%'
        AND LOWER(g.title) NOT LIKE '%template%'
      GROUP BY u.id, u."displayName", g.slug, g.title

      UNION ALL

      SELECT
        NULL::text AS "userId",
        COALESCE(ds."playerName", 'Player') AS "displayName",
        MAX(ds.score)::int AS score,
        g.slug AS "gameSlug",
        g.title AS "gameTitle"
      FROM "DailyScore" ds
      INNER JOIN "Game" g ON g.id = ds."gameId"
      WHERE
        LEFT(g.slug, 1) <> '_'
        AND LOWER(g.slug) NOT LIKE '%template%'
        AND LOWER(g.title) NOT LIKE '%template%'
      GROUP BY ds."playerName", g.slug, g.title

      UNION ALL

      SELECT
        COALESCE(u.id::text, dcs."userId"::text) AS "userId",
        COALESCE(u."displayName", dcs."playerName", 'Player') AS "displayName",
        MAX(dcs.value)::int AS score,
        g.slug AS "gameSlug",
        g.title AS "gameTitle"
      FROM "DailyChallengeScore" dcs
      INNER JOIN "DailyChallenge" dc ON dc.id = dcs."challengeId"
      INNER JOIN "Game" g ON g.id = dc."gameId"
      LEFT JOIN "User" u ON u.id = dcs."userId"
      WHERE
        LEFT(g.slug, 1) <> '_'
        AND LOWER(g.slug) NOT LIKE '%template%'
        AND LOWER(g.title) NOT LIKE '%template%'
      GROUP BY u.id, dcs."userId", u."displayName", dcs."playerName", g.slug, g.title
    )
    SELECT
      COALESCE(MAX("userId"), '') AS "userId",
      "displayName",
      MAX(score)::int AS score,
      "gameSlug",
      "gameTitle"
    FROM combined
    GROUP BY "displayName", "gameSlug", "gameTitle"
    ORDER BY score DESC
    LIMIT ${limit}
  `;

  return normalizeLeaderboardRows(rows);
}
