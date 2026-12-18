"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function DailyPickRollover({ refreshAt }: { refreshAt: number }) {
  const router = useRouter();
  useEffect(() => {
    function checkDay() {
      if (!document.hidden && Date.now() >= refreshAt) router.refresh();
    }
    const timeout = window.setTimeout(checkDay, Math.max(0, refreshAt - Date.now()));
    document.addEventListener("visibilitychange", checkDay);
    window.addEventListener("pageshow", checkDay);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", checkDay);
      window.removeEventListener("pageshow", checkDay);
    };
  }, [router, refreshAt]);
  return null;
}
