import { games, names } from "@/lib/rooms.mjs";
import { prizes, teams, rotation } from "@/lib/party.mjs";
import { GameThumb } from "@/components/GameThumb";

type Game = keyof typeof games;
export type Mode = "single" | "solo" | "teams";
type Row = { id: number; rank: number; points: number };
export type Party = {
  mode: "solo" | "teams";
  order: Game[];
  history: Record<number, number>[];
  ended: boolean;
  awards: Record<number, number>;
  totals: (Row & { team: number; left: boolean; earned: number })[];
  sides: (Row & { size: number; sum: number })[];
};
const points = (n: number) =>
  n.toLocaleString("en", { maximumFractionDigits: 2 });
export const title = (m: Mode) =>
  m === "teams"
    ? "Team championship"
    : m === "solo"
      ? "Individual championship"
      : "Single match";

export function Format({
  mode,
  setMode,
  count,
  setCount,
  game,
}: {
  mode: Mode;
  setMode: (m: Mode) => void;
  count: number;
  setCount: (n: number) => void;
  game: Game;
}) {
  return (
    <>
      <div className="formatChoices" role="group" aria-label="Match format">
        {(["single", "solo", "teams"] as const).map((m, i) => (
          <button
            type="button"
            key={m}
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
          >
            <span aria-hidden="true">{["⚡", "🏆", "🤝"][i]}</span>
            {["Single", "Party", "Teams"][i]}
          </button>
        ))}
      </div>
      {mode === "single" ? (
        <p>One game, five minutes. Highest score wins.</p>
      ) : (
        <>
          <h3>{title(mode)}</h3>
          <label>
            Championship length
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            >
              <option value={3}>3 games · 6 minutes of play</option>
              <option value={6}>6 games · 12 minutes of play</option>
            </select>
          </label>
          <Rules teamsMode={mode === "teams"} />
          <p>
            Lineup ·{" "}
            {rotation(game, count)
              .map((s: Game) => games[s])
              .join(" → ")}
          </p>
        </>
      )}
    </>
  );
}
export function Rules({ teamsMode }: { teamsMode: boolean }) {
  return (
    <p>
      Play two minutes per game. Places earn {prizes.join(", ")} points. Ties
      share a place. No score earns zero.{" "}
      {teamsMode
        ? "Sun and Tide compete on average points per starting player. Switch teams before the first game."
        : "Most points across the games wins."}{" "}
      The host starts each game.
    </p>
  );
}
export function RouteStrip({ party: p }: { party: Party }) {
  return (
    <ol className="partyTrail" aria-label="Championship lineup">
      {p.order
        .slice(0, p.ended ? p.history.length + 1 : undefined)
        .map((slug, i) => (
          <li
            key={slug}
            aria-current={i === p.history.length ? "step" : undefined}
          >
            <span>
              <GameThumb slug={slug} title="" />
            </span>
            <small>
              {i < p.history.length ? "✓ " : ""}
              {i + 1} · {games[slug]}
            </small>
          </li>
        ))}
    </ol>
  );
}
function Cup() {
  return (
    <svg
      className="partyCup"
      aria-hidden="true"
      viewBox="0 0 80 76"
      fill="none"
    >
      <path
        d="M22 15H7q1 23 24 23m27-23h15q-1 23-24 23M40 44v16m-14 4h28"
        stroke="#ffc14a"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M19 8h42c0 23-5 37-21 42C24 45 19 31 19 8" fill="#ffdc64" />
      <path
        d="m40 14 3.4 8 9 .8-7 6 2 9-7.4-4.7-7.4 4.7 2-9-7-6 9-.8Z"
        fill="#905416"
      />
      <path
        d="M19 9h42M22 69h36"
        stroke="#fff1ad"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Podium({
  rows,
  team = false,
}: {
  rows: Row[];
  team?: boolean;
}) {
  const label = (id: number) => (team ? "Team " + teams[id] : names[id]);
  const winners = rows.filter((r) => r.rank === 1);
  return (
    <div className="partyPodium">
      <Cup />
      <div className="maKicker">
        {team ? "Team championship" : "Individual championship"} · Final podium
      </div>
      <h2>
        {!winners.length
          ? "No qualifying scores"
          : winners.length > 1
            ? "Joint champions"
            : label(winners[0].id) + " wins!"}
      </h2>
      {winners.length > 0 && (
        <div className="partySteps">
          {[1, 2, 3].map((rank) => {
            const group = rows.filter((r) => r.rank === rank);
            return group.length ? (
              <div key={rank} data-place={rank}>
                <b>#{rank}</b>
                {group.map((r) => (
                  <span key={r.id}>{label(r.id)}</span>
                ))}
                <strong>{points(group[0].points)} pts</strong>
              </div>
            ) : null;
          })}
        </div>
      )}
      {team && (
        <p>
          Team averages include everyone who started. Individual results are in
          the standings.
        </p>
      )}
    </div>
  );
}
export function Totals({
  party: p,
  me,
  live,
}: {
  party: Party;
  me: number;
  live: boolean;
}) {
  return (
    <div className="partyTotals">
      <h2>{live ? "Projected points" : "Championship points"}</h2>
      {p.sides.length > 0 && (
        <div className="partySides">
          {p.sides.map((s) => (
            <div key={s.id} data-team={s.id}>
              <b>
                {s.rank ? "#" + s.rank + " " : ""}
                {teams[s.id]}
              </b>
              <strong>{points(s.points)} pts</strong>
              <small>
                {s.sum} total / {s.size} {s.size === 1 ? "player" : "players"}
              </small>
            </div>
          ))}
        </div>
      )}
      <ol aria-label="Individual championship standings">
        {p.totals.map((t) => (
          <li key={t.id} data-me={t.id === me}>
            <b>{t.rank ? "#" + t.rank : "–"}</b>
            <span>
              {names[t.id]}
              {t.id === me ? " · You" : ""}
              <small>
                {p.sides.length ? teams[t.team] + " · " : ""}+{t.earned} this
                game{t.left ? " · Left" : ""}
              </small>
            </span>
            <strong>{t.points} pts</strong>
          </li>
        ))}
      </ol>
      {p.history.length > 0 && (
        <details>
          <summary>Previous games</summary>
          {p.history.map((awards, i) => (
            <div key={p.order[i]}>
              <h3>{games[p.order[i]]}</h3>
              {Object.entries(awards)
                .sort((a, b) => b[1] - a[1])
                .map(([id, n]) => (
                  <div key={id}>
                    {names[Number(id)]} · {n} pts
                  </div>
                ))}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
