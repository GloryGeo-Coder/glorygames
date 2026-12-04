import { alphabet, codeOf } from "./rooms.mjs";
export const stages = ["Quarter-finals", "Semi-finals", "Championship final"];
export const cupLife = 24 * 60 * 60 * 1000,
  absenceWait = 120000;
export const isCup = (s) =>
  typeof s === "string" && new RegExp("^K[" + alphabet + "]{13}$").test(s);
export const isAudience = (s) =>
  typeof s === "string" && /^V[0-9a-f]{64}$/.test(s);
export const normalize = (s) => (isAudience(s) ? s : codeOf(s));
export const prettyCup = (s) => s.match(/.{1,4}/g)?.join("-") || "";
export const firstStage = (n) => (n > 4 ? 0 : n > 2 ? 1 : 2);
export function status(m, now) {
  if (m.winner !== null) return m.reason === "bye" ? "Bye" : "Final result";
  if (m.pair.includes(null)) return "Awaiting winners";
  if (!m.start) return m.attempt > 1 ? "Replay" : "Ready check";
  if (now < m.start) return "Countdown";
  return now < m.end ? "Live" : "Checking scores";
}
