// Editorial estimates for the named opening activity, including time to learn the controls.
export const difficulty = { easy: "Easy", medium: "Medium", hard: "Hard" };
export const duration = {
  quick: "Up to 5 min",
  short: "6–10 min",
  longer: "11–20 min",
};
export const saves = {
  resume: "Resume partway",
  stages: "Between stages",
  fresh: "Fresh rounds",
};
export const order = {
  title: "Title A–Z",
  time: "Shortest first",
  level: "Easiest first",
};

function entry(
  level: keyof typeof difficulty,
  minutes: 3 | 5 | 10 | 20,
  save: keyof typeof saves,
  goal: string,
) {
  const range = ({ 3: "1–3", 5: "3–5", 10: "6–10", 20: "11–20" } as const)[
    minutes
  ];
  return {
    level,
    minutes,
    time: minutes <= 5 ? "quick" : minutes === 10 ? "short" : "longer",
    estimate: range + " min",
    save,
    goal,
  };
}
const profiles: Record<string, ReturnType<typeof entry>> = {
  "brick-playground-3d": entry(
    "easy",
    10,
    "resume",
    "Build a house in Free Build and walk through your own front door.",
  ),
  "bioquest-guardians-of-life": entry(
    "easy",
    5,
    "resume",
    "Take Pip into the reserve and scan a flower for your Grade 4 field journal.",
  ),
  "brick-blaster": entry(
    "medium",
    10,
    "stages",
    "Angle the ball past the first barrier and clear Breach the Grid.",
  ),
  "bubble-pop-arena": entry(
    "easy",
    3,
    "fresh",
    "Chain a run of bubbles against the clock without touching a bomb.",
  ),
  "city-quest-rise-of-the-guardian": entry(
    "medium",
    10,
    "resume",
    "Meet your mentor and search the rooftops for keepsakes in Rooftop Dawn.",
  ),
  "climate-rescue-quest": entry(
    "medium",
    10,
    "stages",
    "Survive 40 seconds and catch 18 eco items, including three recyclables.",
  ),
  "cyber-shield-academy": entry(
    "easy",
    10,
    "resume",
    "Read the opening briefing and weigh the evidence in your first training case.",
  ),
  "fruit-slice": entry(
    "medium",
    5,
    "stages",
    "Slice 13 fruit and reach 270 points in First Slice. Watch for bombs.",
  ),
  "high-spead-racer": entry(
    "medium",
    5,
    "stages",
    "Take on your first career rival on the wet streets of First Green.",
  ),
  "planet-builders": entry(
    "medium", 5, "resume",
    "Turn the solar array towards the sun to irrigate a greenhouse.",
  ),
  "safari-tycoon": entry(
    "medium", 5, "resume",
    "Get the herd across the road and save 1,200 coins for a viewing hide.",
  ),
  "kasi-quest-2": entry(
    "medium", 10, "resume",
    "Clear three bots on Jacaranda Run, then land on the glowing pads to open the first flag.",
  ),
  "kasi-quest": entry(
    "hard",
    20,
    "resume",
    "Gather the coins and items on Warm-Up Rooftops, then beat Spaza Guard to open the gate.",
  ),
  "lost-jungle-3d-temple-of-the-sun": entry(
    "medium",
    10,
    "resume",
    "Time the jump across the gap and find Ari’s first Sun Relic.",
  ),
  "map-master-africa": entry(
    "easy",
    5,
    "resume",
    "Read the map symbols in the first Grade 4 task, The Missing Map Key.",
  ),
  "math-sprint-arena": entry(
    "easy",
    10,
    "resume",
    "Build target numbers with Pi-Bot through the first Grade 4 Adventure activities.",
  ),
  "neon-hover-runner": entry(
    "medium",
    5,
    "stages",
    "Steer around obstacles and collect 12 orbs in Skyline Warmup.",
  ),
  "neon-orb-defender": entry(
    "hard",
    10,
    "stages",
    "Balance defence and collection as you gather five cells in Base Perimeter Breach.",
  ),
  "physics-force-lab": entry(
    "medium",
    10,
    "resume",
    "Compare trolley trials at the first repair bench to move medical supplies.",
  ),
  "recycle-rush": entry(
    "easy",
    10,
    "resume",
    "Help Circuit sort the school courtyard materials in Wake the Workshop.",
  ),
  "science-lab-dash": entry(
    "easy",
    5,
    "resume",
    "Use the shape scanner to compare samples in your first investigation.",
  ),
  "sky-temple-3d-rise-of-the-relic-master": entry(
    "medium",
    10,
    "resume",
    "Explore the first bridge in Sky Garden and find the Dawn Relic.",
  ),
  "space-dodger": entry(
    "hard",
    10,
    "stages",
    "Weave through the Launch Corridor and collect eight star cores.",
  ),
  "space-pilot-platformer": entry(
    "medium",
    10,
    "resume",
    "Time Nova’s jumps across Asterion to restore the first ORBIT link.",
  ),
  "stack-tower": entry(
    "easy",
    3,
    "fresh",
    "Line up ten floors in Harbour Heights before the landing space shrinks.",
  ),
  "swipe-racer": entry(
    "medium",
    5,
    "fresh",
    "Steer through boost gates and finish your first Harbour Duel against Kai.",
  ),
  "word-dash": entry(
    "easy",
    3,
    "resume",
    "Type the six targets in the opening sector of Letter Salvage.",
  ),
};
export function profile(slug: string) {
  return Object.hasOwn(profiles, slug) ? profiles[slug] : undefined;
}
export type Game = {
  slug: string;
  title: string;
  category: string | null;
  description: string | null;
  tags: string[];
};
export const categoryKey = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[ &_-]+/g, "-");
export const categoryLabel = (s: string) =>
  categoryKey(s)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(/^(word-trivia|kids-family)$/.test(categoryKey(s)) ? " & " : " ");
export type Params = Record<string, string | string[] | undefined>;
function option<T extends object>(
  source: T,
  value?: string | string[],
): (keyof T & string) | "" {
  return typeof value === "string" && Object.hasOwn(source, value)
    ? (value as keyof T & string)
    : "";
}
export function filters(p: Params = {}) {
  return {
    q: typeof p.q === "string" ? p.q.slice(0, 100) : "",
    category:
      typeof p.category === "string"
        ? categoryKey(p.category).slice(0, 40)
        : "",
    difficulty: option(difficulty, p.difficulty),
    time: option(duration, p.time),
    save: option(saves, p.save),
    sort: option(order, p.sort),
  };
}
export function browseUrl(f: ReturnType<typeof filters>) {
  const query = new URLSearchParams(
    Object.entries(f).filter(([, v]) => v.trim()),
  ).toString();
  return "/games" + (query ? "?" + query : "");
}
export function matches(games: Game[], f: ReturnType<typeof filters>) {
  const words = f.q.toLowerCase().trim().split(/\s+/);
  const found = games.filter((g) => {
    const info = profile(g.slug);
    if (
      (f.category && categoryKey(g.category || "arcade") !== f.category) ||
      (f.difficulty && info?.level !== f.difficulty) ||
      (f.time && info?.time !== f.time) ||
      (f.save && info?.save !== f.save)
    )
      return false;
    const text = [
      g.title,
      g.slug,
      g.description,
      ...g.tags,
      categoryLabel(g.category || "arcade"),
      info?.goal,
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const rank = (g: Game) => {
    const info = profile(g.slug);
    if (!info) return Infinity;
    return f.sort === "time"
      ? info.minutes
      : f.sort === "level"
        ? Object.keys(difficulty).indexOf(info.level)
        : 0;
  };
  return f.sort
    ? found.sort(
        (a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title, "en"),
      )
    : found;
}

// A bag lasts for one matching set, even if the player reorders it or closes the dialog.
export function makePicker(random = Math.random) {
  let key = "",
    remaining: string[] = [],
    last = "";
  return (slugs: string[]) => {
    const pool = [...new Set(slugs)].sort();
    const next = pool.join("|");
    if (key !== next) {
      remaining = [];
      key = next;
    }
    if (!pool.length) return "";
    if (!remaining.length) remaining = pool.slice();
    const choices = remaining.filter((s) => s !== last);
    const pick = choices.length
      ? choices[Math.floor(random() * choices.length)]
      : remaining[0];
    remaining = remaining.filter((s) => s !== pick);
    return (last = pick);
  };
}
