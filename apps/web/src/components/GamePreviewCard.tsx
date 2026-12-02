"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function GamePreviewCard({ title, href, className, art, children, clip }: {
  title: string; href: string; className: string; art: ReactNode; children: ReactNode; clip: string;
}) {
  const [showClip, setShowClip] = useState(false);
  const card = useRef<HTMLAnchorElement>(null);

  function glance() {
    if (!document.hidden && matchMedia("(prefers-reduced-motion: no-preference)").matches) setShowClip(true);
  }
  useEffect(() => {
    if (!showClip) return;
    function stop() { setShowClip(false); }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) stop(); });
    if (card.current) observer.observe(card.current);
    document.addEventListener("visibilitychange", stop);
    motion.addEventListener("change", stop);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", stop); motion.removeEventListener("change", stop); };
  }, [showClip]);

  return <Link ref={card} href={href} aria-label={`Play ${title}`} className={className}
    onPointerEnter={event => { if (event.pointerType === "mouse") glance(); }}
    onPointerLeave={() => setShowClip(false)}
    onFocus={event => { if (event.currentTarget.matches(":focus-visible")) glance(); }}
    onBlur={() => setShowClip(false)}
    onKeyDown={event => { if (event.key === "Escape") setShowClip(false); }}>
    <div className="cataloguePreviewMedia">
      {art}
      {showClip && <video key={clip} className="catalogueClip" src={`/previews/${clip}.webm`} muted playsInline autoPlay
        aria-hidden="true" onEnded={() => setShowClip(false)} onError={() => setShowClip(false)} />}
    </div>
    {children}
  </Link>;
}
