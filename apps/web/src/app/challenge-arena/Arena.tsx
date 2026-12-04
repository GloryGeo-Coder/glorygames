"use client";
import { useEffect, useState } from "react";
import { GameThumb } from "@/components/GameThumb";
import {
  FriendChallenges,
  nickname,
  gameTitle,
} from "../my-arcade/FriendChallenges";
import { useRewards } from "../my-arcade/useRewards";
import {
  arenaHistory,
  arenaPrefix,
  opponent,
  recordFor,
  rivalries,
  encodeMatch,
} from "../../../public/games/_shared/friend-match.mjs";
type Row = ReturnType<typeof arenaHistory>[number];
const fmt = (n: number) => n.toLocaleString("en");
const resultUrl = (r: Row) => encodeMatch(r.slug, r.host, r.reply);
export default function Arena() {
  const { state } = useRewards();
  const [rows, setRows] = useState<Row[]>([]);
  const [blocked, setBlocked] = useState(false);
  const [filter, setFilter] = useState<number | null>(null);
  const [limit, setLimit] = useState(8);
  useEffect(() => {
    function sync(e?: Event) {
      if (e instanceof StorageEvent && e.key && !e.key.startsWith(arenaPrefix))
        return;
      try {
        setRows(arenaHistory(localStorage));
        setBlocked(false);
      } catch {
        setRows([]);
        setBlocked(true);
      }
    }
    const events = ["storage", "pageshow", "focus", "wga-arena"];
    events.forEach((e) => window.addEventListener(e, sync));
    sync();
    return () => events.forEach((e) => window.removeEventListener(e, sync));
  }, []);
  const stats = recordFor(rows),
    rivals = rivalries(rows);
  const visible = rows.filter(
    (r) => filter === null || opponent(r).name === filter,
  );
  return (
    <div className="myArcade arena">
      <header className="arenaHero">
        <a className="maKicker" href="/my-arcade">
          ← My Arcade
        </a>
        <h1>
          Challenge <em>Arena</em>
        </h1>
        <p>Set the score. Pass the link. See who takes the rematch.</p>
        <dl className="arenaStats" aria-label="Your record">
          {Object.entries({
            Matches: rows.length,
            Wins: stats.win,
            Losses: stats.loss,
            Draws: stats.draw,
          }).map(([label, n]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        <nav className="maNav" aria-label="Challenge Arena">
          <a href="#friends">Play a friend</a>
          <a href="#matches">Match history</a>
          <a href="#rivals">Rivalries</a>
          <a href="/tournaments">Weekly tournaments</a>
        <a href="/rooms">Multiplayer rooms</a>
        <a href="/knockouts">Knockout tournaments</a><a href="/leagues">Team leagues</a>
        </nav>
      </header>
      {blocked && (
        <p role="alert">Allow site storage to keep your match record here.</p>
      )}
      {state ? (
        <FriendChallenges state={state} arena />
      ) : (
        <p role="status">Loading your challenges...</p>
      )}
      <section id="matches" aria-labelledby="history-title">
        <div className="maKicker">Your last 100 results · This browser</div>
        <h2 id="history-title">Match history</h2>
        <p>
          Answer a challenge to record your best score. If you set the target,
          open your friend’s result link here. Improving the same run updates
          the match. A rematch counts separately.
        </p>
        {rows.length === 0 && (
          <p className="arenaEmpty">
            Your first head-to-head result will appear here. Solo targets and
            unfinished runs stay in Recent challenges above.
          </p>
        )}
        {filter !== null && (
          <button
            onClick={() => {
              setFilter(null);
              setLimit(8);
            }}
          >
            Showing {nickname(filter)} · Show everyone
          </button>
        )}
        <ol className="arenaList">
          {visible.slice(0, limit).map((r) => (
            <li key={r.key}>
              <div className="arenaArt">
                <GameThumb slug={r.slug} title="" />
              </div>
              <div>
                <small>
                  {new Date(r.at).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {gameTitle(r.slug)}
                </small>
                <h3>vs {nickname(opponent(r).name)}</h3>
                <b className={"result " + r.outcome}>{r.outcome}</b>{" "}
                <span className="arenaPoints">
                  You {fmt(r.mine === "host" ? r.host.score : r.reply.score)}
                </span>{" "}
                ·{" "}
                <span className="arenaPoints">
                  Rival {fmt(opponent(r).score)}
                </span>
              </div>
              <a
                href={resultUrl(r)}
                onClick={() => {
                  if (location.hash === resultUrl(r))
                    document.querySelector("#friends")?.scrollIntoView();
                }}
              >
                Result &amp; card →
              </a>
            </li>
          ))}
        </ol>
        {visible.length > limit && (
          <button onClick={() => setLimit(limit + 8)}>
            Show older matches
          </button>
        )}
      </section>
      <section id="rivals" aria-labelledby="rivals-title">
        <div className="maKicker">Head to head</div>
        <h2 id="rivals-title">Rivalries</h2>
        <p>
          Grouped by arcade nickname, most meetings first. Different players can
          use the same nickname. These friendly scores are editable and stay
          outside the public rankings.
        </p>
        {!rivals.length && (
          <p className="arenaEmpty">
            Play a friend to start your first rivalry.
          </p>
        )}
        <ul className="arenaRivals">
          {rivals.map((r) => (
            <li key={r.name}>
              <small>
                {r.count} {r.count === 1 ? "match" : "matches"} · Last played{" "}
                {gameTitle(r.latest.slug)}
              </small>
              <h3>{nickname(r.name)}</h3>
              <strong>
                {r.win}W · {r.loss}L · {r.draw}D
              </strong>
              <div className="maNav">
                <a
                  href="#matches"
                  onClick={() => {
                    setFilter(r.name);
                    setLimit(8);
                  }}
                >
                  View meetings
                </a>
                <a href={encodeMatch(r.latest.slug, opponent(r.latest))}>
                  Beat {fmt(opponent(r.latest).score)} →
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <p>
        Only this browser keeps your record. Older links without match
        references and other players’ results can still be viewed. Clearing site
        data removes local history.
      </p>
    </div>
  );
}
