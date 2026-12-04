// The game and the library must agree on which district entries are playable.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NeonCheckpoint = api;
})(globalThis, function () {
  const key = "gg_neon_hover_runner_zone_v1";
  const names = [
    "Skyline Warmup",
    "Metro Surge",
    "Data Tunnel",
    "Reactor Bridge",
    "Apex Night Run",
  ];
  function read(storage) {
    try {
      const c = JSON.parse(storage.getItem(key));
      if (
        !c ||
        !Number.isInteger(c.zone) ||
        c.zone < 1 ||
        c.zone >= names.length ||
        !Number.isInteger(c.lives) ||
        c.lives < 1 ||
        c.lives > 5 ||
        !Number.isSafeInteger(c.rewards) ||
        c.rewards < 0 ||
        !Number.isFinite(c.score) ||
        c.score < 0 ||
        !Number.isFinite(c.distance) ||
        c.distance <= 0 ||
        !Number.isFinite(c.charge) ||
        c.charge < 0 ||
        c.charge > 1 ||
        !Number.isSafeInteger(c.combo) ||
        c.combo < 0 ||
        ![c.boost, c.shield, c.magnet, c.comboTime].every(
          (t) => Number.isFinite(t) && t >= 0 && t <= 7,
        )
      )
        return null;
      return c;
    } catch {
      return null;
    }
  }

  function card(storage) {
    const c = read(storage);
    if (!c) return null;
    const title = names[c.zone];
    return {
      slug: "neon-hover-runner",
      game: "Neon Hover Runner",
      title,
      detail:
        "District " +
        (c.zone + 1) +
        " of " +
        names.length +
        " at entry / " +
        Math.floor(c.score) +
        " pts / " +
        c.lives +
        (c.lives === 1 ? " life" : " lives") +
        ". Choose Resume " +
        title +
        ".",
      href: "/games/neon-hover-runner/index.html?resume=1",
    };
  }
  return { key, names, read, card };
});
