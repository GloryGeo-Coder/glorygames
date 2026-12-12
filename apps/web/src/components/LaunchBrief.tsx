import type { GameEditorial } from "@/content/gameEditorials";
import styles from "./GameLaunch.module.css";

export default function LaunchBrief({ slug, opening }: { slug: string; opening: GameEditorial["opening"] }) {
  const walkthrough = ["kasi-quest-2", "science-lab-dash", "map-master-africa", "physics-force-lab"].includes(slug);
  return <div className={styles.brief}>
    <p>{opening.objective}</p>
    <p>{opening.tip}</p>
    <a href={walkthrough ? "#walkthrough" : "#guide-" + slug}>
      {walkthrough ? "See the illustrated walkthrough" : "Controls and save details"}
    </a>
  </div>;
}
