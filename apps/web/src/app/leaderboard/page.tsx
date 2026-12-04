// apps/web/src/app/leaderboard/page.tsx

import type { Metadata } from "next";
import Link from "next/link";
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

  try {
    rows = await getGlobalLeaderboardFromDatabase(50);
  } catch (error) {
    console.warn("[leaderboard] failed", {
      errorClass: error instanceof Error ? error.name : "UnknownError",
    });
    rows = [];
  }

  return (
    <main className="container">
      <section className="section">
        <div className="sectionTitle">
          <div>
            <div className="badge" style={{ width: "fit-content" }}>
              🏆 Global Leaderboard
            </div>

            <h1>Top WebGameArena Players</h1>

            <p>
              Recorded scores from across WebGameArena. Scoring rules vary by game.
              Player nicknames and scores are visible to other visitors.
            </p>
          </div>

          <Link className="cta" href="/rooms">Multiplayer rooms</Link>
          <Link className="cta" href="/world-championships">World Championships</Link><Link className="cta" href="/arcade-clubs">Arcade Clubs</Link><Link className="cta" href="/championship-hub">Live Championship Hub</Link><Link className="cta" href="/hall-of-fame">Hall of Fame</Link><Link className="cta" href="/knockouts">Knockout tournaments</Link><Link className="cta" href="/leagues">Team leagues</Link>
          <Link className="cta" href="/tournaments">Weekly tournaments</Link>
          <Link className="cta" href="/challenge-arena">Challenge a friend</Link>
          <Link className="pill" href="/games">
            Browse games →
          </Link>
        </div>

        <div className="heroCard" style={{ padding: 16 }}>
          {rows.length ? (
            <div style={{ display: "grid", gap: 8 }}>
              {rows.map((row) => (
                <div
                  key={`${row.rank}-${row.gameSlug}`}
                  className="gameDetailScoreRow"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "72px 1fr auto",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <span className="badge">#{row.rank}</span>

                  <div>
                    <b>{row.displayName}</b>
                    <div className="mutedTiny">
                      <Link href={`/play/${row.gameSlug}`}>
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
