import Clubs from "./Clubs";
import "./clubs.css";
export const metadata = {
  title: "Arcade Clubs | WebGameArena",
  description:
    "Create a private club, design a team emblem and challenge friends in a weekly arcade championship.",
  alternates: { canonical: "/arcade-clubs" },
};
export default function Page() {
  return <Clubs />;
}
