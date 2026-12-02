import Link from "next/link";
import { CatalogueCard } from "@/components/CatalogueCard";
import { GameThumb } from "@/components/GameThumb";
import { gamePagePath } from "@/lib/gamePaths";

const paths = {
  book: "M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z M12 6v14",
  pad: "M7 7h10c3 0 4 2 5 9 0 3-2 4-4 2l-2-2H8l-2 2c-2 2-4 1-4-2 1-7 2-9 5-9z M6 11h4 M8 9v4 M16 11h.1 M18 13h.1",
  build: "M3 10l9-5 9 5-9 5z M3 10v7l9 5 9-5v-7 M12 15v7 M8 7l9 5",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M16.5 7.5l-3 6-6 3 3-6z",
  flag: "M5 21V4 M5 5c4-4 9 3 14-1v10c-5 4-10-3-14 1",
  spark: "M12 2l2.4 6.4L21 11l-6.6 2.6L12 20l-2.4-6.4L3 11l6.6-2.6z",
};
type Icon = keyof typeof paths;

function Icon({ name }: { name: Icon }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

const categories: { label: string; href: string; icon: Icon }[] = [
  { label: "Learn new skills", href: "/learning-arcade", icon: "book" },
  { label: "Play & relax", href: "/quick-play", icon: "pad" },
  { label: "Create & build", href: gamePagePath("brick-playground-3d"), icon: "build" },
  { label: "Adventure & explore", href: "/categories/adventure", icon: "compass" },
  { label: "Family game guide", href: "/parents-safety", icon: "flag" },
];

const picks = [
  ["swipe-racer", "Swipe Racer", "Race from harbour roads to icy passes."],
  ["lost-jungle-3d-temple-of-the-sun", "Lost Jungle", "Follow the trail to the first Sun Relic."],
  ["brick-playground-3d", "Brick Playground 3D", "Build a town, one brick at a time."],
  ["fruit-slice", "Fruit Slice", "String together a sunset slicing combo."],
  ["bioquest-guardians-of-life", "BioQuest", "Scan a protea and start your field journal."],
  ["space-dodger", "Space Dodger 3D", "Fly through the Starfall Odyssey."],
];

export function FuturePlay({ playHref, games }: { playHref: string; games: { slug: string }[] }) {
  const available = new Set(games.map(game => game.slug));
  const featured = picks.filter(([slug]) => available.has(slug));
  return <div className="futureOpening">
    <section className="futureHero" aria-labelledby="future-title">
      <div className="futureArt" aria-hidden="true">
        <picture>
        <source media="(max-width: 660px)" srcSet="/future-play/arena-world-mobile.webp" />
        <img src="/future-play/arena-world.webp" alt="" fetchPriority="high" width="1920" height="640" />
        </picture>
        <div className="arenaLight" />
        <div className="arenaFireflies"><i /><i /><i /><i /><i /></div>
      </div>
      <div className="futureCopy futureWidth">
        <div className="futureLabel"><Icon name="spark" /> Future Play</div>
        <h1 id="future-title">Play. Learn. <em>Explore.</em></h1>
        <p>Race a mountain pass, build your own town or hunt for a lost relic. Your next adventure starts in your browser.</p>
        <Link className="futurePlayButton" href={playHref}>Play now <span aria-hidden="true">→</span></Link>
      </div>
      <label className="arenaMotionControl">
        <input type="checkbox" aria-label="Pause banner animation" />
        <span className="arenaMotionIcon" aria-hidden="true" />
        <span className="arenaMotionPause">Pause motion</span>
        <span className="arenaMotionResume">Resume motion</span>
      </label>
      <svg className="futureWave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-60 26 Q120 8 325 27 T700 30 T1060 24 T1500 17 V65 H-60Z" fill="#49efd2" fillOpacity=".28" />
        <path d="M-60 35 Q110 8 300 32 T680 38 T1000 25 T1500 25 V65 H-60Z" fill="#063c35" stroke="#77eac7" strokeWidth="1.8" />
      </svg>
    </section>
    <nav className="futureCategories futureWidth" aria-label="Discover games by interest">{categories.map(c => <Link key={c.href} href={c.href}><Icon name={c.icon} />{c.label}</Link>)}</nav>
    {featured.length > 0 && <section className="futureShelf futureWidth" aria-labelledby="future-featured">
      <div className="futureShelfHeading"><h2 id="future-featured"><Icon name="pad" />Featured games</h2><Link href="/games">Browse all games <span aria-hidden="true">→</span></Link></div>
      <div className="futureCards">{featured.map(([slug,title,tip]) => <CatalogueCard className="futureCard" key={slug} slug={slug} title={title} art={
        <div className="futureThumb"><GameThumb slug={slug} title="" /></div>}>
        <div className="futureCardCopy"><h3>{title}</h3><p>{tip}</p></div>
      </CatalogueCard>)}</div>
    </section>}
  </div>;
}
