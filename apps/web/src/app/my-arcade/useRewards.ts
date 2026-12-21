"use client";
import { useEffect, useState } from "react";
import { hasTransfer } from "@/lib/transferState.mjs";
import { DAY_MS } from "@/lib/dailyFeaturedGame";
import type { Preferences } from "./profile";
import type { Badge } from "./badgeCard";
import { progression } from "./progression";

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
    readStamp(slug: string, persist?: boolean): number | null;
    edition(day: number): Edition;
    weeklyCup(day: number): Cup;
    completedCup(cup: Cup): boolean;
    rememberCup(cup: Cup): boolean;
    trophyShelf(day: number): Edition[];
    originalRankEnd: number;
    originalStamp(slug: string, day: number): boolean;
    streak(day: number, shelf: Edition[]): Streak;
  };
export const stamps = passport.stamps;
const planet = require("../../../public/games/planet-builders/campaign.js");

function earnedStamps(day: number, persist: boolean) {
  return stamps.filter(({ slug }) => {
    const date = passport.readStamp(slug, persist);
    return date !== null && Number.isSafeInteger(date) && date >= 0 && date <= day;
  }).map(({ slug }) => slug);
}

// Browsing a guide should never migrate a save or write a trophy. Include a
// completed current cup even before My Arcade has put it on the shelf.
function readHeaderRank(day: number) {
  try {
    const shelf = passport.trophyShelf(day);
    const cup = passport.weeklyCup(day);
    if (passport.completedCup(cup) && !shelf.some(item => item.start === cup.start))
      shelf.push(cup);
    const { total, current, next, remaining } = progression({
      earned: earnedStamps(day, false), planetChapters: planet.medals(localStorage), shelf, season: passport.championship(day),
    }, stamps);
    return { total, current, next, remaining };
  } catch {
    return null;
  }
}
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
    planetChapters: 0,
    earlierXP: 0,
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
      if (!hasTransfer(localStorage)) passport.rememberCup(cup);
    } catch {
      saved = false;
    }
    const shelf = passport.trophyShelf(day);
    const earned = earnedStamps(day, !hasTransfer(localStorage));
    const cutoff = Math.min(day, passport.originalRankEnd);
    const earlierXP: number = progression({
      earned: earned.filter(slug => passport.originalStamp(slug, day)),
      season: passport.championship(cutoff),
      shelf: shelf.filter(cup => cup.start <= cutoff),
    }, stamps).total;
    const streak = passport.streak(day, shelf);
    return {
      cup,
      shelf,
      earned,
      planetChapters: planet.medals(localStorage) as number,
      earlierXP,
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
function subscribe(refreshDay: (day: number) => void, onAvatarChange?: () => void) {
  let timer: number;
  function refresh() {
    const day = Math.floor(Date.now() / DAY_MS);
    refreshDay(day);
    window.clearTimeout(timer);
    timer = window.setTimeout(
      refresh,
      Math.max(100, (day + 1) * DAY_MS - Date.now() + 50),
    );
  }
  function storage(e: StorageEvent) {
    if (!e.key || e.key === planet.key || e.key.startsWith(passport.prefix) ||
        /^(gg_brick_blaster_campaign_v1|wga_kasi_quest_v3_campaign|wga_skytemple_)/.test(e.key)) {
      if (!e.key || e.key === avatarKey) onAvatarChange?.();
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
}

export function useHeaderRank() {
  const [rank, setRank] = useState<ReturnType<typeof readHeaderRank>>();
  useEffect(() => subscribe(day => setRank(readHeaderRank(day))), []);
  return rank;
}

export function useRewards() {
  const [state, setState] = useState<ReturnType<typeof snapshot>>();
  const [message, setMessage] = useState("");
  useEffect(() => subscribe(day => setState(snapshot(day)), () => setMessage("")), []);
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
