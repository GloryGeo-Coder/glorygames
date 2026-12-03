import Rooms from "./Rooms";
import "../my-arcade/arcade.css";
import "./rooms.css";
export const metadata = {
  title: "Multiplayer Rooms | WebGameArena",
  description:
    "Invite friends with a room code and race for the highest score in five minutes.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Rooms />;
}
