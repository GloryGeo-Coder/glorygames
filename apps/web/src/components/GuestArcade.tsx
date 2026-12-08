"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { changeLibrary, decodeLibrary, emptyLibrary, libraryKey, known, type Change } from "@/lib/myArcade";

const Guest = createContext({ library: emptyLibrary, ready: false, warning: "", change: (_: Change) => {} });
export const useArcade = () => useContext(Guest);

export function GuestArcade({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState(emptyLibrary);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  function refresh() {
    try { setLibrary(decodeLibrary(localStorage.getItem(libraryKey))); }
    catch { setWarning("Browser storage is blocked. My Arcade cannot save changes here."); }
    setReady(true);
  }
  function change(action: Change) {
    try {
      const current = decodeLibrary(localStorage.getItem(libraryKey));
      const next = changeLibrary(current, action);
      if (next !== current) localStorage.setItem(libraryKey, JSON.stringify(next));
      setLibrary(next);
      setWarning("");
    } catch { setWarning("Could not save to My Arcade. Check this browser’s storage settings."); }
  }
  useEffect(() => {
    refresh();
    function onStorage(e: StorageEvent) { if (!e.key || e.key === libraryKey) refresh(); }
    function launch(e: MouseEvent) {
      if (e.button > 1 || !(e.target instanceof Element)) return;
      const link = e.target.closest<HTMLAnchorElement>("a[data-arcade-launch]");
      const slug = link?.dataset.arcadeLaunch;
      if (slug && link?.origin === location.origin) change({ type: "launch", slug });
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("click", launch, true);
    document.addEventListener("auxclick", launch, true);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("click", launch, true);
      document.removeEventListener("auxclick", launch, true);
    };
  }, []);
  return <Guest.Provider value={{ library, ready, change, warning }}>
    {warning && <div className="arcadeWarning" role="status">{warning} <button onClick={() => setWarning("")}>Dismiss</button></div>}
    {children}
  </Guest.Provider>;
}

export function Favourite({ slug, title, compact = false }: { slug: string; title: string; compact?: boolean }) {
  const { library, ready, change } = useArcade();
  if (!known(slug)) return null;
  const saved = library.favourites.includes(slug);
  return <button type="button" className={compact ? "arcadeHeart compact" : "arcadeHeart"}
    aria-label={`Favourite ${title}`} aria-pressed={saved} disabled={!ready}
    title={saved ? "Remove from favourites" : "Save to My Arcade"}
    onClick={() => change({ type: "favourite", slug })}>
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 21 3.8 13C-2 6.9 6.1-.7 12 5.6 17.9-.7 26 6.9 20.2 13Z" />
    </svg>{!compact && (saved ? "Saved to My Arcade" : "Add to favourites")}
  </button>;
}
