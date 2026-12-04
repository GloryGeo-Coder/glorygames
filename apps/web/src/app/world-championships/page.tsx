import World from "./World";
import "../my-arcade/arcade.css";
import "./world.css";
export const metadata = {
  title: "Seasonal World Championships | WebGameArena",
  description:
    "Play three monthly qualifiers, represent your league and race for a place in the eight-player Grand Finale.",
  alternates: { canonical: "/world-championships" },
};
export default function Page() {
  return <World />;
}
