"use client";

import { useEffect, useState } from "react";
import { GameThumb } from "@/components/GameThumb";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { gamePagePath } from "@/lib/gamePaths";
import { DAY_MS } from "@/lib/dailyFeaturedGame";
import { ShareBadge } from "./BadgeCollection";
import type { Badge } from "./badgeCard";

type Edition = { start: number; name: string; games: Badge[] };
type Progress = Edition & { done: string[] };
const passport = require("../../../public/games/_shared/arcade-passport.js") as {
  prefix: string;
  edition(day: number): Edition;
  weeklyCup(day: number): Progress;
  rememberCup(cup: Progress): boolean;
  trophyShelf(day: number): Edition[];
};
const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
function dates(start: number) {
  return format.format(start * DAY_MS) + " – " + format.format((start + 6) * DAY_MS);
}
function trophy(cup: Edition): Badge {
  return { slug: "arcade-cup-" + cup.start, name: cup.name, game: dates(cup.start), goal: "", icon: "🏆", cup: cup.games };
}

export function WeeklyCup() {
  const [state, setState] = useState<{ cup: Progress; shelf: Edition[]; saved: boolean }>();
  const [share, setShare] = useState<Badge>();
  useEffect(() => {
    let timer: number;
    function refresh() {
      const day = Math.floor(Date.now() / DAY_MS);
      try {
        const cup = passport.weeklyCup(day);
        // Also recognise qualifying goals already earned this week before the update.
        passport.rememberCup(cup);
        setState({ cup, shelf: passport.trophyShelf(day), saved: true });
      } catch {
        setState({ cup: { ...passport.edition(day), done: [] }, shelf: [], saved: false });
      }
      clearTimeout(timer);
      timer = window.setTimeout(refresh, Math.max(100, (day + 1) * DAY_MS - Date.now() + 50));
    }
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key.startsWith(passport.prefix)) refresh();
    }
    refresh();
    if (location.hash === "#weekly-cup") document.getElementById("weekly-cup")?.scrollIntoView();
    window.addEventListener("storage", onStorage);
    window.addEventListener("wga:passport", refresh);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("wga:passport", refresh);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  if (!state) return <section id="weekly-cup" aria-busy="true">Opening this week’s cup…</section>;
  const { cup, shelf, saved } = state;
  const won = cup.done.length === 3;
  const past = shelf.filter(c => c.start < cup.start);
  return <section id="weekly-cup" aria-labelledby="cup-name" data-won={won}>
    <div className="cupTop">
      <div>
        <div className="maKicker">Weekly Arcade Cup</div>
        <h2 id="cup-name">{cup.name}</h2>
        <small>{dates(cup.start)} · New games every Monday at 00:00 UTC</small>
      </div>
      <div className="cupMedal" aria-hidden="true">
        <svg viewBox="0 0 128 118" width="116" height="108" fill="none">
          <path d="M37 27H13q0 38 34 39m44-39h24q0 38-34 39M64 71v22M47 96h34m-42 10h50" stroke="#ffd362" strokeWidth="7" strokeLinecap="round"/>
          <path d="M32 17h64c0 35-7 62-32 62S32 52 32 17" fill="#eda52e"/>
          <path d="M32 17h54c0 36-9 54-28 58-19-7-26-32-26-58" fill="#ffe18a"/>
          <path d="m64 27 5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="#135749"/>
          <path d="M29 17h70" stroke="#fff3b3" strokeWidth="7" strokeLinecap="round"/>
        </svg>
      </div>
    </div>
    <p>{won ? "Your trophy is on the shelf below. Share it or replay a favourite while you wait for Monday." :
      "Complete all three goals in any order. Already have a badge? Meet its goal again this week to count it towards the cup."}</p>
    {!saved && <p role="status">Browser storage is unavailable. You can play, but cup progress cannot be saved here.</p>}
    <div className="cupProgress" role="status">
      <strong>{won ? "Cup won! All three goals complete." : cup.done.length + " of 3 goals complete"}</strong>
      <span aria-hidden="true">{[0,1,2].map(i => <i key={i} data-lit={i < cup.done.length} />)}</span>
    </div>
    <ul className="cupGames">{cup.games.map((game, i) => {
      const done = cup.done.includes(game.slug);
      return <li key={game.slug} data-complete={done}>
        <div className="cupCover"><GameThumb slug={game.slug} title="" /></div>
        <div className="cupCopy">
          <small>{done ? "✓ Complete" : "Goal " + (i + 1)} · {game.name}</small>
          <h3>{game.game}</h3><p>{game.goal}</p>
          <div className="cupActions">
            <a href={gameLaunchPath(game.slug)} data-arcade-launch={game.slug} target="_blank" rel="noopener noreferrer"
              aria-label={(done ? "Replay " : "Play ") + game.game + " in a new tab"}>{done ? "Replay" : "Play"} ↗</a>
            <a href={gamePagePath(game.slug)} aria-label={game.game + " guide"}>Game guide</a>
          </div>
        </div>
      </li>;
    })}</ul>
    <div className="cupShelf">
      <h3>My trophies · {shelf.length}</h3>
      {won && <button onClick={() => setShare(trophy(cup))}>🏆 Share {cup.name} ↗</button>}
      {past.length > 0 && <details><summary>Previous cups ({past.length})</summary>
        <ul>{past.map(c => <li key={c.start}><strong>{c.name}</strong> · {dates(c.start)}{" "}
          <button aria-label={"Share " + c.name + " " + dates(c.start)} onClick={() => setShare(trophy(c))}>Share ↗</button></li>)}</ul>
      </details>}
      <small>Won cups stay in this browser when the games change. Clearing site data removes them.</small>
    </div>
    {share && shelf.some(c => "arcade-cup-" + c.start === share.slug) &&
      <ShareBadge badge={share} close={() => setShare(undefined)} />}
  </section>;
}
