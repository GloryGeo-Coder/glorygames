import type { CSSProperties } from "react";
import { gamePagePath } from "@/lib/gamePaths";
import { stamps, type Rewards } from "./useRewards";
import { learning, number, points, progression, ranks, rankStyles } from "./progression";

function Crest({ tier }: { tier: number }) {
  return (
    <svg className="rankCrest" viewBox="0 0 104 108" aria-hidden="true">
      <defs>
        <linearGradient id="rankMetal" x2=".8" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".3" stopColor="var(--light)" />
          <stop offset=".62" stopColor="var(--deep)" />
          <stop offset="1" stopColor="var(--light)" />
        </linearGradient>
      </defs>
      <path
        d="M17 62 7 101 26 91 38 107 47 73M87 62l10 39-19-10-12 16-9-34"
        fill="var(--deep)"
        stroke="var(--light)"
      />
      <path
        d="M52 3 95 24 90 66 52 94 14 66 9 24Z"
        fill="url(#rankMetal)"
        stroke="var(--light)"
      />
      <path
        d="M52 11 86 29 82 61 52 84 22 61 18 29Z"
        fill="#061f25"
        stroke="#fff8"
      />
      <path d="M22 61 18 29 52 11 52 45Z" fill="var(--deep)" opacity=".3" />
      <path
        d={
          tier === 6
            ? "M27 34 41 43 52 23 63 43 77 34 69 58H35Z"
            : "M52 20 59 35 76 38 64 50 67 67 52 59 37 67 40 50 28 38 45 35Z"
        }
        fill="url(#rankMetal)"
      />
      {Array.from({ length: tier }, (_, i) => (
        <circle
          key={i}
          cx={52 + (i - (tier - 1) / 2) * 6}
          cy="72"
          r="1.9"
          fill="#fff6be"
        />
      ))}
    </svg>
  );
}

export function RankPanel({ state }: { state: Rewards }) {
  const xp = progression(state, stamps);
  const { current, next } = xp;
  const styles = rankStyles(xp.total, state.earlierXP);
  const rewardHint = !next
    ? "Keep earning XP. Your Eternal Crown frame and Arena Legend title are ready."
    : styles[xp.index + 1].retained
      ? `Reach ${next.name} at ${number(next.minimum)} XP. You can already wear its original rewards.`
      : `Unlock the ${next.style[0]} frame and ${next.name} title at ${number(next.minimum)} XP.`;
  const skills = stamps.filter((s) => learning.has(s.slug));
  return (
    <section
      id="rank"
      className="rankPanel"
      aria-label="Player progression"
      style={
        {
          "--light": current.style[2],
          "--deep": current.style[3],
        } as CSSProperties
      }
    >
      <div className="rankMain">
        <Crest key={current.id} tier={xp.index + 1} />
        <div className="rankIdentity" aria-live="polite" aria-atomic="true">
          <span className="maKicker">
            Player rank · {xp.index + 1} / {ranks.length}
          </span>
          <h2>{current.name}</h2>
          <strong>{number(xp.total)} XP earned</strong>
        </div>
        <div className="rankTrack">
          <div>
            <b>{next ? "Next · " + next.name : "Highest rank reached"}</b>
            <span>
              {next ? number(xp.remaining) + " XP to go" : "All six ranks"}
            </span>
          </div>
          <div
            className="rankBar"
            role="progressbar"
            aria-label="Rank progress"
            aria-valuenow={Math.floor(xp.fraction * 100)}
            aria-valuetext={
              next
                ? number(xp.total) +
                  " of " +
                  number(next.minimum) +
                  " lifetime XP"
                : "Maximum rank"
            }
          >
            <i style={{ width: 100 * xp.fraction + "%" }} />
          </div>
          <small>{rewardHint}</small>
        </div>
        <a className="rankWear" href="#rank-rewards">
          Wear rewards →
        </a>
      </div>
      {!state.saved && (
        <p role="status">
          Browser storage may be unavailable. Some earned progress may be
          missing here.
        </p>
      )}
      {styles.some(s => s.retained) && (
        <p>Your XP carries over to the new ranks. You can still wear frames and
          titles earned under the original targets through 13 December 2026 (UTC).</p>
      )}
      <details>
        <summary>Ranks and XP breakdown</summary>
        <ol className="rankPath">
          {ranks.map((r, i) => (
            <li
              key={r.id}
              aria-current={i === xp.index ? "step" : undefined}
              className={i <= xp.index ? "earned" : ""}
            >
              <small>
                {i === xp.index
                  ? "Current"
                  : i < xp.index
                    ? "Unlocked"
                    : styles[i].retained ? "Rank ahead · rewards kept" : "Locked"}
              </small>
              <strong>{r.name}</strong>
              <span>{number(r.minimum)} XP</span>
              <small>{r.style[0]} frame</small>
            </li>
          ))}
        </ol>
        <div className="rankDetails">
          <div>
            <h3>How to earn XP</h3>
            <p>
              Earn {points.stamp} XP for each new Passport stamp. Collect 24
              different stamps for a bonus of {points.collection} XP. Existing
              stamps count automatically. Each Planet Builders chapter earns another {points.chapter} XP once.
            </p>
            <p>
              Each championship goal adds {points.goal} XP once per game per
              season. Each Weekly Cup from 14 December 2026 (UTC) adds {points.cup} XP
              once per edition. Earlier Cups keep their 300 XP.
              The same play can qualify for several different awards.
            </p>
            <details>
              <summary>Learning bonus · +{points.learning} XP per game</summary>
              <p>
                Earn the Passport stamp in each of these games for an extra
                one-time bonus.
              </p>
              <ul>
                {skills.map((s) => (
                  <li key={s.slug}>
                    <a href={gamePagePath(s.slug)}>{s.game}</a>
                    {state.earned.includes(s.slug) ? " · Earned" : ""}
                    <small>{s.goal}</small>
                  </li>
                ))}
              </ul>
            </details>
            <p>
              XP stays in this browser on this device. Clearing site data
              removes it. You cannot buy, spend or transfer XP. It does not
              affect competitive scores.
            </p>
          </div>
          <div>
            <h3>Your awards · {number(xp.total)} XP</h3>
            {xp.entries.length ? (
              <ul
                className="rankLedger"
                tabIndex={0}
                aria-label="Earned XP awards"
              >
                {xp.entries.map((c) => (
                  <li key={c.id}>
                    <span>{c.label}</span>
                    <b>+{c.value} XP</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                Start with a <a href="#passport">Passport stamp</a>. Reach
                Explorer at {number(ranks[1].minimum)} XP.
              </p>
            )}
          </div>
        </div>
      </details>
    </section>
  );
}
