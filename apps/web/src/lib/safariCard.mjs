// Campaign slots form a chain. Replay and practice slots use other suffixes.
// Stop at the first inactive handoff, just as the game does when revisiting an earlier chapter.
const missions = [
  ["quiet-crossing", "Quiet Crossing", "ledger"],
  ["reed-bank", "Reed Bank Rescue", "days"],
  ["waterline", "The Broken Waterline", "history"],
  ["patrol", "Last Light Patrol", "history"],
  ["grass", "Room to Roam", "history"],
  ["corridor", "The Pinch Point", "history"],
  ["tour", "The First Safari"],
  ["dispatch", "Two on the Radio"],
  ["dry", "The Last Drop"],
  ["lodge", "A Shared Tank"],
  ["season", "Before the Rains"],
  ["gate", "The Last Gate"],
  ["night", "Moon Tracks"],
  ["listen", "The Listening Post"],
  ["trap", "Eyes in the Dark"],
  ["dawn", "Dawn Crossing"],
  ["valley", "Valley Link", null],
  ["relay", "Ranger Relay"],
  ["peak", "Peak Passage"],
  ["week", "Migration Week"],
];
export const safariKeys = missions.map(([name]) => "wga.safari." + name + ".v1");
const chapters = ["First Water", "Grassland Neighbours", "The Long Dry", "After Sunset", "The Great Return"];

export function safariCard(storage) {
  return safariProgress(storage)?.card ?? null;
}

export function safariProgress(storage) {
  let progress = null;
  for (const [i, [id, title, history = "log"]] of missions.entries()) {
    let s;
    try { s = JSON.parse(storage.getItem(safariKeys[i])); } catch { break; }
    if (!s || typeof s !== "object") break;
    const limit = id === "week" ? 7 : id === "season" ? 6 : 3;
    const records = history ? s[history] : [];
    if (!Array.isArray(records) || records.length > limit) break;
    if (!i) {
      if (!["walk","build","tour","done"].includes(s.stage) || !["close","detour"].includes(s.route) ||
          ![1,2,3].includes(s.day) || ![0,1].includes(s.lot) || !Number.isFinite(s.cash) ||
          !Number.isFinite(s.health) || !(s.progress >= 0 && s.progress <= 1) ||
          records.length !== (s.stage === "done" ? 3 : s.day - 1)) break;
    } else if (s.active !== true || !Number.isFinite(s.base?.cash)) break;
    const chapter = Math.floor(i / 4);
    const number = (chapter + 1) + "." + (i % 4 + 1);
    let label = number + " · " + title;
    let detail = chapters[chapter] + (history ? " · " + records.length + "/" + limit + " reports" : " · River crossing");
    if (id === "week") {
      if (!Number.isSafeInteger(s.week) || s.week < 1 || !["plan","walk","radio","watch","review"].includes(s.stage)) break;
      if (s.week > 1) label = "Reserve Steward · Week " + s.week;
      const day = Math.min(7, records.length + Number(s.stage !== "review"));
      detail = (s.week > 1 ? "Open play" : "The Great Return") + " · Day " + day + " of 7";
    }
    progress = {
      index: i,
      card: {
        slug: "safari-tycoon", game: "Safari Tycoon", title: label, detail,
        href: "/games/safari-tycoon/index.html"
      }
    };
    if (history ? records.length < limit : s.stage !== "report") break;
  }
  return progress;
}
