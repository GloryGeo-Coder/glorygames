import { Banner, Rivals } from "./Identity";
import { Certificate } from "./Certificates";
import {
  palettes,
  winners,
  collection,
  medals,
  table,
  crests,
} from "@/lib/leagues.mjs";
import { games } from "@/lib/rooms.mjs";
import { useState } from "react";
export type Team = {
  name: string;
  crest: string;
  palette?: keyof typeof palettes;
  pattern?: string;
};
export type Match = {
  at: number;
  pair: number[];
  scores: number[];
  order: (keyof typeof games)[];
  seconds: number;
};
export type Season = { closed: number; matches: Match[] };
export type League = {
  code: string;
  title: string;
  teams: Team[];
  seasons: Season[];
  owner: boolean;
  expires: number;
  revision: number;
  notices?: { id: number; at: number; season: number; text: string }[];
  fixture: null | {
    watch: string;
    code: string;
    pair: number[];
    recorded: boolean;
    started: boolean;
    expires: number;
  };
};
export type Action = (a: string, extra?: Record<string, unknown>) => void;
export const date = (t: number) =>
  new Date(t).toLocaleString("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const record = (r: { w: number; d: number; l: number }) =>
  `${r.w} win${r.w === 1 ? "" : "s"} · ${r.d} draw${r.d === 1 ? "" : "s"} · ${r.l} ${r.l === 1 ? "loss" : "losses"}`;
const fmt = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 });
export function Standings({
  l,
  send,
  busy,
}: {
  l: League;
  send: Action;
  busy: boolean;
}) {
  const [selected, select] = useState(-1),
    [id, profile] = useState(0);
  const i = selected < 0 ? l.seasons.length - 1 : selected,
    s = l.seasons[i],
    rows = table(l.teams, s.matches),
    t = l.teams[id];
  const history = l.seasons
    .flatMap((season, k) =>
      season.matches.map((m) => ({ ...m, season: k + 1 })),
    )
    .filter((m) => m.pair.includes(id));
  const career = table(
    l.teams,
    l.seasons.flatMap((x) => x.matches),
  ).find((r) => r.id === id)!;
  const earned = collection(l.teams, l.seasons, id);
  const champions = rows
    .filter((r) => r.rank === 1)
    .map((r) => l.teams[r.id].name);
  function show(n: number) {
    profile(n);
    document.getElementById("club")?.focus();
  }
  return (
    <>
      <div className="leagueColumns">
        <section className="panel">
          <div className="maKicker">League table</div>
          <h2>Season standings</h2>
          <label>
            View season
            <select
              value={i === l.seasons.length - 1 ? -1 : i}
              onChange={(e) => select(+e.target.value)}
            >
              {l.seasons.map((x, k) => (
                <option key={k} value={k === l.seasons.length - 1 ? -1 : k}>
                  Season {k + 1} · {x.closed ? "Final" : "Open"}
                </option>
              ))}
            </select>
          </label>
          {!!s.closed && (
            <p className="champions">
              {champions.length
                ? "🏆 " + champions.join(" & ") + " · Season champions"
                : "Season closed without a winner"}
            </p>
          )}
          <ol className="leagueTable">
            {rows.map((r) => (
              <li key={r.id}>
                <b>{r.rank ? "#" + r.rank : "–"}</b>
                <button onClick={() => show(r.id)}>
                  {l.teams[r.id].crest} {l.teams[r.id].name}
                  <small>{record(r)}</small>
                </button>
                <strong>{r.points} pts</strong>
              </li>
            ))}
          </ol>
          <p>
            Win 3 points, draw 1, loss 0. More wins break a tie. Teams still
            level share the place. A match with no scores counts for neither
            team.
          </p>
          {winners(l.teams, s).map((r) => {
            const team = l.teams[r.id];
            return (
              <Certificate
                key={[i, r.id, team.crest, team.palette, team.pattern].join(
                  "-",
                )}
                award={{
                  team: team.name,
                  crest: team.crest,
                  palette: team.palette ?? "Lagoon",
                  pattern: team.pattern ?? "Chevron",
                  league: l.title,
                  season: i + 1,
                  date: new Date(s.closed).toISOString().slice(0, 10),
                  shared: champions.length > 1,
                  points: r.points,
                  record: record(r),
                }}
              />
            );
          })}
          <h2>Match history</h2>
          {!s.matches.length && (
            <p>
              Completed matches will appear here. Play every game in the lineup
              to record a result.
            </p>
          )}
          {[...s.matches].reverse().map((m, j) => (
            <article className="fixtureResult" key={j}>
              <small>
                Match {s.matches.length - j} · {date(m.at)}
              </small>
              {m.pair.map((n, k) => (
                <div key={n}>
                  <span>
                    {l.teams[n].crest} {l.teams[n].name}
                  </span>
                  <b>{fmt(m.scores[k])}</b>
                </div>
              ))}
              <strong>
                {!m.scores.some(Boolean)
                  ? "No score · unranked"
                  : m.scores[0] === m.scores[1]
                    ? "Draw"
                    : l.teams[m.pair[m.scores[0] > m.scores[1] ? 0 : 1]].name +
                      " won"}
              </strong>
              <small>
                Average championship points · {m.seconds / 60} min per game
              </small>
              <small>{m.order.map((g) => games[g]).join(" → ")}</small>
            </article>
          ))}
        </section>
        <section className="panel" tabIndex={-1} id="club">
          <div className="maKicker">Team profile · All seasons</div>
          <label>
            Choose team
            <select value={id} onChange={(e) => profile(+e.target.value)}>
              {l.teams.map((v, n) => (
                <option key={n} value={n}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <Banner {...{ l, send, busy, id }}>
            <p>
              {career.played} ranked · {record(career)}
            </p>
          </Banner>
          {l.owner && !l.fixture && (
            <label>
              Team crest
              <select
                disabled={busy}
                value={t.crest}
                onChange={(e) =>
                  send("leagueCrest", { team: id, crest: e.target.value })
                }
              >
                {crests.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
          <Rivals key={id} {...{ l, id }} />
          <h2>Team trophies</h2>
          <p>
            {earned.filter((a) => a.length).length} of {medals.length}{" "}
            collected. Trophies stay with the team across seasons in this
            league.
          </p>
          <ul className="medalShelf">
            {medals.map(([icon, name, rule], k) => (
              <li key={name} data-earned={!!earned[k].length}>
                <span aria-hidden="true">{icon}</span>
                <div>
                  <b>{name}</b>
                  <small>{rule}</small>
                  <small>
                    {earned[k].length
                      ? "Earned · Season " + earned[k].join(", ")
                      : "Locked"}
                  </small>
                </div>
              </li>
            ))}
          </ul>
          {!!history.length && (
            <>
              <h3>Recent matches</h3>
              {history
                .slice(-5)
                .reverse()
                .map((m, k) => {
                  const side = m.pair.indexOf(id),
                    other = 1 - side;
                  return (
                    <p key={k}>
                      Season {m.season} · vs {l.teams[m.pair[other]].name} ·{" "}
                      {fmt(m.scores[side])} – {fmt(m.scores[other])}
                    </p>
                  );
                })}
            </>
          )}
        </section>
      </div>
    </>
  );
}
