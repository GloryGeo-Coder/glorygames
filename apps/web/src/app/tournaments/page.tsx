import Tournament from "./Tournament";
import { editionAt } from "../../../public/games/_shared/tournament.mjs";
import "../my-arcade/arcade.css";
import "./tournaments.css";
export const metadata = {
  title: "Weekly Tournaments | WebGameArena",
  description:
    "Play the weekly game, compete for a place on the podium and collect tournament trophies.",
  alternates: { canonical: "/tournaments" },
};
export default async function Page({searchParams}: {searchParams: Promise<{week?: string}>}) {
  const current = Math.max(1, editionAt(Date.now()));
  const requested = Number((await searchParams).week);
  const week = Number.isSafeInteger(requested) && requested >= 1 && requested <= current ? requested : current;
  return <Tournament initialWeek={week} />;
}
