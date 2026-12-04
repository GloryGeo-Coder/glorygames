import { games, names, clock } from "@/lib/rooms.mjs";
import { stages, status } from "@/lib/knockout.mjs";
import type { Cheer } from "../rooms/Crowd";
export type Game = keyof typeof games;
export type Match = {
  id: number;
  stage: number;
  slot: number;
  pair: (number | null)[];
  scores: number[];
  ready: number[];
  locked: boolean[];
  start: number;
  end: number;
  winner: number | null;
  reason: string;
  attempt: number;
  tied: number | null;
};
export type Cup = {
  code: string;
  watch: string;
  me: number;
  count: number;
  revision: number;
  lineup: Game[];
  seconds: number;
  now: number;
  expires: number;
  matches: Match[];
  champion: number | null;
  cheers: Cheer[];
};
export function label(c: Cup, m: Match, i: number) {
  const id = m.pair[i];
  if (id !== null) return names[id] + (id === c.me ? " · You" : "");
  if (m.reason === "bye") return "Bye";
  const prev = c.matches.find(
    (p) => p.stage === m.stage - 1 && p.slot === m.slot * 2 + i,
  );
  return prev ? "Winner of match " + (prev.id + 1) : "Waiting";
}
export function Bracket({
  c,
  now,
  selected,
  focus,
}: {
  c: Cup;
  now: number;
  selected: number;
  focus: (id: number) => void;
}) {
  return (
    <section className="draw" id="bracket" tabIndex={-1}>
      <div className="maKicker">Road to the cup</div>
      <h2>Live bracket</h2>
      <p>Select any match to follow it. Winners advance automatically.</p>
      <div className="tree">
        {stages.map((stage, i) => {
          const matches = c.matches.filter((m) => m.stage === i);
          return !matches.length ? null : (
            <div className="branch" key={i}>
              <h3>{stage}</h3>
              <small>{games[c.lineup[i]]}</small>
              <div className="branchGames">
                {matches.map((m) => (
                  <div className="tie" key={m.id}>
                    <button
                      data-live={status(m, now) === "Live"}
                      aria-pressed={selected === m.id}
                      onClick={() => focus(m.id)}
                    >
                      <small>
                        Match {m.id + 1} · {status(m, now)}
                        {status(m, now) === "Live"
                          ? " · " + clock(m.end - now)
                          : ""}
                      </small>
                      {[0, 1].map((j) => (
                        <span
                          key={j}
                          data-winner={
                            m.winner !== null && m.winner === m.pair[j]
                          }
                        >
                          <b>
                            {m.winner !== null && m.winner === m.pair[j]
                              ? "★ "
                              : ""}
                            {label(c, m, j)}
                          </b>
                          <strong>
                            {m.start
                              ? m.scores[j].toLocaleString("en")
                              : m.ready[j]
                                ? "Ready"
                                : "–"}
                          </strong>
                        </span>
                      ))}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
