import Link from "next/link";
export const metadata = {title:"Game Updates | WebGameArena",description:"See what changed in the games and try the updated features.",alternates:{canonical:"/game-updates"}};
export default function Updates(){
  return <article className="container section board"><h1>Game updates</h1>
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
