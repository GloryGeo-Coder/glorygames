import { GameThumb } from "@/components/GameThumb";
import { SKY_TEMPLE } from "@/lib/skyTempleLaunch";
import styles from "./SkyTempleLaunch.module.css";
import LaunchBrief from "./LaunchBrief";
import type { GameEditorial } from "@/content/gameEditorials";

export default function SkyTempleLaunch({opening}: {opening?: GameEditorial["opening"]}) {
  return (
    <section className={styles.launch} aria-label="Launch Sky Temple 3D">
      <div className={styles.art}>
        <GameThumb slug={SKY_TEMPLE.slug} title={SKY_TEMPLE.title} />
      </div>
      <div className={styles.content}>
        <p className={styles.chapter}>FOUR WORLDS · FOUR GUARDIANS</p>
        <h1>{SKY_TEMPLE.title}</h1>
        {opening && <LaunchBrief slug={SKY_TEMPLE.slug} opening={opening} />}
        <a className={styles.play} data-arcade-launch={SKY_TEMPLE.slug} href={SKY_TEMPLE.href} target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">▶</span> Play Game
          <span className={styles.srOnly}> — opens in a new tab</span>
        </a>
        <p className={styles.note}>Opens in a new tab with the full window for your adventure. Your progress, audio settings and scores stay on this device.</p>
      </div>
    </section>
  );
}
