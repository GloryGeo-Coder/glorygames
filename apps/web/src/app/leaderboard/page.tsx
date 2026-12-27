// apps/web/src/app/leaderboard/page.tsx

import type { Metadata } from "next";
import Link from "next/link";
import { gamePagePath } from "@/lib/gamePaths";
import "./leaderboard.css";
import { getGlobalLeaderboardFromDatabase } from "@/lib/gamesDb";
import { PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED } from "@/lib/launchPolicy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Global Leaderboard | WebGameArena",
  description:
    "View recorded WebGameArena scores, player nicknames and games on the global leaderboard.",
  alternates: {
    canonical: "/leaderboard",
  },
  robots: {
    index: PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED,
    follow: true,
  },
};

export default async function LeaderboardPage() {
  let rows: Awaited<ReturnType<typeof getGlobalLeaderboardFromDatabase>> = [];

  let unavailable = false;
  try {
    rows = await getGlobalLeaderboardFromDatabase(50);
  } catch (error) {
    console.warn("[leaderboard] failed", {
      errorClass: error instanceof Error ? error.name : "UnknownError",
    });
    unavailable = true;
  }

  return (
    <main className="container">
      <section className="section">
        <header className="boardIntro">
          <div className="badge">🏆 Global Leaderboard</div>
          <h1>Top WebGameArena Players</h1>
          <p>Scores and nicknames are public. Select a game title to open its guide.</p>
        </header>
        <nav className="boardLinks" aria-label="Competitions and games">
          <Link href="/rooms">Multiplayer rooms</Link>
          <Link href="/challenge-arena">Challenge a friend</Link>
          <Link href="/tournaments">Weekly tournaments</Link>
          <Link href="/knockouts">Knockout tournaments</Link>
          <Link href="/leagues">Team leagues</Link>
          <Link href="/arcade-clubs">Arcade Clubs</Link>
          <Link href="/championship-hub">Live Championship Hub</Link>
          <Link href="/world-championships">World Championships</Link>
          <Link href="/hall-of-fame">Hall of Fame</Link>
          <Link href="/games">Browse games</Link>
        </nav>

        <details className="boardRules">
          <summary>How are scores ranked?</summary>
          <p>Each nickname can appear once per game. If you score 800 and then 650 under the same nickname in the same game, the board keeps 800. Two players using the same nickname in that game share one entry.</p>
          <p>The top 50 entries are sorted by points. A point in Brick Blaster and a point in Word Dash measure different things. For a head-to-head comparison in one game, try the <Link href="/tournaments">weekly tournament</Link>.</p>
        </details>

        <div className="heroCard" style={{ padding: 16 }}>
          {unavailable ? (
            <p role="status">Scores could not load. Reload this page to try again.</p>
          ) : rows.length ? (
            <div style={{ display: "grid", gap: 8 }}>
              {rows.map((row) => (
                <div
                  key={`${row.rank}-${row.gameSlug}-${row.displayName}`}
                  className="gameDetailScoreRow boardEntry"
                >
                  <span className="badge">#{row.rank}</span>

                  <div>
                    <b>{row.displayName}</b>
                    <div className="mutedTiny">
                      <Link href={gamePagePath(row.gameSlug)}>
                        {row.gameTitle}
                      </Link>
                    </div>
                  </div>

                  <b>{row.score.toLocaleString()}</b>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: "rgba(255,255,255,.72)", lineHeight: 1.65 }}>
              <b>{PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED ? "No leaderboard scores yet." : "Historical leaderboard display is paused."}</b>
              <p>
                Play a game and sign in with an existing account to submit a global
                score. Daily challenges also accept guest nicknames.
              </p>

              <Link className="cta" href="/games">
                Play a game →
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
