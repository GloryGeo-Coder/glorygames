"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function DailyPickRollover({ refreshAt }: { refreshAt: number }) {
  const router = useRouter();
  useEffect(() => {
    function checkDay() {
      if (!document.hidden && Date.now() >= refreshAt) router.refresh();
    }
    let timeout: number;
    function schedule() {
      window.clearTimeout(timeout);
      // Let the router restore history before refreshing a cached page.
      if (!document.hidden) timeout = window.setTimeout(checkDay, Math.max(0, refreshAt - Date.now()));
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("pageshow", schedule);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, [router, refreshAt]);
  return null;
}
