"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { analyticsPage, createPublicAnalytics } from "@/lib/publicAnalytics";

export default function AnalyticsChoices({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const controller = useRef<ReturnType<typeof createPublicAnalytics> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const prompted = useRef(false);
  const [open, setOpen] = useState(false);
  const eligible = enabled && !!pathname && !!analyticsPage(pathname);
  const [adult, setAdult] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const instance = createPublicAnalytics(window, document, enabled);
    controller.current = instance;
    const leave = () => { instance.stop(); setAdult(false); setAllowed(false); };
    window.addEventListener("pagehide",leave);
    return () => { window.removeEventListener("pagehide",leave); instance.stop(); controller.current = null; };
  }, [enabled]);

  useEffect(() => {
    if (!analyticsPage(pathname || "")) { setAdult(false); setAllowed(false); }
    controller.current?.sync(pathname || "");
  }, [pathname]);

  // Stop collection before a same-tab navigation into an unmeasured route.
  useEffect(() => {
    if (!enabled) return;
    const beforeNavigation = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.target === "_blank") return;
      const target = new URL(link.href, window.location.href);
      if (target.origin !== window.location.origin || !analyticsPage(target.pathname)) {
        controller.current?.stop(); setAllowed(false); setAdult(false);
      }
    };
    document.addEventListener("click", beforeNavigation, true);
    return () => document.removeEventListener("click", beforeNavigation, true);
  }, [enabled]);

  useEffect(() => {
    if (!eligible) {
      setOpen(false);
      return;
    }
    if (prompted.current) return;
    prompted.current = true;
    // Remember presentation only. Permission never survives a document reload.
    try {
      if (window.sessionStorage.getItem("wga:analytics:shown") === "1") return;
      window.sessionStorage.setItem("wga:analytics:shown", "1");
    } catch { /* The shared layout still remembers this visit in memory. */ }
    setOpen(true);
  }, [eligible]);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || !open || !eligible) return;
    panel.showModal();
    return () => panel.close();
  }, [open, eligible]);

  if (!eligible) return null;

  function dismiss() {
    setAdult(false);
    setOpen(false);
  }

  function decline() {
    controller.current?.stop(allowed);
    setAllowed(false); setAdult(false); setOpen(false);
  }

  return (
    <>
      <button className="analyticsSettings" type="button" aria-haspopup="dialog"
        onClick={() => setOpen(true)}>Analytics settings</button>
      {open && <dialog ref={dialog} className="analyticsChoices analyticsChoicePanel"
        id="analytics-choice-panel" aria-labelledby="analytics-title"
        onCancel={event => { event.preventDefault(); dismiss(); }}>
        <div className="analyticsHeading">
          <h2 id="analytics-title">Optional analytics</h2>
          <button type="button" aria-label="Close" onClick={dismiss}>×</button>
        </div>
        <p>Help us understand which games people play and for how long. Adults can share page views, game titles, starts and active time with WebGameArena and Google Analytics. Under 18, unsure or sharing with a child? Continue without analytics.</p>
        <details><summary>How your data is used</summary>
          <p>Google receives cookie identifiers, IP and device information and may process data outside South Africa. Our private dashboard stores daily totals for 30 days. No scores, chats or account details are included. <Link href="/privacy">Privacy details</Link> · <Link href="/cookies">Cookie details</Link></p>
          <p>You can reopen Analytics settings in the footer. Permission covers this page and the latest game opened from it while this tab remains open. Reload or withdraw to stop. Google account settings allow technical support, industry contributions and business recommendations.</p>
        </details>
        {!allowed ? <label className="analyticsAdultChoice"><input type="checkbox" checked={adult} onChange={event => setAdult(event.target.checked)} /> I am 18 or over and using this browser myself.</label> : <p role="status">Analytics is on for this tab and its latest game until you withdraw or reload. Before handing this browser to someone else, withdraw below.</p>}
        <div className="analyticsChoiceActions">
          {!allowed ? <button className="pill" type="button" disabled={!adult} onClick={() => { if (controller.current?.grant(adult)) { setAllowed(true); dismiss(); } }}>Allow analytics</button> : null}
          <button className="pill" type="button" onClick={decline}>{allowed ? "Withdraw analytics" : "Continue without analytics"}</button>
        </div>
      </dialog>}
    </>
  );
}
