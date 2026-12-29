import Link from "next/link";
export const metadata = {title:"Game Updates | WebGameArena",description:"See what changed in the games and try the updated features.",alternates:{canonical:"/game-updates"}};
export default function Updates(){
  return <article className="container section board"><h1>Game updates</h1>
    <section className="heroCard"><time dateTime="2026-12-28">28 December 2026</time><h2>Try a scoring decision before playing a round</h2>
      <p>In <Link href="/play/bubble-pop-arena#walkthrough">Bubble Pop Arena</Link>, set the counters to 19 pops and 24 seconds. Move one slider, then the other. Which move takes you to Moonlit Lagoon? Swap the order and compare.</p>
      <p>Ready to compare scores? The <Link href="/leaderboard">global leaderboard</Link> ranks points across games. For a fairer comparison, open <Link href="/tournaments">this week’s tournament</Link> and start your run there. A practice round from a guide won’t count towards the cup.</p>
    </section>
    <section className="heroCard"><time dateTime="2026-12-21">21 December 2026</time><h2>Planet Builders takes the rover from Helios Valley to Ember Isles</h2>
      <p>Start with a rover and a 42 W solar array in Helios Valley. Turn the panel three times to reach 84 W before connecting the pump. In later chapters, the same planning pays off in the air. A flight from Pine to Falls costs one charge, but getting back costs three.</p>
      <Link href="/play/planet-builders#walkthrough">See the First Light power plan</Link></section>
    <section className="heroCard"><time dateTime="2026-12-18">18 December 2026</time><h2>Safari Tycoon opens the reserve at Quiet Crossing</h2>
      <p>The elephant family needs a clear road. A detour costs 900 of your 2,200 coins. After paying 1,200 for the viewing hide, you’ll have 100 left. Close the road for free instead and you’ll have 1,000. The detour earns an extra 140 each day. Over three days that recovers 420 of the 900 you spent. Which plan leaves enough for the 380-coin leak repair on day two?</p>
      <p><Link href="/play/safari-tycoon#walkthrough">Compare the crossing plans</Link> · <Link href="/game-saves">Find your saved reserve</Link></p></section>
    <section className="heroCard"><time dateTime="2026-12-12">12 December 2026</time><h2>Orlando East opens the eight-township tour</h2>
      <p>Kasi Quest 2 starts above the gardens on Jacaranda Run. Clear the street, play the three gold pads and cross the first flag to find the dancers. The walkthrough follows one run from the first roller to the saved result.</p>
      <Link href="/play/kasi-quest-2#walkthrough">Open the first-flag walkthrough</Link></section>
    <section className="heroCard"><time dateTime="2026-12-01">1 December 2026</time><h2>Follow the gold trail into Metro Surge</h2>
      <p>Skyline Warmup now opens with gold orbs in short lines. Start in the middle and follow the trail sideways to collect 12 before the distance bar fills. When you reach Metro Surge, you can leave at the briefing and resume at that district’s entrance.</p>
      <Link href="/play/neon-hover-runner">Ride Skyline Warmup</Link></section>
    <section className="heroCard"><time dateTime="2026-12-01">1 December 2026</time><h2>Two arcade records you can take home</h2>
      <p>In Stack Tower, landing floor ten opens Cloud Gardens and earns the Sunset style. You can close the tab right then and use Sunset on your next tower. In Bubble Pop Arena, even a red bomb in Cosmic Drift leaves your highest score intact.</p>
      <img className="updateShot" loading="lazy" src="/images/editorial/stack-cloud-gardens.webp" alt="Stack Tower entering Cloud Gardens with ten floors, a ten-drop combo and a best height of ten" width={1100} height={720}/>
      <p><Link href="/play/stack-tower">Build to Cloud Gardens</Link> · <Link href="/play/bubble-pop-arena">Chase a bubble record</Link></p></section>
    <section className="heroCard"><time dateTime="2026-11-23">23 November 2026</time><h2>Recycle Rush sorting is easier to read</h2>
      <p>In Story mode, Circuit now leaves room for the selected item's label. Arcade sorting instructions have a solid backdrop, and lifting a second finger keeps your first drag active.</p>
      <img className="updateShot" src="/images/editorial/recycle-arcade.jpg" alt="Recycle Rush Arcade with the sorting instruction above the play area" width={1440} height={900}/>
      <Link href="/play/recycle-rush">Try a sorting round</Link></section>
    <section className="heroCard"><time dateTime="2026-11-21">21 November 2026</time><h2>Leaderboards and game chat are back</h2>
      <p>Browse past scores on the leaderboard. Each supported game page has its own chat for tips and questions.</p><Link href="/leaderboard">Browse the leaderboard</Link></section>
    <p><Link href="/game-saves">See what each game saves</Link> · <Link href="/community">Join the community discussion</Link></p></article>;
}
