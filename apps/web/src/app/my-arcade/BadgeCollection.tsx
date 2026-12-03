"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gamePagePath } from "@/lib/gamePaths";
import { badgeCard, type Badge } from "./badgeCard";

export function ShareBadge({ badge, close }: { badge: Badge; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const captionBox = useRef<HTMLTextAreaElement>(null);
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [message, setMessage] = useState("");
  const url = "https://webgamearena.com" + (badge.tournament ? "/tournaments?week="+badge.tournament : badge.cup ? "/my-arcade#weekly-cup" : gamePagePath(badge.slug));
  const text = badge.tournament ? "I earned "+badge.name+" in "+badge.game+" on WebGameArena! "+badge.goal+"." : badge.cup ? "I won the " + badge.name + " Weekly Arcade Cup on WebGameArena! Try this week's three games." : "I earned " + badge.name + " in " + badge.game + " on WebGameArena! Can you earn it too?";
  const caption = text + " " + url;
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    let active = true, objectUrl = "";
    badgeCard(badge).then(blob => {
      if (!active) return;
      const file = new File([blob], badge.slug + "-badge.png", { type: "image/png" });
      objectUrl = URL.createObjectURL(blob);
      setImage({ file, url: objectUrl });
    }).catch(() => { if (active) setMessage("Card unavailable. You can still share the caption and link."); });
    return () => { active = false; node.close(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [badge]);

  async function share() {
    const data: ShareData = { title: badge.name, text, url };
    try {
      if (image && navigator.canShare?.({ ...data, files: [image.file] })) data.files = [image.file];
      await navigator.share(data);
    } catch (error) {
      if ((error as Error).name !== "AbortError") setMessage("Try saving the image and copying the caption instead.");
    }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(caption); setMessage("Caption and game link copied."); }
    catch { captionBox.current?.select(); setMessage("Select Copy on the highlighted caption."); }
  }
  return <dialog ref={dialog} className="badgeDialog" aria-labelledby="shareTitle" onCancel={close}>
    <div className="shareHeading"><h2 id="shareTitle">Share {badge.name}</h2><button onClick={close}>Close</button></div>
    {image && <img src={image.url} width="1080" height="1080" alt={badge.name + (badge.cup ? " cup won " : " badge earned in ") + badge.game} />}
    <textarea aria-label="Caption and game link" readOnly value={caption} ref={captionBox} onFocus={e => e.target.select()} />
    <div className="shareActions">
      {typeof navigator.share === "function" && <button onClick={share}>Share to apps</button>}
      {image && <a download={image.file.name} href={image.url}>Save PNG</a>}
      <button onClick={copy}>Copy caption</button>
    </div>
    <p>Share the public {badge.tournament ? "tournament" : badge.cup ? "cup" : "game"} link</p>
    <div className="shareLinks">
      <a target="_blank" rel="noopener noreferrer" href={"https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url)}>Facebook</a>
      <a target="_blank" rel="noopener noreferrer" href={"https://wa.me/?text=" + encodeURIComponent(caption)}>WhatsApp</a>
      <a target="_blank" rel="noopener noreferrer" href={"https://twitter.com/intent/tweet?text=" + encodeURIComponent(caption)}>X</a>
      <a target="_blank" rel="noopener noreferrer" href={"https://www.reddit.com/submit?url=" + encodeURIComponent(url) + "&title=" + encodeURIComponent(text)}>Reddit</a>
    </div>
    <div role="status">{message}</div>
    <p>For Instagram, TikTok or another app, save the card and paste the caption into your post. Check your audience first. Younger players should ask a grown-up for help.</p>
  </dialog>;
}

export function BadgeCollection({ stamps, earned }: { stamps: Badge[]; earned: string[] }) {
  const [selected, setSelected] = useState("");
  const [filter, setFilter] = useState("All");
  const owned = new Set(earned);
  const share = stamps.find(s => selected === s.slug && owned.has(s.slug));
  const visible = stamps.filter(s => filter === "All" || owned.has(s.slug) === (filter === "Earned"));
  return <>
    <progress aria-label="Passport collection" value={earned.length} max={stamps.length} />
    <p>Meet a goal in the game to unlock its badge here. Replay <Link href="/#featured-game">today’s pick</Link> to complete its goal again on a new day. Badges stay in this browser.</p>
    <div className="badgeFilters" role="group" aria-label="Show badges">
      {["All", "Earned", "To unlock"].map(name => <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}
    </div>
    {!visible.length && <p>{filter === "Earned" ? "Play a game and meet its goal to share your first badge." : "Full passport! You earned every badge."}</p>}
    <ul className="maStamps">{visible.map(s => <li key={s.slug}>
      <Link href={gamePagePath(s.slug)} data-earned={owned.has(s.slug)}>
        <span className="maSeal" aria-hidden="true">{s.icon}</span>
        <span><small>{owned.has(s.slug) ? "✓ Earned" : "To unlock"} · {s.game}</small>
          <strong>{s.name}</strong>{s.goal}</span>
      </Link>
      {owned.has(s.slug) && <button aria-label={"Share " + s.name} onClick={() => setSelected(s.slug)}>Share badge ↗</button>}
    </li>)}</ul>
    {share && <ShareBadge badge={share} close={() => setSelected("")} />}
  </>;
}
