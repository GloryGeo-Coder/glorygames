import type { GameEditorial } from "@/content/gameEditorials";
import styles from "./GameLaunch.module.css";

export default function LaunchBrief({ slug, opening }: { slug: string; opening: GameEditorial["opening"] }) {
  return <div className={styles.brief}>
    <p>{opening.objective}</p>
    <p>{opening.tip}</p>
    <a href="#walkthrough">See the illustrated walkthrough</a>
    <a href={`#guide-${slug}`}>Controls and save details</a>
  </div>;
}
