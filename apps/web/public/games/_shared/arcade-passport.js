// Shared by the standalone games and the homepage. One key per stamp lets two
// games finish in separate tabs without overwriting each other's progress.
(() => {
  const stamps = [
    { slug: "brick-blaster", game: "Brick Blaster", name: "Grid Breaker", icon: "🧱", goal: "Clear a board in Campaign or Classic." },
    { slug: "sky-temple-3d-rise-of-the-relic-master", game: "Sky Temple 3D", name: "Dawn Keeper", icon: "💎", goal: "Collect the Dawn Relic by the first Sky Garden bridge. Already collected it? Return to its spot." },
    { slug: "kasi-quest", game: "Kasi Quest", name: "Gate Opener", icon: "🗝️", goal: "Open the Warm-Up Rooftops gate or finish a campaign level." },
    {"slug": "bioquest-guardians-of-life", "game": "BioQuest", "name": "Life Detective", "icon": "🧬", "goal": "Finish a mission task with the correct answer or final step."},
    {"slug": "brick-playground-3d", "game": "Brick Playground 3D", "name": "Master Mason", "icon": "🏗️", "goal": "Place a new brick in Build mode. Moving a brick does not count."},
    {"slug": "bubble-pop-arena", "game": "Bubble Pop Arena", "name": "Pop Artist", "icon": "🫧", "goal": "Pop five safe bubbles in one round. Avoid the bombs."},
    {"slug": "city-quest-rise-of-the-guardian", "game": "City Quest", "name": "Street Collector", "icon": "🪙", "goal": "Pick up a coin that brings your total to five or more."},
    {"slug": "climate-rescue-quest", "game": "Climate Rescue Quest", "name": "Eco Ranger", "icon": "🌱", "goal": "Finish the objectives of a rescue mission."},
    {"slug": "cyber-shield-academy", "game": "Cyber Shield Academy", "name": "Briefing Scout", "icon": "🛡️", "goal": "Read briefing.txt in the local training terminal. Start with the first case."},
    {"slug": "fruit-slice", "game": "Fruit Slice", "name": "Juice Juggler", "icon": "🍉", "goal": "Chain three fruit slices into a combo before the timer breaks your streak."},
    {"slug": "high-spead-racer", "game": "High Speed Racer", "name": "Checkpoint Ace", "icon": "🏁", "goal": "Drive through a checkpoint during a race."},
    {"slug": "lost-jungle-3d-temple-of-the-sun", "game": "Lost Jungle", "name": "Sun Seeker", "icon": "☀️", "goal": "Find and collect a Sun Relic in the jungle."},
    {"slug": "map-master-africa", "game": "Map Master Africa", "name": "Atlas Scout", "icon": "🌍", "goal": "Submit a correct answer in an atlas mission. Finish the whole route on multi-step tasks."},
    {"slug": "math-sprint-arena", "game": "Math Sprint Arena", "name": "Number Navigator", "icon": "🧮", "goal": "Solve a question in Learn or Sprint."},
    {"slug": "neon-hover-runner", "game": "Neon Hover Runner", "name": "Trail Rider", "icon": "🌠", "goal": "Collect a gold orb while riding a neon trail."},
    {"slug": "neon-orb-defender", "game": "Neon Orb: Base Defence", "name": "Base Guardian", "icon": "🛸", "goal": "Defeat three enemies in one mission."},
    {"slug": "physics-force-lab", "game": "Physics Force Lab", "name": "Force Engineer", "icon": "⚙️", "goal": "Test a station, explain the result and apply a repair."},
    {"slug": "recycle-rush", "game": "Recycle Rush", "name": "Sorting Star", "icon": "♻️", "goal": "Recover an item in Story or sort one correctly in Arcade."},
    {"slug": "science-lab-dash", "game": "Science Lab Dash", "name": "Lab Pioneer", "icon": "🧪", "goal": "Compare trials at a lab station, explain the result and apply the solution."},
    {"slug": "space-dodger", "game": "Space Dodger 3D", "name": "Starlight Courier", "icon": "🪐", "goal": "Fly through a star core to collect it."},
    {"slug": "space-pilot-platformer", "game": "Space Pilot Platformer", "name": "Orbit Cadet", "icon": "🚀", "goal": "Pick up a star core on Asterion."},
    {"slug": "stack-tower", "game": "Stack Tower", "name": "Skyline Architect", "icon": "🏙️", "goal": "Land five blocks on the same tower."},
    {"slug": "swipe-racer", "game": "Swipe Racer", "name": "Gate Glider", "icon": "🏎️", "goal": "Steer through a boost gate on either course."},
    {"slug": "word-dash", "game": "Word Dash", "name": "Signal Scribe", "icon": "🔤", "goal": "Spell a word comet from start to finish. Single letters do not count."},
  ];
  const prefix = "wga_arcade_passport_v1:";
  function saved(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function hasEarlierMilestone(slug) {
    if (slug === "brick-blaster") return saved("gg_brick_blaster_campaign_v1")?.stars?.[0] > 0;
    if (slug === "kasi-quest") return saved("wga_kasi_quest_v3_campaign")?.unlocked >= 2;
    if (slug === "sky-temple-3d-rise-of-the-relic-master") {
      const garden = saved("wga_skytemple_progress_v1:garden");
      return localStorage.getItem("wga_skytemple_skygarden_complete") === "1" ||
        (garden?.world === "garden" && Array.isArray(garden.relicIds) && garden.relicIds.includes("relic-dawn"));
    }
    return false;
  }
  function readStamp(slug) {
    const value = localStorage.getItem(prefix + slug);
    if (value !== null && /^\d+$/.test(value)) return Number(value);
    if (!hasEarlierMilestone(slug)) return null;
    // An existing game save proves a lifetime stamp, but gives no reliable completion day.
    localStorage.setItem(prefix + slug, "0");
    return 0;
  }
  // Match the public catalogue's UTC rotation. A repeat on a later day
  // can complete a daily mission without awarding a second lifetime badge.
  const rotation = stamps.map(s => s.slug).sort((a,b) => a.localeCompare(b, "en"));
  const seen = new Map();
  function award(slug) {
    const stamp = stamps.find(item => item.slug === slug);
    if (!stamp) return;
    try {
      const day = Math.floor(Date.now() / 86400000);
      if (seen.get(slug) === day) return;
      const previous = readStamp(slug);
      if (previous === day) { seen.set(slug, day); return; }
      localStorage.setItem(prefix + slug, String(day));
      seen.set(slug, day);
      window.dispatchEvent(new Event("wga:passport"));
      const daily = rotation[day % rotation.length] === slug;
      if (previous !== null && !daily) return;
      const notice = document.createElement("div");
      notice.className = "arcadeStampNotice";
      notice.setAttribute("role", "status");
      const medal = document.createElement("span");
      medal.setAttribute("aria-hidden", "true");
      medal.textContent = stamp.icon;
      const label = document.createElement("strong");
      label.textContent = daily ? "Daily mission complete" : "Arcade Passport unlocked";
      const name = document.createElement("span");
      name.textContent = stamp.name + (daily && previous === null ? " / New badge" : "");
      notice.append(medal, label, name);
      if (notice.showPopover) notice.setAttribute("popover", "manual");
      (document.fullscreenElement || document.body).append(notice);
      setTimeout(() => notice.remove(), 3800);
      notice.showPopover?.();
    } catch { /* Storage can be unavailable. Gameplay continues. */ }
  }
  globalThis.window?.addEventListener?.("storage", () => seen.clear());
  const api = { stamps, prefix, readStamp, award };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.WgaPassport = api;
})();
