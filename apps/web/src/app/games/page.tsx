// apps/web/src/app/games/page.tsx

import DiscoveryLinks from "@/components/DiscoveryLinks";
import type { Metadata } from "next";
import GameFinder from "./GameFinder";
import { filters, browseUrl, categoryLabel, type Params as SearchParams } from "@/lib/gameDiscovery";
import { getFallbackGames } from "@/lib/fallbackGames";
import { getGamesFromDatabase, isPublicGameSlug } from "@/lib/gamesDb";
import { catalogGame } from "@/lib/gameCatalog";

export const dynamic = "force-dynamic";

const SITE_URL = "https://webgamearena.com";

type GameListItem = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  tags: string[];
};

function normalizeGameRows(
  rows: Array<{
    id: string;
    slug: string;
    title: string;
    description?: string | null;
    category?: string | null;
    tags?: string[];
  }>
): GameListItem[] {
  return rows.map((row) => catalogGame({
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? null,
    category: row.category ?? "ARCADE",
    tags: row.tags ?? [],
  }));
}

function fallbackGameList() {
  return normalizeGameRows(getFallbackGames()).filter((game) =>
    isPublicGameSlug(game.slug)
  );
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}): Promise<Metadata> {
  const sp = await Promise.resolve(searchParams);

  const initial = filters(sp);
  const { q, category } = initial;
  const label = category ? categoryLabel(category) : "";

  const title = category
    ? `${label} Games | Free Browser Games on WebGameArena`
    : q
      ? `Search: ${q} | WebGameArena`
      : "Games Library | Free Mobile Browser Games on WebGameArena";

  const description = category
    ? `Play free ${label.toLowerCase()} browser games on WebGameArena. Discover mobile-first games built for instant play, high scores and quick fun.`
    : q
      ? `Search results for ${q} on WebGameArena. Find free browser games across arcade, action, adventure, puzzle, racing, educational and casual categories.`
      : "Browse free mobile-first browser games on WebGameArena. Play arcade, action, adventure, educational, puzzle, racing, word, casual and strategy games instantly.";

  // Filter/search pages are navigation tools, not separate editorial landing pages.
  // The curated /categories/* pages are the indexable category destinations.
  const canonical = "/games";

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
      "WebGameArena",
      "free browser games",
      "mobile games",
      "HTML5 games",
      "arcade games",
      "action games",
      "adventure games",
      "educational games",
      "puzzle games",
      "racing games",
      "word games",
      "casual games",
      ...(category ? [`${label} games`] : []),
      ...(q ? [q] : []),
    ],
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonical}`,
      siteName: "WebGameArena",
      type: "website",
      locale: "en_ZA",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: browseUrl(initial) === "/games",
      follow: true,
    },
  };
}

export default async function GamesPage({
  searchParams,
}: {
  searchParams?: SearchParams | Promise<SearchParams>;
}) {
  const sp = await Promise.resolve(searchParams);

  const initial = filters(sp);
  const { q, category } = initial;

  let allGames: GameListItem[] = fallbackGameList();

  try {
    const dbGames = await getGamesFromDatabase();

    if (dbGames.length) {
      allGames = normalizeGameRows(dbGames);
    }
  } catch (error) {
    console.warn("[games] Falling back to static game list");
    allGames = fallbackGameList();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category
      ? `${categoryLabel(category)} Games`
      : q
        ? `Search results for ${q}`
        : "WebGameArena Game Library",
    url: `${SITE_URL}/games`,
    description:
      "Browse and play free mobile-first browser games on WebGameArena.",
    isPartOf: {
      "@type": "WebSite",
      name: "WebGameArena",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <GameFinder games={allGames} initial={initial} />
      <div className="container"><DiscoveryLinks /></div>
    </>
  );
}
