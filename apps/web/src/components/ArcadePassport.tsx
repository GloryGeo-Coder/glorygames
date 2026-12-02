"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { gamePagePath } from "@/lib/gamePaths";

type Stamp = { slug: string; game: string; name: string; icon: string; goal: string };
const { stamps, readStamp, prefix } = require("../../public/games/_shared/arcade-passport.js") as {
  stamps: Stamp[]; readStamp: (slug: string) => number | null; prefix: string;
};
const journalKey = prefix + "daily";

export function ArcadePassport({ slug, objective, utcDay, children }: { slug: string; objective: string; utcDay: number; children: ReactNode }) {
  const [dates, setDates] = useState<Record<string, number | null>>({});
  const [entry, setEntry] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const featuredStamp = stamps.find(stamp => stamp.slug === slug);
  const journalEntry = utcDay + "/" + slug;
  const complete = featuredStamp ? dates[slug] === utcDay : entry === journalEntry;
  const earned = stamps.filter(stamp => dates[stamp.slug] != null).length;

  useEffect(() => {
    function refresh() {
      try {
        setDates(Object.fromEntries(stamps.map(stamp => [stamp.slug, readStamp(stamp.slug)])));
        setEntry(localStorage.getItem(journalKey) || "");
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

  function markComplete() {
    try { localStorage.setItem(journalKey, journalEntry); setEntry(journalEntry); }
    catch { setAvailable(false); }
  }

  return (
    <div className="arcadePassport">
      <h3>Daily mission</h3>
      <p>{featuredStamp?.goal || objective}</p>
      {complete ? <strong className="missionDone" role="status">✓ Mission complete today</strong>
        : !featuredStamp && available && <button className="passportJournal" type="button" onClick={markComplete}>Mark my mission complete</button>}
      {children}
      <div className="passportHeader"><h3>Arcade passport</h3><span aria-live="polite">{available && `${earned} / ${stamps.length} earned`}</span></div>
      <ul className="passportStamps">
        {stamps.map(stamp => {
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
      <details className="passportGuide"><summary>How to earn each stamp</summary><ul>{stamps.map(stamp =>
        <li key={stamp.slug}><b>{stamp.game}</b> — {stamp.goal}</li>
      )}</ul></details>
    </div>
  );
}
