export const key = "wga.kasi2.orlando-east.v1";
export const fresh = () => ({
  v: 1,
  met: false,
  pads: 0,
  arena: false,
  round: 0,
  shade: false,
  poster: false,
  clean: true,
});
export function valid(p) {
  return (
    !!p &&
    typeof p === "object" &&
    !Array.isArray(p) &&
    Object.keys(p).length === 8 &&
    p.v === 1 &&
    ["met", "arena", "shade", "poster", "clean"].every(
      (k) => typeof p[k] === "boolean",
    ) &&
    [p.pads, p.round].every((n) => Number.isInteger(n) && n >= 0 && n <= 3) &&
    (!p.pads || p.met) &&
    (!p.arena || p.pads === 3) &&
    (!p.round || p.arena) &&
    (!p.poster || p.shade)
  );
}
export function load(store) {
  try {
    const raw = store.getItem(key);
    if (!raw) return { p: fresh() };
    const p = JSON.parse(raw);
    if (valid(p)) return { p, exists: true };
  } catch {}
  return {
    p: fresh(),
    warning:
      "Save unavailable or unreadable. Check browser storage before leaving.",
    blocked: true,
  };
}
// All achievements are monotonic. A stale tab must never roll a completed level back.
export function save(store, p) {
  try {
    const old = load(store);
    if (old.blocked || !valid(p)) return false;
    const prev = old.p,
      merged = {
        ...p,
        pads: Math.max(prev.pads, p.pads),
        round: Math.max(prev.round, p.round),
      };
    for (const k of ["met", "shade", "poster", "arena"]) merged[k] ||= prev[k];
    merged.clean =
      prev.pads === 3
        ? prev.clean || (prev.round === 3 && p.round === 3 && p.clean)
        : prev.clean && p.clean;
    store.setItem(key, JSON.stringify(merged));
    return true;
  } catch {
    return false;
  }
}
