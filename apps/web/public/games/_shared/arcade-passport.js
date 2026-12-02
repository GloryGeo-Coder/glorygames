// Shared by the standalone games and the homepage. One key per stamp lets two
// games finish in separate tabs without overwriting each other's progress.
(() => {
  const stamps = [
    { slug: "brick-blaster", game: "Brick Blaster", name: "Grid Breaker", icon: "🧱", goal: "Clear the first board in Campaign or Classic." },
    { slug: "sky-temple-3d-rise-of-the-relic-master", game: "Sky Temple 3D", name: "Dawn Keeper", icon: "💎", goal: "Collect the Dawn Relic beside the first bridge in the Sky Garden." },
    { slug: "kasi-quest", game: "Kasi Quest", name: "Gate Opener", icon: "🗝️", goal: "Open the Warm-Up Rooftops gate in the first campaign level." },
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
  function award(slug) {
    const stamp = stamps.find(item => item.slug === slug);
    if (!stamp) return;
    try {
      const day = Math.floor(Date.now() / 86400000);
      const previous = readStamp(slug);
      if (previous === day) return;
      localStorage.setItem(prefix + slug, String(day));
      window.dispatchEvent(new Event("wga:passport"));
      if (previous !== null) return;
      const notice = document.createElement("div");
      notice.className = "arcadeStampNotice";
      notice.setAttribute("role", "status");
      document.body.append(notice);
      notice.textContent = stamp.icon + "  Passport stamp earned · " + stamp.name;
      setTimeout(() => notice.remove(), 3600);
    } catch { /* Storage can be unavailable. Gameplay continues. */ }
  }
  const api = { stamps, prefix, readStamp, award };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.WgaPassport = api;
})();
