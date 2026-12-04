"use client";
import { useEffect, useState } from "react";
import { awardName, calendar } from "@/lib/world.mjs";
import { request } from "../hall-of-fame/awards";
import Crown from "./Crown";
type Medal = {
  season: string;
  alias: string;
  place: number;
  final: number;
  mine: number;
};
export function Honours({ mine = false }: { mine?: boolean }) {
  const [rows, set] = useState<Medal[] | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    let alive = true,
      timer: ReturnType<typeof setTimeout>,
      pending = false;
    async function refresh() {
      if (!alive || pending) return;
      pending = true;
      try {
        const b = await request("worldHonours");
        if (alive) {
          set(b.rows);
          fail(false);
        }
      } catch {
        if (alive) fail(true);
      } finally {
        pending = false;
        if (alive) {
          clearTimeout(timer);
          timer = setTimeout(() => {
            if (!document.hidden) void refresh();
          }, 60000);
        }
      }
    }
    function visible() {
      if (!document.hidden) void refresh();
    }
    void refresh();
    document.addEventListener("visibilitychange", visible);
    return () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  const list = rows?.filter((r) => (mine ? r.mine : r.place <= 3));
  return (
    <section className="worldHonours">
      <h2>{mine ? "My World trophies" : "World Championship podiums"}</h2>
      {error ? (
        <p role="alert">World results are unavailable. Refresh to retry.</p>
      ) : !list ? (
        <p>Loading results…</p>
      ) : !list.length ? (
        <p>
          {mine
            ? "Post a Grand Finale score to earn a seasonal trophy when the season closes."
            : "Gold, silver and bronze appear here when each season closes."}
        </p>
      ) : (
        <div className="worldMedals">
          {list.map((r) => (
            <article key={r.season + r.place}>
              <Crown place={r.place} />
              <small>{calendar(r.season).label}</small>
              <h3>{awardName(r.place)}</h3>
              <b>{r.alias}</b>
              <p>
                #{r.place} · {r.final.toLocaleString()} in{" "}
                {calendar(r.season).final.game}
              </p>
              <a
                href={
                  "/world-championships?month=" +
                  calendar(r.season).months.at(-1)
                }
              >
                Season results →
              </a>
            </article>
          ))}
        </div>
      )}
      <a href="/world-championships">World Championships →</a>
    </section>
  );
}
