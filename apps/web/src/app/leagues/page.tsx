import Leagues from "./Leagues";
import "../my-arcade/arcade.css";
import "../rooms/rooms.css";
import "./leagues.css";
export const metadata = {
  title: "Multiplayer Leagues | WebGameArena",
  description:
    "Create a private arcade league, play team matches, follow season standings and collect trophies.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Leagues />;
}
