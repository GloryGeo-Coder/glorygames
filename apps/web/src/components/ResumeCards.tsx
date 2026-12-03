"use client";

import { useEffect, useState } from "react";
import { isResumeKey, readResumeCards } from "@/lib/resumeCards.mjs";
import { GameThumb } from "./GameThumb";

export function useResumeCards() {
  const [cards, setCards] = useState<ReturnType<typeof readResumeCards>>([]);
  useEffect(() => {
    function refresh() {
      try { setCards(readResumeCards(window.localStorage)); } catch { setCards([]); }
    }
    function onStorage(event: StorageEvent) { if (isResumeKey(event.key)) refresh(); }
    function onVisible() { if (!document.hidden) refresh(); }
    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return cards;
}

export function ResumeCards() {
  return <ResumeList cards={useResumeCards()} />;
}

export function ResumeList({ cards }: { cards: ReturnType<typeof readResumeCards> }) {
  if (!cards.length) return null;

  return <section className="section container resumeSection" aria-labelledby="resume-heading">
    <h2 id="resume-heading">Continue playing</h2>
    <ul>{cards.map(card => <li key={card.slug}>
      <a data-arcade-launch={card.slug} href={card.href} aria-label={`Continue ${card.game}: ${card.title}. ${card.detail}`}>
        <span className="resumeArt"><GameThumb slug={card.slug} title="" /></span>
        <span className="resumeCopy"><b>{card.game}</b><strong>{card.title}</strong><small>{card.detail}</small></span>
        <span className="resumeAction">Continue →</span>
      </a>
    </li>)}</ul>
  </section>;
}
