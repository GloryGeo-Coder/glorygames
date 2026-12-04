"use client";

import { useEffect, useState } from "react";
import { isResumeKey, readResumeCards } from "@/lib/resumeCards.mjs";
import { adventureCards, adventureKeys } from "@/lib/adventureSaves.mjs";
import { learningCards, learningKeys } from "@/lib/learningSaves.mjs";
import { useArcade } from "./GuestArcade";
import { GameThumb } from "./GameThumb";

export function useResumeCards() {
  const {
    library: { recent },
  } = useArcade();
  const [cards, setCards] = useState<ReturnType<typeof readResumeCards>>([]);
  useEffect(() => {
    let revision = 0;
    async function refresh() {
      const current = ++revision;
      try {
        const storage = window.localStorage;
        const basic = readResumeCards(storage);
        const [extra, learning] = await Promise.all([
          adventureCards(storage),
          learningCards(storage),
        ]);
        if (current === revision) setCards([...basic, ...extra, ...learning]);
      } catch {
        if (current === revision) setCards([]);
      }
    }
    function onStorage(event: StorageEvent) {
      if (
        isResumeKey(event.key) ||
        (event.key &&
          (adventureKeys.includes(event.key) ||
            learningKeys.includes(event.key)))
      )
        refresh();
    }
    function onVisible() {
      if (!document.hidden) refresh();
    }
    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      revision++;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  const rank = (slug: string) =>
    recent.includes(slug) ? recent.indexOf(slug) : Infinity;
  return [...cards].sort((a, b) => rank(a.slug) - rank(b.slug));
}

export function ResumeCards() {
  return <ResumeList compact cards={useResumeCards()} />;
}

export function ResumeList({
  cards,
  compact = false,
}: {
  cards: ReturnType<typeof readResumeCards>;
  compact?: boolean;
}) {
  if (!cards.length) return null;

  return (
    <section
      className="section container resumeSection"
      aria-labelledby="resume-heading"
    >
      <h2 id="resume-heading">Continue playing</h2>
      <ul>
        {(compact ? cards.slice(0, 3) : cards).map((card) => (
          <li key={card.slug}>
            <a
              data-arcade-launch={card.slug}
              href={card.href}
              aria-label={`Continue ${card.game}: ${card.title}. ${card.detail}`}
            >
              <span className="resumeArt">
                <GameThumb slug={card.slug} title="" />
              </span>
              <span className="resumeCopy">
                <b>{card.game}</b>
                <strong>{card.title}</strong>
                <small>{card.detail}</small>
              </span>
              <span className="resumeAction">Continue →</span>
            </a>
          </li>
        ))}
      </ul>
      {compact && cards.length > 3 && (
        <p>
          <a className="resumeAll" href="/my-arcade#saves">
            View all {cards.length} saves in My Arcade →
          </a>
        </p>
      )}
    </section>
  );
}
