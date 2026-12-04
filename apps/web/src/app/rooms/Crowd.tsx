import { useState } from "react";
import { cheers, cheerLife, clock, games, names } from "@/lib/rooms.mjs";
import { GameThumb } from "@/components/GameThumb";
import type { Room } from "./Rooms";
type Emoji = keyof typeof cheers;
const labels: Record<Emoji, string> = {
  clap: "Applause",
  fire: "On fire",
  wow: "Amazing",
  heart: "Love",
  trophy: "Champion",
  party: "Celebrate",
};
export type Cheer = { at: number; emoji: Emoji };
export function WatchInvite({ code }: { code: string }) {
  const [note, tell] = useState("");
  const url = location.origin + "/rooms#watch=" + code;
  return (
    <div className="watchInvite">
      <details>
        <summary>Invite spectators</summary>
        <p>
          Share this private link for live standings and cheers. It works even
          when all eight places are taken. Anyone with the link can watch until
          the room closes.
        </p>
        <input
          readOnly
          aria-label="Spectator link"
          value={url}
          onFocus={(e) => e.target.select()}
        />
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              tell("Spectator link copied.");
            } catch {
              tell("Select the link above and copy it.");
            }
          }}
        >
          Copy spectator link
        </button>
        <small role="status">{note}</small>
      </details>
    </div>
  );
}
export function Crowd({
  events,
  now,
  send,
  busy = false,
  compact = false,
}: {
  events: Cheer[];
  now: number;
  send?: (emoji: Emoji) => void;
  busy?: boolean;
  compact?: boolean;
}) {
  const [until, hold] = useState(0);
  const recent = events.filter((e) => e.at + cheerLife > now);
  const counts = Object.keys(cheers) as Emoji[];
  const visible = counts.filter((k) => recent.some((e) => e.emoji === k));
  if (compact && !recent.length) return null;
  return (
    <div className={compact ? "crowd miniCrowd" : "crowd"}>
      {!compact && (
        <div className="maKicker">
          {send ? "Cheer from the stands" : "Crowd reactions"}
        </div>
      )}
      <div className="cheerStream" aria-label="Recent cheers" role="group">
        {!recent.length && !compact && (
          <small>
            {send
              ? "Tap an emoji. Everyone in the room can see it for 12 seconds."
              : "Spectator cheers appear here."}
          </small>
        )}
        {(compact ? visible.slice(0, 3) : visible).map((k) => {
          const n = recent.filter((e) => e.emoji === k).length;
          return (
            <span key={k + n} aria-label={labels[k] + " × " + n} role="img">
              {cheers[k]} ×{n}
            </span>
          );
        })}
      </div>
      {send && (
        <div className="cheerButtons">
          {counts.map((k) => (
            <button
              key={k}
              aria-label={"Cheer: " + labels[k]}
              title={labels[k]}
              disabled={busy || now < until}
              onClick={() => {
                hold(now + 2000);
                send(k);
              }}
            >
              {cheers[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Broadcast({
  room,
  now,
  stage,
  next,
}: {
  room: Room;
  now: number;
  stage: string;
  next?: keyof typeof games;
}) {
  const first = room.players.filter((p) => p.rank === 1);
  const remaining = room.end - now;
  return (
    <div className="broadcast">
      <div className="broadcastArt">
        <GameThumb slug={room.slug} title="" />
        <b>{stage === "lobby" ? "Lobby" : "Live"}</b>
      </div>
      <h2 role="status">
        {stage === "lobby"
          ? "Waiting for the host"
          : first.length
            ? first.map((p) => names[p.seat]).join(" & ") +
              (first.length === 1 ? " leads" : " are tied")
            : "Waiting for the first score"}
      </h2>
      {stage === "playing" && (
        <>
          <time role="timer">{clock(remaining)}</time>
          <small>left in this round</small>
          <progress
            aria-label="Round time remaining"
            max={room.end - room.start}
            value={Math.max(0, remaining)}
          />
        </>
      )}
      {stage === "lobby" && (
        <p>
          {room.players.filter((p) => p.ready).length} of {room.players.length}{" "}
          players ready
        </p>
      )}
      {next && <p>Next game · {games[next]}</p>}
      <small>
        Follow scores here as they change. Game screens stay on each player’s
        device.
      </small>
    </div>
  );
}
export function Celebration() {
  return (
    <div className="goldRain" aria-hidden="true">
      {Array.from({ length: 30 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + "%",
            animationDelay: (i % 7) * 0.13 + "s",
            background: ["#ffdc59", "#76ffcc", "#ff9bb7", "#80ceff"][i % 4],
          }}
        />
      ))}
    </div>
  );
}
export function Places({ players }: { players: Room["players"] }) {
  return (
    <div className="partySteps" aria-label="Round podium">
      {[1, 2, 3].map((rank) => {
        const group = players.filter((p) => p.rank === rank);
        return group.length ? (
          <div key={rank} data-place={rank}>
            <b>#{rank}</b>
            {group.map((p) => (
              <span key={p.seat}>{names[p.seat]}</span>
            ))}
            <strong>{group[0].score.toLocaleString("en")} pts</strong>
          </div>
        ) : null;
      })}
    </div>
  );
}
