"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

// Reuse the shipped game document with an opaque sandbox origin. Only the game's
// public assets are needed. Platform, passport and navigation controls belong to full play.
function practiceDocument(html: string, url: URL) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const folder = new URL("./", url).href;
  doc.documentElement.dataset.cataloguePreview = "";
  for (const tag of doc.querySelectorAll("script, link[rel=stylesheet]")) {
    const src = tag.getAttribute("src") || tag.getAttribute("href");
    if (!src || !new URL(src, url).href.startsWith(folder)) tag.remove();
  }
  for (const anchor of doc.querySelectorAll("a[href]")) anchor.removeAttribute("href");
  const base = doc.createElement("base");
  base.href = folder;
  const policy = doc.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = `default-src 'none'; base-uri ${url.origin}; script-src ${folder} ${url.origin}/previews/practice.js; style-src 'unsafe-inline' ${folder}; img-src ${folder} data: blob:; connect-src ${folder}; media-src ${folder} blob:; font-src ${folder}; worker-src blob:; form-action 'none'`;
  doc.head.prepend(policy, base);
  const script = doc.createElement("script");
  script.src = url.origin + "/previews/practice.js";
  doc.head.append(script);
  return "<!doctype html>" + doc.documentElement.outerHTML;
}

export function GamePreviewCard({ title, href, launchHref, className, art, children, clip, entry }: {
  title: string; href: string; launchHref: string; className: string; art: ReactNode; children: ReactNode; clip: string; entry: string;
}) {
  const [showClip, setShowClip] = useState(false);
  const [open, setOpen] = useState(false);
  const [documentHtml, setDocumentHtml] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const card = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function glance() {
    if (!open && !document.hidden && matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) setShowClip(true);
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
  useEffect(() => {
    if (!open) return;
    const modal = dialog.current!;
    modal.showModal();
    const controller = new AbortController();
    const url = new URL(entry, window.location.href);
    fetch(url, { signal: controller.signal, credentials: "omit" }).then(async response => {
      if (!response.ok) throw Error("Game unavailable");
      const html = await response.text();
      if (!controller.signal.aborted) setDocumentHtml(practiceDocument(html, url));
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    function onMessage(event: MessageEvent) {
      if (event.origin === "null" && event.source === frame.current?.contentWindow && event.data === "wga:close-preview") modal.close();
    }
    window.addEventListener("message", onMessage);
    return () => { controller.abort(); window.removeEventListener("message", onMessage); };
  }, [entry, open]);

  return <article ref={card} className={className}
    onPointerEnter={event => { if (event.pointerType === "mouse") glance(); }}
    onPointerLeave={() => setShowClip(false)}
    onFocus={event => { if (event.target.matches(":focus-visible")) glance(); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setShowClip(false); }}
    onKeyDown={event => { if (event.key === "Escape") setShowClip(false); }}>
    <div className="cataloguePreviewMedia">
      <Link href={href} tabIndex={-1} aria-hidden="true">{art}</Link>
      {showClip && <video key={clip} className="catalogueClip" src={`/previews/${clip}.webm`} muted playsInline autoPlay
        aria-hidden="true" onEnded={() => setShowClip(false)} onError={() => setShowClip(false)} />}
      <button ref={trigger} className="cataloguePreviewButton" type="button" aria-label={`Preview ${title}`} aria-haspopup="dialog"
        onClick={() => { setShowClip(false); setDocumentHtml(""); setReady(false); setError(false); setOpen(true); }}>▷ Preview</button>
    </div>
    <Link className="cataloguePreviewBody" href={href} aria-label={`Play ${title}`}>{children}</Link>
    {open && <dialog ref={dialog} className="cataloguePreviewDialog" aria-label={`${title} playable preview`}
      onClose={() => { setOpen(false); setShowClip(false); trigger.current?.focus({preventScroll: true}); }}>
      <header><div><strong>{title}</strong><small>Practice run · Progress lasts until you close the preview</small></div>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close preview">Close ✕</button></header>
      <div className="cataloguePracticeStage" aria-busy={!ready && !error}>
        {!ready && <p role="status">{error ? "This preview couldn’t load." : "Loading game…"}</p>}
        {documentHtml && <iframe ref={frame} title={`Practice ${title}`} sandbox="allow-scripts" srcDoc={documentHtml}
          style={{ visibility: ready ? "visible" : "hidden" }} onLoad={() => setReady(true)} />}
      </div>
      <footer><a href={launchHref}>Open full game →</a></footer>
    </dialog>}
  </article>;
}
