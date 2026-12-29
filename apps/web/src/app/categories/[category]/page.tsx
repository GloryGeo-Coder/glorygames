import { gamePagePath } from "@/lib/gamePaths";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GameThumb } from "@/components/GameThumb";
import { CatalogueCard } from "@/components/CatalogueCard";

export const dynamic = "force-static";

const SITE_URL = "https://webgamearena.com";

type CuratedGame = { slug: string; title: string; whyPlay: string };
type Hub = {
  title: string;
  heading: string;
  description: string;
  introduction: string[];
  skillsTitle: string;
  skills: string[];
  chooseTitle: string;
  choose: string[];
  faqs: { q: string; a: string }[];
  games: CuratedGame[];
};

const HUBS: Record<string, Hub> = {
  educational: {
    title: "Educational Games",
    heading: "Learn by playing",
    description: "Explore interactive science, maths, geography, recycling and cybersecurity games on WebGameArena, with complete guides for each title.",
    introduction: [
      "Can a stronger push make a delivery worse? In Physics Force Lab, the medical trolley has to stop inside a marked bay. Try a gentle push first, then change one setting and compare the distances.",
      "For a different kind of test, visit the Grade 4 storeroom in Science Lab Dash. Move water and a wood block between the same two containers. Which sample changes shape, and which keeps its own?"
    ],
    skillsTitle: "Learning themes across the collection",
    skills: [
      "Geography and spatial thinking: locate places, interpret map pins, work with routes and recognise coordinates.",
      "Science and investigation: connect observations with ideas about forces, energy, experiments and evidence.",
      "Mathematics and language: practise problem solving, arithmetic, fractions and accurate responses under time pressure.",
      "Sustainability: recognise materials and explore why correct sorting matters in recycling systems.",
      "Digital safety: investigate a fictional cybersecurity case using a simulated environment and responsible defensive reasoning."
    ],
    chooseTitle: "Find an educational game that fits your interests",
    choose: [
      "For places, countries and map reading, begin with Map Master Africa. Its explorer missions introduce coordinates, routes and location choices.",
      "Explore selected Grades 4–10 topics through Physics Force Lab’s physics investigations and Science Lab Dash’s 35-mission chemistry adventure, with saved evidence and untimed learning.",
      "For a practical environmental challenge, Recycle Rush focuses on sorting and contamination, while Climate Rescue Quest uses an arcade journey through environmental themes.",
      "For a different kind of problem solving, Math Sprint Arena explores mathematics gates and Cyber Shield Academy uses a fictional terminal investigation."
    ],
    faqs: [
      {q: "Do these games replace lessons or textbooks?", a: "No. They are interactive introductions and practice activities. Use them alongside teaching, reading and reliable learning resources."},
      {q: "Which game helps with map-reading skills?", a: "Map Master Africa includes location selection, routes, geographic questions and coordinate challenges."},
      {q: "Can these games run on phones?", a: "The games are made for browsers and many have touch controls. Check each game's own guide for the specific input method and screen requirements."}
    ],
    games: [
      {slug:"planet-builders",title:"Planet Builders",whyPlay:"Can one solar array power the pump? Adjust its tilt in 20° steps and find the first reading above 80 W."},
      {slug:"safari-tycoon",title:"Safari Tycoon",whyPlay:"The elephants need a clear crossing. Compare a free road closure with a 900-coin detour before buying the viewing hide."},
      {slug:"map-master-africa",title:"Map Master Africa: World Explorer",whyPlay:"Choose pins, trace routes and work through African geography missions."},
      {slug:"physics-force-lab",title:"Physics Force Lab",whyPlay:"Explore force, motion, circuits and other physics concepts through missions."},
      {slug:"science-lab-dash",title:"Science Lab Dash",whyPlay:"Restore an academy through 35 chemistry missions and 105 investigations for Grades 4–10, plus the original 20-mission dash."},
      {slug:"recycle-rush",title:"Recycle Rush",whyPlay:"Practise waste sorting and contamination prevention across community scenarios."},
      {slug:"climate-rescue-quest",title:"Climate Rescue Quest",whyPlay:"Travel through environmental stages inspired by energy, water and nature."},
      {slug:"math-sprint-arena",title:"Math Sprint Arena",whyPlay:"Solve arithmetic, fractions, geometry and algebra challenges in a neon arena."},
      {slug:"cyber-shield-academy",title:"Cyber Shield Academy",whyPlay:"Solve a safe simulated defensive cybersecurity investigation."}
    ]
  },
  adventure: {
    title: "Adventure Games",
    heading: "Explore stories, worlds and challenges",
    description: "Discover township quests, jungle ruins, floating fantasy islands and guardian missions in WebGameArena's browser adventure games.",
    introduction: [
      "In Kasi Quest, Lebo needs 18 coins, four kasi items and five defeated foes on Warm-Up Rooftops before facing Spaza Guard. If the gate stays shut, check the counters before doubling back.",
      "Jacaranda Run in Kasi Quest 2 has a different rule. Leave the high coins for later, clear the three bots below and land on the numbered gold pads in the order shown. Walking under a pad won’t play its note."
    ],
    skillsTitle: "What makes these adventures different?",
    skills: [
      "Exploration: look beyond the shortest route to discover coins, keys, relics and mission opportunities.",
      "Platforming: learn jump distances, hazards and moving-platform rhythms.",
      "Story and characters: follow mission guidance and discover why the next area matters.",
      "Combat: respond to enemies and guardians after observing their patterns.",
      "Progression: revisit earlier areas or improve your preparation for more demanding stages."
    ],
    chooseTitle: "Choose your kind of adventure",
    choose: [
      "In Kasi Quest, explore Warm-Up Rooftops for coins and kasi items before facing Spaza Guard.",
      "Kasi Quest 2 starts a separate journey in Orlando East. Clear three bots on Jacaranda Run, then follow the glowing pads in order to open the first flag.",
      "City Quest: Rise of the Guardian adds rooftops, taxi ranks, neighbourhood missions, energy attacks and a wider city journey.",
      "Temple of the Sun rewards explorers who enjoy jungle hazards, keys, Sun Relics, locked gates and guardian encounters.",
      "Sky Temple offers floating fantasy worlds, relics, flight abilities and large guardian battles."
    ],
    faqs: [
      {q:"Where should I start if I like platform games?",a:"Kasi Quest and Temple of the Sun are good starting points if you enjoy movement, jumps and collectibles."},
      {q:"Do these adventures have missions?",a:"Yes. Mission objectives, stage progression or story encounters give each game direction; consult the individual guide for details."},
      {q:"Can I play without downloading anything?",a:"These are browser games. Open the game page and start when the game finishes loading."}
    ],
    games:[
      {slug:"kasi-quest",title:"Kasi Quest",whyPlay:"Meet NPCs, complete township quests, collect coins and prepare for bosses."},
      {slug:"kasi-quest-2",title:"Kasi Quest 2: Signal Run",whyPlay:"Carry a musical signal through 40 missions across eight townships, from Orlando East to Langa."},
      {slug:"city-quest-rise-of-the-guardian",title:"City Quest: Rise of the Guardian",whyPlay:"Explore rooftops, markets and taxi ranks as a Guardian with missions and powers."},
      {slug:"lost-jungle-3d-temple-of-the-sun",title:"Lost Jungle: Temple of the Sun",whyPlay:"Find Sun Relics, solve temple puzzles and confront jungle guardians."},
      {slug:"sky-temple-3d-rise-of-the-relic-master",title:"Sky Temple: Rise of the Relic Master",whyPlay:"Explore floating islands, unlock abilities and face powerful guardians."}
    ]
  },
  racing: {
    title: "Racing Games",
    heading: "Find your rhythm on the road",
    description: "Play arcade racing, traffic-dodging and futuristic hover runner games. Discover controls, boosts and smart driving strategies.",
    introduction: [
      "Race Kai in Harbour Duel and aim for the gold gates to charge Boost. On Frostline Pass, let the car coast over ice to build charge for the duel with Mara. Try both courses and compare the sector where you lose ground.",
      "For a longer race, take a garage car through the checkpoints in High Speed Racer. Prefer a route you can jump through? Collect 12 gold orbs in Skyline Warmup to unlock Metro Surge in Neon Hover Runner."
    ],
    skillsTitle: "Core racing skills",
    skills: [
      "Look ahead: consider the space beyond the nearest vehicle or barrier before moving.",
      "Steer deliberately: unnecessary lane changes can make the next hazard harder to avoid.",
      "Time boosts: use nitro or energy boosts on clear routes rather than just before obstacles.",
      "Learn from each attempt: watch where a run became difficult and adjust your approach.",
      "Understand the mode: checkpoints, lap completion and endless score runs reward different choices."
    ],
    chooseTitle: "Which racer should you play?",
    choose: [
      "Choose High Speed Racer: City of Legends for a longer campaign with AI rivals, a garage, unlockable cars, checkpoints and laps.",
      "Choose Swipe Racer for a duel against Kai at the harbour or Mara in the mountains.",
      "Choose Neon Hover Runner if you prefer a futuristic challenge with jumping, shields, magnets and energy pickups."
    ],
    faqs:[
      {q:"Which game has cars to unlock?",a:"High Speed Racer: City of Legends includes a garage, unlockable vehicles and upgrade systems."},
      {q:"Which racer uses touch swipes?",a:"Swipe Racer is built around swipe or drag steering; High Speed Racer: City of Legends also provides mobile lane controls."},
      {q:"When should I use nitro?",a:"Aim to boost during a clear section after checking for the next vehicle or hazard. The exact controls are shown in each game's guide."}
    ],
    games:[
      {slug:"high-spead-racer",title:"High Speed Racer: City of Legends",whyPlay:"Race rivals through a campaign using checkpoints, nitro and garage upgrades."},
      {slug:"swipe-racer",title:"Swipe Racer",whyPlay:"Race the same course twice and compare your sector times to find the bend that cost you the lead."},
      {slug:"neon-hover-runner",title:"Neon Hover Runner",whyPlay:"Steer, jump and boost through a glowing futuristic obstacle track."}
    ]
  },
  arcade:{
    title:"Arcade Games",
    heading:"Small controls, big challenges",
    description:"Reach Moonlit Lagoon in Bubble Pop Arena, practise paddle angles in Brick Blaster and line up combos in Fruit Slice.",
    introduction: [
      "In Brick Blaster, watch where the ball will land after its next bounce. Try meeting it with the middle of the paddle, then with the edge. Which return gets behind the last row of bricks?",
      "Fruit Slice rewards a different kind of timing. Wait for two fruit to line up before swiping. If a bomb drifts between them, take the nearer fruit with a short stroke and let the other one go."
    ],
    skillsTitle:"Ways to improve an arcade run",
    skills:[
      "In Coral Kingdom, start close to a group of safe bubbles. Lift your finger before crossing a red bomb and start a new drag on the other side.",
      "Look for the first gap beside the bricks. A return through that gap can keep scoring while you reposition the paddle.",
      "In First Slice, watch where the fruit will meet on the way down. A shorter swipe can still cut both pieces."
    ],
    chooseTitle:"Which arcade challenge suits you?",
    choose:[
      "Try Bubble Pop Arena if you like racing a clock. Moonlit Lagoon opens after 20 safe pops or 25 seconds of play, whichever comes first. Can you get there before the timer does it for you?",
      "Brick Blaster is about paddle positioning, bounce angles and clearing a wall of bricks while keeping the ball alive.",
      "Fruit Slice uses swipe gestures to slice moving targets, chain combinations and avoid bombs as the arena becomes busier."
    ],
    faqs:[
      {q:"Why didn’t the scenery change at 25 seconds?",a:"If you already reached 20 pops, you’re in the second arena. The clock and the pop count offer two ways to reach the same wave."},
      {q:"Which game is designed for touch gestures?",a:"Fruit Slice supports swiping directly through fruit; Brick Blaster supports drag movement for its paddle."},
      {q:"Do I need an account to read the game guides?",a:"No. You can explore the guides and open the browser games directly."}
    ],
    games:[
      {slug:"bubble-pop-arena",title:"Bubble Pop Arena",whyPlay:"Tap single bubbles or drag through a cluster. Pick up extra time and keep your chain clear of bombs."},
      {slug:"brick-blaster",title:"Brick Blaster",whyPlay:"Bounce a ball through bricks, control the paddle and collect power-ups."},
      {slug:"fruit-slice",title:"Fruit Slice",whyPlay:"Cut flying fruit, build combos and avoid bombs with careful swipes."}
    ]
  }
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(HUBS).map(category => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const hub = HUBS[category];
  if (!hub) return { title: "Category not found | WebGameArena", robots: { index: false } };

  const canonical = `/categories/${category}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: `${hub.title} | WebGameArena`,
    description: hub.description,
    alternates: { canonical },
    openGraph: {
      title: `${hub.title} | WebGameArena`,
      description: hub.description,
      url: `${SITE_URL}${canonical}`,
      siteName: "WebGameArena",
      type: "website",
      locale: "en_ZA",
    },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const hub = HUBS[category];
  if (!hub) notFound();

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Games", item: `${SITE_URL}/games` },
      { "@type": "ListItem", position: 3, name: hub.title, item: `${SITE_URL}/categories/${category}` },
    ],
  };
  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: hub.title,
    description: hub.description,
    url: `${SITE_URL}/categories/${category}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: hub.games.map((game, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: game.title,
        url: `${SITE_URL}${gamePagePath(game.slug)}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, collection]) }}
      />
      <div className="container">
        <nav aria-label="Breadcrumb" style={{ marginTop: 20, marginBottom: 12 }}>
          <Link href="/">Home</Link>{" / "}
          <Link href="/games">Games</Link>{" / "}
          <span aria-current="page">{hub.title}</span>
        </nav>
        <header className="heroCard gameDetailPanel">
          <span className="badge">Explore the collection</span>
          <h1 style={{ marginTop: 12 }}>{hub.title}</h1>
          <h2>{hub.heading}</h2>
          {hub.introduction.map((paragraph, i) => (
            <p key={i} style={{ lineHeight: 1.8, color: "rgba(255,255,255,.78)" }}>{paragraph}</p>
          ))}
          {category === "racing" && (
            <details className="racePractice">
              <summary>Three practice runs · Pick a skill</summary>
              <p><Link href="/play/swipe-racer">Swipe Racer · Corner exits</Link> — Race Harbour Duel twice. Use Boost before a bend on the first run and just after it on the second. Compare that sector’s time, even if Kai wins both races.</p>
              <p><Link href="/play/high-spead-racer">High Speed Racer · Overtaking</Link> — On First Green, wait until you can see a clear lane beyond the next car. Spend nitro there. A top-three finish advances your career.</p>
              <p><Link href="/play/neon-hover-runner">Neon Hover Runner · Lane changes</Link> — Collect six gold orbs in the centre of Skyline Warmup, then move one lane right for six more. Return to the centre once the counter reaches 12.</p>
            </details>
          )}
          {category === "arcade" && (
            <p>What happens if you pop bubble 20 at second 24? <Link href="/play/bubble-pop-arena#walkthrough">Test the wave change in Bubble Pop Arena</Link> before starting a timed round.</p>
          )}
          {category === "educational" && (
            <p>Try a planning challenge after the experiments. In <Link href="/play/planet-builders#walkthrough">Planet Builders</Link>, find out why a panel tilted to 60° works when the sun is only 30° above the horizon. In <Link href="/play/safari-tycoon#walkthrough">Safari Tycoon</Link>, check whether your crossing plan leaves 380 coins for a leak on day two.</p>
          )}
          {category === "educational" && (
            <nav aria-label="Worked experiments" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link className="pill" href="/play/physics-force-lab#walkthrough">Compare three trolley stops</Link>
              <Link className="pill" href="/play/science-lab-dash#walkthrough">Test water and wood</Link>
            </nav>
          )}
        </header>

        <section className="section" aria-labelledby="category-games-title">
          <div className="sectionTitle">
            <div>
              <h2 id="category-games-title">Games in this collection</h2>
              <p>Open a game to play and read its complete guide.</p>
            </div>
            <Link className="pill" href="/games">Browse the full library →</Link>
          </div>
          <div className="grid">
            {hub.games.map((game) => {
              return (
                <CatalogueCard slug={game.slug} title={game.title} key={game.slug} className="tile" art={
                  <div className="thumb thumbWrap" style={{ position: "relative", overflow: "hidden" }}>
                    <GameThumb slug={game.slug} title={game.title} />
                  </div>}>
                  <div className="tileBody">
                    <h3 className="tileTitle">{game.title}</h3>
                    <p className="tileDesc">{game.whyPlay}</p>
                    <div className="tileActions"><span className="playBtn">Play game →</span></div>
                  </div>
                </CatalogueCard>
              );
            })}
          </div>
        </section>

        <section className="section" aria-labelledby="category-skills">
          <div className="heroCard gameDetailPanel">
            <h2 id="category-skills">{hub.skillsTitle}</h2>
            <ul style={{ lineHeight: 1.8, color: "rgba(255,255,255,.78)" }}>
              {hub.skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </div>
        </section>

        <section className="section" aria-labelledby="category-choose">
          <div className="heroCard gameDetailPanel">
            <h2 id="category-choose">{hub.chooseTitle}</h2>
            {hub.choose.map((paragraph,i) => (
              <p key={i} style={{ lineHeight: 1.8, color: "rgba(255,255,255,.78)" }}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="category-faq">
          <div className="heroCard gameDetailPanel">
            <h2 id="category-faq">Frequently asked questions</h2>
            {hub.faqs.map((item) => (
              <div key={item.q} style={{ marginTop: 16 }}>
                <h3>{item.q}</h3>
                <p style={{ lineHeight: 1.8, color: "rgba(255,255,255,.78)" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
