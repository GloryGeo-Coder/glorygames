import { useState } from "react";
import { games, names } from "@/lib/rooms.mjs";
import { isCup, normalize, prettyCup, stages } from "@/lib/knockout.mjs";
import type { Cup, Game } from "./Bracket";
export type Seat = { code: string; player: string; expires: number };
const key = "wga_knockout_v1";
export function seats(): Seat[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]")
      .filter(
        (s: Seat) =>
          isCup(s.code) &&
          /^[a-f0-9]{32}$/.test(s.player) &&
          s.expires > Date.now(),
      )
      .slice(0, 12);
  } catch {
    return [];
  }
}
export function remember(rows: Seat[]) {
  localStorage.setItem(key, JSON.stringify(rows.slice(0, 12)));
}
export function Entry({
  busy,
  open,
  saved,
}: {
  busy: boolean;
  open: (code: string, options?: object) => void;
  saved: Seat[];
}) {
  const [code, type] = useState(""),
    [seconds, time] = useState(120),
    [lineup, set] = useState<Game[]>([
      "word-dash",
      "brick-blaster",
      "fruit-slice",
    ]);
  return (
    <>
      <header className="roomIntro">
        <div className="maKicker">Private knockout · 2–8 players</div>
        <h1>
          One bracket. <em>One champion.</em>
        </h1>
        <p>
          Invite friends, draw the first matchups and play your way to the cup.
          Fans can follow every round and cheer from a separate watch link. Champions can collect their win before the cup closes and choose to list it in the Hall of Fame.
        </p>
      </header>
      <div className="cupGrid">
        <section className="cupPanel">
          <div className="maKicker">Host a tournament</div>
          <h2>Choose the games</h2>
          {stages.map((s, i) => (
            <label key={s}>
              {s}
              <select
                value={lineup[i]}
                onChange={(e) =>
                  set(
                    lineup.map((g, k) =>
                      i === k ? (e.target.value as Game) : g,
                    ),
                  )
                }
              >
                {Object.entries(games).map(([slug, name]) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Time per match
            <select value={seconds} onChange={(e) => time(+e.target.value)}>
              {[60, 120, 180, 300].map((t) => (
                <option key={t} value={t}>
                  {t / 60} min
                </option>
              ))}
            </select>
          </label>
          <button
            className="primary"
            disabled={busy}
            onClick={() => open("", { lineup, seconds })}
          >
            Create tournament
          </button>
          <p>
            You take the first place in the lobby. With five to eight players
            the draw starts in the quarter-finals. Three or four start in the
            semi-finals. Two go straight to the final.
          </p>
        </section>
        <section className="cupPanel">
          <div className="maKicker">Got an invite?</div>
          <h2>Open a tournament</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (isCup(normalize(code))) open(normalize(code));
            }}
          >
            <label>
              Player code
              <input
                autoComplete="off"
                spellCheck={false}
                value={code}
                onChange={(e) => type(e.target.value)}
                placeholder="Paste your tournament code"
              />
            </label>
            <button disabled={busy || !isCup(normalize(code))}>
              Open tournament
            </button>
          </form>
          <p>
            Open a spectator link directly to watch without taking a place.
            Share privately. Under 18? Ask a grown-up before sharing.
          </p>
          {!!saved.length && (
            <>
              <h3>Return on this browser</h3>
              {saved.map((s) => (
                <button
                  key={s.code}
                  disabled={busy}
                  onClick={() => open(s.code)}
                >
                  Return · {prettyCup(s.code)}
                </button>
              ))}
            </>
          )}
          <h3>How it works</h3>
          <p>
            Each pair starts when both players are ready. Play the same mode and
            difficulty. Your best reported score counts. A tie means a replay.
            These friendly results stay inside the tournament.
          </p>
          <p>
            Come back on this browser within 24 hours of creation. Clearing site
            data loses your place. Reopening a live game can restart play but
            keeps scores already received.
          </p>
        </section>
      </div>
    </>
  );
}
export function Invite({ c }: { c: Cup }) {
  const [note, tell] = useState("");
  return (
    <details className="invites" open={!c.matches.length}>
      <summary>Invite friends</summary>
      {[...(c.matches.length ? [] : ["Player"]), "Spectator"].map((kind) => {
        const url =
          location.origin +
          "/knockouts#" +
          (kind === "Player" ? c.code : c.watch);
        return (
          <div key={kind}>
            <label>
              {kind} invite link
              <input readOnly value={url} onFocus={(e) => e.target.select()} />
            </label>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  tell(kind + " link copied.");
                } catch {
                  tell("Select the link and copy it.");
                }
              }}
            >
              Copy {kind.toLowerCase()} link
            </button>
          </div>
        );
      })}
      <small role="status">{note}</small>
      <p>
        Anyone with the spectator link can see the bracket and cheer. Share
        player invites only with friends joining the draw.
      </p>
    </details>
  );
}
export function Lobby({
  c,
  busy,
  send,
  watch,
}: {
  c: Cup;
  busy: boolean;
  send: (a: string, data?: object) => void;
  watch: boolean;
}) {
  return (
    <div className="cupGrid">
      <section className="cupPanel">
        <div className="maKicker">Lobby · {c.count} / 8 players</div>
        <h2>Who’s playing?</h2>
        {names.slice(0, c.count).map((n, i) => (
          <p key={n} className="entrant">
            {n}
            {i === 0 ? " · Host" : ""}
            {i === c.me ? " · You" : ""}
          </p>
        ))}
        {c.me === 0 ? (
          <>
            <button
              className="primary"
              disabled={busy || c.count < 2}
              onClick={() => {
                if (
                  confirm(
                    "Close entries and randomly pair these " +
                      c.count +
                      " players? The draw cannot be changed.",
                  )
                )
                  send("cupDraw", { revision: c.revision });
              }}
            >
              Draw bracket
            </button>
            <p>
              Wait for everyone before drawing. Empty places become automatic
              byes.
            </p>
          </>
        ) : !watch && c.me < 0 ? (
          <button
            className="primary"
            disabled={busy || c.count === 8}
            onClick={() => send("cupJoin")}
          >
            {c.count === 8 ? "Tournament full" : "Join tournament"}
          </button>
        ) : (
          <p>Waiting for the host to draw the bracket.</p>
        )}
      </section>
      <section className="cupPanel">
        <div className="maKicker">Match programme</div>
        <h2>{c.seconds / 60} min per match</h2>
        {stages.map((s, i) => (
          <p key={s}>
            {s} · <strong>{games[c.lineup[i]]}</strong>
          </p>
        ))}
        <p>
          Pairs can play at the same time. Smaller draws skip the earlier
          stages.
        </p>
      </section>
    </div>
  );
}
