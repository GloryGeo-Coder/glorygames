import { world, loadWorld, saveKey } from "./model.mjs";
import { citySave } from "./settlement.mjs";
export const kinds = [
  "free",
  "bridge",
  "garage",
  "canal",
  "district",
  "upstairs",
  "city",
];
export const orderKey = "wga.brick.edited.v1";
function order(storage) {
  try {
    const list = JSON.parse(storage.getItem(orderKey));
    return Array.isArray(list) ? list.filter((k) => kinds.includes(k)) : [];
  } catch {
    return [];
  }
}
export function rememberEdit(storage, kind) {
  const list = order(storage);
  if (list[0] !== kind)
    storage.setItem(
      orderKey,
      JSON.stringify([kind, ...list.filter((k) => k !== kind)]),
    );
}
// Compare against the loaded starter layout, including the populated town and shop.
// Moving the camera or visiting a different block alone is not a build.
function layout(data) {
  const { focus, name, ...rest } = data;
  return JSON.stringify(rest, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
function saved(storage, kind) {
  if (!kinds.includes(kind) || !storage.getItem(saveKey(kind))) return null;
  const data = loadWorld(kind, storage),
    initial = world(kind);
  const baseline = loadWorld(kind, {
    getItem: () =>
      kind === "city" ? citySave(initial) : JSON.stringify(initial),
  });
  if (layout(data) === layout(baseline)) return null;
  return data;
}
function pick(storage, preferred) {
  let active;
  try {
    active = storage.getItem("wga.brick.active");
  } catch {
    return null;
  }
  for (const kind of new Set([
    preferred,
    ...order(storage),
    active,
    ...kinds,
  ])) {
    try {
      const data = saved(storage, kind);
      if (!data) continue;
      return { kind, data };
    } catch {
      /* Try the next readable world. */
    }
  }
  return null;
}
export function returnCard(storage) {
  const result = pick(storage);
  if (!result) return null;
  const { kind, data } = result;
  const titles = {
    free: "Free Build",
    bridge: "Bridge the Gap",
    garage: "Vehicle Workshop",
    canal: "Canal Crossing",
    district: "Market District",
    upstairs: "Flat Above the Shop",
    city: "Settlement Builder",
  };
  const count = data.pieces.length;
  const detail = [
    count + " brick" + (count === 1 ? "" : "s"),
    data.complete
      ? "Challenge complete"
      : data.stage
        ? "Checkpoint " + data.stage
        : data.boatPassed
          ? "Ferry crossing saved"
          : null,
    data.freightStop ? "Freight stops " + data.freightStop + "/4" : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    slug: "brick-playground-3d",
    game: "Brick Playground 3D",
    title: titles[kind],
    detail,
    href: "/play/brick-playground-3d?resume=1&world=" + kind,
  };
}
export function requestedWorld(storage, search) {
  const params = new URLSearchParams(search),
    kind = params.get("world");
  if (params.get("resume") !== "1") return null;
  return pick(storage, kind)?.kind ?? null;
}
