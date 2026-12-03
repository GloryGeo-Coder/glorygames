import type { Season } from "./useRewards";
import type { Style } from "./profile";

const palettes = [
  ["#fff2a0", "#ff8428", "Solar"],
  ["#b7ffef", "#228ced", "Aurora"],
  ["#ffdcc6", "#ec4681", "Coral"],
  ["#ece3ff", "#7757ff", "Storm"],
] as const;
export function prizes(s: Season) {
  const [light, deep, theme] = palettes[(s.number - 1) % palettes.length];
  return (
    [
      [3, "Scout", "Halo", "orbit"],
      [9, "Ranger", "Flare", "rays"],
      [16, "Champion", "Crown", "crown"],
      [24, "Grandmaster", "Constellation", "stars"],
    ] as const
  ).map(([target, rank, frame, shape]) => {
    const style: Style = [
      theme + " " + frame + " · S" + s.number,
      theme + " " + rank + " · S" + s.number,
      light,
      deep,
      shape,
      s.number,
    ];
    return {
      id: "season/" + s.number + "/" + target,
      target,
      rank,
      style,
      unlocked: s.done.length >= target,
      goal: s.name + " · " + target + " goals",
      title: theme + " " + rank,
    };
  });
}
export const date = (day: number) =>
  new Date(day * 86400000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
