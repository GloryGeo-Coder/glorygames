import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { GameThumb } from "@/components/GameThumb";
import { GAME_START_BUTTONS } from "../../public/games/_shared/friend-match.mjs";
import styles from "./GameLaunch.module.css";

export default function GameLaunch({ slug, title }: { slug: string; title: string }) {
  return (
    <section className={styles.launch} aria-label={`Launch ${title}`}>
      <div className={styles.art}><GameThumb slug={slug} title={title} /></div>
      <div className={styles.content}>
        <p className={styles.label}>READY TO PLAY</p>
        <h1>{title}</h1>
        <a className={styles.play} data-arcade-launch={slug} href={gameLaunchPath(slug)} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">▶</span> Play Game
          <span className={styles.srOnly}> — opens in a new tab</span>
        </a>
        {Object.hasOwn(GAME_START_BUTTONS,slug) && <a className={styles.challenge} href={"/my-arcade#challenge="+slug}>Challenge a friend</a>}
        <p className={styles.note}>Opens in a dedicated game tab. Use Enter Fullscreen in the game menu where your browser supports it.</p>
        <p className={styles.note}>Keep this page open for instructions, scores and game chat. Use a nickname and keep personal details out of public messages.</p>
      </div>
    </section>
  );
}
