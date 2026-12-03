"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Favourite, useArcade } from "@/components/GuestArcade";
import { GameThumb } from "@/components/GameThumb";
import { ResumeList, useResumeCards } from "@/components/ResumeCards";
import { gamePagePath } from "@/lib/gamePaths";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { suggest } from "@/lib/myArcade";

const { stamps, readStamp } = require("../../../public/games/_shared/arcade-passport.js") as {
  stamps: { slug: string; name: string; game: string; icon: string; goal: string }[];
  readStamp: (slug: string) => number | null;
};

export default function MyArcade({ titles }: { titles: Record<string, string> }) {
  const { library, ready, change } = useArcade();
  const { favourites, recent, remember } = library;
  const cards = useResumeCards();
  const [earned, setEarned] = useState<string[]>([]);
  useEffect(() => {
    function refresh() {
      try { setEarned(stamps.filter(s => readStamp(s.slug) !== null).map(s => s.slug)); }
      catch { setEarned([]); }
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("wga:passport", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("wga:passport", refresh);
    };
  }, []);
  const picks = suggest(library, [...cards.map(c => c.slug), ...earned]);
  function tile(slug: string, hint: string, play = false) {
    return <li key={slug}>
      <a href={play ? gameLaunchPath(slug) : gamePagePath(slug)} data-arcade-launch={play ? slug : undefined}>
        <span className="maArt"><GameThumb slug={slug} title="" /></span>
        <span className="maCopy"><strong>{titles[slug]}</strong><small>{hint}</small></span>
      </a>
      <Favourite compact slug={slug} title={titles[slug]} />
    </li>;
  }
  return <div className="myArcade">
    <header className="maHero">
      <div className="maKicker">WebGameArena · On this device</div>
      <h1>My Arcade</h1>
      <p>Keep your favourites close, pick up a saved game and fill your arcade passport.</p>
      <Link className="cta" href="/games">Find a game →</Link>
    </header>
    {!ready ? <p role="status">Opening your arcade…</p> : <>
      <nav aria-label="My Arcade sections" className="maNav">
        <a href="#saves">Saves <b>{cards.length}</b></a>
        <a href="#favourites">Favourites <b>{favourites.length}</b></a>
        <a href="#recent">Recent <b>{recent.length}</b></a>
        <a href="#passport">Stamps <b>{earned.length}/{stamps.length}</b></a>
        <a href="#picks">For you</a>
      </nav>
      <div id="saves">{cards.length ? <ResumeList cards={cards} /> :
        <section><h2>Saved progress</h2><p>Continue cards appear here when you have a checkpoint or an unfinished board in Brick Blaster, Sky Temple 3D, Kasi Quest or Word Dash. Other games keep saves inside the game.</p>
        <Link href="/game-saves">How saves work →</Link></section>}</div>
      <section id="favourites"><h2>Favourites</h2>
        {favourites.length ? <ul className="maGrid">{favourites.map(s => tile(s, "Open game guide →"))}</ul> :
          <p>Tap the heart on any <Link href="/games">game card</Link> to keep it here. Tap it again to remove it.</p>}
      </section>
      <section id="recent"><h2>Recently played</h2>
        <div className="maControls">
          <label><input type="checkbox" checked={remember} onChange={() => change({ type: "history" })} /> Remember launches</label>
          {recent.length > 0 && <button onClick={() => change({ type: "clear" })}>Clear recent games</button>}
        </div>
        <p>{remember ? "Your last eight launches appear here. Turning history off clears this list and leaves your saves intact." : "History is off. Your favourites, checkpoints and stamps still work."}</p>
        {recent.length > 0 && <ul className="maGrid">{recent.map(s => tile(s, "Launch again →", true))}</ul>}
      </section>
      <section id="passport"><h2>Achievements</h2>
        <p>Arcade passport · {earned.length} of {stamps.length} stamps earned</p>
        <ul className="maStamps">{stamps.map(s => <li key={s.slug}>
          <Link href={gamePagePath(s.slug)} data-earned={earned.includes(s.slug)}>
            <span className="maSeal" aria-hidden="true">{s.icon}</span>
            <span><small>{earned.includes(s.slug) ? "✓ Earned" : "To unlock"} · {s.game}</small>
            <strong>{s.name}</strong>{s.goal}</span>
          </Link>
        </li>)}</ul>
      </section>
      <section id="picks"><h2>Recommended for you</h2>
        {picks.length ? <><p>{picks[0].seed ? "Picked on this device using your games and progress." : "Start with one of these. Your picks change as you play or add favourites."}</p>
          <ul className="maGrid">{picks.map(p => tile(p.slug, p.seed ? "Try next after " + titles[p.seed] : "Explore game →"))}</ul></>
          : <p>You’ve explored the whole collection. <Link href="/games">Revisit a game →</Link></p>}
      </section>
    </>}
    <aside>Anyone using this browser profile can see this arcade. It stays here when you sign out and won’t follow you to another device. Clearing site data can erase progress. <Link href="/cookies">Storage details</Link></aside>
  </div>;
}
