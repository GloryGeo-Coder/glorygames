"use client";
import { useEffect, useRef, useState } from "react";
import { GameThumb } from "@/components/GameThumb";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import {
  calendar,
  phase,
  launch,
  shift,
  start,
  monthName,
  awardName,
} from "@/lib/world.mjs";
import { leagueCode } from "@/lib/leagues.mjs";
import {
  countdown,
  editionAt,
  prepare,
  recordRun,
} from "../../../public/games/_shared/tournament.mjs";
import { parseGameScore } from "../../../public/games/_shared/game-tab-score.mjs";
import { request } from "../hall-of-fame/awards";
import Crown from "./Crown";
import PostScore from "./PostScore";
import { BoardList, Teams, fmt, type Board } from "./boards";
const date = (t: number) =>
  new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }) + " at 00:00 UTC";
const storage = "wga_world_best_v1";
type Best = Record<string, number>;
function saved(month: string): Best {
  try {
    const v = JSON.parse(localStorage.getItem(storage) || "null");
    if (v?.month === month && v.scores && typeof v.scores === "object")
      return Object.fromEntries(
        Object.entries(v.scores).filter(
          ([, n]) => Number.isSafeInteger(n) && Number(n) > 0,
        ),
      ) as Best;
    if (v) localStorage.removeItem(storage);
  } catch {}
  return {};
}
export default function World() {
  const [b, set] = useState<Board | null>(null),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [note, say] = useState(""),
    [now, tick] = useState(0),
    [active, play] = useState(-1),
    [best, keep] = useState<Best>({});
  const ref = useRef<HTMLIFrameElement>(null),
    offset = useRef(0),
    seq = useRef(0),
    writing = useRef(false),
    latest = useRef<Board | null>(null),
    scores = useRef<Best>({});
  async function sync(
    action = "worldRead",
    fields: object = {},
    silent = false,
  ) {
    if (writing.current) return;
    const changing = action !== "worldRead",
      ticket = ++seq.current;
    if (changing) {
      writing.current = true;
      wait(true);
      say("");
    }
    try {
      const league = location.hash.slice(1),
        month = new URLSearchParams(location.search).get("month") || undefined;
      const data: Board = await request(action, {
        league: leagueCode(league) ? league : undefined,
        month: changing ? latest.current?.month : month,
        ...fields,
      });
      if (ticket !== seq.current) return;
      const old = latest.current;
      if (
        old?.month !== data.month ||
        old?.current !== data.current ||
        phase(calendar(old.month), old.now) !==
          phase(calendar(data.month), data.now) ||
        (old.entered && !data.entered)
      ) {
        play(-1);
        scores.current = data.month === data.current ? saved(data.current) : {};
        keep(scores.current);
      }
      latest.current = data;
      offset.current = data.now - Date.now();
      tick(data.now);
      set(data);
      fail("");
      if (!silent)
        say(
          (
            {
              worldEnter: "You’re entered. Post each score to count it.",
              worldScore: "Best posted score saved.",
              worldTeam: "League choice saved.",
              worldRemove:
                "Your season entry and its awards have been removed.",
            } as Record<string, string>
          )[action] || "",
        );
    } catch (e) {
      if (ticket === seq.current)
        fail((e as Error).message || "Unable to refresh standings.");
    } finally {
      if (changing) {
        writing.current = false;
        wait(false);
      }
    }
  }
  useEffect(() => {
    void sync();
    let last = Date.now();
    const timer = setInterval(() => {
      const t = Date.now() + offset.current;
      tick(t);
      const old = latest.current;
      if (
        !document.hidden &&
        (Date.now() - last >= 15000 ||
          (old &&
            phase(calendar(old.month), old.now) !==
              phase(calendar(old.month), t) &&
            Date.now() - last > 1500))
      ) {
        last = Date.now();
        void sync("worldRead", {}, true);
      }
    }, 1000);
    const refresh = () => void sync();
    window.addEventListener("hashchange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      seq.current++;
      clearInterval(timer);
      window.removeEventListener("hashchange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, []);
  useEffect(() => {
    if (active < 0) return;
    const panel = document.getElementById("worldPlay");
    panel?.focus({ preventScroll: true });
    panel?.querySelector(".wcPost")?.scrollIntoView({ block: "start" });
    function message(e: MessageEvent) {
      const x = latest.current;
      if (
        !x ||
        e.origin !== location.origin ||
        !ref.current ||
        e.source !== ref.current.contentWindow ||
        x.month !== x.current
      )
        return;
      const s = calendar(x.month),
        g = active === 3 ? s.final : s.rounds[active],
        t = Date.now() + offset.current;
      if (
        !g ||
        t >= (active === 3 ? s.end : Math.min(s.cut, start(shift(x.month, 1))))
      )
        return;
      const n = parseGameScore(e.data, g.slug)?.score || 0;
      if (!n || n > 2000000000) return;
      if (g.n === editionAt(t) && n > (scores.current[g.slug] || 0)) {
        try {
          prepare(localStorage, g.n, offset.current);
          if (recordRun(localStorage, g.n, g.slug, n))
            window.dispatchEvent(new Event("wga-week"));
        } catch {}
      }
      if (n <= (scores.current[g.slug] || 0)) return;
      const next = { ...scores.current, [g.slug]: n };
      scores.current = next;
      keep(next);
      try {
        localStorage.setItem(
          storage,
          JSON.stringify({ month: x.month, scores: next }),
        );
      } catch {
        say(
          "Keep this page open. Your browser could not save the practice score.",
        );
      }
    }
    window.addEventListener("message", message);
    return () => window.removeEventListener("message", message);
  }, [active]);
  const s = b ? calendar(b.month) : null,
    state = s ? phase(s, now) : "",
    current = b?.month === b?.current,
    open = current && state === "qualifying",
    final = current && state === "final",
    closed = state === "finished";
  const standing = b?.ladder.find((r) => r.mine),
    mine = b?.monthly.find((r) => r.mine),
    posted = [
      mine?.a || 0,
      mine?.b || 0,
      mine?.c || 0,
      b?.finalists.find((r) => r.mine)?.final || 0,
    ],
    done = posted.slice(0, 3).filter(Boolean).length;
  const deadline =
    s && b
      ? open
        ? Math.min(s.cut, start(shift(b.month, 1)))
        : final
          ? s.end
          : 0
      : 0;
  function monthLink(m: string) {
    return (
      "/world-championships?month=" +
      m +
      (typeof location === "undefined" ? "" : location.hash)
    );
  }
  function enter() {
    if (
      confirm(
        "Enter this season publicly? Anyone can see your Hall alias, posted scores, rankings and awards. This browser manages your entry. Ask a grown-up before entering if you are under 18.",
      )
    )
      void sync("worldEnter", { publish: true });
  }
  function post(i: number, g: { slug: string }) {
    const n = best[g.slug] || 0;
    return (
      <div className="wcPost">
        <small>
          Practice {fmt(n)} · Posted {fmt(posted[i])}
        </small>
        {b?.entered ? (
          <PostScore
            score={n}
            disabled={busy || n <= posted[i]}
            submit={() =>
              sync("worldScore", { round: i, slug: g.slug, score: n })
            }
          >
            {n > posted[i]
              ? "Post " + fmt(n) + " points"
              : posted[i]
                ? "Best posted"
                : "Play to score"}
          </PostScore>
        ) : n > 0 ? (
          <button disabled={busy} onClick={enter}>
            Enter to post this score
          </button>
        ) : null}
      </div>
    );
  }
  const game = s && (active === 3 ? s.final : s.rounds[active]);
  return (
    <div className="myArcade world">
      <nav className="maNav">
        <a href="/arcade-clubs">Arcade Clubs</a><a href="/championship-hub">Live Championship Hub</a>
        <a href="/tournaments">Weekly tournaments</a>
        <a href="/knockouts">Knockout Cups</a>
        <a href="/leagues">Team leagues</a>
        <a href="/hall-of-fame">Hall of Fame</a>
        <a href="/my-arcade">My Arcade</a>
      </nav>
      <header className="wcHero">
        <div>
          <div className="wcTag">
            {s?.label || "WebGameArena"} · Global competition
          </div>
          <h1>
            World <em>Championships</em>
          </h1>
          <p>
            Three games each month. Eight places in the Grand Finale. Play on
            your schedule and bring the World Crown home.
          </p>
          {deadline > 0 && (
            <div className="wcClock">
              <b>{countdown(deadline - now)}</b>
              <small>
                {open ? "Monthly scores close" : "Final scores close"}{" "}
                {date(deadline)}
              </small>
            </div>
          )}
        </div>
        <Crown />
      </header>
      {error && (
        <p role="alert">
          {error} <button onClick={() => sync()}>Retry</button>{" "}
          <a href="/world-championships">Current season</a>
        </p>
      )}
      {!b || !s ? (
        <p>Loading the championship…</p>
      ) : (
        <>
          <div className="wcBar">
            <h2>{monthName(b.month)}</h2>
            <div>
              {b.month > launch && (
                <a href={monthLink(shift(b.month, -1))}>← Previous month</a>
              )}{" "}
              {!current && (
                <a href={monthLink(shift(b.month, 1))}>Next month →</a>
              )}{" "}
              <button disabled={busy} onClick={() => sync()}>
                Refresh
              </button>
            </div>
          </div>
          <section className="worldBox wcStatus">
            <div>
              <div className="wcTag">
                {b.entered ? b.alias : "Guest practice"}
              </div>
              <h2>
                {closed
                  ? "Season complete"
                  : final
                    ? b.seed
                      ? "You qualified · Seed " + b.seed
                      : "The Grand Finale is live"
                    : done + " of 3 qualifiers posted"}
              </h2>
              <p>
                {open
                  ? "Play for free. Practice stays on this browser. Choose which scores to post under your public Hall alias."
                  : !current
                    ? "Viewing a past month. Season standings cover the entire season."
                    : "The highest posted finale score wins. You can follow standings from here."}
              </p>
              {open && (
                <div className="wcProgress" aria-hidden="true">
                  {posted.slice(0, 3).map((n, i) => (
                    <i key={i} className={n ? "filled" : ""} />
                  ))}
                </div>
              )}
              {!!standing?.pts && (
                <p>
                  <b>
                    Season rank #{standing.pos} · {fmt(standing.pts)} points
                  </b>
                  {open &&
                    (standing.pos <= 8
                      ? " · Inside the qualifying places"
                      : " · Aim for the top eight")}
                </p>
              )}
              <small>
                Season runs from {date(start(s.first))} to {date(s.end)}.
                Finalists lock on {date(s.cut)}.
              </small>
            </div>
            {open && !b.entered && (
              <button className="wcGold" disabled={busy} onClick={enter}>
                Enter season
              </button>
            )}
          </section>
          {note && <p role="status">{note}</p>}
          {game && (active === 3 ? final && b.seed : open) ? (
            <section className="worldBox wcPlay" id="worldPlay" tabIndex={-1}>
              <div className="wcBar">
                <h2>{game.game}</h2>
                <button onClick={() => play(-1)}>Close game</button>
              </div>
              <p>{game.tip} Post your best before the deadline.</p>
              {post(active, game)}
              <iframe
                id="room-game"
                key={b.month + game.slug}
                ref={ref}
                title={game.game + " championship"}
                src={gameLaunchPath(game.slug) + "?scores=0&roomPlay=1"}
                allowFullScreen
              />

              {note && <p>{note}</p>}
              {error && <p>{error}</p>}
            </section>
          ) : null}
          {open && (
            <>
              <h2>Monthly qualifiers</h2>
              <p>
                Play in any order. When a qualifier matches this week’s
                tournament, your run also updates your weekly practice best.
                Publish weekly scores separately.
              </p>
              <div className="wcGames">
                {s.rounds.map((g, i) => (
                  <article key={g.slug}>
                    <div className="wcArt">
                      <GameThumb slug={g.slug} title="" />
                    </div>
                    <div className="wcBody">
                      <div className="wcTag">
                        Round {i + 1} · {posted[i] ? "Complete" : "Qualifier"}
                      </div>
                      <h3>{g.game}</h3>
                      <p>{g.tip}</p>
                      <button
                        className="wcGold"
                        onClick={() =>
                          active === i
                            ? document.getElementById("worldPlay")?.focus()
                            : play(i)
                        }
                      >
                        Play {g.game}
                      </button>
                      {post(i, g)}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
          <section className="worldBox wcFinal">
            <div className="wcArt">
              <GameThumb slug={s.final.slug} title="" />
            </div>
            <div>
              <div className="wcTag">Grand Finale · Top eight</div>
              <h2>{s.final.game}</h2>
              <p>
                {closed
                  ? b.finalists.some((r) => r.place === 1)
                    ? b.finalists.find((r) => r.place === 1)!.alias +
                      " won the World Crown."
                    : "No published champion for this season."
                  : state === "final"
                    ? "Finalists can replay until " +
                      date(s.end) +
                      ". Post your best score to earn a trophy."
                    : "The eight highest season totals qualify. Play the final any time in the last five days."}
              </p>
              {final && !!b.seed && (
                <>
                  <button
                    className="wcGold"
                    onClick={() =>
                      active === 3
                        ? document.getElementById("worldPlay")?.focus()
                        : play(3)
                    }
                  >
                    Play Grand Finale
                  </button>
                  {post(3, s.final)}
                </>
              )}
              {state === "final" && !current && (
                <a href={monthLink(b.current)}>Open the live finale →</a>
              )}
              <a href="/hall-of-fame#world">World trophies →</a>
            </div>
          </section>
          {state !== "qualifying" && (
            <BoardList rows={b.finalists} kind="final" closed={closed} />
          )}
          <div className="wcPrizes" aria-label="Season trophies">
            {[1, 2, 3, 4].map((place) => (
              <div key={place}>
                <Crown place={place} />
                <b>{awardName(place)}</b>
                <small>
                  {place === 4 ? "Other finishers" : "Place " + place}
                </small>
              </div>
            ))}
          </div>
          <details className="worldBox">
            <summary>Scoring, ties and trophies</summary>
            <p>
              These are friendly browser scores. Play as often as you like. Only
              higher posted scores count. Post a positive score in all three
              games in the same UTC month to earn season points. Practice scores
              reset each month.
            </p>
            <p>
              Each game awards 1,000 divided by your rank, rounded up. Equal
              scores share a game rank. This gives each game equal weight.
              Monthly positions can move until the cutoff. Earlier completion of
              your current best set breaks monthly ties.
            </p>
            <p>
              Season points add completed months together. Ties favour more
              completed months, then the earlier last qualifying improvement. A
              stable random browser reference breaks any remaining tie. Only
              players with points can qualify. The first season lasts December
              2026. Later seasons run for three calendar months.
            </p>
            <p>
              The finale starts fresh. Post a positive score to earn a season
              trophy. Gold, silver and bronze enter the Hall of Fame. Other
              finishers keep a finalist trophy. An empty finale has no champion.
              Removing an entry leaves locked seeds and awards vacant.
            </p>
          </details>
          <div className="wcBoards">
            <BoardList
              kind="month"
              games={s.rounds.map((g) => g.game).join(" / ")}
              rows={b.monthly}
              closed={closed}
            />
            <BoardList kind="season" rows={b.ladder} closed={closed} />
          </div>
          <Teams
            b={b}
            open={open}
            busy={busy}
            choose={(team) => {
              if (
                team === null ||
                confirm(
                  "Represent this team instead of any previous choice? People with the league code can see contributing Hall aliases and points.",
                )
              )
                void sync("worldTeam", { team });
            }}
          />
          <p>
            Standings refresh while you watch. Your Hall key stays in this
            browser. Clearing site data loses control of your entries. See{" "}
            <a href="/privacy">Privacy</a> for removal help.
          </p>
          {b.entered && (
            <button
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    "Remove this whole season, including every posted score, team choice and trophy? This cannot be undone.",
                  )
                )
                  void sync("worldRemove");
              }}
            >
              Remove my season entry
            </button>
          )}
        </>
      )}
    </div>
  );
}
