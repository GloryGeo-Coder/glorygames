import { awardName } from "@/lib/world.mjs";
type Row = {
  alias: string;
  mine: number;
  pts: number;
  pos: number;
  seed: number;
  place: number;
  final: number;
  completed: number;
  a: number;
  b: number;
  c: number;
  team: number;
};
export type Board = {
  now: number;
  current: string;
  month: string;
  alias: string | null;
  entered: boolean;
  linked: boolean;
  team: number | null;
  seed: number | null;
  monthly: Row[];
  ladder: Row[];
  finalists: Row[];
  league: null | {
    title: string;
    teams: { name: string; crest: string }[];
    group: Row[];
  };
};
export const fmt = (n: number) => n.toLocaleString("en-GB");
export function BoardList({
  rows,
  kind,
  games,
  closed,
}: {
  rows: Row[];
  kind: "month" | "season" | "final";
  games?: string;
  closed: boolean;
}) {
  const final = kind === "final";
  return (
    <section className="worldBox">
      <h2>
        {final
          ? "Grand Finale standings"
          : kind === "month"
            ? "Monthly rankings"
            : "Season standings"}
      </h2>
      <p>
        {final
          ? "Only finalists with a posted score can earn a trophy. Equal scores favour the higher qualifying seed."
          : kind === "month"
            ? "Top 25 and your position. Complete all three games to earn points. Score order is " +
              games +
              "."
            : "Top 25, finalists and your position. Points add up across months. The top eight with points qualify."}
      </p>
      {!rows.length ? (
        <p>
          {final
            ? "Finalists appear at the qualification cutoff."
            : "No scores yet."}
        </p>
      ) : (
        <ol className="worldRanks">
          {rows.map((r, i) => (
            <li key={r.alias} className={r.mine ? "worldMine" : ""}>
              <strong>
                {final
                  ? r.final
                    ? "#" + (r.place || i + 1)
                    : "–"
                  : r.pts
                    ? "#" + r.pos
                    : "–"}
              </strong>
              <div>
                <b>
                  {r.alias}
                  {r.mine ? " · You" : ""}
                </b>
                <small>
                  {final
                    ? "Seed " +
                      r.seed +
                      (closed && r.place ? " · " + awardName(r.place) : "")
                    : kind === "month"
                      ? [r.a, r.b, r.c]
                          .map((n) => (n ? fmt(n) : "–"))
                          .join(" / ")
                      : r.completed +
                        " qualifying months" +
                        (r.seed ? " · Seed " + r.seed : "")}
                </small>
              </div>
              <b>
                {final
                  ? r.final
                    ? fmt(r.final)
                    : "Waiting"
                  : fmt(r.pts) + " pts"}
              </b>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
export function Teams({
  b,
  open,
  busy,
  choose,
}: {
  b: Board;
  open: boolean;
  busy: boolean;
  choose: (n: number | null) => void;
}) {
  const l = b.league;
  return (
    <section className="worldBox">
      <h2>{l?.title || "Represent a league"}</h2>
      {!l ? (
        <p>
          Open a private league and choose “Represent a team” to bring its teams
          here. {b.linked && "You already represent a team this season."}
        </p>
      ) : (
        <>
          <p>
            Each team counts its three highest season totals. Anyone with this
            league code can see the contributing aliases and points. Team
            selection is voluntary and does not alter league fixtures or
            individual qualification.
          </p>
          {l.teams
            .map((t, i) => {
              const players = l.group.filter((r) => r.team === i);
              return {
                ...t,
                i,
                players,
                pts: players.reduce((a, r) => a + r.pts, 0),
              };
            })
            .sort((a, b) => b.pts - a.pts)
            .map((t) => (
              <article className="worldTeam" key={t.i}>
                <div>
                  <b>
                    {t.crest} {t.name} · {fmt(t.pts)} pts{" "}
                    {b.team === t.i ? "· Your team" : ""}
                  </b>
                  <small>
                    {t.players
                      .map((x) => x.alias + " (" + x.pts + ")")
                      .join(" · ") || "No contributors yet"}
                  </small>
                </div>
                {open && b.entered && b.team !== t.i && (
                  <button disabled={busy} onClick={() => choose(t.i)}>
                    Represent {t.name}
                  </button>
                )}
              </article>
            ))}
          {!b.entered && open && (
            <p>Enter the season first to choose a team.</p>
          )}
        </>
      )}
      {b.linked && open && (
        <button disabled={busy} onClick={() => choose(null)}>
          Leave team
        </button>
      )}{" "}
      <a href="/leagues">Team leagues →</a>
    </section>
  );
}
