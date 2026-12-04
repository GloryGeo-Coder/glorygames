"use client";
import { useEffect, useRef, useState } from "react";
import { games, names, clock } from "@/lib/rooms.mjs";
import {
  isCup,
  isAudience,
  normalize,
  prettyCup,
  stages,
  status,
  absenceWait,
} from "@/lib/knockout.mjs";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { parseGameScore } from "../../../public/games/_shared/game-tab-score.mjs";
import Claim from "../hall-of-fame/Claim";
import { Crowd, Celebration } from "../rooms/Crowd";
import { Entry, Invite, Lobby, remember, seats, type Seat } from "./Entry";
import { Bracket, label, type Cup, type Match } from "./Bracket";
const fresh = () => crypto.randomUUID().replaceAll("-", "");
const own = (c: Cup) =>
  c.matches.find((m) => m.winner === null && m.pair.includes(c.me));
const tag = (m: Match) => m.id + "-" + m.attempt;
export default function Knockouts() {
  const [interactive, enable] = useState(false);
  const [cup, set] = useState<Cup | null>(null),
    [saved, list] = useState<Seat[]>([]),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [note, tell] = useState(""),
    [now, tick] = useState(0),
    [selected, pick] = useState(-1),
    [sending, queued] = useState(0);
  const current = useRef<Cup | null>(null),
    seat = useRef<Seat | null>(null),
    seq = useRef(0),
    writing = useRef(false),
    polling = useRef(false),
    offset = useRef(0),
    pending = useRef({ match: "", score: 0 }),
    frame = useRef<HTMLIFrameElement>(null);
  function reset() {
    seq.current++;
    writing.current = polling.current = false;
    current.current = null;
    seat.current = null;
    pending.current = { match: "", score: 0 };
    queued(0);
    set(null);
    wait(false);
    fail("");
    tell("");
    pick(-1);
    list(seats());
  }
  function home() {
    reset();
    history.replaceState(history.state, "", location.pathname);
    window.scrollTo(0, 0);
  }
  async function send(action: string, data: object = {}, background = false) {
    const s = seat.current;
    if (!s || writing.current || (background && polling.current)) return;
    const ticket = ++seq.current;
    if (background) polling.current = true;
    else {
      writing.current = true;
      polling.current = false;
      wait(true);
      fail("");
      tell("");
    }
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          code: s.code,
          player: s.player,
          ...data,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const next = await res.json();
      if (ticket !== seq.current) return;
      if (res.status === 404 || next.done) {
        try {
          remember(seats().filter((x) => x.code !== s.code));
        } catch {}
        home();
        tell(
          next.done
            ? "Tournament closed for everyone."
            : "Tournament closed, expired or unavailable.",
        );
        return;
      }
      if (!res.ok) {
        if (action === "cupScore" && res.status === 409) {
          pending.current = { match: "", score: 0 };
          queued(0);
        }
        throw Error(next.error || "Please try again.");
      }
      const c: Cup = next,
        old = current.current;
      current.current = c;
      offset.current = c.now - Date.now();
      tick(c.now);
      set(c);
      const mine = own(c),
        last = old && own(old);
      if (
        !mine ||
        tag(mine) !== pending.current.match ||
        mine.locked[mine.pair.indexOf(c.me)] ||
        mine.scores[mine.pair.indexOf(c.me)] >= pending.current.score
      ) {
        pending.current = { match: "", score: 0 };
        queued(0);
      }
      if (mine && (!last || last.id !== mine.id || (!last.start && mine.start)))
        pick(mine.id);
      if (!old || old.me !== c.me) {
        const entry = {
          code: c.code,
          player: s.player,
          expires: Date.now() + c.expires - c.now,
        };
        seat.current = entry;
        history.replaceState(history.state, "", "#" + c.code);
        if (c.me >= 0) {
          try {
            remember([entry, ...seats().filter((x) => x.code !== c.code)]);
            list(seats());
          } catch {
            tell("Keep this tab open. Your browser could not save this place.");
          }
        }
      }
      if (!background) fail("");
      else fail((e) => (e.startsWith("Reconnecting") ? "" : e));
    } catch (e) {
      if (ticket === seq.current)
        fail(
          background
            ? "Reconnecting. Scores update when the connection returns."
            : (e as Error).message || "Unable to open the tournament.",
        );
    } finally {
      if (ticket === seq.current) {
        writing.current = polling.current = false;
        wait(false);
      }
    }
  }
  function open(raw: string, options?: object) {
    const code = normalize(raw);
    reset();
    if (!options && !isCup(code) && !isAudience(code)) {
      fail("Check your tournament link.");
      return;
    }
    seat.current = seats().find((x) => x.code === code) ?? {
      code,
      player: fresh(),
      expires: 0,
    };
    void send(options ? "cupCreate" : "cupRead", options);
  }
  function sync() {
    const c = current.current;
    if (!c) return;
    const m = own(c),
      q = pending.current;
    if (m && tag(m) === q.match && q.score > 0)
      void send(
        "cupScore",
        {
          id: m.id,
          attempt: m.attempt,
          score: q.score,
          slug: c.lineup[m.stage],
        },
        true,
      );
    else void send("cupRead", {}, true);
  }
  useEffect(() => {
    function route() {
      const code = location.hash.slice(1);
      if (code) open(code);
      else reset();
    }
    function message(e: MessageEvent) {
      const c = current.current;
      if (
        !c ||
        !frame.current ||
        e.origin !== location.origin ||
        e.source !== frame.current.contentWindow
      )
        return;
      const m = own(c);
      if (!m || status(m, Date.now() + offset.current) !== "Live") return;
      const score = parseGameScore(e.data, c.lineup[m.stage])?.score ?? 0,
        side = m.pair.indexOf(c.me);
      if (
        m.locked[side] ||
        score <= Math.max(m.scores[side], pending.current.score) ||
        score > 2000000000
      )
        return;
      pending.current = { match: tag(m), score };
      queued(score);
    }
    try {
      remember(seats());
    } catch {}
    route();
    enable(true);
    let last = 0;
    const timer = setInterval(() => {
      if (!current.current) return;
      const t = Date.now();
      tick(t + offset.current);
      const q = pending.current.score;
      if ((!document.hidden || q) && t - last >= (q ? 350 : 1950)) {
        last = t;
        sync();
      }
    }, 200);
    window.addEventListener("hashchange", route);
    window.addEventListener("message", message);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("online", sync);
    return () => {
      seq.current++;
      clearInterval(timer);
      window.removeEventListener("hashchange", route);
      window.removeEventListener("message", message);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("online", sync);
    };
  }, []);
  const nav = (
    <nav className="maNav">
      <a href="/world-championships">World Championships</a><a href="/arcade-clubs">Arcade Clubs</a><a href="/championship-hub">Live Championship Hub</a><a href="/hall-of-fame">Hall of Fame</a>
      <a href="/rooms">Multiplayer rooms</a>
      <a href="/tournaments">Weekly tournaments</a>
      <a href="/leagues">Team leagues</a>
      <a href="/my-arcade">My Arcade</a>
    </nav>
  );
  const alerts = (
    <>
      {error && <p role="alert">{error}</p>}
      {note && <p role="status">{note}</p>}
    </>
  );
  if (!cup)
    return (
      <div className="myArcade rooms knockout">
        {nav}
        {alerts}
        {busy ? (
          <p>Opening tournament…</p>
        ) : (
          <Entry {...{ busy: busy || !interactive, open, saved }} />
        )}
      </div>
    );
  const c = cup,
    watch = isAudience(c.code),
    mine = own(c),
    winner = c.champion,
    final = c.matches.at(-1);
  const m =
    c.matches.find((v) => v.id === selected) ??
    mine ??
    c.matches.find((v) => v.winner === null && v.start) ??
    c.matches.find((v) => v.winner === null && !v.pair.includes(null)) ??
    final;
  const focus = (id: number) => {
    if (
      mine?.start &&
      now < mine.end &&
      !mine.locked[mine.pair.indexOf(c.me)] &&
      m === mine &&
      id !== mine.id &&
      !confirm(
        "Switch matches? Reopening may restart your game. Submitted scores stay.",
      )
    )
      return;
    pick(id);
    document.getElementById("match")?.focus();
  };
  function duel(m: Match) {
    const side = m.pair.indexOf(c.me),
      playing = side >= 0,
      state = status(m, now),
      slug = c.lineup[m.stage],
      paired = !m.pair.includes(null) && m.winner === null;
    const act = (a: string, extra = {}) =>
      send(a, { id: m.id, attempt: m.attempt, ...extra });
    const absent = m.ready.findIndex((t) => !!t && now - t >= absenceWait);
    return (
      <section id="match" className="cupPanel" tabIndex={-1}>
        <div className="maKicker">
          {stages[m.stage]} · Match {m.id + 1} · Attempt {m.attempt}
        </div>
        <h2>{games[slug]}</h2>
        <p role="status">
          {state}
          {m.tied !== null ? " · Previous tie at " + m.tied + " each" : ""}
        </p>
        <div className="versus">
          {[0, 1].map((i) => (
            <div key={i} data-won={m.winner !== null && m.pair[i] === m.winner}>
              <b>{label(c, m, i)}</b>
              <strong>
                {m.start
                  ? m.scores[i].toLocaleString("en")
                  : m.ready[i]
                    ? "Ready"
                    : "–"}
              </strong>
              {m.locked[i] && <small>Locked</small>}
            </div>
          ))}
        </div>
        {m.winner !== null && (
          <p className="advance">
            {names[m.winner]} {m.stage === 2 ? "wins the cup" : "advances"}
            {m.reason === "bye"
              ? " with a bye"
              : m.reason === "conceded"
                ? " by concession"
                : m.reason === "walkover"
                  ? " by walkover"
                  : ""}
            .
          </p>
        )}
        {paired && !m.start && (
          <>
            <p>
              Both players must be ready. The countdown starts as soon as the
              second player confirms. Use the same mode and difficulty.
            </p>
            {playing && (
              <button
                className="primary"
                disabled={busy}
                onClick={() => act("cupReady", { ready: !m.ready[side] })}
              >
                {m.ready[side] ? "Undo ready" : "Ready to play"}
              </button>
            )}
            {c.me === 0 && (
              <>
                <small>
                  If only one player is ready for two minutes, the host can
                  advance that player by walkover.
                </small>
                {absent >= 0 && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm(
                          "Advance " +
                            names[m.pair[absent]!] +
                            " and eliminate " +
                            names[m.pair[1 - absent]!] +
                            " by walkover?",
                        )
                      )
                        act("cupWalkover", {
                          absent: m.pair[1 - absent],
                          since: m.ready[absent],
                        });
                    }}
                  >
                    Award walkover
                  </button>
                )}
              </>
            )}
          </>
        )}
        {paired && m.start > 0 && (
          <>
            <time className="cupClock" role="timer">
              {state === "Countdown"
                ? "Starting in " + Math.ceil((m.start - now) / 1000)
                : clock(Math.max(0, m.end - now))}
            </time>
            {playing && state === "Live" && !m.locked[side] && (
              <>
                <iframe
                  id="room-game"
                  ref={frame}
                  key={tag(m)}
                  title={games[slug] + " knockout match"}
                  src={gameLaunchPath(slug) + "?scores=0&roomPlay=1"}
                  allowFullScreen
                />
                <p>
                  Start the game above. Your best score counts until time runs
                  out. {sending > 0 ? "Sending " + sending + "…" : ""}
                </p>
                <button
                  disabled={busy}
                  onClick={() => {
                    if (
                      confirm(
                        "Finish your turn and lock your best score? The match ends when both players lock or time runs out.",
                      )
                    )
                      act("cupLock", {
                        score: Math.max(m.scores[side], pending.current.score),
                        slug,
                      });
                  }}
                >
                  Lock my score
                </button>
              </>
            )}
            {playing && m.locked[side] && (
              <p>
                Your score is locked. Waiting for the other player or the timer.
              </p>
            )}
            {!playing && (
              <small>
                Scores refresh every few seconds. Game screens stay on each
                player’s device.
              </small>
            )}
          </>
        )}
        {paired && playing && (
          <button
            disabled={busy}
            onClick={() => {
              if (confirm("Concede this match? Your opponent will advance."))
                act("cupConcede");
            }}
          >
            Concede match
          </button>
        )}
      </section>
    );
  }
  return (
    <div className="myArcade rooms knockout">
      {nav}
      <header className="roomIntro">
        <div className="maKicker">
          {c.me < 0
            ? "Spectator"
            : names[c.me] + (c.me === 0 ? " · Host" : " · Player")}{" "}
          · {c.count} players
        </div>
        <h1>
          Knockout <em>Cup</em>
        </h1>
        {!watch && !c.matches.length && (
          <p>
            Player code <strong>{prettyCup(c.code)}</strong>
          </p>
        )}
        {c.me >= 0 && <Invite c={c} />}
        <div className="roomButtons">
          <button onClick={home}>All tournaments</button>
          <button onClick={sync}>Refresh</button>
          {!!c.matches.length && (
            <button onClick={() => document.getElementById("bracket")?.focus()}>
              View bracket
            </button>
          )}
          {mine && <button onClick={() => focus(mine.id)}>My match</button>}
        </div>
      </header>
      {alerts}
      {!c.matches.length ? (
        <Lobby {...{ c, busy, send, watch }} />
      ) : (
        <>
          {winner !== null && (
            <section className="cupPanel champion">
              <Celebration />
              <div aria-hidden="true">🏆</div>
              <div className="maKicker">Knockout champion</div>
              <h2>{names[winner]} wins the cup!</h2>
              <p>
                {games[c.lineup[2]]} ·{" "}
                {final!.reason === "score"
                  ? final!.scores[final!.pair.indexOf(winner)] +
                    " – " +
                    final!.scores[1 - final!.pair.indexOf(winner)] +
                    " against " +
                    names[final!.pair[1 - final!.pair.indexOf(winner)]!]
                  : final!.reason === "conceded"
                    ? "Opponent conceded"
                    : "Walkover"}
              </p>
              {c.me === winner && seat.current && (
                <Claim key={c.code} code={c.code} seat={seat.current.player} />
              )}
              {c.me === 0 && c.me !== winner && (
                <p>
                  Give the champion time to collect their trophy before closing.
                </p>
              )}
            </section>
          )}
          <Crowd
            events={c.cheers}
            now={now}
            busy={busy}
            send={(emoji) => void send("cupCheer", { emoji })}
          />
          {m && duel(m)}
          <Bracket {...{ c, now, selected: m?.id ?? -1, focus }} />
        </>
      )}
      <p>
        Scores come from friendly browser play. Champions can keep a result and
        choose to list it in the Hall of Fame. Ties replay. The tournament
        closes {new Date(c.expires).toLocaleString()}.
      </p>
      {c.me === 0 && (
        <button
          disabled={busy}
          onClick={() => {
            if (
              confirm(
                "Close this tournament and remove its bracket for everyone? Collected trophies stay. Unclaimed wins will be lost.",
              )
            )
              void send("cupDelete");
          }}
        >
          Close tournament
        </button>
      )}
    </div>
  );
}
