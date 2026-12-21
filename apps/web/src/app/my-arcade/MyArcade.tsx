"use client";
import Link from "next/link";
import { hasTransfer } from "@/lib/transferState.mjs";
import { useEffect, useState } from "react";
import { Favourite, useArcade } from "@/components/GuestArcade";
import { GameThumb } from "@/components/GameThumb";
import { ResumeList, useResumeCards } from "@/components/ResumeCards";
import { gamePagePath } from "@/lib/gamePaths";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { suggest } from "@/lib/myArcade";
import { WeeklyCup } from "./WeeklyCup";
import { BadgeCollection } from "./BadgeCollection";
import { FriendChallenges } from "./FriendChallenges";
import { Championship, SeasonHistory } from "./Championship";
import { PlayerProfile } from "./PlayerProfile";
import { stamps, useRewards } from "./useRewards";
import { Identity, StreakPanel, Cabinet } from "./Rewards";
import { planetMilestones, points } from "./progression";
import { RankPanel } from "./RankPanel";
import { Statistics } from "./Statistics";

const tabs = [
  ["arcade", "My Arcade", "M3 12 12 4l9 8v9h-6v-6H9v6H3Z"],
  ["library", "Library", "M4 4v16M9 4v16M14 5l5 14"],
  [
    "compete",
    "Compete",
    "M7 4h10v5a5 5 0 0 1-10 0ZM7 6H3q0 6 5 6m9-6h4q0 6-5 6m-4 2v6m-4 0h8",
  ],
  ["clubs", "Clubs", "M12 3 4 6v6q0 5 8 9 8-4 8-9V6Z M9 11l2 2 4-4"],
  [
    "profile",
    "Profile",
    "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0Z",
  ],
];
const groups = {
  arcade: ["arcade", "rank", "statistics"],
  library: ["library", "saves", "recent", "picks", "favourites"],
  compete: [
    "compete",
    "friends",
    "championship",
    "season-rounds",
    "season-history",
    "weekly-cup",
  ],
  clubs: ["clubs"],
  profile: [
    "profile",
    "profile-styles",
    "rank-rewards",
    "profile-pins",
    "passport",
    "avatars",
    "cabinet",
  ],
};
function destination() {
  const hash = location.hash.slice(1);
  if (/^(challenge|duel)=/.test(hash)) return "friends";
  if (hash.startsWith("goal-")) return "avatars";
  return Object.values(groups).flat().includes(hash) ? hash : "arcade";
}
function useDestination(ready: boolean) {
  const [section, set] = useState("arcade");
  useEffect(() => {
    if (!ready) return;
    const route = () => set(destination());
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("pageshow", route);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("pageshow", route);
    };
  }, [ready]);
  // Wait for the destination panel to mount before moving focus to a bookmark.
  useEffect(() => {
    if (!ready || !location.hash || section !== destination()) return;
    const root = tabs.some(([id]) => id === section);
    const el = document.getElementById(root ? "arcadeTop" : section);
    if (!el) return;
    const editor = el.closest("details");
    if (editor) editor.open = true;
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "start", behavior: "instant" });
  }, [ready, section]);
  return section;
}
function Links({ items }: { items: string[][] }) {
  return (
    <ul className="dashLinks">
      {items.map(([href, title, copy]) => (
        <li key={href}>
          <a href={href}>
            <strong>{title}</strong>
            <span>{copy}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
export default function MyArcade({
  titles,
}: {
  titles: Record<string, string>;
}) {
  const { library, ready, change } = useArcade(),
    { favourites, recent, remember } = library;
  const cards = useResumeCards(),
    { state, choose, message, saveProfile } = useRewards();
  const [unfinished, setUnfinished] = useState(false);
  useEffect(() => {
    const check = () => {
      try { setUnfinished(hasTransfer(localStorage)); } catch { /* Storage is unavailable. */ }
    };
    check();
    window.addEventListener("storage", check);
    window.addEventListener("pageshow", check);
    return () => {
      window.removeEventListener("storage", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
  const section = useDestination(ready && !!state);
  if (!ready || !state)
    return (
      <div className="myArcade">
        <h1>My Arcade</h1>
        <p role="status">Opening your arcade…</p>
      </div>
    );
  const tab =
    Object.entries(groups).find(([, ids]) => ids.includes(section))?.[0] ||
    "arcade";
  const earned = state.earned,
    picks = suggest(library, [...cards.map((c) => c.slug), ...earned]);
  const save = cards[0],
    slug = save?.slug || picks[0]?.slug || favourites[0] || "kasi-quest";
  const weekly = state.cup.games.find((g) => !state.cup.done.includes(g.slug));
  const mission = weekly || stamps.find((g) => !earned.includes(g.slug));
  const featured = stamps.find((g) => g.slug === slug);
  const latest = stamps.find((g) => g.slug === state.recentStamp);
  const personal = [
    "weekly-cup",
    "championship",
    "season-rounds",
    "season-history",
  ].includes(section);
  function tile(slug: string, hint: string, play = false) {
    return (
      <li key={slug}>
        <a
          href={play ? gameLaunchPath(slug) : gamePagePath(slug)}
          data-arcade-launch={play ? slug : undefined}
        >
          <span className="maArt">
            <GameThumb slug={slug} title="" />
          </span>
          <span className="maCopy">
            <strong>{titles[slug]}</strong>
            <small>{hint}</small>
          </span>
        </a>
        <Favourite compact slug={slug} title={titles[slug]} />
      </li>
    );
  }
  return (
    <div className="myArcade dashboard">
      <header id="arcadeTop">
        <div>
          <div className="maKicker">On this device</div>
          <h1>My Arcade</h1>
          {unfinished && (
            <p role="status">
              <a className="maTransferLink" href="/my-arcade/transfer">Finish or undo your progress transfer</a> before playing.
            </p>
          )}
        </div>
        <Identity state={state} />
      </header>
      <nav aria-label="My Arcade sections" className="dashTabs">
        {tabs.map(([id, label, path]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={tab === id ? "page" : undefined}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d={path} />
            </svg>
            {label}
          </a>
        ))}
      </nav>
      {tab === "arcade" && (
        <>
          <section
            className="dashHero"
            aria-label={save ? "Continue Playing" : "Recommended game"}
          >
            <div className="dashCover">
              <GameThumb key={slug} slug={slug} title="" />
              <div className="dashPoster">
                <GameThumb key={slug} slug={slug} title="" fit="contain" />
              </div>
            </div>
            <div className="dashIntro">
              <span className="maKicker">
                {save
                  ? "Continue Playing"
                  : picks[0]?.seed
                    ? "Picked for you"
                    : "Start playing"}
              </span>
              <h2>{titles[slug] || save?.game}</h2>
              {save ? (
                <>
                  <strong>{save.title}</strong>
                  <p>{save.detail}</p>
                </>
              ) : (
                <p>{featured?.goal}</p>
              )}
              <div className="dashActions">
                <a
                  className="dashPlay"
                  href={save?.href || gameLaunchPath(slug)}
                  data-arcade-launch={slug}
                  aria-label={(save ? "Continue " : "Play ") + (titles[slug] || save?.game || slug)}
                >
                  {save ? "Continue" : "Play now"} →
                </a>
                {cards.length > 1 && (
                  <a href="#saves">All saves ({cards.length})</a>
                )}
                <Link href="/games">Browse games</Link>
              </div>
            </div>
          </section>
          {!unfinished && (
            <a className="maTransferLink" href="/my-arcade/transfer">⇄ Transfer progress</a>
          )}
          <RankPanel state={state} />
          <Statistics
            earned={earned}
            saves={cards.map((c) => c.slug)}
            titles={titles}
            streak={state.streak.current}
          />
          <div className="dashDuo">
            <section>
              <div className="maKicker">
                {weekly
                  ? "Your weekly mission"
                  : mission
                    ? "Your next mission"
                    : "All stamps collected"}
              </div>
              {mission ? (
                <>
                  <h2>{mission.game}</h2>
                  <p>{mission.goal}</p>
                  <a
                    href={gameLaunchPath(mission.slug)}
                    data-arcade-launch={mission.slug}
                  >
                    {weekly ? "Play weekly goal" : "Play for " + mission.name} →
                  </a>
                </>
              ) : (
                <>
                  <h2>Passport complete</h2>
                  <a href="#weekly-cup">See this week’s goals →</a>
                </>
              )}
            </section>
            <section>
              <div className="maKicker">Arcade Passport</div>
              <h2>
                {earned.length} of {stamps.length} stamps
              </h2>
              <progress
                aria-label="Passport progress"
                value={earned.length}
                max={stamps.length}
              />
              <p>
                {latest
                  ? "Recently earned · " + latest.name + " in " + latest.game
                  : earned.length
                    ? "Your earned stamps are ready to view."
                    : "Complete a game’s Passport mission to collect its stamp."}
              </p>
              <a href="#passport">View achievements →</a>
            </section>
          </div>
          <div className="dashHeading">
            <h2>Your library</h2>
            <a href="#library">Open library →</a>
          </div>
          <Links
            items={[
              ["#favourites", "My favourites", favourites.length + " saved"],
              [
                "#recent",
                "Recently played",
                remember ? recent.length + " recent games" : "History off",
              ],
              [
                "#picks",
                "Recommended next",
                "Picks from your games and progress",
              ],
            ]}
          />
        </>
      )}
      {tab === "library" && (
        <>
          <nav className="maNav" aria-label="Library sections">
            <a href="#saves">Saves ({cards.length})</a>
            <a href="#favourites">Favourites ({favourites.length})</a>
            <a href="#recent">Recent</a>
            <a href="#picks">For you</a>
          </nav>
          <div id="saves">
            {cards.length ? (
              <ResumeList cards={cards} />
            ) : (
              <section>
                <h2>Saved progress</h2>
                <p>
                  Continue cards appear when a supported game has a return point
                  in this browser. Other games keep progress inside the game.
                </p>
                <Link href="/game-saves">How saves work →</Link>
              </section>
            )}
          </div>
          <section id="favourites">
            <h2>My favourites</h2>
            {favourites.length ? (
              <ul className="maGrid">
                {favourites.map((s) => tile(s, "Open game guide →"))}
              </ul>
            ) : (
              <p>
                Tap the heart on a <Link href="/games">game card</Link> to keep
                it here.
              </p>
            )}
          </section>
          <section id="recent">
            <h2>Recently played</h2>
            <div className="maControls">
              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={() => change({ type: "history" })}
                />{" "}
                Remember launches
              </label>
              {recent.length > 0 && (
                <button onClick={() => change({ type: "clear" })}>
                  Clear recent games
                </button>
              )}
            </div>
            <p>
              {remember
                ? "Your last eight launches appear here. Turning history off clears this list and leaves your saves and statistics intact."
                : "History is off. Your favourites, saves and statistics still work."}
            </p>
            {recent.length > 0 && (
              <ul className="maGrid">
                {recent.map((s) => tile(s, "Launch again →", true))}
              </ul>
            )}
          </section>
          <section id="picks">
            <h2>Recommended next</h2>
            {picks.length ? (
              <ul className="maGrid">
                {picks.map((p) =>
                  tile(
                    p.slug,
                    p.seed
                      ? "Try next after " + titles[p.seed]
                      : "Explore game →",
                  ),
                )}
              </ul>
            ) : (
              <p>
                You’ve explored the whole collection.{" "}
                <Link href="/games">Revisit a game →</Link>
              </p>
            )}
          </section>
        </>
      )}
      {tab === "clubs" && (
        <>
          <h2>Clubs and teams</h2>
          <Links
            items={[
              [
                "/arcade-clubs",
                "Arcade Clubs",
                "Join with a code or create a club and design your crest.",
              ],
              [
                "/leagues",
                "Team leagues",
                "See fixtures, team records and league standings.",
              ],
              [
                "/rooms",
                "Multiplayer rooms",
                "Host a party or join friends for a round.",
              ],
            ]}
          />
        </>
      )}
      {tab === "compete" && (
        <>
          <nav className="maNav" aria-label="Competition sections">
            <a href="#compete">All competitions</a>
            <a href="#friends">Challenge a friend</a>
            <a href="#weekly-cup">Personal weekly goals</a>
            <a href="#championship">Personal season</a>
          </nav>
          {section === "compete" && (
            <>
              <h2>Personal goals</h2>
              <Links
                items={[
                  [
                    "#weekly-cup",
                    "Weekly Cup",
                    state.cup.done.length + " of 3 goals on this device",
                  ],
                  [
                    "#championship",
                    "Arcade Championship",
                    state.season.now.done.length + " of 24 seasonal goals",
                  ],
                ]}
              />
              <h2>Play with others</h2>
              <Links
                items={[
                  ["#friends", "Challenge a friend", "Send a score to beat."],
                  [
                    "/challenge-arena",
                    "Challenge Arena",
                    "See results and rematches.",
                  ],
                  [
                    "/rooms",
                    "Multiplayer rooms",
                    "Play or spectate with an invite.",
                  ],
                  ["/knockouts", "Knockout tournaments", "Join a bracket."],
                  ["/arcade-clubs", "Arcade Clubs", "Compete with your club."],
                  ["/leagues", "Team leagues", "Follow team fixtures."],
                ]}
              />
              <h2>Public competitions</h2>
              <Links
                items={[
                  [
                    "/championship-hub",
                    "Live Championship Hub",
                    "See the calendar and presentations.",
                  ],
                  [
                    "/tournaments",
                    "Weekly tournaments",
                    "Post a score to the weekly rankings.",
                  ],
                  [
                    "/world-championships",
                    "World Championships",
                    "Qualify for the Grand Finale.",
                  ],
                  ["/leaderboard", "Leaderboard", "Browse game scores."],
                  [
                    "/hall-of-fame",
                    "Hall of Fame",
                    "Explore championship records.",
                  ],
                ]}
              />
            </>
          )}
          {section === "friends" && <FriendChallenges state={state} />}
          {personal && (
            <p>
              Personal goals stay on this device.{" "}
              <a href="/tournaments">Public weekly rankings</a> and{" "}
              <a href="/world-championships">World Championships</a> are
              separate.
            </p>
          )}
          {section === "weekly-cup" ? (
            <WeeklyCup state={state} />
          ) : (
            personal && (<>
              <Championship state={state} />
              <SeasonHistory state={state} />
            </>)
          )}
        </>
      )}
      <div hidden={tab !== "profile"}>
        <nav className="maNav" aria-label="Profile sections">
          <a href="#profile">Player profile</a>
          <a href="#passport">Passport</a>
          <a href="#cabinet">Trophy cabinet</a>
          <a href="#avatars">Avatars</a>
          <a href="/hall-of-fame#mine">My knockout trophies</a>
        </nav>
        <div hidden={["passport", "avatars", "cabinet"].includes(section)}>
          <PlayerProfile state={state} save={saveProfile} />
        </div>
        {["avatars", "cabinet"].includes(section) && (
          <>
            <StreakPanel state={state} />
            <Cabinet state={state} choose={choose} message={message} />
          </>
        )}
        {section === "passport" && (
          <section id="passport">
            <h2>Achievements</h2>
            <p>
              Arcade Passport · {earned.length} of {stamps.length} stamps earned
            </p>
            <details className="planetAwards" open={state.planetChapters > 0}>
              <summary>Planet Builders · {state.planetChapters} of 5 chapter awards</summary>
              <ol>
                {planetMilestones.map(([chapter, goal], i) => (
                  <li key={chapter} data-earned={i < state.planetChapters}>
                    <strong>{chapter}</strong>
                    <span>{i < state.planetChapters ? "Earned · +" + points.chapter + " XP" : goal}</span>
                  </li>
                ))}
              </ol>
              <Link href="/play/planet-builders">Explore Planet Builders →</Link>
            </details>
            <BadgeCollection stamps={stamps} earned={earned} />
          </section>
        )}
      </div>
      <aside>
        Anyone using this browser profile can see this arcade, even after
        sign-out. You can <a href="/my-arcade/transfer">copy progress to another device</a>. Clearing site data can erase
        progress. <Link href="/cookies">Storage details</Link>
      </aside>
    </div>
  );
}
