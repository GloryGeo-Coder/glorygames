"use client";
import { useState } from "react";
import { TournamentShelf } from "../tournaments/TournamentShelf";
import { SeasonHistory } from "./Championship";
import { ShareBadge } from "./BadgeCollection";
import type { Badge } from "./badgeCard";
import { dates, trophy } from "./WeeklyCup";
import { stamps, weekLabel, type Portrait, type Rewards } from "./useRewards";

export function Face({ item }: { item: Portrait }) {
  return (
    <span
      aria-hidden="true"
      className="rewardFace"
      style={{
        backgroundPosition:
          (item.index % 3) * 50 + "% " + Math.floor(item.index / 3) * 50 + "%",
      }}
    />
  );
}
export function Identity({ state }: { state: Rewards }) {
  return (
    <a
      className="rewardIdentity"
      href="#avatars"
      aria-label={"Change avatar, currently " + state.avatar.name}
    >
      <Face item={state.avatar} />
      <span>
        <strong>{state.avatar.name}</strong>
        <small>Change avatar</small>
      </span>
    </a>
  );
}
export function StreakPanel({ state }: { state: Rewards }) {
  const { streak: s } = state;
  return (
    <section className="rewardRun" aria-labelledby="run-title">
      <div>
        <div className="maKicker">Weekly streak · Best {s.best}</div>
        <h2 id="run-title">
          {s.current} {s.current === 1 ? "week" : "weeks"} in a row
        </h2>
        <p role="status">
          {s.counted ? (
            "This week counts! Come back from " +
            weekLabel(s.start + 7) +
            " to extend your streak."
          ) : (
            <>
              Complete any <a href="#passport">Passport goal</a> this week to{" "}
              {s.current ? "keep your streak" : "start a streak"}. Repeating a
              goal counts too.
            </>
          )}
        </p>
        <small>
          Weeks start Monday at 00:00 UTC. Miss a week and your run resets. Your
          best and rewards stay.
        </small>
      </div>
      <ol aria-label="Last six weeks">
        {s.recent.map((done, i) => {
          const date = weekLabel(s.start + (i - 5) * 7);
          return (
            <li
              key={date}
              data-lit={done}
              aria-current={i === 5 ? "date" : undefined}
              aria-label={
                (i === 5 ? "This week, " : "") +
                "Week of " +
                date +
                (done ? ", goal met" : ", no goal recorded")
              }
            >
              <span aria-hidden="true">{done ? "✓" : i === 5 ? "★" : "·"}</span>
              {date}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
function Medal({ item }: { item: Portrait }) {
  return (
    <div className="rewardMedal" aria-hidden="true">
      <Face item={item} />
    </div>
  );
}
export function Cabinet({
  state,
  choose,
  message,
}: {
  state: Rewards;
  choose: (id: string) => void;
  message: string;
}) {
  const { items, avatar, shelf } = state;
  const earned = items.filter((a) => a.target && a.unlocked);
  const [share, setShare] = useState<Badge>();
  const next = items.find((a) => a.metric === "stamps" && !a.unlocked);
  return (
    <>
      <section
        id="cabinet"
        className="rewardCabinet"
        aria-labelledby="cabinet-title"
      >
        <div className="maKicker">Your collection · On this device</div>
        <h2 id="cabinet-title">Trophy cabinet</h2>
        <TournamentShelf/>
        <p aria-live="polite">
          {earned.length} of {items.length - 1} milestones · {shelf.length}{" "}
          Weekly {shelf.length === 1 ? "Cup" : "Cups"} · {state.earned.length}{" "}
          of {stamps.length} Passport stamps
        </p>
        {!state.saved && (
          <p role="status">
            Some rewards may be unavailable. Check that this browser can save
            site data.
          </p>
        )}
        {!earned.length && !shelf.length && (
          <div className="rewardEmpty">
            <Medal item={items[1]} />
            <div>
              <strong>Your first medal is waiting</strong>
              <p>
                Earn a Passport stamp to collect First steps and unlock Ember
                the fox.
              </p>
              <a href="#passport">Choose a goal →</a>
            </div>
          </div>
        )}
        {!!earned.length && (
          <>
            <h3>Milestone medals</h3>
            <ul className="rewardMedals">
              {earned.map((item) => (
                <li key={item.id}>
                  <Medal item={item} />
                  <strong>{item.title}</strong>
                  <small>{item.goal}</small>
                </li>
              ))}
            </ul>
          </>
        )}
        {next && earned.length > 0 && (
          <p>
            Next Passport medal · <a href="#passport">{next.title}</a> needs{" "}
            {next.target - state.earned.length} more{" "}
            {next.target - state.earned.length === 1 ? "stamp" : "stamps"}.
          </p>
        )}
        <SeasonHistory state={state}/>
        <h3>Weekly Cups</h3>
        {!shelf.length ? (
          <p>
            Complete all three goals in the <a href="#weekly-cup">Weekly Cup</a>{" "}
            to bring home a trophy and unlock Blaze.
          </p>
        ) : (
          <ul className="rewardCups">
            {shelf.map((c) => (
              <li key={c.start}>
                <span aria-hidden="true">🏆</span>
                <div>
                  <strong>{c.name}</strong>
                  <small>{dates(c.start)}</small>
                </div>
                <button
                  type="button"
                  aria-label={
                    "Share trophy for " + c.name + " " + dates(c.start)
                  }
                  onClick={() => setShare(trophy(c))}
                >
                  Share ↗
                </button>
              </li>
            ))}
          </ul>
        )}
        <p>
          <a href="#avatars">See all milestone goals and avatars ↓</a> ·{" "}
          <a href="#passport">View Passport stamps</a>
        </p>
        {share && shelf.some((c) => "arcade-cup-" + c.start === share.slug) && (
          <ShareBadge badge={share} close={() => setShare(undefined)} />
        )}
      </section>
      <section
        id="avatars"
        className="rewardGallery"
        aria-labelledby="avatars-title"
      >
        <div className="maKicker">
          Milestone rewards · {earned.length + 1} of {items.length} unlocked
        </div>
        <h2 id="avatars-title">Choose your avatar</h2>
        <p>
          Pick an unlocked character for My Arcade. Only people using this
          browser profile can see your choice.
        </p>
        <ul>
          {items.map((item) => (
            <li key={item.id} data-locked={!item.unlocked}>
              <button
                type="button"
                aria-pressed={avatar.id === item.id}
                disabled={!item.unlocked}
                aria-label={"Choose " + item.name}
                aria-describedby={"goal-" + item.id}
                onClick={() => choose(item.id)}
              >
                <Face item={item} />
                <strong>{item.name}</strong>
                <span>
                  {avatar.id === item.id
                    ? "✓ Selected"
                    : item.unlocked
                      ? "Choose"
                      : "Locked"}
                </span>
              </button>
              <div id={"goal-" + item.id}>
                <b>{item.title}</b>
                <small>{item.goal}</small>
                {!item.unlocked && (
                  <>
                    <progress
                      aria-label={item.title}
                      max={item.target}
                      value={item.value}
                    />
                    <small>
                      {item.value} of {item.target}
                    </small>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p role="status">{message}</p>
        <p>
          <a href="#passport">Find a Passport goal</a> ·{" "}
          <a href="#weekly-cup">Play this week’s cup</a>
        </p>
      </section>
    </>
  );
}
