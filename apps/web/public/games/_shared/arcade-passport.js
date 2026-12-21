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
    { slug: "planet-builders", game: "Planet Builders", name: "First Light", icon: "🌅", goal: "Power the pump and irrigate your first greenhouse." },
  ];
  const prefix = "wga_arcade_passport_v1:";
  function saved(key, store) {
    try { return JSON.parse(store.getItem(key)); } catch { return null; }
  }
  function hasEarlierMilestone(slug, store) {
    if (slug === "planet-builders") {
      const campaign = typeof module !== "undefined" ? require("../planet-builders/campaign.js") : globalThis.PlanetCampaign;
      return !!campaign && (campaign.stored(store, campaign.key)?.done === true || campaign.medals(store) > 0);
    }
    if (slug === "brick-blaster") return saved("gg_brick_blaster_campaign_v1", store)?.stars?.[0] > 0;
    if (slug === "kasi-quest") return saved("wga_kasi_quest_v3_campaign", store)?.unlocked >= 2;
    if (slug === "sky-temple-3d-rise-of-the-relic-master") {
      const garden = saved("wga_skytemple_progress_v1:garden", store);
      return store.getItem("wga_skytemple_skygarden_complete") === "1" ||
        (garden?.world === "garden" && Array.isArray(garden.relicIds) && garden.relicIds.includes("relic-dawn"));
    }
    return false;
  }
  function readStamp(slug, persist = true, store = localStorage) {
    const value = store.getItem(prefix + slug);
    if (value !== null && /^\d+$/.test(value)) return Number(value);
    if (!hasEarlierMilestone(slug, store)) return null;
    // An existing game save proves a lifetime stamp, but gives no reliable completion day.
    if (persist) store.setItem(prefix + slug, "0");
    return 0;
  }
  // Match the public catalogue's UTC rotation. A repeat on a later day
  // can complete a daily mission without awarding a second lifetime badge.
  const rotation = [...stamps.map(s => s.slug), "kasi-quest-2", "safari-tycoon"].sort((a,b) => a.localeCompare(b, "en"));
  // Monday 30 November 2026 in UTC days. Keep published editions stable
  // so a saved Monday always identifies the same three games on the shelf.
  const firstMonday = 20787;
  // Replays replace the latest stamp date. Preserve evidence for cosmetics
  // earned through the end of the current Cup (13 December 2026 UTC).
  const originalRankEnd = Date.UTC(2026, 11, 13) / 86400000;
  const priorStamp = prefix + "original-rank:";
  function originalStamp(slug, day) {
    // First Light joined the Passport after the original rank period.
    if (slug === "planet-builders") return false;
    const latest = readStamp(slug, false);
    return latest !== null && latest <= day &&
      (latest <= originalRankEnd || localStorage.getItem(priorStamp + slug) === "1");
  }
  const editions = [
    ["Signal Sprint", "cyber-shield-academy", "word-dash", "swipe-racer"],
    ["Sky Builders", "physics-force-lab", "stack-tower", "sky-temple-3d-rise-of-the-relic-master"],
    ["Wild Discoveries", "bioquest-guardians-of-life", "fruit-slice", "lost-jungle-3d-temple-of-the-sun"],
    ["Orbit Patrol", "science-lab-dash", "neon-orb-defender", "space-pilot-platformer"],
    ["City Champions", "recycle-rush", "high-spead-racer", "city-quest-rise-of-the-guardian"],
    ["Beyond the Grid", "math-sprint-arena", "brick-blaster", "space-dodger"],
    ["Rooftop Rally", "map-master-africa", "neon-hover-runner", "kasi-quest"],
    ["Green Horizons", "climate-rescue-quest", "bubble-pop-arena", "brick-playground-3d"],
  ];
  const cupPrefix = prefix + "cup:";
  function edition(day) {
    const week = Math.floor((day - firstMonday) / 7);
    const start = firstMonday + 7 * week;
    const [name, ...slugs] = editions[((week % editions.length) + editions.length) % editions.length];
    return { start, name, games: slugs.map(slug => stamps.find(s => s.slug === slug)) };
  }
  function weeklyCup(day, store = localStorage) {
    const cup = edition(day);
    const done = cup.games.filter(({ slug }) => {
      const value = store.getItem(prefix + slug);
      return value !== null && /^\d+$/.test(value) && Number(value) >= cup.start && Number(value) <= day;
    }).map(s => s.slug);
    return { ...cup, done };
  }
  function completedCup(cup) {
    return cup.start >= firstMonday && cup.done.length === cup.games.length;
  }
  function rememberCup(cup) {
    if (!completedCup(cup)) return false;
    const key = cupPrefix + cup.start;
    if (localStorage.getItem(key) === "1") return false;
    localStorage.setItem(key, "1");
    return true;
  }
  function trophyShelf(day, store = localStorage) {
    const latest = edition(day).start;
    const won = [];
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (!key?.startsWith(cupPrefix)) continue;
      const start = Number(key.slice(cupPrefix.length));
      if (Number.isSafeInteger(start) && start >= firstMonday && start <= latest &&
          (start - firstMonday) % 7 === 0 && key === cupPrefix + start && store.getItem(key) === "1") {
        won.push(edition(start));
      }
    }
    return won.sort((a, b) => b.start - a.start);
  }
  // A single marker per Monday survives the next time the same game is played.
  // Separate keys let two game tabs record progress without replacing a shared list.
  const weekPrefix = prefix + "week:";
  function monday(day) {
    return firstMonday + 7 * Math.floor((day - firstMonday) / 7);
  }
  function rememberWeek(day) {
    if (!Number.isSafeInteger(day) || day <= 0) return;
    const key = weekPrefix + monday(day);
    if (localStorage.getItem(key) !== "1") localStorage.setItem(key, "1");
  }
  function streak(day, shelf = trophyShelf(day)) {
    const start = monday(day);
    const weeks = new Set(shelf.map(c => c.start));
    // Earlier versions retained only the most recent date for each stamp.
    // Undated lifetime stamps count towards milestones but cannot prove a week.
    for (const {slug} of stamps) {
      const value = readStamp(slug);
      if (Number.isSafeInteger(value) && value > 0 && value <= day) weeks.add(monday(value));
    }
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(weekPrefix)) continue;
      const week = Number(key.slice(weekPrefix.length));
      if (Number.isSafeInteger(week) && week > 0 && week <= start && monday(week) === week &&
          key === weekPrefix + week && localStorage.getItem(key) === "1") weeks.add(week);
    }
    let run = 0, best = 0, last = -Infinity;
    for (const week of [...weeks].sort((a,b) => a-b)) {
      run = week === last + 7 ? run + 1 : 1;
      best = Math.max(best, run);
      last = week;
    }
    // Give players the whole current week to extend last week's run.
    return {start, current: last >= start - 7 ? run : 0, best, counted: weeks.has(start),
      recent: Array.from({length: 6}, (_,i) => weeks.has(start - 7 * (5-i)))};
  }
  // Keep the published eight triplets and this calendar stable. Each round
  // pairs that week's Cup with three other games from the opposite half.
  const seasonPrefix = prefix + "season:";
  const themes = ["Solar Circuit", "Aurora Run", "Coral Crown", "Storm Summit"];
  function seasonPlan(day) {
    const index = Math.floor((day - firstMonday) / 28);
    const start = firstMonday + index * 28;
    const rounds = Array.from({ length: 4 }, (_, i) => {
      const main = (index * 4 + i) % 8;
      const extra = (main < 4 ? 4 : 0) + ((i + index) % 4);
      const slugs = [...editions[main].slice(1), ...editions[extra].slice(1)];
      return {
        start: start + i * 7,
        games: slugs.map((slug) => stamps.find((s) => s.slug === slug)),
      };
    });
    return {
      start,
      number: index + 1,
      name: themes[index % themes.length],
      rounds,
      done: [],
    };
  }
  function qualifies(plan, slug, day) {
    return (
      day < plan.start + 28 &&
      plan.rounds.some(
        (r) => r.start <= day && r.games.some((g) => g.slug === slug),
      )
    );
  }
  function rememberSeason(slug, day) {
    if (!Number.isSafeInteger(day) || day < firstMonday) return false;
    const plan = seasonPlan(day);
    if (!qualifies(plan, slug, day)) return false;
    const key = seasonPrefix + plan.start + ":" + slug;
    const raw = localStorage.getItem(key),
      old = Number(raw);
    if (
      Number.isSafeInteger(old) &&
      String(old) === raw &&
      old <= day &&
      qualifies(plan, slug, old)
    )
      return false;
    localStorage.setItem(key, String(day));
    return true;
  }
  function championship(day, read = true, store = read ? localStorage : null) {
    const now = seasonPlan(Math.max(day, firstMonday));
    const plans = new Map([[now.start, now]]);
    function credit(slug, raw, key) {
      const when = Number(raw);
      if (
        !Number.isSafeInteger(when) ||
        String(when) !== raw ||
        when < firstMonday ||
        when > day
      )
        return;
      const start = firstMonday + 28 * Math.floor((when - firstMonday) / 28);
      if (key && key !== seasonPrefix + start + ":" + slug) return;
      const plan = plans.get(start) || seasonPlan(when);
      if (!qualifies(plan, slug, when) || plan.done.includes(slug)) return;
      plan.done.push(slug);
      plans.set(start, plan);
    }
    if (read) {
      // Count valid dated Passport evidence from before the season update.
      for (const s of stamps)
        credit(s.slug, store.getItem(prefix + s.slug));
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key?.startsWith(seasonPrefix))
          credit(
            key.slice(key.lastIndexOf(":") + 1),
            store.getItem(key),
            key,
          );
      }
    }
    const history = [...plans.values()]
      .filter((p) => p.start < now.start)
      .sort((a, b) => b.start - a.start);
    return { day, now, history };
  }
  const seen = new Map();
  function award(slug) {
    const stamp = stamps.find((item) => item.slug === slug);
    if (!stamp) return;
    try {
      const day = Math.floor(Date.now() / 86400000);
      if (seen.get(slug) === day) return;
      const previous = readStamp(slug);
      if (previous === day) {
        seen.set(slug, day);
        return;
      }
      let seasonGoal = false;
      try {
        // Preserve dated evidence before a replay replaces the stamp date.
        if (previous !== null && previous <= day)
          rememberSeason(slug, previous);
      } catch {
        /* A full store must not block the original Passport. */
      }
      if (day > originalRankEnd && previous !== null && previous <= originalRankEnd) {
        try { localStorage.setItem(priorStamp + slug, "1"); } catch { /* Keep play available. */ }
      }
      localStorage.setItem(prefix + slug, String(day));
      seen.set(slug, day);
      try {
        seasonGoal = rememberSeason(slug, day);
      } catch {
        /* The dated stamp still counts. */
      }
      try {
        if (previous !== null && previous <= day) rememberWeek(previous);
        rememberWeek(day);
      } catch {
        /* Keep the stamp and its feedback even if storage fills up. */
      }
      let wonCup = false,
        weeklyProgress = "";
      try {
        const cup = weeklyCup(day);
        if (
          cup.done.includes(slug) &&
          (previous === null || previous < cup.start)
        ) {
          weeklyProgress = cup.done.length + "/3 cup goals";
        }
        wonCup = rememberCup(cup);
      } catch {
        /* A full store must not suppress badge feedback. */
      }
      window.dispatchEvent(new Event("wga:passport"));
      const daily = rotation[day % rotation.length] === slug;
      if (
        previous !== null &&
        !daily &&
        !wonCup &&
        !weeklyProgress &&
        !seasonGoal
      )
        return;
      const notice = document.createElement("div");
      notice.className = "arcadeStampNotice";
      notice.setAttribute("role", "status");
      const medal = document.createElement("span");
      medal.setAttribute("aria-hidden", "true");
      medal.textContent = wonCup ? "\u{1f3c6}" : stamp.icon;
      const label = document.createElement("strong");
      label.textContent = wonCup
        ? "Weekly Arcade Cup won!"
        : daily
          ? "Daily mission complete"
          : previous !== null
            ? weeklyProgress
              ? "Weekly goal complete"
              : "Championship goal complete"
            : "Arcade Passport unlocked";
      const name = document.createElement("span");
      name.textContent =
        stamp.name +
        (wonCup && daily
          ? " / Daily mission complete"
          : daily && previous === null
            ? " / New badge"
            : "");
      if (weeklyProgress && !wonCup) name.textContent += " / " + weeklyProgress;
      if (seasonGoal) {
        const count = championship(day).now.done.length;
        name.textContent +=
          " / Season " +
          count +
          "/24" +
          ([3, 9, 16, 24].includes(count) ? " - reward unlocked!" : "");
      }
      notice.append(medal, label, name);
      if (notice.showPopover) notice.setAttribute("popover", "manual");
      (document.fullscreenElement || document.body).append(notice);
      setTimeout(() => notice.remove(), 3800);
      notice.showPopover?.();
    } catch {
      /* Storage can be unavailable. Gameplay continues. */
    }
  }
  globalThis.window?.addEventListener?.("storage", () => seen.clear());
  const api = {
    firstMonday, seasonPlan, qualifies,
    stamps,
    prefix,
    readStamp,
    award,
    edition,
    weeklyCup,
    completedCup,
    rememberCup,
    trophyShelf,
    originalRankEnd,
    originalStamp,
    streak,
    championship,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.WgaPassport = api;
})();
