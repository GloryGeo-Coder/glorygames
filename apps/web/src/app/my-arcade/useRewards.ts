"use client";
import { useEffect, useState } from "react";
import { DAY_MS } from "@/lib/dailyFeaturedGame";
import type { Preferences } from "./profile";
import type { Badge } from "./badgeCard";

export type Edition = { start: number; name: string; games: Badge[] };
export type Season = {
  start: number;
  number: number;
  name: string;
  rounds: { start: number; games: Badge[] }[];
  done: string[];
};
type Cup = Edition & { done: string[] };
type Streak = {
  start: number;
  current: number;
  best: number;
  counted: boolean;
  recent: boolean[];
};
const passport =
  require("../../../public/games/_shared/arcade-passport.js") as {
    championship(
      day: number,
      read?: boolean,
    ): { day: number; now: Season; history: Season[] };
    prefix: string;
    stamps: Badge[];
    readStamp(slug: string): number | null;
    edition(day: number): Edition;
    weeklyCup(day: number): Cup;
    rememberCup(cup: Cup): boolean;
    trophyShelf(day: number): Edition[];
    streak(day: number, shelf: Edition[]): Streak;
  };
export const stamps = passport.stamps;
const profileKey = passport.prefix + "profile";
const avatarKey = passport.prefix + "avatar";
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
export const weekLabel = (day: number) => dayFormat.format(day * DAY_MS);

// The order corresponds to the nine portraits in arcade-avatars.webp.
const collection = [
  {
    id: "pixel",
    name: "Pixel",
    title: "Arcade starter",
    metric: "stamps",
    target: 0,
  },
  {
    id: "ember",
    name: "Ember",
    title: "First steps",
    metric: "stamps",
    target: 1,
  },
  {
    id: "atlas",
    name: "Atlas",
    title: "Game scout",
    metric: "stamps",
    target: 3,
  },
  {
    id: "zip",
    name: "Zip",
    title: "Trail finder",
    metric: "stamps",
    target: 6,
  },
  {
    id: "nova",
    name: "Nova",
    title: "Halfway hero",
    metric: "stamps",
    target: 12,
  },
  {
    id: "sol",
    name: "Sol",
    title: "Passport champion",
    metric: "stamps",
    target: 24,
  },
  {
    id: "dash",
    name: "Dash",
    title: "Back for more",
    metric: "weeks",
    target: 2,
  },
  {
    id: "violet",
    name: "Violet",
    title: "Four in a row",
    metric: "weeks",
    target: 4,
  },
  {
    id: "blaze",
    name: "Blaze",
    title: "Cup champion",
    metric: "cups",
    target: 1,
  },
] as const;
export function rewardsFor(
  stampCount: number,
  best: number,
  cups: number,
  selected: string | null,
) {
  const totals = { stamps: stampCount, weeks: best, cups };
  const items = collection.map((item, index) => {
    const value = totals[item.metric];
    const goal =
      item.metric === "weeks"
        ? item.target + " weeks in a row"
        : item.metric === "cups"
          ? "Win a Weekly Cup"
          : item.target === 0
            ? "Starter avatar"
            : item.target + " Passport stamp" + (item.target === 1 ? "" : "s");
    return { ...item, index, goal, value, unlocked: value >= item.target };
  });
  const avatar = items.find((a) => a.id === selected && a.unlocked) || items[0];
  return { items, avatar };
}
export type Portrait = ReturnType<typeof rewardsFor>["avatar"];

function snapshot(day: number) {
  const edition = passport.edition(day);
  const empty = {
    cup: { ...edition, done: [] as string[] },
    shelf: [] as Edition[],
    earned: [] as string[],
    recentStamp: "",
    streak: {
      start: edition.start,
      current: 0,
      best: 0,
      counted: false,
      recent: Array<boolean>(6).fill(false),
    },
    ...rewardsFor(0, 0, 0, null),
    season: passport.championship(day, false),
    profile: null as string | null,
    saved: false,
  };

  try {
    const cup = passport.weeklyCup(day);
    let saved = true;
    try {
      passport.rememberCup(cup);
    } catch {
      saved = false;
    }
    const shelf = passport.trophyShelf(day);
    const earned = stamps
      .filter((s) => {
        const date = passport.readStamp(s.slug);
        return (
          date !== null &&
          Number.isSafeInteger(date) &&
          date >= 0 &&
          date <= day
        );
      })
      .map((s) => s.slug);
    const streak = passport.streak(day, shelf);
    return {
      cup,
      shelf,
      earned,
      recentStamp: earned.filter(slug => (passport.readStamp(slug) ?? 0) > 0)
        .sort((a,b) => (passport.readStamp(b) ?? 0) - (passport.readStamp(a) ?? 0))[0] || "",
      season: passport.championship(day),
      profile: localStorage.getItem(profileKey),
      streak,
      saved,
      ...rewardsFor(
        earned.length,
        streak.best,
        shelf.length,
        localStorage.getItem(avatarKey),
      ),
    };
  } catch {
    return empty;
  }
}
export function useRewards() {
  const [state, setState] = useState<ReturnType<typeof snapshot>>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    let timer: number;
    function refresh() {
      const day = Math.floor(Date.now() / DAY_MS);
      setState(snapshot(day));
      window.clearTimeout(timer);
      timer = window.setTimeout(
        refresh,
        Math.max(100, (day + 1) * DAY_MS - Date.now() + 50),
      );
    }
    function storage(e: StorageEvent) {
      if (!e.key || e.key.startsWith(passport.prefix)) {
        if (!e.key || e.key === avatarKey) setMessage("");
        refresh();
      }
    }
    refresh();
    window.addEventListener("storage", storage);
    window.addEventListener("wga:passport", refresh);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", storage);
      window.removeEventListener("wga:passport", refresh);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function choose(id: string) {
    const day = Math.floor(Date.now() / DAY_MS);
    const item = snapshot(day).items.find((a) => a.id === id);
    if (!item?.unlocked) return;
    try {
      localStorage.setItem(avatarKey, id);
      setState(snapshot(day));
      setMessage(item.name + " is your My Arcade avatar on this device.");
    } catch {
      setMessage(
        "This browser couldn’t save your avatar. Check storage and try again.",
      );
    }
  }
  function saveProfile(next: Preferences) {
    try {
      localStorage.setItem(profileKey, JSON.stringify(next));
      setState(snapshot(Math.floor(Date.now() / DAY_MS)));
      return true;
    } catch {
      return false;
    }
  }
  return { state, choose, message, saveProfile };
}
export type Rewards = NonNullable<ReturnType<typeof useRewards>["state"]>;
