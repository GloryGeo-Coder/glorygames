"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Favourite, useArcade } from "@/components/GuestArcade";
import { GameThumb } from "@/components/GameThumb";
import { ResumeList, useResumeCards } from "@/components/ResumeCards";
import { gamePagePath } from "@/lib/gamePaths";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { WeeklyCup } from "./WeeklyCup";
import { BadgeCollection } from "./BadgeCollection";
import { suggest } from "@/lib/myArcade";

import { FriendChallenges } from "./FriendChallenges";
import { Championship } from "./Championship";
import { PlayerProfile } from "./PlayerProfile";
import { stamps, useRewards } from "./useRewards";
import { Identity, StreakPanel, Cabinet } from "./Rewards";

export default function MyArcade({ titles }: { titles: Record<string, string> }) {
  const { library, ready, change } = useArcade();
  const { favourites, recent, remember } = library;
  const cards = useResumeCards();
  const {state,choose,message,saveProfile}=useRewards();
  const loaded=ready && !!state;
  useEffect(()=>{
    if(loaded && ["#friends","#season-rounds","#championship","#season-history","#profile","#weekly-cup","#avatars","#cabinet","#passport","#saves","#recent","#picks","#favourites"].includes(location.hash)){
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  },[loaded]);
  const earned=state?.earned ?? [];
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
      {state && <Identity state={state}/>}
      <p>Pick up a saved game, earn stamps and unlock new characters.</p>
      <Link className="cta" href="/games">Find a game →</Link>
    </header>
    {!ready || !state ? <p role="status">Opening your arcade…</p> : <>
      <nav aria-label="My Arcade sections" className="maNav">
        <a href="#profile">Player profile</a>
        <a href="#friends">Challenge a friend</a>
        <a href="/challenge-arena">Challenge Arena</a>
        <a href="/tournaments">Weekly tournaments</a>
        <a href="/rooms">Multiplayer rooms</a>
        <a href="/world-championships">World Championships</a><a href="/arcade-clubs">Arcade Clubs</a><a href="/championship-hub">Live Championship Hub</a><a href="/hall-of-fame#mine">My knockout trophies</a><a href="/knockouts">Knockout tournaments</a><a href="/leagues">Team leagues</a>
        <a href="#saves">Saves <b>{cards.length}</b></a>
        <a href="#championship">Championship <b>{state.season.now.done.length}/24</b></a>
        <a href="#weekly-cup">Weekly Cup</a>
        <a href="#cabinet">Trophy cabinet</a>
        <a href="#avatars">Avatars</a>
        <a href="#favourites">Favourites <b>{favourites.length}</b></a>
        <a href="#recent">Recent <b>{recent.length}</b></a>
        <a href="#passport">Stamps <b>{earned.length}/{stamps.length}</b></a>
        <a href="#picks">For you</a>
      </nav>
      <div id="saves">{cards.length ? <ResumeList cards={cards} /> :
        <section><h2>Saved progress</h2><p>Continue cards appear when one of eight supported games has a return point in this browser. Other games keep progress inside the game.</p>
        <Link href="/game-saves">How saves work →</Link></section>}</div>
      <PlayerProfile state={state} save={saveProfile}/>
      <FriendChallenges state={state}/>
      <StreakPanel state={state}/>
      <WeeklyCup state={state}/>
      <Championship state={state}/>
      <Cabinet state={state} choose={choose} message={message}/>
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
        <BadgeCollection stamps={stamps} earned={earned} />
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
