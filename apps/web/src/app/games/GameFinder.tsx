"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CatalogueCard } from "@/components/CatalogueCard";
import { GameThumb } from "@/components/GameThumb";
import { useArcade } from "@/components/GuestArcade";
import { ResumeList, useResumeCards } from "@/components/ResumeCards";
import { gamePagePath } from "@/lib/gamePaths";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import {
  browseUrl,
  categoryKey,
  categoryLabel,
  difficulty,
  duration,
  filters,
  makePicker,
  matches,
  order,
  profile,
  saves,
  type Game,
} from "@/lib/gameDiscovery";
import styles from "./finder.module.css";

const { stamps, readStamp } =
  require("../../../public/games/_shared/arcade-passport.js") as {
    stamps: { slug: string }[];
    readStamp: (slug: string) => number | null;
  };
type Filters = ReturnType<typeof filters>;

function useMissingBadges() {
  const [missing, setMissing] = useState<string[] | null>(null);
  useEffect(() => {
    function update() {
      try {
        setMissing(
          stamps.filter((s) => readStamp(s.slug) === null).map((s) => s.slug),
        );
      } catch {
        setMissing(null);
      }
    }
    update();
    const events = ["pageshow", "storage", "wga:passport", "focus"];
    events.forEach((e) => window.addEventListener(e, update));
    return () => events.forEach((e) => window.removeEventListener(e, update));
  }, []);
  return missing;
}

function Facts({ game }: { game: Game }) {
  const info = profile(game.slug);
  if (!info) return null;
  return (
    <div className={styles.facts}>
      <span>
        <i aria-hidden="true" data-level={info.level}>
          <b />
          <b />
          <b />
        </i>
        {difficulty[info.level]}
      </span>
      <span>~{info.estimate}</span>
      <span>{saves[info.save]}</span>
    </div>
  );
}

function Surprise({
  games,
  cards,
}: {
  games: Game[];
  cards: ReturnType<typeof useResumeCards>;
}) {
  const titleId = useId();
  const pick = useRef(makePicker());
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [slug, setSlug] = useState("");
  const game = games.find((g) => g.slug === slug);
  const saved = cards.find((c) => c.slug === slug);
  const draw = () => setSlug(pick.current(games.map((g) => g.slug)));
  useEffect(() => {
    const el = dialog.current;
    if (game && !el?.open) el?.showModal();
    if (!game && el?.open) el.close();
  }, [game]);
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className={styles.gold}
        onClick={draw}
        disabled={!games.length}
        aria-haspopup="dialog"
      >
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="currentColor"
          transform="rotate(-12)"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          {[
            [8, 8],
            [16, 8],
            [12, 12],
            [8, 16],
            [16, 16],
          ].map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r="1.55" />
          ))}
        </svg>
        Surprise Me
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => {
          setSlug("");
          trigger.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {game && (
          <div>
            <div className={styles.art}>
              <GameThumb key={slug} slug={slug} title={game.title} />
            </div>
            <button
              className={styles.close}
              type="button"
              aria-label="Close suggestion"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            <div className={styles.body}>
              <div aria-live="polite" aria-atomic="true">
                <small className={styles.kicker}>
                  Your pick · {categoryLabel(game.category || "Arcade")}
                </small>
                <h2 id={titleId}>{game.title}</h2>
                {saved ? (
                  <p>
                    <strong>{saved.title}</strong>
                    <br />
                    {saved.detail}
                  </p>
                ) : (
                  <>
                    <Facts game={game} />
                    <p>{profile(slug)?.goal || game.description}</p>
                  </>
                )}
              </div>
              <a
                className={styles.gold}
                data-arcade-launch={slug}
                href={saved?.href || gameLaunchPath(slug)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {saved ? "Continue" : "Play now"} ↗
              </a>
              <div className={styles.actions}>
                <a href={gamePagePath(slug)}>Game guide</a>
                {games.length > 1 && (
                  <button type="button" onClick={draw}>
                    Pick again
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

export default function GameFinder({
  games,
  initial,
}: {
  games: Game[];
  initial: Filters;
}) {
  const { library, ready, warning } = useArcade();
  const headingId = useId(),
    optionsId = useId();
  const [expanded, setExpanded] = useState(false);
  const cards = useResumeCards();
  const missing = useMissingBadges();
  const [f, setFilters] = useState(initial);
  const [personal, setPersonal] = useState("");
  const local = ready && !warning ? personal : "";
  const active =
    (local === "recent" && !library.remember) ||
    (local === "badges" && !missing)
      ? ""
      : local;
  const categories = [
    ...new Set(games.map((g) => categoryKey(g.category || "arcade"))),
  ].sort();
  if (f.category && !categories.includes(f.category))
    categories.push(f.category);
  const results = matches(games, f).filter((g) =>
    active === "saved"
      ? cards.some((c) => c.slug === g.slug)
      : active === "favourites"
        ? library.favourites.includes(g.slug)
        : active === "recent"
          ? !library.recent.includes(g.slug)
          : active === "badges"
            ? missing?.includes(g.slug)
            : true,
  );

  useEffect(() => {
    function restore() {
      setFilters(
        filters(Object.fromEntries(new URLSearchParams(location.search))),
      );
      setPersonal(history.state?.arcadeFilter || "");
    }
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  function change(next: Filters, mine = active) {
    setFilters(next);
    setPersonal(mine);
    // Keep private library choices out of shared URLs. Next preserves its own routing state.
    history.replaceState({ arcadeFilter: mine }, "", browseUrl(next));
  }
  const hasFilters = browseUrl(f) !== "/games" || !!active;
  const select = (
    key: keyof Filters,
    label: string,
    all: string,
    options: Record<string, string>,
  ) => (
    <label>
      {label}
      <select
        aria-label={label}
        name={key}
        value={f[key]}
        onChange={(e) => change(filters({ ...f, [key]: e.target.value }))}
      >
        <option value="">{all}</option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      {!hasFilters && <ResumeList compact cards={cards} />}
      <div className={"container " + styles.finder}>
        <section aria-labelledby={headingId}>
          <div className={styles.panel}>
            <div className={styles.top}>
              <div>
                <small className={styles.kicker}>
                  WebGameArena · Game finder
                </small>
                <h1 className="libraryHeading" id={headingId}>
                  Browse Games
                </h1>
              </div>
              {ready && (
                <Surprise
                  games={results}
                  cards={active === "saved" ? cards : []}
                />
              )}
            </div>
            <p>
              Difficulty and time are estimates for the first goal on each card.
              Surprise Me picks from your matches.
            </p>
            <form
              action="/games"
              method="get"
              role="search"
              onSubmit={(e) => e.preventDefault()}
            >
              <label className={styles.search}>
                Search games
                <input
                  name="q"
                  type="search"
                  maxLength={100}
                  value={f.q}
                  placeholder="Try space, racing or maths"
                  onChange={(e) => change({ ...f, q: e.target.value })}
                />
              </label>
              {ready && (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={expanded}
                  aria-controls={optionsId}
                  onClick={() => setExpanded((value) => !value)}
                >
                  {expanded ? "Hide filters" : "Filters and sorting"}{" "}
                  <span aria-hidden="true">{expanded ? "−" : "+"}</span>
                </button>
              )}
              <div
                id={optionsId}
                className={styles.options}
                data-folded={ready && !expanded}
              >
                {select(
                  "category",
                  "Category",
                  "All categories",
                  Object.fromEntries(
                    categories.map((c) => [c, categoryLabel(c)]),
                  ),
                )}
                {select(
                  "difficulty",
                  "Difficulty",
                  "Any difficulty",
                  difficulty,
                )}
                {select("time", "Time to first goal", "Any length", duration)}
                {select("save", "Progress", "Any save style", saves)}
                {ready && (
                  <label>
                    My Arcade
                    <select
                      aria-label="My Arcade filter"
                      value={active}
                      disabled={!!warning}
                      onChange={(e) => change(f, e.target.value)}
                    >
                      <option value="">All games</option>
                      <option value="favourites">My favourites</option>
                      <option value="recent" disabled={!library.remember}>
                        Outside my last 8
                      </option>
                      <option value="saved">
                        Continue playing ({cards.length})
                      </option>
                      <option value="badges" disabled={!missing}>
                        Badges to earn
                      </option>
                    </select>
                  </label>
                )}
                {select("sort", "Sort by", "Catalogue order", order)}
              </div>
              <noscript>
                <button type="submit">Find games</button>
              </noscript>
            </form>
          </div>
          <div className={styles.results}>
            <div role="status" aria-atomic="true">
              <strong>
                {results.length} of {games.length} games
              </strong>
              <div className={styles.summary}>
                {[
                  f.category && categoryLabel(f.category),
                  f.difficulty && difficulty[f.difficulty],
                  f.time && duration[f.time],
                  f.save && saves[f.save],
                  active === "favourites" && "My favourites",
                  active === "recent" && "Outside my last 8",
                  active === "saved" && "Continue playing",
                  active === "badges" && "Badges to earn",
                  f.sort && order[f.sort],
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
            {hasFilters && (
              <a
                href="/games"
                onClick={(e) => {
                  e.preventDefault();
                  change(filters(), "");
                }}
              >
                Reset filters
              </a>
            )}
          </div>
          {!results.length && (
            <p>
              {active === "saved" && !cards.length ? (
                <>
                  No Continue cards on this device yet.{" "}
                  <a href="/game-saves">See which games support them</a>.
                </>
              ) : active === "favourites" && !library.favourites.length ? (
                "Tap the heart on a game to add it to your favourites on this device."
              ) : (
                "No games match this combination. Try a different time or clear a filter."
              )}
            </p>
          )}
          {active === "saved" ? (
            <ResumeList
              cards={results.flatMap((g) =>
                cards.filter((c) => c.slug === g.slug),
              )}
            />
          ) : (
            <div className="grid">
              {results.map((g) => (
                <CatalogueCard
                  key={g.slug}
                  slug={g.slug}
                  title={g.title}
                  className="tile"
                  art={
                    <div className="thumb">
                      <GameThumb slug={g.slug} title={g.title} />
                    </div>
                  }
                >
                  <div className="tileBody">
                    <small className={styles.kicker}>
                      {categoryLabel(g.category || "arcade")}
                    </small>
                    <div className="tileTitle">{g.title}</div>
                    <Facts game={g} />
                    <div className={styles.goal}>
                      {profile(g.slug)?.goal || g.description}
                    </div>
                    <div className="tileActions">
                      <span className="playBtn">Play →</span>
                    </div>
                  </div>
                </CatalogueCard>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
