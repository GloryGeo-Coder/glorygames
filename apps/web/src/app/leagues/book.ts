import { leagueCode } from "@/lib/leagues.mjs";
const prefix = "wga_league_v1:";
export type Entry = {
  code: string;
  player: string;
  title: string;
  owner: boolean;
};
export const fresh = () => crypto.randomUUID().replaceAll("-", "");
export function saved(code: string): Entry | undefined {
  try {
    const e = JSON.parse(localStorage.getItem(prefix + code) || "null");
    if (leagueCode(code) && e?.code === code && /^[a-f0-9]{32}$/.test(e.player))
      return e;
  } catch {}
}
export function book(): Entry[] {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .map((k) => saved(k.slice(prefix.length)))
      .filter((x): x is Entry => !!x);
  } catch {
    return [];
  }
}
export function save(e: Entry) {
  localStorage.setItem(prefix + e.code, JSON.stringify(e));
}
export function forget(code: string) {
  localStorage.removeItem(prefix + code);
}
