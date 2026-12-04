(function (root) {
  const key = "bioquest.guardians.grade4.v1";
  function catalogue(paths) {
    return Object.fromEntries(
      Object.entries(paths).map(([g, ms]) => [
        g,
        ms.map((m) => ({
          id: m.id,
          title: m.title,
          counts: m.tasks.map((t) => t.items?.length || t.order?.length || 1),
        })),
      ]),
    );
  }
  function checkpoint(s, g, id) {
    const current = s.checkpoints?.[g] ?? (g === 4 ? s.checkpoint : null);
    return current?.mission === id ? current : s.otherMissions?.[id];
  }
  function pick(s, paths) {
    if (!s || typeof s !== "object") return null;
    const done = new Set(Array.isArray(s.completed) ? s.completed : []),
      notes = new Set(Array.isArray(s.observations) ? s.observations : []);
    const choices = [];
    for (const grade of [4, 5, 6, 7, 8, 9, 10]) {
      const ms = paths[grade],
        current = s.checkpoints?.[grade] ?? (grade === 4 ? s.checkpoint : null);
      for (const [index, m] of ms.entries()) {
        const cp = checkpoint(s, grade, m.id),
          count = m.counts[cp?.task];
        const valid =
          cp?.mission === m.id &&
          Number.isInteger(cp.task) &&
          count > 0 &&
          Number.isInteger(cp.item) &&
          cp.item >= 0 &&
          cp.item < count;
        const review =
          valid && cp.reviewPending === true && cp.item === count - 1;
        const work =
          valid &&
          (cp.task > 0 ||
            cp.item > 0 ||
            cp.mistakes > 0 ||
            cp.hint === true ||
            review);
        const next = !done.has(m.id) && (index > 0 || notes.has(m.id));
        if (work || next) {
          const detail = review
            ? "Review discovery " + (cp.task + 1)
            : valid
              ? "Investigation " +
                (cp.task + 1) +
                " of " +
                m.counts.length +
                (count > 1 ? " · Step " + (cp.item + 1) + " of " + count : "")
              : index
                ? "Next unlocked expedition"
                : "Field note saved";
          choices.push({
            grade,
            index,
            title: m.title,
            detail: "Grade " + grade + " · " + detail,
            priority:
              (grade === (s.lastGrade ?? s.selectedGrade) ? 8 : 0) +
              (work && current?.mission === m.id ? 4 : 0) +
              (next ? 2 : 0) +
              (work ? 1 : 0),
          });
        }
        if (!done.has(m.id)) break;
      }
    }
    return choices.sort((a, b) => b.priority - a.priority)[0] || null;
  }
  const api = { key, catalogue, checkpoint, pick };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.BioReturns = api;
})(globalThis);
