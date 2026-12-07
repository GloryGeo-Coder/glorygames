import { progression, rankStyles } from "./progression";
import { prizes } from "./season";
import type { Rewards } from "./useRewards";
import type { Badge } from "./badgeCard";

export const adjectives = [
  "Lucky",
  "Cosmic",
  "Brave",
  "Electric",
  "Golden",
  "Hidden",
  "Jolly",
  "Lunar",
  "Mighty",
  "Neon",
  "Quick",
  "Solar",
  "Stormy",
  "Turbo",
  "Wild",
  "Zen",
];
export const nouns = [
  "Comet",
  "Badger",
  "Cheetah",
  "Dragon",
  "Falcon",
  "Fox",
  "Gecko",
  "Lion",
  "Otter",
  "Owl",
  "Panda",
  "Penguin",
  "Phoenix",
  "Pilot",
  "Robot",
  "Tiger",
];
// Each portrait milestone also grants an independently wearable frame and title.
export const styles = {
  pixel: ["Lagoon", "Arcade Rookie", "#75ffe1", "#128bb2", "orbit"],
  ember: ["Sunflare", "Spark Hunter", "#ffdf82", "#ff5937", "rays"],
  atlas: ["Starlight", "World Scout", "#f6dcff", "#9158ed", "stars"],
  zip: ["Canopy", "Trailblazer", "#e0ff74", "#12c076", "leaves"],
  nova: ["Nebula", "Orbit Ranger", "#ffbde4", "#e032bd", "orbit"],
  sol: ["Royal Sun", "Passport Legend", "#fff8bd", "#e69b22", "crown"],
  dash: ["Glacier", "Streak Rider", "#ccffff", "#379bf8", "rays"],
  violet: ["Dragonfire", "Keeper of the Flame", "#eccdff", "#994aff", "crown"],
  blaze: ["Victory", "Cup Champion", "#fff396", "#f27127", "stars"],
} as const;
export type Style = readonly [
  string,
  string,
  string,
  string,
  (typeof styles)[keyof typeof styles][4],
  number?,
];
export type Pin = {
  id: string;
  kind: "Stamp" | "Medal" | "Cup" | "Season";
  name: string;
  detail: string;
};
export type Preferences = {
  first: string;
  last: string;
  frame: string;
  title: string;
  pins: string[];
};
export function profileFor(
  state: Rewards,
  stamps: Badge[],
  raw: string | null,
) {
  let data: Partial<Preferences> = {};
  try {
    data = JSON.parse(raw || "{}") || {};
  } catch {
    /* An unreadable profile never invalidates rewards. */
  }
  const regular = state.items.map((item) => ({
    ...item,
    style: styles[item.id],
  }));
  const seasonal = [
    ...prizes(state.season.now),
    ...state.season.history.flatMap(prizes).filter((t) => t.unlocked),
  ];
  const choices = [...regular, ...rankStyles(progression(state, stamps).total, state.earlierXP), ...seasonal];
  const owned = (id?: string) =>
    choices.find((c) => c.id === id && c.unlocked) ?? choices[0];
  const options: Pin[] = [
    ...stamps
      .filter((s) => state.earned.includes(s.slug))
      .map((s) => ({
        id: "stamp/" + s.slug,
        kind: "Stamp" as const,
        name: s.name,
        detail: s.game,
      })),
    ...seasonal
      .filter((t) => t.unlocked)
      .map((t) => ({
        id: t.id,
        kind: "Season" as const,
        name: t.title,
        detail: t.goal + " / S" + t.id.split("/")[1],
      })),
    ...regular
      .filter((c) => c.target && c.unlocked)
      .map((c) => ({
        id: "medal/" + c.id,
        kind: "Medal" as const,
        name: c.title,
        detail: c.goal,
      })),
    ...state.shelf.map((c) => ({
      id: "cup/" + c.start,
      kind: "Cup" as const,
      name: c.name,
      detail: new Date(c.start * 86400000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    })),
  ];
  const pins = Array.from(new Set(Array.isArray(data.pins) ? data.pins : []))
    .flatMap((id) => options.filter((p) => p.id === id))
    .slice(0, 3);
  const frame = owned(data.frame),
    title = owned(data.title);
  const prefs: Preferences = {
    first: adjectives.find((x) => x === data.first) ?? adjectives[0],
    last: nouns.find((x) => x === data.last) ?? nouns[0],
    frame: frame.id,
    title: title.id,
    pins: pins.map((p) => p.id),
  };
  const card = {
    name: prefs.first + " " + prefs.last,
    title: title.style[1],
    style: frame.style,
    avatar: state.avatar.index,
    character: state.avatar.name,
    pins,
  };
  return { prefs, choices, options, card };
}
export type Card = ReturnType<typeof profileFor>["card"];

// One vector frame is used both on screen and around the exported portrait.
export function frameArt([, , light, deep, shape, season]: Style) {
  const ornament = {
    orbit:
      '<path d="M-76 13 Q-120 50 -77 43 Q-42 37 -27 29 M76 -13 Q120 -50 77 -43 Q42 -37 27 -29" fill="none" stroke-width="3"/><circle cx="79" cy="-41" r="6"/>',
    rays: Array.from(
      { length: 16 },
      (_, i) =>
        '<path transform="rotate(' +
        i * 22.5 +
        ')" d="M-7 -76 L0 -' +
        (i % 2 ? 86 : 96) +
        ' L7 -76Z"/>',
    ).join(""),
    leaves: [-1, 1]
      .map(
        (s) =>
          '<g transform="scale(' +
          s +
          ' 1)">' +
          [0, 16, 32, 48, 64]
            .map(
              (a) =>
                '<path transform="rotate(' +
                a +
                ')" d="M-77 10 Q-99 3 -92 -17 Q-74 -5 -77 10"/>',
            )
            .join("") +
          "</g>",
      )
      .join(""),
    stars: [0, 60, 120, 180, 240, 300]
      .map(
        (a) =>
          '<path transform="rotate(' +
          a +
          ')" d="M0 -96 L4 -82 L15 -78 L4 -74 L0 -64 L-4 -74 L-15 -78 L-4 -82Z"/>',
      )
      .join(""),
    crown:
      '<path d="M-31 -68 L-39 -92 L-17 -81 L0 -99 L17 -81 L39 -92 L31 -68Z"/><path d="M-19 74 L0 95 L19 74Z"/>',
  }[shape];
  const ribbon = season
    ? '<path d="M-40 64H40L31 92H-31Z" fill="#06292d" stroke="' +
      light +
      '" stroke-width="3"/><text x="0" y="85" fill="' +
      light +
      '" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="20">S' +
      season +
      "</text>"
    : "";
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-100 -100 200 200"><defs><linearGradient id="g" x2=".35" y2="1"><stop stop-color="' +
    light +
    '"/><stop offset=".52" stop-color="' +
    deep +
    '"/><stop offset="1" stop-color="' +
    light +
    '"/></linearGradient></defs><circle r="75" fill="none" stroke="url(#g)" stroke-width="10"/><circle r="69" fill="none" stroke="' +
    light +
    '" stroke-width="1.5"/><g fill="url(#g)" stroke="' +
    light +
    '" stroke-width="1.4">' +
    ornament +
    "</g>" +
    ribbon +
    "</svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
