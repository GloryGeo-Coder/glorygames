"use client";
import { useEffect, useRef, useState } from "react";
import { Bulletin } from "./Identity";
import { book, save, saved, forget, fresh, type Entry } from "./book";
import {
  Standings,
  date,
  type Team,
  type League,
  type Action,
} from "./Standings";
import {
  crests,
  titles,
  leagueCode,
  displayCode,
  seasonLimit,
  matchLimit,
} from "@/lib/leagues.mjs";
import { circuit, mascots, prefixes } from "@/lib/party.mjs";
import { codeOf, games } from "@/lib/rooms.mjs";
import { Setup } from "../rooms/Party";
const defaults = [
  "Solar Lions",
  "Neon Sharks",
  "Wild Owls",
  "Golden Dragons",
  "Rapid Foxes",
  "Cosmic Wolves",
].map((name, i) => ({ name, crest: crests[[0, 6, 7, 3, 4, 5][i]] }));
function Create({ send, busy }: { send: Action; busy: boolean }) {
  const [title, setTitle] = useState(titles[0]),
    [count, setCount] = useState(2),
    [list, setList] = useState<Team[]>(defaults);
  const teams = list.slice(0, count),
    duplicate = new Set(teams.map((t) => t.name)).size < count;
  return (
    <section className="panel">
      <div className="maKicker">Host a competition</div>
      <h2>Create a league</h2>
      <div className="partyFields">
        <label>
          League name
          <select value={title} onChange={(e) => setTitle(e.target.value)}>
            {titles.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Teams
          <select value={count} onChange={(e) => setCount(+e.target.value)}>
            {[2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      {teams.map((t, i) => {
        const parts = t.name.split(" "),
          m = parts.pop()!,
          p = parts[0] || "";
        const set = (name: string, crest = t.crest) =>
          setList(list.map((x, j) => (j === i ? { name, crest } : x)));
        return (
          <fieldset className="teamName" key={i}>
            <legend>
              {t.crest} {t.name}
            </legend>
            <div className="partyFields">
              <label>
                Nickname
                <select
                  aria-label={"Team " + (i + 1) + " nickname"}
                  value={p}
                  onChange={(e) =>
                    set([e.target.value, m].filter(Boolean).join(" "))
                  }
                >
                  {prefixes.map((x) => (
                    <option key={x} value={x}>
                      {x || "None"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Mascot
                <select
                  aria-label={"Team " + (i + 1) + " mascot"}
                  value={m}
                  onChange={(e) =>
                    set([p, e.target.value].filter(Boolean).join(" "))
                  }
                >
                  {mascots.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Crest
              <select
                aria-label={"Team " + (i + 1) + " crest"}
                value={t.crest}
                onChange={(e) => set(t.name, e.target.value)}
              >
                {crests.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </fieldset>
        );
      })}
      {duplicate && <p role="alert">Each team needs a different name.</p>}
      <p>
        Team names stay fixed across seasons. You can change crests between
        matches. This browser manages the league. Clearing its site data removes
        your host access.
      </p>
      <button
        className="primary"
        disabled={busy || duplicate}
        onClick={() => send("leagueCreate", { title, teams })}
      >
        Create private league
      </button>
    </section>
  );
}
function Schedule({
  l,
  busy,
  send,
}: {
  l: League;
  busy: boolean;
  send: Action;
}) {
  const [pair, setPair] = useState([0, 1]),
    [order, setOrder] = useState<(keyof typeof games)[]>(
      circuit as (keyof typeof games)[],
    ),
    [count, setCount] = useState(2),
    [seconds, setSeconds] = useState(120);
  const f = l.fixture,
    s = l.seasons.at(-1)!;
  return (
    <section className="panel matchPanel">
      {f ? (
        <>
          <div className="maKicker">
            {f.recorded
              ? "Match recorded"
              : f.started
                ? "Match in progress"
                : "Lobby open"}
          </div>
          <h2>
            {f.pair
              .map((i) => l.teams[i].crest + " " + l.teams[i].name)
              .join(" vs ")}
          </h2>
          <p>
            {f.recorded
              ? "The result is in match history. Save your victory card before the host closes this room."
              : "Open the room and select Join room. Choose your side before the host starts. Each match uses the average championship points of each team."}
          </p>
          <div className="roomButtons">
            <a className="leaguePlay" href={"/rooms#join=" + f.code}>
              {f.recorded ? "View match podium" : "Open match room"}
            </a>
            {f.watch && <a href={"/rooms#watch=" + f.watch}>Watch match</a>}
            {l.owner && (
              <button
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Close this room for everyone? Completed results stay in the league. An incomplete match will be lost.",
                    )
                  )
                    send("leagueCloseMatch", { fixture: f.code });
                }}
              >
                Close match room
              </button>
            )}
          </div>
          <small>
            Room expires {date(f.expires)}. Only returning players can enter
            after the match starts.
          </small>
        </>
      ) : l.owner ? (
        <>
          <div className="maKicker">
            Season {l.seasons.length} · {s.closed ? "Final" : "Host controls"}
          </div>
          {s.closed ? (
            l.seasons.length < seasonLimit ? (
              <button
                className="primary"
                disabled={busy}
                onClick={() => send("leagueNext")}
              >
                Start next season
              </button>
            ) : (
              <p>
                This league has finished all eight seasons. Create another
                league to keep playing.
              </p>
            )
          ) : (
            <>
              {s.matches.length < matchLimit && (
                <details open={!s.matches.length}>
                  <summary>Set up a league match</summary>
                  <div className="partyFields">
                    {pair.map((n, i) => (
                      <label key={i}>
                        {i ? "Away team" : "Home team"}
                        <select
                          value={n}
                          onChange={(e) => {
                            const v = +e.target.value;
                            setPair(
                              v === pair[1 - i]
                                ? [pair[1], pair[0]]
                                : i
                                  ? [pair[0], v]
                                  : [v, pair[1]],
                            );
                          }}
                        >
                          {l.teams.map((t, j) => (
                            <option key={j} value={j}>
                              {t.crest} {t.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <Setup
                    mode="teams"
                    fixedTeams
                    {...{
                      order,
                      setOrder,
                      count,
                      setCount,
                      seconds,
                      setSeconds,
                    }}
                    labels={pair.map((n) => l.teams[n].name)}
                    setLabels={() => {}}
                  />
                  <p>
                    Two to eight players, including you. Players choose a side
                    for each match. Finish every game to record the result.
                  </p>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() =>
                      send("leagueSchedule", {
                        pair,
                        order: order.slice(0, count),
                        seconds,
                      })
                    }
                  >
                    Create match room
                  </button>
                </details>
              )}
              {s.matches.length > 0 && (
                <button
                  disabled={busy}
                  onClick={() => {
                    if (
                      confirm(
                        "End this season and award final trophies? Its standings will be locked.",
                      )
                    )
                      send("leagueEnd");
                  }}
                >
                  End season
                </button>
              )}
            </>
          )}
        </>
      ) : (
        <p>
          {s.closed
            ? "This season has ended."
            : "No match is open. The host can set one up here."}
        </p>
      )}
    </section>
  );
}
export default function Leagues() {
  const [l, set] = useState<League | null>(null),
    [entries, list] = useState<Entry[]>([]),
    [input, type] = useState(""),
    [busy, wait] = useState(true),
    [error, fail] = useState(""),
    [note, tell] = useState(""),
    [copy, showCopy] = useState(false);
  const current = useRef<League | null>(null),
    lock = useRef(0),
    seq = useRef(0);
  function reset() {
    seq.current++;
    lock.current = 0;
    current.current = null;
    set(null);
    list(book());
    wait(false);
    fail("");
    tell("");
    showCopy(false);
    type("");
  }
  function home() {
    history.replaceState(history.state, "", location.pathname);
    reset();
    window.scrollTo(0, 0);
  }
  async function send(
    action: string,
    extra: Record<string, unknown> = {},
    raw = "",
    poll = false,
  ) {
    if (lock.current > 0 || (poll && lock.current)) return;
    const old = current.current,
      code = raw || old?.code || "",
      ticket = ++seq.current;
    lock.current = poll ? -ticket : ticket;
    if (!poll) {
      wait(true);
      fail("");
      tell("");
    }
    try {
      const player = saved(code)?.player ?? fresh();
      if (action === "leagueCreate") {
        localStorage.setItem("wga_league_check", "1");
        localStorage.removeItem("wga_league_check");
      }
      const res = await fetch("/api/rooms", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          code,
          player,
          revision: old?.revision,
          ...extra,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json();
      if (ticket !== seq.current) return;
      if (!res.ok) {
        if (res.status === 404 && action === "leagueRead") {
          forget(code);
          home();
          fail(data.error || "League unavailable.");
          return;
        }
        throw Error(data.error || "League unavailable.");
      }
      if (data.done) {
        forget(code);
        home();
        tell("League deleted.");
        return;
      }
      if (!old || old.code !== data.code) {
        save({ code: data.code, player, title: data.title, owner: data.owner });
        history.replaceState(history.state, "", "#" + data.code);
        window.scrollTo(0, 0);
      }
      current.current = data;
      set(data);
      if (!poll) fail("");
      else
        fail((previous) =>
          previous === "League refresh failed. Try Refresh." ? "" : previous,
        );
    } catch (e) {
      if (ticket === seq.current)
        fail(
          poll
            ? "League refresh failed. Try Refresh."
            : (e as Error).message ||
                "Check your connection and allow browser storage.",
        );
    } finally {
      if (Math.abs(lock.current) === ticket) {
        lock.current = 0;
        wait(false);
      }
    }
  }
  useEffect(() => {
    const open = () => {
      reset();
      const code = codeOf(location.hash.slice(1));
      if (leagueCode(code)) void send("leagueRead", {}, code);
    };
    open();
    window.addEventListener("hashchange", open);
    const timer = setInterval(() => {
      if (current.current && !document.hidden)
        void send("leagueRead", {}, "", true);
    }, 10000);
    return () => {
      seq.current++;
      lock.current = 0;
      clearInterval(timer);
      window.removeEventListener("hashchange", open);
    };
  }, []);
  const url = l ? location.origin + "/leagues#" + l.code : "";
  return (
    <div className="myArcade rooms leagues">
      <nav className="maNav" aria-label="League links">
        <a href="/my-arcade">My Arcade</a>
        <a href="/rooms">Multiplayer rooms</a>
        <a href="/world-championships">World Championships</a><a href="/arcade-clubs">Arcade Clubs</a><a href="/championship-hub">Live Championship Hub</a><a href="/knockouts">Knockout tournaments</a><a href="/tournaments">Weekly tournaments</a>
      </nav>
      <header className="roomIntro">
        <div className="maKicker">
          {l
            ? "Private league · Season " + l.seasons.length
            : "Private competitions · 2–6 teams"}
        </div>
        <h1>
          {l ? (
            l.title
          ) : (
            <>
              Build a <em>league</em>
            </>
          )}
        </h1>
        {l ? (
          <>
            <p>
              {l.owner
                ? "You host this league on this browser."
                : "You’re viewing this league as a guest."}{" "}
              Anyone with a league or match invite can see its history and enter
              an open lobby.
            </p>
            <div className="roomCode">
              <small>League code</small>
              <strong>{displayCode(l.code)}</strong>
            </div>
            <div className="roomButtons">
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    tell("League link copied.");
                  } catch {
                    showCopy(true);
                  }
                }}
              >
                Copy league link
              </button>
              <button onClick={() => showCopy(!copy)}>
                {copy ? "Hide link" : "Show link"}
              </button>
              <button disabled={busy} onClick={() => send("leagueRead")}>
                Refresh
              </button>
              <button onClick={home}>All leagues</button>
            </div>
            {copy && (
              <input
                aria-label="League invite link"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
            )}
          </>
        ) : (
          <p>
            Bring the same teams back for another match. Follow the table,
            collect team trophies and crown a champion when your season ends.
          </p>
        )}
      </header>
      {error && <p role="alert">{error}</p>}
      {note && <p role="status">{note}</p>}
      {l ? (
        <>
          <p><a className="leaguePlay" href={"/world-championships#"+l.code}>Represent a team</a> · Compare World Championship points inside this league.</p><Bulletin key={l.code} {...{ l, busy, send }} />
          <Schedule
            key={
              l.code + ":" + l.seasons.length + ":" + (l.fixture?.code ?? "")
            }
            {...{ l, busy, send }}
          />
          <Standings key={l.code} {...{ l, busy, send }} />
          <section className="panel">
            <h2>League storage</h2>
            <p>
              Scheduled to expire {date(l.expires)}. A host update or completed
              match extends storage by 90 days. The league holds up to eight
              seasons of 32 matches. Team records stay here when a one-hour
              match room closes.
            </p>
            {l.owner ? (
              <button
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Permanently delete this league, its match room, history and trophies for everyone?",
                    )
                  )
                    void send("leagueDelete");
                }}
              >
                Delete league
              </button>
            ) : (
              <button
                onClick={() => {
                  forget(l.code);
                  home();
                }}
              >
                Forget on this browser
              </button>
            )}
          </section>
        </>
      ) : (
        <>
          <div className="leagueColumns">
            <section className="panel">
              <h2>Join a league</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const c = codeOf(input);
                  if (leagueCode(c)) void send("leagueRead", {}, c);
                }}
              >
                <label>
                  League code
                  <input
                    autoComplete="off"
                    placeholder="LABC-DEFG-HJKM"
                    value={input}
                    onChange={(e) => type(e.target.value)}
                  />
                </label>
                <button
                  className="primary"
                  disabled={busy || !leagueCode(codeOf(input))}
                >
                  Open league
                </button>
              </form>
              <p>
                Share codes privately with friends. Under 18? Ask a grown-up
                first. Anyone with the code can view team records and join an
                open lobby.
              </p>
              <h3>My leagues on this browser</h3>
              {!entries.length && (
                <p>Leagues you open here will appear in this list.</p>
              )}
              {entries.map((e) => (
                <button
                  key={e.code}
                  disabled={busy}
                  onClick={() => send("leagueRead", {}, e.code)}
                >
                  {e.title} · {e.owner ? "Host" : "Guest"} ·{" "}
                  {displayCode(e.code)}
                </button>
              ))}
              <p>
                Each league keeps up to eight seasons of 32 matches. It expires
                90 days after creation, the latest host update or the latest
                completed match. Read the <a href="/privacy">Privacy Policy</a>{" "}
                for details.
              </p>
            </section>
            <Create {...{ send, busy }} />
          </div>
        </>
      )}
    </div>
  );
}
