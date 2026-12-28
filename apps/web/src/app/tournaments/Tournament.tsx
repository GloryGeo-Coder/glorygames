"use client";
import { useEffect, useRef, useState } from "react";
import { GameThumb } from "@/components/GameThumb";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { gamePagePath } from "@/lib/gamePaths";
import {
  aliasFor,
  countdown,
  edition,
  editionAt,
  localEntry,
  prepare,
  prefix,
  saveEntry,
} from "../../../public/games/_shared/tournament.mjs";
import { award, dates, fetchBoard, fmt, type Board } from "./board";
import { TournamentShelf } from "./TournamentShelf";
const drills: Record<string, string> = {
  "word-dash": "Pick the shortest incoming word and finish it before switching targets. On your second run, watch how many words you can clear without a typing error.",
  "brick-blaster": "Open a gap along one wall. Aim the next return through it so the ball can hit the back row while you line up the paddle.",
  "math-sprint-arena": "When two answers look close, check the units digit first. For 18 + 17, the answer must end in 5. Try the same check on your next addition.",
  "fruit-slice": "Watch two fruit rise. Where their paths cross, make one short cut through both. Compare that combo with two separate cuts on your next throw.",
  "space-dodger": "Look through the next ring before steering. If debris fills the exit, give up that ring and line up a safer approach to the following one.",
  "bubble-pop-arena": "Work one small patch of safe bubbles at a time. Leave a gap in your streak attempt rather than chasing a bubble across a hazard.",
  "stack-tower": "Watch the leading edge of the moving block. If it hangs over the far side, tap slightly earlier on the next pass from that direction.",
  "neon-orb-defender": "Clear the enemies nearest the orb first. Swing back to the next formation before it splits your attention between opposite sides.",
};

function PracticePlan({ event }: { event: ReturnType<typeof edition> }) {
  return (
    <section>
      <h2>Practise for the {event.cup}</h2>
      <p>{drills[event.slug] || event.tip}</p>
      <h3>From a practice run to a public score</h3>
      <p>For an open edition, start here with Play tournament. A run started from the regular game guide won’t enter this cup. Finish the round and return to this tab in the same browser. Check your weekly nickname before publishing.</p>
      <p>If you publish 800 points and then score 650, your entry stays at 800. Beat it with 900 and publish again to update your score. If another player has 900 too, aim for 901 to move ahead.</p>
      <p>Missing a run? Check the edition number and refresh the standings. In South Africa the game changes at 02:00 on Monday. A run from the previous edition can’t be carried forward.</p>
      <p>Use the weekly table to compare runs in {event.game}. The <a href="/leaderboard">global leaderboard</a> mixes games with different scoring scales.</p>
      <p>Use Play tournament to record a practice run on this device. Only your highest published score counts in the weekly standings. Equal scores share a rank. A new game takes over on Monday at 00:00 UTC.</p>
      <p>Prefer a personal target? The <a href="/my-arcade#weekly-cup">Weekly Arcade Cup</a> tracks three goals in your browser. You can earn its trophy without publishing a score.</p>
    </section>
  );
}

export default function Tournament({initialWeek}: {initialWeek: number}) {
  const [board, setBoard] = useState<Board | null>(null),
    [now, setNow] = useState(0),
    [best, setBest] = useState(0),
    [alias, setAlias] = useState(""),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const offset = useRef(0),
    seq = useRef(0),
    activeWeek = useRef(0);
  async function syncLocal(n: number) {
    try {
      const e = localEntry(localStorage, n);
      const name = e ? await aliasFor(n, e.seed) : "";
      if (activeWeek.current === n) {
        setAlias(name);
        setBest(e?.best || 0);
      }
    } catch {
      setError("Allow browser storage to save a tournament run.");
    }
  }
  async function refresh() {
    const request = ++seq.current;
    try {
      const raw = new URLSearchParams(location.search).get("week");
      const selected =
        raw && /^[1-9][0-9]{0,4}$/.test(raw) ? Number(raw) : undefined;
      const guess = selected || editionAt(Date.now() + offset.current);
      const stored = (n: number) => {
        try {
          return localEntry(localStorage, n)?.alias;
        } catch {
          return undefined;
        }
      };
      let b = await fetchBoard(selected, stored(guess));
      if (b.n !== guess && stored(b.n))
        b = await fetchBoard(selected, stored(b.n));
      if (request !== seq.current) return;
      if (activeWeek.current !== b.n) {
        setNotice("");
        setBest(0);
        setAlias("");
      }
      activeWeek.current = b.n;
      offset.current = b.now - Date.now();
      setNow(b.now);
      setBoard(b);
      setError("");
      await syncLocal(b.n);
      try {
        award(b);
      } catch {
        setError("This browser could not save the trophy.");
      }
      window.dispatchEvent(new Event("wga-week"));
    } catch {
      if (request === seq.current)
        setError(
          "Could not load these standings. Refresh or return to this week.",
        );
    }
  }
  useEffect(() => {
    let last = Date.now();
    function tick() {
      const time = Date.now() + offset.current;
      setNow(time);
      if (!document.hidden && Date.now() - last >= 30000) {
        last = Date.now();
        void refresh();
      }
    }
    function storage(e: StorageEvent) {
      if (!e.key || e.key.startsWith(prefix))
        void syncLocal(activeWeek.current);
    }
    const timer = setInterval(tick, 1000);
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", storage);
    return () => {
      seq.current++;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", storage);
    };
  }, []);
  const current = board?.current;
  useEffect(() => {
    if (current && editionAt(now) > current) void refresh();
  }, [current, Math.floor(now / 86400000)]);
  const retry = (
    <div className="maNav">
      <button onClick={refresh}>Refresh standings</button>
      <a href="/tournaments">This week</a>
    </div>
  );
  if (!board) {
    const preview = edition(initialWeek);
    return (
      <div className="myArcade tournaments">
        <h1>{preview.cup} · {preview.game}</h1>
        <p>{dates(initialWeek)} · UTC</p>
        <p>{preview.tip}</p>
        <PracticePlan event={preview} />
        <a href={gamePagePath(preview.slug)}>Read the {preview.game} guide</a>
        <p role="status">{error || "Opening the standings…"}</p>
        {error && retry}
      </div>
    );
  }
  const t = edition(board.n),
    next = edition(board.current + 1),
    closed = t.n < board.current,
    open = board.open && !closed && now < t.end;
  const mine = board.rows.find((r) => r.name === alias),
    leader = board.rows[0];
  function play() {
    try {
      prepare(localStorage, t.n, offset.current);
      void syncLocal(t.n);
      const url = gameLaunchPath(t.slug) + "?scores=0&tournament=" + t.n;
      window.open(url, "_blank", "noopener,noreferrer");
      setNotice(
        "Play in the game tab, then return here to publish your best. If the tab did not open, allow pop-ups for this site.",
      );
    } catch {
      setError("Allow browser storage and try again.");
    }
  }
  async function publish() {
    setBusy(true);
    setNotice("");
    try {
      const e = localEntry(localStorage, t.n);
      if (
        !e ||
        !alias ||
        (await aliasFor(t.n, e.seed)) !== alias ||
        best !== e.best
      )
        throw Error("Your run changed. Refresh before publishing.");
      saveEntry(localStorage, t.n, { ...e, alias });
      const r = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week: t.n,
          slug: t.slug,
          score: best,
          seed: e.seed,
          publish: true,
        }),
      });
      const data = await r.json();
      if (!r.ok || data.alias !== alias)
        throw Error(
          data.error ||
            "Could not confirm your entry. Refresh before trying again.",
        );
      setNotice("Score published. Check your position in the standings.");
      await refresh();
    } catch (e) {
      setNotice((e as Error).message || "Check the standings and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="myArcade tournaments">
      <nav className="maNav" aria-label="Competition links">
        <a href="/my-arcade">← My Arcade</a>
        <a href="/challenge-arena">Challenge Arena</a>
        <a href="/rooms">Multiplayer rooms</a>
        <a href="/world-championships">World Championships</a><a href="/arcade-clubs">Arcade Clubs</a><a href="/championship-hub">Live Championship Hub</a><a href="/hall-of-fame">Hall of Fame</a><a href="/knockouts">Knockout tournaments</a><a href="/leagues">Team leagues</a>
        <a href="/leaderboard">Global leaderboard</a>
      </nav>
      <header className="tourHero">
        <div className="tourIntro">
          <div className="maKicker">
            Weekly tournaments · Edition {t.n} ·{" "}
            {closed ? "Final" : "Open standings"}
          </div>
          <h1>{t.cup}</h1>
          <strong>{t.game}</strong>
          <p>{t.tip}</p>
          <small>{dates(t.n)} · UTC</small>
          <div className="maNav">
            {open && (
              <button className="tourPlay" onClick={play}>
                {best ? "Play again" : "Play tournament"} →
              </button>
            )}
            {closed && <a href="/tournaments">Play this week →</a>}
            <a href={gamePagePath(t.slug)}>Game guide</a>
          </div>
        </div>
        <div className="tourCover">
          <GameThumb key={t.slug} slug={t.slug} title="" />
        </div>
      </header>
      <div className="tourClock">
        <div>
          <div className="maKicker">Up next · {next.cup}</div>
          <strong><a href={gamePagePath(next.slug)}>{next.game} guide →</a></strong>
        </div>
        <div>
          <small>Starts Monday at 00:00 UTC</small>
          <time role="timer" aria-label="Until next tournament">
            {countdown(edition(board.current).end - now)}
          </time>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="tourGrid">
        <section aria-labelledby="entry">
          <div className="maKicker">
            {closed ? "Final result" : "Your entry"}
          </div>
          <h2 id="entry">
            {mine
              ? "Rank #" + mine.rank
              : closed
                ? "No entry here"
                : best
                  ? "Your best · " + fmt(best)
                  : "Set a score"}
          </h2>
          {mine && (
            <p>
              <b>{mine.name}</b> · {fmt(mine.score)} points across{" "}
              {fmt(mine.total)} {mine.total === 1 ? "entry" : "entries"}.
            </p>
          )}
          {!closed && (
            <>
              <p>
                Finish a round in the game tab, then return here. Only your
                highest published score counts. Play as often as you like. Games
                may use existing saves and different modes.
              </p>
              {open && leader && leader !== mine && leader.score >= best && best > 0 && (
                <p>To take the lead, aim for {fmt(leader.score + 1)} points in one run. That’s {fmt(leader.score + 1 - best)} above your best on this device.</p>
              )}
              {best > 0 && mine && <p>Best on this device · {fmt(best)}</p>}
              {open && best > (mine?.score || 0) && alias && (
                <div className="tourPublish">
                  <strong>{alias}</strong>
                  <p>
                    Publishing shows this weekly nickname and score on public
                    tournament, daily and global boards. Your practice score
                    stays here until you publish. If you’re under 18, ask a
                    grown-up first.
                  </p>
                  <button disabled={busy} onClick={publish}>
                    {busy ? "Publishing…" : "Publish " + fmt(best) + " points"}
                  </button>
                </div>
              )}
              {!open && (
                <p>Entries are closed. Refresh for the latest standings.</p>
              )}
            </>
          )}
          <p role="status">{notice}</p>
        </section>
        <section aria-labelledby="board">
          <div className="maKicker">
            {closed ? "Final standings" : "Live standings"} ·{" "}
            {fmt(leader?.total || 0)} entries
          </div>
          <h2 id="board">{t.game}</h2>
          {leader ? (
            <ol className="tourRanks">
              {board.rows.map((r) => (
                <li key={r.name} data-rank={r.rank} data-mine={r === mine}>
                  <b>#{r.rank}</b>
                  <span>
                    {r.name}
                    {r === mine ? " · You" : ""}
                  </span>
                  <strong>{fmt(r.score)}</strong>
                </li>
              ))}
            </ol>
          ) : (
            <p>
              {closed
                ? "No scores were published."
                : "No scores yet. Use Play tournament, then return here to decide whether to publish your best run."}
            </p>
          )}
          <small>
            Top 25 plus your position. Equal scores share a rank. Scores come
            from players’ browsers and are for friendly competition.
          </small>
          {retry}
          <nav className="maNav" aria-label="Tournament archive">
            {t.n > 1 && (
              <a href={"/tournaments?week=" + (t.n - 1)}>← Previous results</a>
            )}
            {closed && (
              <a
                href={
                  t.n + 1 === board.current
                    ? "/tournaments"
                    : "/tournaments?week=" + (t.n + 1)
                }
              >
                Next edition →
              </a>
            )}
          </nav>
        </section>
      </div>
      <PracticePlan event={t} />
      <section>
        <div className="maKicker">The podium · {t.cup}</div>
        <h2>Compete for this week’s trophies</h2>
        <div className="tourPodium">
          {["Gold", "Silver", "Bronze"].map((metal, i) => (
            <div key={metal}>
              <span aria-hidden="true">{["🥇", "🥈", "🥉"][i]}</span>
              <b>{metal}</b>
              <small>
                {t.cup} · Rank {i + 1}
              </small>
            </div>
          ))}
        </div>
        <p>
          At the Monday reset, the top three ranks earn their medals. Other
          entrants collect the edition’s finisher trophy. Ties can skip a rank.
          Return here or to My Arcade on the same browser to collect. Clearing
          site data removes your local record.
        </p>
        <TournamentShelf current={board.current} />
      </section>
    </div>
  );
}
