// Edition numbers never change. Append future rotations at a cycle boundary.
const first = Date.UTC(2026, 10, 30),
  week = 7 * 86400000;
const schedule = [
  [
    "word-dash",
    "Word Dash",
    "Signal Cup",
    "Spell the incoming words. Chain accurate hits to build your score.",
  ],
  [
    "brick-blaster",
    "Brick Blaster",
    "Prism Cup",
    "Keep the ball moving and aim for gaps behind the bricks.",
  ],
  [
    "math-sprint-arena",
    "Math Sprint Arena",
    "Number Cup",
    "Solve each calculation before time runs out.",
  ],
  [
    "fruit-slice",
    "Fruit Slice",
    "Orchard Cup",
    "Line up several fruit for a single sweep.",
  ],
  [
    "space-dodger",
    "Space Dodger 3D",
    "Starlight Cup",
    "Dodge obstacles and fly through star rings.",
  ],
  [
    "bubble-pop-arena",
    "Bubble Pop Arena",
    "Lagoon Cup",
    "Pop safe bubbles and keep your streak going.",
  ],
  [
    "stack-tower",
    "Stack Tower",
    "Skyline Cup",
    "Time each landing to keep your tower wide.",
  ],
  [
    "neon-orb-defender",
    "Neon Orb: Base Defence",
    "Beacon Cup",
    "Protect the base and keep the incoming orbs under control.",
  ],
];
export const editionAt = (now) => Math.floor((now - first) / week) + 1;
export function edition(n) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 100000)
    throw Error("Invalid edition");
  const [slug, game, cup, tip] = schedule[(n - 1) % schedule.length],
    start = first + (n - 1) * week;
  return { n, slug, game, cup, tip, start, end: start + week };
}
export function countdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return (
    Math.floor(s / 86400) +
    "d " +
    [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":")
  );
}
export const trophy = (rank) =>
  ["", "Gold", "Silver", "Bronze"][rank] || "Finisher";
const names = [
  "Comet",
  "Lynx",
  "Otter",
  "Nova",
  "Falcon",
  "Panda",
  "Orca",
  "Ember",
];
export const aliasPattern =
  "^★ (" + names.join("|") + ") [A-F0-9]{4}-[A-F0-9]{6}$";
export async function aliasFor(n, seed) {
  if (typeof seed !== "string" || !/^[a-f0-9]{32}$/.test(seed))
    throw Error("Invalid entry");
  const bytes = new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("weekly:" + n + ":" + seed),
    ),
  );
  const code = Array.from(bytes.slice(1, 6), (x) =>
    x.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
  return (
    "★ " +
    names[bytes[0] % names.length] +
    " " +
    code.slice(0, 4) +
    "-" +
    code.slice(4)
  );
}
export const prefix = "wga_tournament_v1:";
export function localEntry(storage, n) {
  try {
    const e = JSON.parse(storage.getItem(prefix + n));
    if (
      !e ||
      !/^[a-f0-9]{32}$/.test(e.seed) ||
      !Number.isInteger(e.best) ||
      e.best < 0 ||
      e.best > 2000000000
    )
      return null;
    return e;
  } catch {
    return null;
  }
}
export function saveEntry(storage, n, row) {
  storage.setItem(prefix + n, JSON.stringify(row));
}
export function prepare(storage, n, offset) {
  const e = localEntry(storage, n) || {
    seed: crypto.randomUUID().replaceAll("-", ""),
    best: 0,
  };
  saveEntry(storage, n, { ...e, offset });
}
export function recordRun(storage, n, slug, score, now = Date.now()) {
  const e = localEntry(storage, n);
  if (
    !e ||
    editionAt(now + e.offset) !== n ||
    edition(n).slug !== slug ||
    !Number.isInteger(score) ||
    score <= e.best ||
    score > 2000000000
  )
    return false;
  try {
    saveEntry(storage, n, { ...e, best: score });
    return true;
  } catch {
    return false;
  }
}
