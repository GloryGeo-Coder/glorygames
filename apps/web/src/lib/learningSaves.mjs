// Keep the curriculum bundles off the guest dashboard until this browser
// actually contains a matching save. Reuse the games' own validation rules.
export const learningKeys = [
  "wga_math_sprint_learning_v1",
  "wga_math_sprint_arena_v4_sprint",
  "wga_science_chemistry_v1",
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
  return (await Promise.all([maths(), science()])).filter(Boolean);
}
