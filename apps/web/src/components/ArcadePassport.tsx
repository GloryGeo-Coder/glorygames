"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { gamePagePath } from "@/lib/gamePaths";

type Stamp = { slug: string; game: string; name: string; icon: string; goal: string };
const { stamps, readStamp, prefix, edition } = require("../../public/games/_shared/arcade-passport.js") as {
  stamps: Stamp[]; readStamp: (slug: string) => number | null; prefix: string; edition(day: number): { name: string; start: number; games: Stamp[] };
};


export function ArcadePassport({ slug, objective, utcDay, children }: { slug: string; objective: string; utcDay: number; children: ReactNode }) {
  const [dates, setDates] = useState<Record<string, number | null>>({});

  const [available, setAvailable] = useState<boolean | null>(null);
  const featuredStamp = stamps.find(stamp => stamp.slug === slug);
  const complete = dates[slug] === utcDay;
  const preview = [featuredStamp, ...stamps.filter(s => s !== featuredStamp)
    .sort((a, b) => (dates[b.slug] ?? -1) - (dates[a.slug] ?? -1))]
    .filter((s): s is Stamp => !!s).slice(0, 3);
  const cup = edition(utcDay);
  const count = cup.games.filter(s => {
    const day = dates[s.slug];
    return day != null && day >= cup.start && day <= utcDay;
  }).length;
  const earned = stamps.filter(stamp => dates[stamp.slug] != null).length;

  useEffect(() => {
    function refresh() {
      try {
        setDates(Object.fromEntries(stamps.map(stamp => [stamp.slug, readStamp(stamp.slug)])));

        setAvailable(true);
      } catch { setAvailable(false); }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(prefix)) refresh();
    }
    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("wga:passport", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("wga:passport", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  return (
    <div className="arcadePassport">
      <h3>Daily mission</h3>
      <p>{featuredStamp?.goal || objective}</p>
      {complete ? <strong className="missionDone" role="status">✓ Mission complete today</strong>
        : <small>Finish this goal in the game to earn credit automatically. A new mission starts at midnight UTC.</small>}
      {children}
      <Link className="weeklyCupLink" href="/my-arcade#weekly-cup">
        <span aria-hidden="true">&#127942;</span>
        <span>Weekly Arcade Cup <small>{cup.name} &middot; {available ? count === 3 ? "Cup won" : count + " of 3 goals" : "Three games this week"}</small></span>
        <span aria-hidden="true">&rarr;</span>
      </Link>
      <Link className="weeklyCupLink" href="/my-arcade#championship">
        <span aria-hidden="true">&#10022;</span>
        <span>Arcade Championship <small>Four rounds, 24 games and exclusive player rewards</small></span>
        <span aria-hidden="true">&rarr;</span>
      </Link>
      <div className="passportHeader"><h3>Arcade passport</h3><span aria-live="polite">{available && `${earned} / ${stamps.length} earned`}</span></div>
      <ul className="passportStamps">
        {preview.map(stamp => {
          const collected = dates[stamp.slug] != null;
          return <li key={stamp.slug} data-earned={collected}>
            <Link href={gamePagePath(stamp.slug)} aria-label={`${stamp.name}, ${stamp.game}. ${collected ? "Earned." : stamp.goal}`}>
              <span className="passportSeal" aria-hidden="true">{stamp.icon}</span>
              <b>{stamp.name}</b><small>{collected ? "✓ Earned" : stamp.game}</small>
            </Link>
          </li>;
        })}
      </ul>
      <p className="passportNote">{available === false ? "Browser storage is unavailable. Passport stamps cannot be saved here." : "Earn these stamps any day. Your passport stays in this browser."}</p>
      <Link className="passportCollectionLink" href="/my-arcade#passport">View all {stamps.length} badges and share rewards &rarr;</Link>
    </div>
  );
}
