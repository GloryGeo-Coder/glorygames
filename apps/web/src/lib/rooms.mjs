export const games = {
  "word-dash": "Word Dash",
  "brick-blaster": "Brick Blaster",
  "fruit-slice": "Fruit Slice",
  "stack-tower": "Stack Tower",
  "bubble-pop-arena": "Bubble Pop Arena",
  "math-sprint-arena": "Math Sprint Arena",
};
export const names = [
  "Gold Comet",
  "Mint Fox",
  "Sky Otter",
  "Coral Panda",
  "Violet Lynx",
  "Silver Owl",
  "Ruby Gecko",
  "Ocean Orca",
];
export const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const codeOf = (s) =>
  typeof s === "string" ? s.toUpperCase().replace(/[\s-]/g, "") : "";
export const validCode = (s) =>
  typeof s === "string" &&
  new RegExp("^(?:[" + alphabet + "]{10}|L[" + alphabet + "]{17})$").test(s);
export const pretty = (s) =>
  s.length === 18
    ? s.match(/.{1,6}/g).join("-")
    : s.slice(0, 5) + "-" + s.slice(5);
export const duration = 300000,
  life = 3600000;
export function phase(r, now) {
  if (now >= r.expires) return "expired";
  if (!r.start) return "lobby";
  if (now >= r.end) return "final";
  return now < r.start ? "countdown" : "playing";
}
export function standings(players) {
  const sorted = Object.values(players)
    .map(({ seat, score, left, ready }) => ({
      seat,
      score,
      left: !!left,
      ready: !!ready,
    }))
    .sort((a, b) => b.score - a.score || a.seat - b.seat);
  let rank = 0;
  return sorted.map((p, i) => {
    if (!i || p.score !== sorted[i - 1].score) rank = i + 1;
    return { ...p, rank: p.score ? rank : 0 };
  });
}
export const clock = (ms) => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

// Spectator links use the opaque object address and, for leagues, a fixture tag.
// Neither is a playable room code.
export const watchCode = (s) =>
  typeof s === "string" && /^S[0-9a-f]{64}(?:\.[A-Z2-9]{6,32})?$/.test(s);
export const cheers = {
  clap: "👏",
  fire: "🔥",
  wow: "🤩",
  heart: "💚",
  trophy: "🏆",
  party: "🎉",
};
export const cheerLife = 12000;
