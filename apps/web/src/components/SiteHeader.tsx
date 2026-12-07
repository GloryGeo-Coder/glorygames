"use client";

import Link from "next/link";
import { PUBLIC_SIGNUP_ENABLED } from "@/lib/launchPolicy";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { useHeaderRank } from "@/app/my-arcade/useRewards";
import { number } from "@/app/my-arcade/progression";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/games", label: "Games" },
  { href: "/my-arcade", label: "My Arcade" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/community", label: "Community" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { user, loading } = useCurrentUser();
  const rank = useHeaderRank();
  const xp = rank ? number(rank.total) : "—";
  const rankHint = rank
    ? rank.current.name + (rank.next ? " · " + number(rank.remaining) + " XP to " + rank.next.name : " · Highest rank")
    : rank === null ? "Device progress unavailable" : "Loading device progress";

  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const isPlayRoute = pathname?.startsWith("/play");

  useEffect(() => {
    setMenuOpen(false);
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    if (!isPlayRoute || menuOpen) return;

    const timer = window.setTimeout(() => {
      setHidden(true);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [isPlayRoute, menuOpen, pathname]);

  useEffect(() => {
    let lastY = window.scrollY;

    function onScroll() {
      const currentY = window.scrollY;

      setScrolled(currentY > 8);

      if (menuOpen) {
        setHidden(false);
        lastY = currentY;
        return;
      }

      const scrollingDown = currentY > lastY + 8;
      const scrollingUp = currentY < lastY - 8;

      if (scrollingDown && currentY > 80) {
        setHidden(true);
      }

      if (scrollingUp || currentY < 40) {
        setHidden(false);
      }

      lastY = currentY;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError("");
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST", credentials: "include", cache: "no-store",
      });
      if (!response.ok) throw new Error("Sign-out unconfirmed");
      window.dispatchEvent(new Event("wga:user-changed"));
      window.location.href = "/";
    } catch {
      setSignOutError("Sign-out could not be confirmed. Please retry.");
      setSigningOut(false);
    }
  }

  const activePath = pathname || "/";

  function currentLink(href: string) {
    return activePath === href || (href === "/games" && activePath.startsWith("/play/")) || (href !== "/" && activePath.startsWith(href + "/"));
  }

  const authControls = user ? (
    <>
      <span className="wgaUserPill" title={user.email}>
        <span className="wgaDisplayName">👤 {user.displayName}</span>
      </span>

      <button type="button" className="wgaLogoutButton" onClick={signOut} disabled={signingOut}>
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
      {signOutError ? <span role="alert">{signOutError}</span> : null}
    </>
  ) : (
    <>
      <Link className="pill" href="/login">
        {loading ? "Checking…" : "Sign in"}
      </Link>

      {PUBLIC_SIGNUP_ENABLED ? <Link className="cta smallCta" href="/signup">Create account</Link> : <Link className="cta smallCta" href="/games">Play as guest</Link>}
    </>
  );

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
      className={[
        "wgaHeader",
        scrolled ? "isScrolled" : "",
        hidden ? "isHidden" : "",
        menuOpen ? "isOpen" : "",
        isPlayRoute ? "isPlayRoute" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="wgaHeaderInner">
        <Link className="wgaBrand" href="/" aria-label="WebGameArena home">
          <img className="arenaMark" src="/future-play/arena-mark.webp" alt="" width="53" height="44" />

          <span className="wgaBrandText">
            <strong>WebGame<span>Arena</span></strong>
          </span>
        </Link>

        <nav className="wgaDesktopNav" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={currentLink(link.href) ? "page" : undefined}
              className={currentLink(link.href) ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <a className="wgaNavXp" href="/my-arcade#rank"
          title={rankHint}
          aria-label={(rank ? xp + " XP earned. " : "") + rankHint + ". View My Arcade rank on this device"}
          onClick={() => setMenuOpen(false)}>
          <svg viewBox="0 0 24 26" aria-hidden="true" width="20" height="22">
            <path d="M12 1 22 5 21 17 12 25 3 17 2 5Z" fill="#134e42" stroke="currentColor" strokeWidth="1.6"/>
            <path d="m12 5 2 4.5 5 .5-3.7 3.4 1 5-4.3-2.6-4.3 2.6 1-5L5 10l5-.5Z" fill="currentColor"/>
          </svg>
          <span>{xp} XP</span>
        </a>
        <div className="wgaDesktopActions">{authControls}</div>

        <button
          type="button"
          className="wgaMenuButton"
          ref={menuButton}
          aria-controls="wga-mobile-navigation"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => {
            setHidden(false);
            setMenuOpen((value) => !value);
          }}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div id="wga-mobile-navigation" className="wgaMobilePanel" hidden={!menuOpen}>
        <nav className="wgaMobileNav" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} aria-current={currentLink(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}

          <div className="wgaMobileAuth">{authControls}</div>
        </nav>
      </div>
    </header>
  );
}
