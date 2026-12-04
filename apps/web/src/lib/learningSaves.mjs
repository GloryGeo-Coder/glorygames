// Keep the curriculum bundles off the guest dashboard until this browser
// actually contains a matching save. Reuse the games' own validation rules.
export const learningKeys = [
  "wga_math_sprint_learning_v1",
  "wga_math_sprint_arena_v4_sprint",
  "wga_science_chemistry_v1",
  "bioquest.guardians.grade4.v1",
  "wga_map_master_world_progress_v1",
  "wga_map_master_world_learning_v1",
  "wga_physics_adventure_v1",
  "wga.brick.active",
  "wga.brick.edited.v1",
  ...["free", "bridge", "garage", "canal", "district", "upstairs", "city"].map(
    (kind) => "wga.brick-playground.v1." + kind,
  ),
];
export async function learningCards(storage) {
  async function maths() {
    try {
      if (
        !storage.getItem(learningKeys[0]) &&
        !storage.getItem(learningKeys[1])
      )
        return null;
      const [{ default: data }, { default: returns }] = await Promise.all([
        import("../../public/games/math-sprint-arena/learning-data.js"),
        import("../../public/games/math-sprint-arena/returns.js"),
      ]);
      return returns.card(data, storage);
    } catch {
      return null;
    }
  }
  async function science() {
    try {
      if (!storage.getItem(learningKeys[2])) return null;
      const { default: data } = await import(
        "../../public/games/science-lab-dash/chemistry-data.js"
      );
      return data.returnCard(data.load(storage));
    } catch {
      return null;
    }
  }
  async function biology() {
    try {
      const raw = storage.getItem(learningKeys[3]);
      if (!raw) return null;
      const [{ default: R }, { default: paths }] = await Promise.all([
        import("../../public/games/bioquest-guardians-of-life/returns.js"),
        import("./bioMissions.mjs"),
      ]);
      const item = R.pick(JSON.parse(raw), paths);
      if (!item) return null;
      return {
        slug: "bioquest-guardians-of-life",
        game: "BioQuest: Guardians of Life",
        title: item.title,
        detail: item.detail,
        href: "/games/bioquest-guardians-of-life/index.html?resume=1",
      };
    } catch {
      return null;
    }
  }
  async function geography() {
    try {
      if (
        !storage.getItem(learningKeys[4]) &&
        !storage.getItem(learningKeys[5])
      )
        return null;
      const [{ default: C }, { default: E }] = await Promise.all([
        import("../../public/games/map-master-africa/academy-content.js"),
        import("../../public/games/map-master-africa/academy-engine.js"),
      ]);
      const item = E.create(C.missions, storage).destination();
      if (!item) return null;
      const m = C.missions[item.mission];
      return {
        slug: "map-master-africa",
        game: "Map Master Africa",
        title: m.title,
        detail: "Grade " + m.grade + " / " + item.detail,
        href: "/games/map-master-africa/index.html?resume=1",
      };
    } catch {
      return null;
    }
  }
  async function physics() {
    try {
      if (!storage.getItem("wga_physics_adventure_v1")) return null;
      const { default: A } = await import(
        "../../public/games/physics-force-lab/adventure-data.js"
      );
      return A.returnPoint(A.load(storage));
    } catch {
      return null;
    }
  }
  async function bricks() {
    try {
      if (
        !learningKeys.some(
          (k) => k.startsWith("wga.brick-playground.") && storage.getItem(k),
        )
      )
        return null;
      const { returnCard } = await import(
        "../../public/games/brick-playground-3d/returns.mjs"
      );
      return returnCard(storage);
    } catch {
      return null;
    }
  }
  return (
    await Promise.all([
      maths(),
      science(),
      biology(),
      geography(),
      physics(),
      bricks(),
    ])
  ).filter(Boolean);
}
