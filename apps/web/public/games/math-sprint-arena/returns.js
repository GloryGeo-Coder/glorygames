(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MathReturns = api;
})(globalThis, function () {
  const sprintKey = "wga_math_sprint_arena_v4_sprint";
  function validSprint(L, v) {
    if (
      !v ||
      v.version !== 1 ||
      !Number.isInteger(v.level) ||
      v.level < 1 ||
      v.level > 52 ||
      !Number.isInteger(v.round) ||
      v.round < 0 ||
      v.round > 4
    )
      return false;
    for (const k of ["score", "xp", "streak", "coins", "gems", "stars"])
      if (!Number.isFinite(v[k]) || v[k] < 0 || v[k] > 1000000000) return false;
    if (
      !Number.isInteger(v.lives) ||
      v.lives < 0 ||
      v.lives > 3 ||
      !Number.isInteger(v.playerLane) ||
      v.playerLane < 0 ||
      v.playerLane > 2 ||
      typeof v.muted !== "boolean" ||
      typeof v.answered !== "boolean"
    )
      return false;
    if (
      !v.question ||
      typeof v.question.text !== "string" ||
      v.question.text.length > 240 ||
      typeof v.question.explanation !== "string" ||
      v.question.explanation.length > 400 ||
      !["string", "number"].includes(typeof v.question.answer) ||
      !L.rational(v.question.answer)
    )
      return false;
    if (
      !Array.isArray(v.options) ||
      v.options.length !== 4 ||
      !v.options.every((x) => L.rational(x)) ||
      v.options.filter((x) => String(x) === String(v.question.answer))
        .length !== 1
    )
      return false;
    if (
      !Number.isFinite(v.timeLeft) ||
      v.timeLeft < 0 ||
      !Number.isFinite(v.maxTime) ||
      v.maxTime < 8 ||
      v.maxTime > 22 ||
      v.timeLeft > v.maxTime
    )
      return false;
    if (
      v.pending !== null &&
      (!v.pending ||
        !["round", "retry", "over"].includes(v.pending.kind) ||
        !Number.isFinite(v.pending.remaining) ||
        v.pending.remaining < 0 ||
        v.pending.remaining > 1)
    )
      return false;

    return true;
  }
  const time = (s) =>
    Number.isSafeInteger(s?.updatedAt) && s.updatedAt > 0 ? s.updatedAt : 0;
  function worked(s) {
    return (
      s &&
      (s.index > 0 ||
        s.draft !== "" ||
        s.steps.some((step) => step.done || step.hints || step.mistakes))
    );
  }
  function pick(L, profile, sprint) {
    const choices = [];
    for (const { grade } of L.paths) {
      const slots = L.sessionsFor(profile, grade);
      const unlocked = L.unlocked(profile, grade);
      for (const mode of ["adventure", "learn", "revision"]) {
        const s = slots[mode],
          next =
            mode === "adventure" &&
            unlocked > L.pathFor(grade).start &&
            !profile.results[L.missions[unlocked].id];
        const active = worked(s) && s.index < 5;
        if (!active && !next) continue;
        const mission = active ? s.mission : unlocked;
        const label = {
          adventure: "Adventure",
          learn: "Practice",
          revision: "Review",
        }[mode];
        const title =
          mode === "revision"
            ? "Review with Pi-Bot"
            : L.missions[mission].title;
        const task = active
          ? "Puzzle " +
            (s.index + 1) +
            " of 5" +
            (s.steps[s.index].done ? " / solved, ready to advance" : "")
          : "Next unlocked mission";
        choices.push({
          grade,
          mode,
          mission,
          title,
          detail: "Grade " + grade + " / " + label + " / " + task,
          at: time(s),
          priority:
            (grade === profile.activeGrade ? 4 : 0) +
            (profile.activeMode === mode ? 2 : 0) +
            (active ? 1 : 0),
        });
      }
    }
    if (
      validSprint(L, sprint) &&
      sprint.lives > 0 &&
      sprint.pending?.kind !== "over" &&
      !(sprint.level === 52 && [1, 2, 3].includes(sprint.levelResults?.[52]))
    ) {
      choices.push({
        mode: "sprint",
        title: "Timed Sprint",
        detail:
          "Level " +
          sprint.level +
          " / Round " +
          (sprint.round + 1) +
          " of 5. Choose Continue when ready.",
        at: time(sprint),
        priority: 0,
      });
    }
    return (
      choices.sort((a, b) => b.at - a.at || b.priority - a.priority)[0] || null
    );
  }
  function read(storage, key) {
    try {
      return JSON.parse(storage.getItem(key));
    } catch {
      return null;
    }
  }
  function card(L, storage) {
    const item = pick(
      L,
      L.normalize(read(storage, L.KEY)),
      read(storage, sprintKey),
    );
    if (!item) return null;
    return {
      slug: "math-sprint-arena",
      game: "Math Sprint Arena",
      title: item.title,
      detail: item.detail,
      href: "/games/math-sprint-arena/index.html?resume=1",
    };
  }
  return { pick, card, read, sprintKey, validSprint, worked };
});
