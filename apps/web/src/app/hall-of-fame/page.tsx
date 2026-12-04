import Hall from "./Hall";
import "../my-arcade/arcade.css";
import "./hall.css";
import "../world-championships/world.css";
export const metadata = {
  title: "Tournament Hall of Fame | WebGameArena",
  description:
    "Explore all-time Knockout Cup champions, collect your game trophies and share a championship certificate.",
};
export default function Page() {
  return <Hall />;
}
