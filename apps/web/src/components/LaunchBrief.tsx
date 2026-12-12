import type { GameEditorial } from "@/content/gameEditorials";
import styles from "./GameLaunch.module.css";

export default function LaunchBrief({ slug, opening }: { slug: string; opening: GameEditorial["opening"] }) {
  const walkthrough = slug === "kasi-quest-2" || slug === "science-lab-dash";
  return <div className={styles.brief}>
    <p>{opening.objective}</p>
    <p>{opening.tip}</p>
    <a href={walkthrough ? "#walkthrough" : "#guide-" + slug}>
      {walkthrough ? "See the illustrated walkthrough" : "Controls and save details"}
    </a>
  </div>;
}
