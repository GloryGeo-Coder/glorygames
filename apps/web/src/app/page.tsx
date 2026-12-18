// apps/web/src/app/page.tsx

import { getGameEditorial } from "@/content/gameEditorials";
import { gamePagePath } from "@/lib/gamePaths";
import type { Metadata } from "next";
import Link from "next/link";
import { getGamesFromDatabase } from "@/lib/gamesDb";
import { DailyChallengeWidget } from "@/components/DailyChallengeWidget";
import { GameThumb } from "@/components/GameThumb";
import { CatalogueCard } from "@/components/CatalogueCard";
import { dailyFeaturedGame, DAY_MS } from "@/lib/dailyFeaturedGame";
import { featuredShelf } from "@/lib/featuredShelf";
import { DailyPickRollover } from "@/components/DailyPickRollover";
import { FuturePlay } from "@/components/FuturePlay";
import { ArcadePassport } from "@/components/ArcadePassport";
import { ResumeCards } from "@/components/ResumeCards";
import { getFallbackGames } from "@/lib/fallbackGames";

export const dynamic = "force-dynamic";

const SITE_URL = "https://webgamearena.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "WebGameArena | Play Free Browser Games",
  description:
    "Play free browser games on WebGameArena. Discover arcade, action, adventure, puzzle, racing, educational and casual games built for instant play.",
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
    "casual games",
    "games",
    "online games",
    "free games",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "WebGameArena | Play Free Mobile Browser Games",
    description:
      "Jump into fast, mobile-first browser games. Play arcade, action, adventure, puzzle, racing and educational games instantly.",
    url: SITE_URL,
    siteName: "WebGameArena",
    type: "website",
    locale: "en_ZA",
  },
  twitter: {
    card: "summary_large_image",
    title: "WebGameArena | Play Free Mobile Browser Games",
    description:
      "Play free mobile-first browser games instantly on WebGameArena.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

type HomeGame = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  tags: string[];
};

const CATEGORY_LABELS: Record<string, string> = {
  ARCADE: "Arcade",
  ACTION: "Action",
  ADVENTURE: "Adventure",
  EDUCATIONAL: "Educational",
  PUZZLE: "Puzzle",
  RACING: "Racing",
  WORD_TRIVIA: "Word & Trivia",
  STRATEGY: "Strategy",
  SPORTS: "Sports",
  SIMULATION: "Simulation",
  DEFENSE: "Defense",
  PLATFORMER: "Platformer",
  CASUAL: "Casual",
  MULTIPLAYER: "Multiplayer",
  KIDS_FAMILY: "Kids & Family",
};

const FEATURED_CATEGORIES = [
  "ARCADE",
  "ACTION",
  "ADVENTURE",
  "EDUCATIONAL",
  "PUZZLE",
  "RACING",
  "WORD_TRIVIA",
  "CASUAL",
];

function categoryLabel(category?: string | null) {
  if (!category) return "Arcade";
  return CATEGORY_LABELS[category] ?? category.replace(/_/g, " ");
}

function categoryUrl(category: string) {
  return category.toLowerCase().replace(/_/g, "-");
}

function normalizeGames(
  rows: Array<{
    id: string;
    slug: string;
    title: string;
    description?: string | null;
    category?: string | null;
    tags?: string[];
  }>
): HomeGame[] {
  return rows.map((game) => ({
    id: game.id,
    slug: game.slug,
    title: game.title,
    description: game.description ?? null,
    category: game.category ?? "ARCADE",
    tags: game.tags ?? [],
  }));
}

async function getGames(): Promise<HomeGame[]> {
  const fallbackGames = normalizeGames(getFallbackGames());

  try {
    const dbGames = await getGamesFromDatabase();

    if (dbGames.length) {
      return normalizeGames(dbGames);
    }

    return fallbackGames;
  } catch (error) {
    console.warn("[home] Falling back to static game list", error);
    return fallbackGames;
  }
}

export default async function HomePage() {
  const games = await getGames();

  const now = Date.now();
  const utcDay = Math.floor(now / DAY_MS);
  const shelf = featuredShelf(games, now);
  const featuredGame = dailyFeaturedGame(games, utcDay);
  const playNowGames = featuredGame
    ? [featuredGame, ...games.filter(game => game.slug !== featuredGame.slug)]
    : games;
  const gameCount = games.length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "WebGameArena",
    url: SITE_URL,
    description:
      "A free mobile-first browser gaming platform with arcade, action, adventure, puzzle, racing, educational and casual games.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/games?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <FuturePlay featured={shelf.cards} playHref={featuredGame ? gamePagePath(featuredGame.slug) : "/games"} />

      <DailyPickRollover refreshAt={Math.min(shelf.nextChange, (utcDay + 1) * DAY_MS)} />
      {featuredGame && (
        <section className="section dailyChallengeSection" aria-labelledby="featured-game">
          <div className="container">
            <div className="dailyChallengeShell">
              <div className="dailyChallengeIntro">
                <div className="badge dailyBadge">🎮 Today’s pick</div>

                <h2 id="featured-game">Try {featuredGame.title}.</h2>

                <ArcadePassport
                  slug={featuredGame.slug}
                  utcDay={utcDay}
                  objective={getGameEditorial(featuredGame.slug)?.opening.objective || featuredGame.description || "Play a round of today’s featured game."}
                >
                  <div className="dailyChallengeActions">
                    <Link className="cta" href={gamePagePath(featuredGame.slug)}>Play featured game →</Link>
                    <Link className="pill" href="/games">Browse more games</Link>
                  </div>
                </ArcadePassport>
              </div>

              <div className="dailyChallengeWidgetWrap">
                <div className="dailyPickArt">
                  <GameThumb key={featuredGame.slug} slug={featuredGame.slug} title={featuredGame.title} fit="contain" />
                </div>
                <DailyChallengeWidget
                  key={featuredGame.slug}
                  gameSlug={featuredGame.slug}
                  title={featuredGame.title}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      <ResumeCards />
      {/* GAME GRID */}
      <section className="section popularGamesSection">
        <div className="container">
          <div className="popularGamesHeader" id="game-library">
            <h2>Free browser games</h2>
            <Link className="pill" href="/games">Browse all {gameCount} games →</Link>
          </div>
          <nav className="homeGenres" aria-label="Game categories">
            {FEATURED_CATEGORIES.map((category) => (
              <Link key={category} className="pill" href={`/games?category=${categoryUrl(category)}`}>
                {categoryLabel(category)}
              </Link>
            ))}
          </nav>

          <div className="popularGamesGrid">
            {playNowGames.map((g, index) => (
              <CatalogueCard
                key={g.id}
                slug={g.slug} title={g.title}
                className={`popularGameCard ${
                  index === 0 ? "featuredGameCard" : ""
                }`}
                art={
                <div className="popularThumb">
                  <GameThumb slug={g.slug} title={g.title} />

                  <span className="badge popularCategoryBadge">
                    {categoryLabel(g.category)}
                  </span>

                  {index === 0 ? (
                    <span className="badge popularFeaturedBadge">
                      Featured
                    </span>
                  ) : null}
                </div>}
              >

                <div className="popularGameBody">
                  <div className="popularGameTitle">{g.title}</div>

                  <div className="popularGameDesc">
                    {(index === 0 && getGameEditorial(g.slug)?.opening.objective) || g.description ||
                      "Tap to play instantly. Built for mobile and desktop."}
                  </div>

                  <div className="popularGameTags">
                    <span className="badge">{categoryLabel(g.category)}</span>

                    {(g.tags || []).slice(0, 3).map((tag) => (
                      <span key={tag} className="badge">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="popularGameFooter">
                    <span className="playBtn">Play now →</span>
                    <span className="popularMeta">Instant browser play</span>
                  </div>
                </div>
              </CatalogueCard>
            ))}

            {!playNowGames.length ? (
              <div className="heroCard popularEmptyCard">
                <b>No games found.</b>
                <div
                  style={{
                    color: "rgba(255,255,255,.7)",
                    marginTop: 6,
                  }}
                >
                  Seed the database or sync your public games folder.
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

    </>
  );
}
