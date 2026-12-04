import Hub from "./Hub";
import "./hub.css";
export const metadata = {
  title: "Live Championship Hub | WebGameArena",
  description:
    "Follow World qualification, weekly cups and the Grand Finale. Watch the closest races and replay trophy presentations.",
  alternates: { canonical: "/championship-hub" },
};
export default function Page() {
  return <Hub />;
}
