"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DAY_MS } from "@/lib/dailyFeaturedGame";

export function DailyPickRollover({ utcDay }: { utcDay: number }) {
  const router = useRouter();
  useEffect(() => {
    function checkDay() {
      if (!document.hidden && Math.floor(Date.now() / DAY_MS) > utcDay) router.refresh();
    }
    const timeout = window.setTimeout(checkDay, Math.max(0, (utcDay + 1) * DAY_MS - Date.now()));
    document.addEventListener("visibilitychange", checkDay);
    window.addEventListener("pageshow", checkDay);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", checkDay);
      window.removeEventListener("pageshow", checkDay);
    };
  }, [router, utcDay]);
  return null;
}
