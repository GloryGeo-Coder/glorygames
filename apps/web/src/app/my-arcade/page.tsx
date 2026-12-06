import type { Metadata } from "next";
import { fallbackGames } from "@/lib/fallbackGames";
import MyArcade from "./MyArcade";
import "./arcade.css";
import "./cup.css";
import "./rewards.css";
import "./profile.css";
import "./season.css";
import "./friends.css";
import "./dashboard.css";
import "./progression.css";

export const metadata: Metadata = {
  title: "My Arcade | WebGameArena",
  description: "Customise your player profile, showcase achievements, share a player card and return to saved games on this device.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <MyArcade titles={Object.fromEntries(fallbackGames.map(g => [g.slug, g.title]))} />;
}
