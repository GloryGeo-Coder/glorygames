import { useState, useEffect } from "react";
import {
  statistics,
  clearBests,
  pausedKey,
} from "../../../public/games/_shared/arcade-statistics.mjs";
import { stamps } from "./useRewards";
import { gamePagePath } from "@/lib/gamePaths";
const slugs = stamps.map((s) => s.slug);
export function Statistics({
  earned,
  saves,
  titles,
  streak,
}: {
  earned: string[];
  saves: string[];
  titles: Record<string, string>;
  streak: number;
}) {
  const [revision, refresh] = useState(0),
    [message, say] = useState("");
  useEffect(() => {
    const update = () => refresh((n) => n + 1);
    window.addEventListener("storage", update);
    window.addEventListener("pageshow", update);
    window.addEventListener("focus", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  let storage: Storage | undefined;
  try {
    storage = window.localStorage;
  } catch {}
  const stats = statistics(storage, slugs, earned, saves);
  function update(reset: boolean) {
    try {
      if (reset) {
        if (
          !confirm(
            "Clear the extra scores recorded by My Arcade? Game saves, native bests and Passport stamps will remain.",
          )
        )
          return;
        clearBests(storage, slugs);
        say("Extra scores cleared. Records from game saves and stamps remain.");
      } else {
        storage!.setItem(pausedKey, stats.paused ? "0" : "1");
        say(
          stats.paused
            ? "Score recording resumed."
            : "Extra score recording paused.",
        );
      }
      refresh(revision + 1);
    } catch {
      say("This browser could not update your local statistics.");
    }
  }
  return (
    <section id="statistics" className="dashStats">
      <div className="dashHeading">
        <h2>My Statistics</h2>
        <small>On this device</small>
      </div>
      <dl>
        {[
          [stats.played, "Games played"],
          [stats.missions, "Passport missions completed"],
          [stats.records.length, "Personal bests"],
          [streak, "Week streak"],
        ].map(([n, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <details>
        <summary>Personal bests and statistics settings</summary>
        <p>
          Games count once when this browser has a checkpoint, earned stamp or
          recorded score. Opening a game alone never counts. Each game has one
          Passport mission. Repeating it keeps one completion. Individual
          campaign boards are separate.
        </p>
        {stats.boards > 0 && (
          <p>Brick Blaster campaign · {stats.boards} of 5 boards cleared</p>
        )}
        {stats.records.length ? (
          <ul>
            {stats.records.map((r) => (
              <li key={r.slug + r.label}>
                <a href={gamePagePath(r.slug)}>
                  {titles[r.slug]}
                  <small>{r.label}</small>
                </a>
                <b>
                  {r.unit === "s"
                    ? r.value.toFixed(2)
                    : r.value.toLocaleString("en-GB")}{" "}
                  {r.unit}
                </b>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            No personal bests here yet. Finish a Swipe Racer course or score
            points in Word Dash to get started.
          </p>
        )}
        <p>
          Coverage depends on each game. Lower course times and higher scores
          are better. My Arcade reads supported game records and can keep the
          highest positive score reported during standalone play. Older results
          without saved evidence are unavailable.
        </p>
        {stats.since > 0 && (
          <p>
            Extra score records on this device go back to{" "}
            {new Date(stats.since).toLocaleDateString("en-GB")}.
          </p>
        )}
        <p>
          Extra scores stay in this browser, independently of Recently Played.
          Pausing or clearing them leaves each game’s own saves, stamps and
          bests intact.
        </p>
        <div className="maControls">
          <label>
            <input
              type="checkbox"
              checked={!!storage && !stats.paused}
              disabled={!storage}
              onChange={() => update(false)}
            />
            Remember extra scores
          </label>
          <button
            disabled={!storage || !stats.tracked}
            onClick={() => update(true)}
          >
            Clear extra scores
          </button>
        </div>
        <p role="status">{message}</p>
      </details>
    </section>
  );
}
