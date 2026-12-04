import Rooms from "./Rooms";
import "../my-arcade/arcade.css";
import "./rooms.css";
export const metadata = {
  title: "Multiplayer Rooms | WebGameArena",
  description:
    "Invite friends with a room code for a single match or a rotating individual or team championship with live standings and a final podium. Watch as a spectator and cheer with emojis.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Rooms />;
}
