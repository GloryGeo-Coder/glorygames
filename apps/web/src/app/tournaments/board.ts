import {
  edition,
  localEntry,
  saveEntry,
} from "../../../public/games/_shared/tournament.mjs";
export type Standing = {
  name: string;
  rank: number;
  score: number;
  total: number;
  position: number;
};
export type Board = {
  now: number;
  current: number;
  n: number;
  open: boolean;
  rows: Standing[];
};
export const fmt = (score: number) => score.toLocaleString("en");
export const dates = (n: number) =>
  [edition(n).start, edition(n).end - 1]
    .map((ms) =>
      new Date(ms).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    )
    .join(" – ");
export async function fetchBoard(n?: number, alias?: string): Promise<Board> {
  const params = new URLSearchParams();
  if (n) params.set("week", String(n));
  if (alias) params.set("alias", alias);
  const r = await fetch("/api/tournaments?" + params, { cache: "no-store" });
  if (!r.ok) throw Error("Rankings are unavailable. Please refresh shortly.");
  const b = await r.json();
  if (
    !Array.isArray(b.rows) ||
    !Number.isSafeInteger(b.now) ||
    b.n !== (n || b.current)
  )
    throw Error("Please refresh the standings.");
  return b;
}
export function award(b: Board) {
  if (b.n >= b.current) return;
  const e = localEntry(localStorage, b.n),
    row = b.rows.find((x) => x.name === e?.alias);
  if (!row || !e || e.award) return;
  saveEntry(localStorage, b.n, {
    ...e,
    award: { rank: row.rank, score: row.score, total: row.total },
  });
  window.dispatchEvent(new Event("wga-trophy"));
}
