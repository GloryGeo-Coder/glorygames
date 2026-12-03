"use client";
import { useState, type CSSProperties } from "react";
import { GameThumb } from "@/components/GameThumb";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { gamePagePath } from "@/lib/gamePaths";
import type { Rewards, Season } from "./useRewards";
import { date, prizes } from "./season";
import { frameArt } from "./profile";

function CupArt() {
  return (
    <svg
      className="seasonArt"
      viewBox="0 0 260 204"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="var(--shine)" opacity=".42">
        <circle cx="130" cy="98" r="86" />
        <circle cx="130" cy="98" r="93" strokeDasharray="2 10" />
        <path d="M8 98h244M130 2v192" />
      </g>
      {[1, -1].map((side) => (
        <g key={side} transform={"translate(130 0) scale(" + side + " 1)"}>
          <path d="M46 43H80Q82 101 30 109" stroke="#ffbd44" strokeWidth="9" />
          <path d="M46 40H82Q81 98 34 105" stroke="#fff19e" strokeWidth="3" />
          <path d="M40 173Q90 158 100 110" stroke="#ffce56" strokeWidth="3" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              transform={"rotate(" + -i * 12 + " 26 95)"}
              d="M49 170Q48 149 57 144Q62 153 49 170Q69 151 80 160Q66 174 49 170"
              fill={i % 2 ? "#e5a341" : "#ffe998"}
            />
          ))}
          <path
            d="M93 11l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"
            fill="var(--shine)"
          />
        </g>
      ))}
      <path d="M119 114h22l-4 34 18 13h-50l18-13z" fill="#ffcb55" />
      <path d="M77 32h106q-3 82-53 101Q80 114 77 32" fill="#ec9224" />
      <path d="M82 34h91q-9 71-43 89Q91 104 82 34" fill="#ffda61" />
      <path d="M87 39h19l7 59Q92 81 87 39" fill="#fff9ca" />
      <path
        d="M75 31h110M99 162h62"
        stroke="#fff2a1"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M130 40l28 32-28 38-28-38Z"
        fill="var(--flare)"
        stroke="#fff9cb"
        strokeWidth="4"
      />
      <path d="M130 44v28h-24zm0 28h24l-24 34Z" fill="var(--shine)" />
      <path
        d="M94 168h72l8 17H86z"
        fill="#064337"
        stroke="#ffdc67"
        strokeWidth="4"
      />
      <path d="M111 177h38" stroke="#ffdc67" strokeWidth="4" />
    </svg>
  );
}
function palette(s: Season) {
  const style = prizes(s)[0].style;
  return { "--shine": style[2], "--flare": style[3] } as CSSProperties;
}
export function Championship({ state }: { state: Rewards }) {
  const { now: s, day } = state.season;
  const current = Math.max(0, Math.floor((day - s.start) / 7));
  const [pick, setPick] = useState<{ season: number; week: number }>();
  const week =
    pick?.season === s.number && pick.week <= current ? pick.week : current;
  const round = s.rounds[week];
  const count = s.done.length,
    tiers = prizes(s),
    next = tiers.find((t) => !t.unlocked);
  return (
    <section
      id="championship"
      className="season"
      style={palette(s)}
      aria-labelledby="season-title"
    >
      <div className="seasonBanner">
        <div>
          <div className="maKicker">
            Arcade Championship · Season {s.number}
          </div>
          <h2 id="season-title">{s.name}</h2>
          <small>
            {date(s.start)} – {date(s.start + 27)} UTC
          </small>
          <p>
            Finish a Passport goal in each game after its round opens. Six games
            join every Monday at 00:00 UTC. Catch up on earlier rounds until the
            season ends.
          </p>
        </div>
        <CupArt />
        <div className="seasonProgress" role="status">
          <strong>
            {count} of 24 goals ·{" "}
            {count === 24
              ? "Perfect season!"
              : count >= 16
                ? "Champion!"
                : day === s.start + 27
                  ? "Final day"
                  : s.start + 28 - day + " days left"}
          </strong>
          <progress max="24" value={count} aria-label="Season goals" />
          <span>
            {next
              ? next.target -
                count +
                " more " +
                (next.target - count === 1 ? "goal" : "goals") +
                " to unlock " +
                next.title +
                "."
              : "All four rewards are yours."}
          </span>
        </div>
        <a className="seasonJump" href="#season-rounds">
          Choose a challenge ↓
        </a>
      </div>
      {!state.saved && (
        <p role="status">
          Browser storage is unavailable. Progress may not save.
        </p>
      )}
      <h3>Season exclusives</h3>
      <p>
        Each tier unlocks a frame, title and showcase pin that stay in this
        browser. Reach 16 to win the championship.{" "}
        <a href="#profile">Customise your profile</a> ·{" "}
        <a href="#season-history">See your season record</a>
      </p>
      <ol className="seasonPrizes">
        {tiers.map((t) => (
          <li key={t.id} data-won={t.unlocked}>
            <span>
              <img alt="" src={frameArt(t.style)} />
              <b>{t.target}</b>
            </span>
            <div>
              <strong>{t.rank}</strong>
              <small>{t.unlocked ? "✓ Earned" : t.target + " goals"}</small>
            </div>
          </li>
        ))}
      </ol>
      <div
        id="season-rounds"
        tabIndex={-1}
        className="roundSwitch"
        role="group"
        aria-label="Championship rounds"
      >
        {s.rounds.map((r, i) => (
          <button
            key={r.start}
            type="button"
            aria-pressed={i === week}
            disabled={r.start > day}
            onClick={() => setPick({ season: s.number, week: i })}
          >
            Round {i + 1}
            <small>
              {r.start > day
                ? "Opens " + date(r.start).slice(0, -5)
                : r.games.filter((g) => s.done.includes(g.slug)).length +
                  "/6 complete"}
            </small>
          </button>
        ))}
      </div>
      <h3 aria-live="polite">
        Round {week + 1} · {week === current ? "This week" : "Catch up"}
      </h3>
      <p>
        Each game counts once. If you earned its stamp before the round opened,
        meet the goal again this season.
      </p>
      <ul className="seasonGames">
        {round.games.map((g) => {
          const done = s.done.includes(g.slug);
          return (
            <li key={g.slug} data-won={done}>
              <div className="seasonCover">
                <GameThumb slug={g.slug} title="" />
              </div>
              <div className="seasonCopy">
                <small>
                  {done ? "✓ Complete" : "Open goal"} · {g.name}
                </small>
                <h4>{g.game}</h4>
                <p>{g.goal}</p>
                <div>
                  <a
                    data-arcade-launch={g.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    href={gameLaunchPath(g.slug)}
                    aria-label={
                      (done ? "Replay " : "Play ") +
                      g.game +
                      " for the championship in a new tab"
                    }
                  >
                    {done ? "Replay" : "Play"} ↗
                  </a>
                  <a
                    href={gamePagePath(g.slug)}
                    aria-label={g.game + " championship guide"}
                  >
                    Game guide
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
export function SeasonHistory({ state }: { state: Rewards }) {
  const { now, history } = state.season;
  return (
    <div id="season-history">
      <h3>Championship record</h3>
      <ul className="seasonHistory">
        {[now, ...history].map((s) => {
          const won = prizes(s).filter((t) => t.unlocked);
          return (
            <li key={s.number} style={palette(s)}>
              <CupArt />
              <div>
                <small>
                  Season {s.number} ·{" "}
                  {s === now ? "In progress" : "Ended " + date(s.start + 27)}
                </small>
                <strong>
                  {s.name} · {s.done.length}/24
                </strong>
                <span>
                  {won.length
                    ? won.map((t) => t.rank).join(" · ")
                    : s === now
                      ? "Complete three goals for your first reward."
                      : "No tier earned"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p>
        <a href="#championship">Play this season</a> ·{" "}
        <a href="#profile">Wear or pin earned rewards</a>
      </p>
    </div>
  );
}
