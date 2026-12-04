import { useId, useState } from "react";
import {
  colours,
  icons,
  patterns,
  first,
  last,
  initial,
} from "@/lib/clubs.mjs";
export type Badge = typeof initial;
export type Face = { name: string; badge: Badge };
export type Week = {
  n: number;
  slug: string;
  game: string;
  start: number;
  end: number;
};
export type Member = {
  alias: string;
  score: number;
  titles: number;
  id: string;
  mine: boolean;
  captain: boolean;
};
export type Club = Face & {
  id: string;
  captain: boolean;
  invite: string | null;
  duel: string | null;
  members: Member[];
  score: number;
  wins: number;
  badges: Record<number, number>;
  opponent: null | (Face & { score: number; withdrawn?: boolean });
  history: {
    week: Week;
    best: number;
    winners: string[];
    other: Face | null;
    score: number;
    against: number;
    outcome: string;
    forfeit: boolean;
  }[];
};
export type Send = (
  action: string,
  fields?: object,
  note?: string,
) => Promise<boolean>;
export function Shield({ badge: b }: { badge: Badge }) {
  const id = "shield" + useId().replace(/[^a-z0-9]/gi, ""),
    colour = colours[b.colour],
    shape = "M80 8 146 31v63q0 47-66 78Q14 141 14 94V31Z";
  return (
    <svg className="acShield" viewBox="0 0 160 180" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={shape} />
        </clipPath>
        <linearGradient id={id + "g"} x2="0.6" y2="1">
          <stop stopColor="#fff6c7" />
          <stop offset=".48" stopColor="#e9a83b" />
          <stop offset=".66" stopColor="#fff7b4" />
          <stop offset="1" stopColor="#bc7224" />
        </linearGradient>
      </defs>
      <path
        d={shape}
        fill="#04242b"
        stroke={"url(#" + id + "g)"}
        strokeWidth="9"
      />
      <g clipPath={"url(#" + id + ")"} fill={colour} opacity=".45">
        {b.pattern === "Split" ? (
          <path d="M80 0H0v180h80Z" />
        ) : b.pattern === "Stripes" ? (
          <path d="M-80 170 90 0h28L-52 170Zm60 0L150 0h28L8 170Zm60 0L210 0h28L68 170Zm60 0L270 0h28L128 170Z" />
        ) : (
          <g fill="none" stroke={colour} strokeWidth="7">
            {[52, 67, 82].map((r) => (
              <circle key={r} cx="80" cy="83" r={r} />
            ))}
          </g>
        )}
      </g>
      <path
        d={shape}
        fill="none"
        stroke={colour}
        strokeWidth="2"
        transform="translate(8 9) scale(.9)"
      />
      <circle
        cx="80"
        cy="84"
        r="44"
        fill="#041f2c"
        stroke={colour}
        strokeWidth="2"
      />
      <path
        d={icons[b.icon]}
        fill={colour}
        fillRule="evenodd"
        transform="translate(46 50) scale(1.42)"
      />
      <path fill="#ffda80" d="m80 134 6 7-6 7-6-7Z" />
    </svg>
  );
}
function Pick({
  name,
  items,
  value,
  set,
}: {
  name: string;
  items: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <label>
      {name}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export function Designer({ club, send }: { club?: Club; send: Send }) {
  const [a, A] = useState(first[0]),
    [b, B] = useState(last[0]),
    [badge, set] = useState(club?.badge || initial);
  return (
    <div className="acDesign">
      <div className="acDesignPreview">
        <Shield badge={badge} />
        <h3>{club?.name || a + " " + b}</h3>
      </div>
      {!club && (
        <div className="acPair">
          <Pick name="First word" items={first} value={a} set={A} />
          <Pick name="Second word" items={last} value={b} set={B} />
        </div>
      )}
      <div className="acPair">
        <Pick
          name="Symbol"
          items={Object.keys(icons)}
          value={badge.icon}
          set={(icon) => set({ ...badge, icon })}
        />
        <Pick
          name="Colour"
          items={Object.keys(colours)}
          value={badge.colour}
          set={(colour) => set({ ...badge, colour })}
        />
      </div>
      <Pick
        name="Shield pattern"
        items={patterns}
        value={badge.pattern}
        set={(pattern) => set({ ...badge, pattern })}
      />
      <button
        className="acGold"
        onClick={() =>
          club
            ? send("clubBadge", { badge }, "Club emblem saved.")
            : send(
                "clubCreate",
                { first: a, last: b, badge, agree: true },
                "Your club is ready.",
              )
        }
      >
        {club ? "Save emblem" : "Create club"}
      </button>
    </div>
  );
}
export function Code({ value, label }: { value: string; label: string }) {
  const [note, set] = useState("");
  return (
    <div className="acCode">
      <small>{label}</small>
      <code>{value}</code>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set("Copied.");
          } catch {
            set("Select the code above and copy it.");
          }
        }}
      >
        Copy {label.toLowerCase()}
      </button>{" "}
      <span role="status">{note}</span>
    </div>
  );
}
export function Join({ send }: { send: Send }) {
  const [code, set] = useState("");
  return (
    <section className="acPanel" id="join-club">
      <small>Invited by a friend?</small>
      <h2>Join a club</h2>
      <p>
        Ask the captain for a membership code. Share codes privately with people
        you know.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send("clubJoin", { code, agree: true }, "Welcome to your club.");
        }}
      >
        <label>
          Membership code
          <input
            autoComplete="off"
            maxLength={40}
            value={code}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button className="acGold" disabled={!code.trim()}>
          Join club
        </button>
      </form>
      <h3>How the week works</h3>
      <ol>
        <li>Play the weekly club game as often as you like.</li>
        <li>Post your best score to climb the members’ ladder.</li>
        <li>
          Captains can pair two clubs. Each side counts its three highest
          individual scores.
        </li>
      </ol>
      <p>
        At Monday 00:00 UTC, tied club leaders share the internal title. A tied
        championship is a draw. No score means no title.
      </p>
    </section>
  );
}
