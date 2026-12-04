import P from "../../public/games/space-pilot-platformer/pilot-progress.js";
import asterion from "../../public/games/space-pilot-platformer/asterion.js";
import vulcanis from "../../public/games/space-pilot-platformer/vulcanis.js";
import luminara from "../../public/games/space-pilot-platformer/luminara.js";
import cryon from "../../public/games/space-pilot-platformer/cryon.js";
import verdantis from "../../public/games/space-pilot-platformer/verdantis.js";
import novax from "../../public/games/space-pilot-platformer/novax.js";
const chapters = [asterion, vulcanis, luminara, cryon, verdantis, novax];
// The original generator lives inside the canvas runtime. The parity test checks
// each title, core count and stationary (+) versus moving (-) platform against it.
export const original = [
  ["Crash Landing", 20, "+++++++++++++++-++++-++++-++++-++++-+++--+++++"],
  [
    "Asteroid Platforms",
    22,
    "++++++++++++++++++-++++-++++-++++-++++-++++-+++--+++++",
  ],
  [
    "Pirate Outpost",
    24,
    "+++++++++++++++++++-+-+++--++++-++++--+++-+-++-++-+-+++--+++++",
  ],
  [
    "Crystal Nebula Ruins",
    26,
    "++++++++++++++++++-+-+++--++++-++++--+++-+-++-++-+-+++--+++--+++++",
  ],
  [
    "Space Station Wreckage",
    28,
    "+++++++++++++++++++++++++-+-+++--++++-++++--+++-+-++-++-+-+++--++++-+++--+++++",
  ],
  [
    "Comet Foundry",
    29,
    "++++++++++++++++++++++---+++--+-++-++++--+++-+--+-++-+--++--+++--++++---+--+++++",
  ],
  [
    "NOVA-X Fortress",
    31,
    "++++++++++++++++++++++++++---+++--+-++-++++--+++-+--+-++-+--++--+++--++++---++-+-+--+++++",
  ],
  [
    "Final Gate",
    32,
    "++++++++++++++++++++++++++++++---+++--+-++-++++--+++-+--+-++-+--++--+++--++++---++-+-++-+++--+++++",
  ],
];
function checkpoint(chapter, p) {
  const r = p.run,
    i = p.current;
  if (!r || !Number.isInteger(r.point?.platform)) return null;
  if (chapter) {
    const w = chapter.createLevel(i),
      saved = P.restore(r, w, i);
    return (
      saved && {
        cores: saved.cores,
        objectives: w.objectives.filter((o) => o.done).length,
      }
    );
  }
  const [, count, platforms] = original[i];
  if (platforms[r.point.platform] !== "+") return null;
  return {
    cores: Array.isArray(r.cores)
      ? r.cores.slice(0, count).filter((v) => v === true).length
      : 0,
    objectives: 0,
  };
}
export function pilotCard(storage) {
  const routes = [...chapters, null].map((chapter, index) => {
    const key = chapter?.saveKey || P.KEY,
      p = P.scope(key).load(storage, chapter ? 5 : 8);
    return { chapter, index, key, p, saved: checkpoint(chapter, p) };
  });
  const last = storage.getItem("wga_space_pilot_last_v1");
  const ordered = [...routes.slice(0, 6).reverse(), routes[6]];
  const recent = routes.find((t) => t.key === last);
  for (const route of new Set([recent, ...ordered])) {
    if (!route) continue;
    const { chapter, index, p, saved } = route,
      r = p.run,
      i = p.current;
    const handoff =
      index > 0 && index < 6 && routes[index - 1].p.completed.every(Boolean);
    const played =
      saved &&
      (r.failed ||
        saved.objectives ||
        saved.cores ||
        r.point.platform > 0 ||
        (r.score > 0 && !p.completed[i]) ||
        (Array.isArray(r.pickups) && r.pickups.includes(true)));
    if (!played && (p.completed.every(Boolean) || (!p.unlocked && !handoff)))
      continue;
    const name = chapter ? chapter.name || "Asterion" : "Original route";
    const file = !chapter
      ? "original-route"
      : index === 0
        ? "index"
        : name.toLowerCase().replace("-", "");
    const mission = chapter ? chapter.levels[i].name : original[i][0];
    const goals = chapter
      ? chapter.levels[i].objective
          .split(" ")
          .slice(1)
          .join(" ")
          .replace(/^the /, "")
      : "";
    const detail =
      played && r.failed
        ? "Retry this mission"
        : played
          ? [
              ...(chapter ? [saved.objectives + " of 3 " + goals] : []),
              saved.cores + " core" + (saved.cores === 1 ? "" : "s"),
            ].join(" \u00b7 ")
          : !saved && handoff && !p.unlocked
            ? "Next chapter unlocked"
            : "Mission ready";
    return {
      slug: "space-pilot-platformer",
      game: "Space Pilot Platformer",
      title: name + " \u00b7 Mission " + ((chapter?.offset || 0) + i + 1),
      detail: mission + " \u00b7 " + detail,
      href: "/games/space-pilot-platformer/" + file + ".html?resume=1",
    };
  }
  return null;
}
