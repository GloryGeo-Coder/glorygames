"use client";
import { useEffect, useState } from "react";
import {
  edition,
  localEntry,
  prefix,
  trophy,
} from "../../../public/games/_shared/tournament.mjs";
import { award, dates, fetchBoard, fmt } from "./board";
type Prize = { n: number; rank: number; score: number; total: number };
import { ShareBadge } from "../my-arcade/BadgeCollection";
import type { Badge } from "../my-arcade/badgeCard";
export function TournamentShelf({ current }: { current?: number }) {
  const [share, setShare] = useState<Badge>();
  const [items, setItems] = useState<Prize[]>([]),
    [error, setError] = useState(false);
  useEffect(() => {
    let active = true,
      busy = false;
    function read() {
      const won: Prize[] = [],
        pending: number[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k?.startsWith(prefix)) continue;
        const n = Number(k.slice(prefix.length));
        if (!Number.isSafeInteger(n) || n < 1 || n > 100000) continue;
        const e = localEntry(localStorage, n);
        if (
          e?.award &&
          [e.award.rank, e.award.score, e.award.total].every(
            (v) => Number.isSafeInteger(v) && v > 0,
          )
        )
          won.push({ ...e.award, n });
        else if (e?.alias && (!current || n < current)) pending.push(n);
      }
      if (active) setItems(won.sort((a, b) => b.n - a.n));
      return pending;
    }
    async function sync(event?: Event) {
      if (busy) {
        if (event?.type === "wga-trophy") read();
        return;
      }
      busy = true;
      try {
        const pending = read();
        if (event?.type === "storage" || event?.type === "wga-trophy") return;
        setError(false);
        for (const n of pending) {
          if (!active) break;
          award(await fetchBoard(n, localEntry(localStorage, n)?.alias));
        }
      } catch {
        if (active) setError(true);
      } finally {
        busy = false;
      }
    }
    const events = ["focus", "storage", "wga-trophy", "wga-week"];
    events.forEach((e) => window.addEventListener(e, sync));
    sync();
    return () => {
      active = false;
      events.forEach((e) => window.removeEventListener(e, sync));
    };
  }, [current]);
  return (
    <div className="tournamentShelf">
      <h3>Weekly tournament trophies</h3>
      {share && <ShareBadge badge={share} close={() => setShare(undefined)} />}
      {!items.length && (
        <p>
          Enter a <a href="/tournaments">weekly tournament</a> and return after
          the final standings to collect your trophy.
        </p>
      )}
      {error && (
        <p role="status">
          Could not check every trophy. Reopen this page to try again.
        </p>
      )}
      {items.length > 0 && (
        <ul className="weeklyPrizes">
          {items.map((x) => (
            <li key={x.n} data-place={trophy(x.rank)}>
              <span aria-hidden="true">
                {["", "🥇", "🥈", "🥉"][x.rank] || "🏅"}
              </span>
              <div>
                <strong>
                  {trophy(x.rank)} · {edition(x.n).cup}
                </strong>
                <br />
                {edition(x.n).game} · #{x.rank} of {fmt(x.total)} ·{" "}
                {fmt(x.score)} points
                <br />
                <a href={"/tournaments?week=" + x.n}>{dates(x.n)} →</a>
                <br />
                <button
                  onClick={() =>
                    setShare({
                      slug: edition(x.n).slug,
                      game: edition(x.n).game,
                      name: trophy(x.rank) + " · " + edition(x.n).cup,
                      icon: ["", "🥇", "🥈", "🥉"][x.rank] || "🏅",
                      goal:
                        "Rank #" + x.rank + " · " + fmt(x.score) + " points",
                      tournament: x.n,
                    })
                  }
                >
                  Share trophy
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
