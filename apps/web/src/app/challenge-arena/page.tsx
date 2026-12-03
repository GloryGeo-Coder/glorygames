import Arena from "./Arena";
import "../my-arcade/arcade.css";
import "../my-arcade/friends.css";
import "./arena.css";
export const metadata = {
  title: "Challenge Arena | WebGameArena",
  description:
    "Challenge a friend, track your head-to-head record and share a match card.",
  robots: { index: false, follow: true },
};
export default function Page() {
  return <Arena />;
}
