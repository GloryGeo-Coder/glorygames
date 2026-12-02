"use client";

import Link from "next/link";
import { useState } from "react";
import { gamePagePath } from "@/lib/gamePaths";

const worlds = [
  {
    choice: "Explore", title: "Sky Temple 3D", slug: "sky-temple-3d-rise-of-the-relic-master",
    art: "/games/sky-temple-3d-rise-of-the-relic-master/preview3d/assets/SkyGarden_KeyArt.webp",
    mission: "Find the Dawn Relic near the first bridge in the Sky Garden.",
  },
  {
    choice: "Build", title: "Brick Playground 3D", slug: "brick-playground-3d",
    art: "/games/brick-playground-3d/thumb.webp",
    mission: "Build a house brick by brick, then walk through your own front door.",
  },
  {
    choice: "Discover", title: "BioQuest", slug: "bioquest-guardians-of-life",
    art: "/games/bioquest-guardians-of-life/thumb.webp",
    mission: "Join Pip in the garden and scan a flowering protea for your field journal.",
  },
];

export function WelcomeArcade({ gameCount }: { gameCount: number }) {
  const [selected, setSelected] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const world = worlds[selected];

  return (
    <section className="homeWelcome" aria-labelledby="home-welcome-title">
      <div className="container welcomeCabinet" data-world={world.choice} data-motion-paused={motionPaused}>
        <div className="welcomeMarquee">
          <div className="welcomeOrbitPlane" aria-hidden="true"><i /><i /><i /></div>
          <h1 id="home-welcome-title">Play fast, fun and educational games <em>built for your browser.</em></h1>
          <p>Drop into a quick arcade round or settle into a story campaign. Play as a guest, with a guide to the controls and what saves when you return.</p>
          <a href="#game-library">Browse all {gameCount} games <span aria-hidden="true">↓</span></a>
        </div>
        <div className="worldSelector">
          <div className="worldScreen" id="welcome-world">
            <img key={world.art} className="worldArt" src={world.art} alt="" />
            <button className="worldMotion" type="button" onClick={() => setMotionPaused(!motionPaused)}>
              <span aria-hidden="true">{motionPaused ? "▶" : "Ⅱ"}</span>
              {motionPaused ? "Resume motion" : "Pause motion"}
            </button>
            <div className="worldCaption">
              <div aria-live="polite" aria-atomic="true">
                <h2>{world.title}</h2>
                <p>{world.mission}</p>
              </div>
              <Link className="worldPlay" href={gamePagePath(world.slug)} aria-label={`Play ${world.title}`}>
                <span className="worldPlayIcon" aria-hidden="true" /> Play
              </Link>
            </div>
          </div>
          <div className="worldChoices" role="group" aria-label="Choose a game world">
            {worlds.map((item, index) => (
              <button key={item.slug} type="button" aria-pressed={index === selected}
                aria-controls="welcome-world" onClick={() => setSelected(index)}>
                <span className="worldLamp" aria-hidden="true" />{item.choice}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
