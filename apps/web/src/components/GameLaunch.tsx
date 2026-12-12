import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { GameThumb } from "@/components/GameThumb";
import { GAME_START_BUTTONS } from "../../public/games/_shared/friend-match.mjs";
import styles from "./GameLaunch.module.css";
import LaunchBrief from "./LaunchBrief";
import type { GameEditorial } from "@/content/gameEditorials";

export default function GameLaunch({ slug, title, opening }: { slug: string; title: string; opening?: GameEditorial["opening"] }) {
  return (
    <section className={styles.launch} aria-label={`Launch ${title}`}>
      <div className={styles.art}><GameThumb slug={slug} title={title} /></div>
      <div className={styles.content}>
        <h1>{title}</h1>
        {opening && <LaunchBrief slug={slug} opening={opening} />}
        <a className={styles.play} data-arcade-launch={slug} href={gameLaunchPath(slug)} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">▶</span> Play Game
          <span className={styles.srOnly}> — opens in a new tab</span>
        </a>
        {Object.hasOwn(GAME_START_BUTTONS,slug) && <a className={styles.challenge} href={"/my-arcade#challenge="+slug}>Challenge a friend</a>}
        <p className={styles.note}>Play opens in a new tab. Return here for the guide, scores and chat. Keep personal details out of public messages.</p>
      </div>
    </section>
  );
}
