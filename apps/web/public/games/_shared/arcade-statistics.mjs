// Local aggregates only. No launch list, account ID or network requests.
export const prefix = "wga.my-arcade.best.v1:";
export const pausedKey = "wga.my-arcade.best.paused";
const positive = (n) => Number.isSafeInteger(n) && n > 0;
function read(storage, key) {
  try {
    return JSON.parse(storage.getItem(key) || "null");
  } catch {
    return null;
  }
}
export function recordBest(storage, slug, score, at = Date.now()) {
  if (!storage || !positive(score) || !positive(at)) return;
  try {
    if (storage.getItem(pausedKey) === "1") return;
    const key = prefix + slug,
      old = read(storage, key);
    if (positive(old?.score) && old.score >= score) return;
    storage.setItem(
      key,
      JSON.stringify({ score, since: positive(old?.since) ? old.since : at }),
    );
  } catch {
    /* Storage limits must never interrupt a game. */
  }
}
export function clearBests(storage, slugs) {
  for (const slug of slugs) storage.removeItem(prefix + slug);
}
const native = {
  "bubble-pop-arena": "gg_bubble_pop_best_v2",
  "city-quest-rise-of-the-guardian": "gg_city_quest_guardian_best_v2",
  "climate-rescue-quest": "gg_climate_rescue_quest_v2_best",
  "fruit-slice": "gg_fruit_slice_best_v2",
  "kasi-quest": "wga_kasi_quest_v3_best",
  "lost-jungle-3d-temple-of-the-sun": "wga_lost_jungle_2d_best_v1",
  "neon-hover-runner": "gg_neon_hover_runner_best_v3",
  "stack-tower": "wga_stack_tower_best_v2",
  "word-dash": "wga.word-dash.salvage.best",
};
export function statistics(storage, slugs, earned, checkpoints) {
  const known = new Set(slugs),
    missions = new Set(earned.filter((s) => known.has(s)));
  const played = new Set([
    ...missions,
    ...checkpoints.filter((s) => known.has(s)),
  ]);
  const records = [],
    boards = new Set();
  let since = 0,
    tracked = 0;
  function add(slug, label, value, unit = "pts") {
    if (
      !known.has(slug) ||
      !(unit === "s"
        ? typeof value === "number" && Number.isFinite(value) && value > 0
        : positive(value))
    )
      return;
    played.add(slug);
    records.push({ slug, label, value, unit });
  }
  for (const slug of slugs) {
    const entry = read(storage, prefix + slug),
      score = positive(entry?.score) ? entry.score : 0;
    if (score) {
      played.add(slug);
      tracked++;
      if (
        positive(entry.since) &&
        entry.since <= 8640000000000000 &&
        (!since || entry.since < since)
      )
        since = entry.since;
    }
    const saved = native[slug] ? read(storage, native[slug]) : 0;
    add(
      slug,
      slug === "word-dash" ? "Letter Salvage" : "Game score · all modes",
      Math.max(positive(saved) ? saved : 0, score),
    );
  }
  for (const [course, key] of [
    ["Harbour Duel", "wga_harbour_duel_preview_best_1"],
    ["Frostline Pass", "wga_frostline_pass_preview_best_1"],
  ]) {
    add("swipe-racer", course, read(storage, key), "s");
  }
  const brick = read(storage, "gg_brick_blaster_campaign_v1");
  for (let i = 0; i < 5; i++) {
    const stars = brick?.stars?.[i];
    if (known.has("brick-blaster") && positive(stars) && stars <= 3) {
      boards.add(i);
      played.add("brick-blaster");
    }
    add("brick-blaster", "Campaign · Board " + (i + 1), brick?.best?.[i]);
  }
  return {
    played: played.size,
    missions: missions.size,
    boards: boards.size,
    records,
    since,
    tracked,
    paused: read(storage, pausedKey) === 1,
  };
}
