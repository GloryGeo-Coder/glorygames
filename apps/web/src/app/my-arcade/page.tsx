import type { Metadata } from "next";
import { fallbackGames } from "@/lib/fallbackGames";
import MyArcade from "./MyArcade";
import "./arcade.css";
import "./cup.css";
import "./rewards.css";

export const metadata: Metadata = {
  title: "My Arcade | WebGameArena",
  description: "Return to saved games, collect passport stamps and find your next game on this device.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <MyArcade titles={Object.fromEntries(fallbackGames.map(g => [g.slug, g.title]))} />;
}
