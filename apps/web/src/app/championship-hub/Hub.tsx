"use client";
import { useEffect, useState } from "react";
import { calendar, monthName, shift } from "@/lib/world.mjs";
import {
  fixtures,
  calendarFile,
  races,
  nextBoundary,
} from "@/lib/championship-hub.mjs";
import { countdown } from "../../../public/games/_shared/tournament.mjs";
import { request, day, result, medals, type Win } from "../hall-of-fame/awards";
import { fmt, type Board } from "../world-championships/boards";
import Crown from "../world-championships/Crown";
import Stage, { type Medal } from "./Stage";

function useFeed() {
  const [b, set] = useState<Board | null>(null),
    [wins, cups] = useState<Win[]>([]),
    [rows, awards] = useState<Medal[]>([]),
    [error, fail] = useState(""),
    [now, tick] = useState(0),
    [version, retry] = useState(0);
  useEffect(() => {
    let alive = true,
      pending = false,
      offset = 0,
      next = 0,
      archive = 0,
      archiveMonth = "";
    const read = (action: string, extra = {}) =>
      request(action, { ...extra, player: null });
    let warning = "";
    async function update(force = false) {
      if (document.hidden || !alive) return;
      const time = Date.now() + offset;
      tick(time);
      if (pending || (!force && time < next)) return;
      pending = true;
      try {
        const data: Board = await read("worldRead");
        if (!alive) return;
        offset = data.now - Date.now();
        tick(data.now);
        set(data);
        next = Math.min(data.now + 30000, nextBoundary(data.now));
        if (force || data.now >= archive || archiveMonth !== data.current) {
          const [a, h] = await Promise.allSettled([
            read("worldHonours"),
            read("hallRead", { tab: "history" }),
          ]);
          if (!alive) return;
          awards(
            a.status === "fulfilled"
              ? a.value.rows.filter((r: Medal) => r.place <= 3)
              : [],
          );
          cups(h.status === "fulfilled" ? h.value.rows.slice(0, 6) : []);
          warning =
            a.status === "rejected" || h.status === "rejected"
              ? "Some archived results are unavailable."
              : "";
          archive = data.now + (warning ? 30000 : 90000);
          archiveMonth = data.current;
        }
        fail(warning);
      } catch {
        if (alive) {
          set(null);
          fail("Live scores are unavailable. Retrying shortly.");
          next = Date.now() + offset + 15000;
        }
      } finally {
        pending = false;
      }
    }
    const resume = () => void update(true);
    resume();
    const id = setInterval(() => void update(), 1000);
    document.addEventListener("visibilitychange", resume);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [version]);
  return { b, wins, rows, error, now, refresh: () => retry((v) => v + 1) };
}
const local = (t: number) =>
  new Date(t).toLocaleString("en-GB", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
function Schedule({ month, now }: { month: string; now: number }) {
  const [pick, select] = useState(""),
    [filter, change] = useState("All");
  const months = Array.from({ length: 4 }, (_, i) => shift(month, i)),
    m = months.includes(pick) ? pick : month;
  const events = fixtures(m, now).filter(
    (e) =>
      filter === "All" ||
      (filter === "World" ? e.kind !== "Weekly" : e.kind === "Weekly"),
  );
  return (
    <section className="hubPanel" id="calendar">
      <small>Your local time</small>
      <h2>Competition calendar</h2>
      <div className="hubFilters">
        <label>
          Month
          <select value={m} onChange={(e) => select(e.target.value)}>
            {months.map((x) => (
              <option value={x} key={x}>
                {monthName(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Competition
          <select value={filter} onChange={(e) => change(e.target.value)}>
            {["All", "Weekly", "World"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      {events.map((e) => (
        <article className="hubEvent" key={e.kind + e.start}>
          <div>
            <small>
              {now >= e.start ? "Open now" : e.kind + " · Upcoming"}
            </small>
            <h3>
              {now >= e.start ? <a href={e.href}>{e.title} ↗</a> : e.title}
            </h3>
            <div>{e.detail}</div>
            <p>
              {local(e.start)} – {local(e.end)}
            </p>
          </div>
          <div>
            <b role="timer">
              {now >= e.start ? "Ends" : "Starts"} in{" "}
              {countdown((now >= e.start ? e.end : e.start) - now)}
            </b>
            <a
              download={"WebGameArena-" + e.kind + "-" + e.start + ".ics"}
              href={
                "data:text/calendar;charset=utf-8," +
                encodeURIComponent(calendarFile(e, now))
              }
              aria-label={"Add " + e.title + " to calendar"}
            >
              ＋ Add to calendar
            </a>
          </div>
        </article>
      ))}
      {!events.length && <p>No upcoming events match this filter.</p>}
    </section>
  );
}
function Races({ b, final }: { b: Board; final: boolean }) {
  const list = races(b, final);
  return (
    <section className="hubPanel">
      <small>{final ? "Grand Finale" : "Season standings · Top 25"}</small>
      <h2>Featured rivalries</h2>
      {list.length ? (
        list.map(({ a, b: other, gap, label }) => (
          <article className="hubRace" key={a.rank}>
            <small>{label}</small>
            <div>
              {[a, other].map((p) => (
                <div key={p.rank}>
                  <span>#{p.rank}</span>
                  <h3>{p.alias}</h3>
                  <b>{fmt(p.value)} pts</b>
                  <div
                    className="hubBar"
                    style={{ width: (100 * p.value) / a.value + "%" }}
                  />
                </div>
              ))}
            </div>
            <p>
              {gap
                ? fmt(gap) + " points apart"
                : "Level on points · Official order shown"}
            </p>
          </article>
        ))
      ) : (
        <p>
          Once two players post {final ? "final scores" : "qualifying totals"},
          you’ll see who’s fighting for the lead and which scores are closest.
        </p>
      )}
      <a href="/world-championships">Full World standings →</a>
    </section>
  );
}
export default function Hub() {
  const { b, wins, rows, error, now, refresh } = useFeed();
  const s = b && calendar(b.current),
    final = !!s && b.now >= s.cut,
    end = s && (final ? s.end : s.cut);
  const leader = final
    ? b.finalists.find((p) => p.final > 0)
    : b?.ladder.find((p) => p.pts > 0);
  const winner = rows.find((p) => p.place === 1);
  return (
    <div className="liveHub">
      <nav aria-label="Championship destinations">
        {[
          ["/arcade-clubs", "Arcade Clubs"],
          ["/world-championships", "World Championships"],
          ["/tournaments", "Weekly tournaments"],
          ["/leagues", "Team leagues"],
          ["/knockouts", "Knockouts"],
          ["/hall-of-fame", "Hall of Fame"],
        ].map(([url, label]) => (
          <a href={url} key={url}>
            {label}
          </a>
        ))}
      </nav>
      <header className="hubHero">
        <div>
          <small>
            {s
              ? s.label + " · Spectator view"
              : "WebGameArena · Spectator view"}
          </small>
          <h1>
            Live Championship <em>Hub</em>
          </h1>
          {s && (
            <>
              <p>
                {s.final.game} Grand Finale {final ? "closes" : "opens"} on{" "}
                {local(end)}
              </p>
              <strong role="timer">{countdown(end - now)}</strong>
            </>
          )}
          <div className="hubActions">
            <a className="hubGold" href="#calendar">
              See the schedule ↓
            </a>
            <a href="#ceremony">Trophy ceremony</a>
          </div>
        </div>
        <div className="hubOrb" aria-hidden="true">
          <Crown />
        </div>
      </header>
      <div className="hubStatus">
        <span>
          {b
            ? "Standings checked " +
              local(b.now) +
              " · Updates every 30 seconds while visible"
            : "Connecting to the World standings…"}
        </span>
        <button onClick={refresh}>Refresh results</button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="hubColumns">
        <div>
          {b && <Races b={b} final={final} />}
          <section className="hubPanel">
            <small>From the public boards</small>
            <h2>Championship highlights</h2>
            {leader && (
              <article>
                <small>{final ? "Final leader" : "Season leader"}</small>
                <h3>{leader.alias}</h3>
                <p>
                  {fmt(final ? leader.final : leader.pts)} points ·{" "}
                  {final ? s.final.game : "World qualifying"}
                </p>
              </article>
            )}
            {winner && (
              <article>
                <small>{calendar(winner.season).label} · World champion</small>
                <h3>{winner.alias}</h3>
                <p>
                  {fmt(winner.final)} in {calendar(winner.season).final.game}
                </p>
              </article>
            )}
            {wins.slice(0, 3).map((w) => (
              <article key={w.id}>
                <small>
                  {medals[w.game][0]} · {day(w.won)}
                </small>
                <h3>{w.alias}</h3>
                <p>
                  {result(w)} · {w.size} players
                </p>
              </article>
            ))}
            {!winner && !leader && !wins.length && (
              <p>
                Season leaders, World champions and published knockout wins
                appear here as results come in.
              </p>
            )}
            <a href="/hall-of-fame">Explore the Hall of Fame →</a>
          </section>
          <section className="hubPanel">
            <small>Private competitions</small>
            <h2>Have a spectator invite?</h2>
            <p>
              Open your host’s spectator link to watch a room without taking a
              player slot. Private match codes and league standings stay with
              the people invited.
            </p>
            <a href="/rooms">Visit multiplayer rooms →</a>
          </section>
        </div>
        {b && <Schedule month={b.current} now={now} />}
      </div>
      <Stage medals={rows} wins={wins} />
    </div>
  );
}
