import { useState, type CSSProperties } from "react";
import { calendar, awardName } from "@/lib/world.mjs";
import Crown from "../world-championships/Crown";
import Trophy from "../hall-of-fame/Trophy";
import {
  day,
  medals,
  result,
  type Win,
  type Game,
} from "../hall-of-fame/awards";
export type Medal = {
  season: string;
  place: number;
  alias: string;
  final: number;
};
type Show = {
  key: string;
  name: string;
  game?: Game;
  people: { place: number; alias: string; detail: string }[];
};
const demo: Show = {
  key: "preview",
  name: "Ceremony preview · Sample players",
  people: ["Gold Comet", "Mint Fox", "Ruby Gecko"].map((alias, i) => ({
    alias,
    place: i + 1,
    detail: "Sample result",
  })),
};
export default function Stage({
  medals: rows,
  wins,
}: {
  medals: Medal[];
  wins: Win[];
}) {
  const shows: Show[] = [...new Set(rows.map((r) => r.season))].map(
    (season) => ({
      key: season,
      name: calendar(season).label + " · " + calendar(season).final.game,
      people: rows
        .filter((r) => r.season === season)
        .map((r) => ({ ...r, detail: r.final.toLocaleString() + " points" })),
    }),
  );
  shows.push(
    ...wins.map((w) => ({
      key: "cup" + w.id,
      name: medals[w.game][0] + " · " + day(w.won) + " · " + w.alias,
      game: w.game,
      people: [{ place: 1, alias: w.alias, detail: result(w) }],
    })),
  );
  if (!shows.length) shows.push(demo);
  const [selected, choose] = useState(""),
    [run, play] = useState(0),
    [skip, stop] = useState(false);
  const show = shows.find((s) => s.key === selected) || shows[0];
  return (
    <section id="ceremony" className="hubPanel">
      <small>Trophy theatre</small>
      <h2>Championship ceremony</h2>
      {show === demo ? (
        <p>
          This preview uses sample players. Published knockout winners and
          completed World podiums unlock their own presentations here.
        </p>
      ) : (
        <label>
          Choose a presentation
          <select
            value={show.key}
            onChange={(e) => {
              choose(e.target.value);
              play(0);
            }}
          >
            {shows.map((s) => (
              <option key={s.key} value={s.key}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="hubActions">
        <button
          className="hubGold"
          onClick={() => {
            stop(false);
            play((n) => n + 1);
          }}
        >
          {run
            ? "Replay ceremony"
            : show === demo
              ? "Preview ceremony"
              : "Play ceremony"}
        </button>
        {!!run && !skip && (
          <button onClick={() => stop(true)}>Show results now</button>
        )}
      </div>
      {!!run && (
        <div
          className={"hubStage " + (skip ? "instant" : "perform")}
          key={show.key + run}
          aria-live="polite"
        >
          <strong>{show.name}</strong>
          <div className="hubSteps">
            {show.people.map((p) => (
              <article
                key={p.place}
                data-place={p.place}
                style={
                  {
                    "--delay":
                      (show.people.length - 1 - show.people.indexOf(p)) * 0.85 +
                      "s",
                  } as CSSProperties
                }
              >
                {show.game ? (
                  <Trophy game={show.game} />
                ) : (
                  <Crown place={p.place} />
                )}
                <small>{show.game ? "Cup champion" : awardName(p.place)}</small>
                <h3>{p.alias}</h3>
                <span>{p.detail}</span>
              </article>
            ))}
          </div>
          <div aria-hidden="true" className="hubConfetti">
            {Array.from({ length: 40 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 100) + "%",
                  animationDelay:
                    0.15 +
                    (i % 9) * 0.16 +
                    (show.people.length - 1) * 0.85 +
                    "s",
                  background: ["#ffe18b", "#63ffe2", "#fff", "#ee9055"][i % 4],
                }}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
