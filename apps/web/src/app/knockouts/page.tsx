import Knockouts from "./Knockouts";
import "../my-arcade/arcade.css";
import "../rooms/rooms.css";
import "./knockouts.css";
export const metadata = {
  title: "Knockout tournaments | WebGameArena",
  description:
    "Draw a private bracket, play head-to-head arcade matches and cheer friends through the championship final.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Knockouts />;
}
