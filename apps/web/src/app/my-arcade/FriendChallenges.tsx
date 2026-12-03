"use client";
import { useEffect, useState, useRef } from "react";
import { MatchCard } from "./MatchCard";
import { GameThumb } from "@/components/GameThumb";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { gamePagePath } from "@/lib/gamePaths";
import { adjectives, nouns, profileFor } from "./profile";
import { stamps, type Rewards } from "./useRewards";
import {
  GAME_START_BUTTONS,
  matchPrefix,
  arenaPrefix,
  arenaHistory,
  rememberScore,
  receiveResult,
  opponent,
  matches,
  startMatch,
  encodeMatch,
  decodeMatch,
  compare,
} from "../../../public/games/_shared/friend-match.mjs";

type Side = { ref?: string; name: number; score: number };
type Invite = { slug: string; host: Side; reply: Side | null };
type Attempt = {
  ref?: string;
  id: string;
  slug: string;
  name: number;
  score: number;
  target: Side | null;
  at: number;
};
type View =
  | { kind: "new"; slug: string }
  | { kind: "attempt"; id: string }
  | { kind: "invite"; value: Invite }
  | { kind: "invalid" };
// Version 1 links use the original 16-by-16 nickname order. Keep these lists stable.
export const nickname = (n: number) =>
  adjectives[Math.floor(n / 16)] + " " + nouns[n % 16];
const games = stamps
  .filter((g) => Object.hasOwn(GAME_START_BUTTONS, g.slug))
  .sort((a, b) => a.game.localeCompare(b.game, "en"));
const number = (n: number) => n.toLocaleString("en");
const title = (slug: string) => games.find((g) => g.slug === slug)!.game;
export const gameTitle = title;
const initial: View = { kind: "new", slug: "word-dash" };

function ShareLink({
  slug,
  host,
  reply,
}: {
  slug: string;
  host: Side;
  reply: Side | null;
}) {
  const url =
    "https://webgamearena.com/challenge-arena" + encodeMatch(slug, host, reply);
  const text = reply
    ? nickname(host.name) +
      " " +
      number(host.score) +
      " vs " +
      nickname(reply.name) +
      " " +
      number(reply.score) +
      " in " +
      title(slug) +
      ". See the result and play a rematch!"
    : nickname(host.name) +
      " scored " +
      number(host.score) +
      " in " +
      title(slug) +
      " on WebGameArena. Can you beat it? Play and send your result back!";
  const field = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied. Paste it into your message.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setNotice("Copy the selected link using your device.");
    }
  }
  async function share() {
    try {
      await navigator.share({
        title: "WebGameArena friend challenge",
        text,
        url,
      });
      setNotice("");
    } catch (e) {
      setNotice(
        (e as Error).name === "AbortError"
          ? "Sharing cancelled."
          : "Copy the link and paste it into your app.",
      );
    }
  }
  return (
    <div className="duelShare">
      <h3>{reply ? "Send your result back" : "Invite a friend"}</h3>
      <p>{text}</p>
      <input
        ref={field}
        readOnly
        value={url}
        aria-label={reply ? "Result link" : "Challenge link"}
        onFocus={(e) => e.target.select()}
      />
      <div className="duelActions">
        {typeof navigator.share === "function" && (
          <button onClick={share}>
            {reply ? "Share result" : "Share challenge"}
          </button>
        )}
        <button onClick={copy}>
          {reply ? "Copy result link" : "Copy challenge link"}
        </button>
      </div>
      <small>
        Anyone with this link can see the game, arcade nicknames and scores
        shown above. It is a snapshot. Send a fresh link if the score changes.
        Ask a grown-up before sharing if you’re under 18.
      </small>
      <div role="status">{notice}</div>
    </div>
  );
}

function Scoreboard({
  host,
  reply,
  local,
}: {
  host: Side;
  reply: Side | null;
  local: boolean;
}) {
  const outcome = reply ? compare(host, reply) : null;
  const leader =
    outcome?.winner === "host"
      ? nickname(host.name) + (host.name === reply?.name ? " (challenger)" : "")
      : local
        ? "You"
        : reply
          ? nickname(reply.name) +
            (host.name === reply.name ? " (opponent)" : "")
          : "";
  return (
    <div className="duelBoard" aria-live="polite">
      <div className="duelSides">
        <div>
          <small>{local && !reply ? "Target" : "Challenger"}</small>
          <strong>{nickname(host.name)}</strong>
          <b>{number(host.score)}</b>
        </div>
        <span aria-hidden="true">VS</span>
        <div>
          <small>{local ? "Your best" : "Opponent"}</small>
          <strong>{reply ? nickname(reply.name) : "Your turn"}</strong>
          <b>{reply ? number(reply.score) : "—"}</b>
        </div>
      </div>
      <strong className="duelOutcome">
        {outcome
          ? outcome.winner === "tie"
            ? "It’s a tie!"
            : leader +
              (leader === "You" ? " lead by " : " leads by ") +
              number(outcome.gap) +
              (outcome.gap === 1 ? " point" : " points")
          : "Score more than " + number(host.score) + " to win."}
      </strong>
    </div>
  );
}

export function FriendChallenges({
  state,
  arena = false,
}: {
  state: Rewards;
  arena?: boolean;
}) {
  const { prefs } = profileFor(state, stamps, state.profile);
  const name = adjectives.indexOf(prefs.first) * 16 + nouns.indexOf(prefs.last);
  const [historyRows, setHistoryRows] = useState<
    ReturnType<typeof arenaHistory>
  >([]);
  const [rows, setRows] = useState<Attempt[]>([]);
  const [view, setView] = useState<View>(initial);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const panel = useRef<HTMLElement>(null);
  function refresh() {
    try {
      setRows(matches(localStorage));
      setHistoryRows(arenaHistory(localStorage));
      setBlocked(false);
    } catch {
      setBlocked(true);
    }
  }
  useEffect(() => {
    function route() {
      const hash = location.hash;
      if (hash.startsWith("#challenge=")) {
        const slug = hash.slice("#challenge=".length);
        setView(
          games.some((g) => g.slug === slug)
            ? { kind: "new", slug }
            : { kind: "invalid" },
        );
        setError("");
        panel.current?.scrollIntoView();
        return;
      }
      if (!hash.startsWith("#duel=")) return;
      const value = decodeMatch(hash);
      if (value?.reply) {
        try {
          if (receiveResult(localStorage, value))
            window.dispatchEvent(new Event("wga-arena"));
          refresh();
        } catch {
          setBlocked(true);
        }
      }
      setView(value ? { kind: "invite", value } : { kind: "invalid" });
      setError("");
      panel.current?.scrollIntoView();
    }
    function storage(e: StorageEvent) {
      if (
        !e.key ||
        e.key.startsWith(matchPrefix) ||
        e.key.startsWith(arenaPrefix)
      )
        refresh();
    }
    refresh();
    try {
      const id = sessionStorage.getItem("wga-active-match");
      if (
        location.hash === "#friends" &&
        id &&
        matches(localStorage).some((r) => r.id === id)
      )
        setView({ kind: "attempt", id });
    } catch {
      /* Recent challenges remain available when session storage is blocked. */
    }
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function select(next: View) {
    setError("");
    setView(next);
    try {
      if (next.kind === "attempt")
        sessionStorage.setItem("wga-active-match", next.id);
      else sessionStorage.removeItem("wga-active-match");
    } catch {
      /* The device history is still available. */
    }
    if (location.hash !== "#friends")
      history.replaceState(history.state, "", "#friends");
  }
  const row =
    view.kind === "attempt" ? rows.find((x) => x.id === view.id) : undefined;
  const invite = view.kind === "invite" ? view.value : null;
  const slug =
    invite?.slug ??
    row?.slug ??
    (view.kind === "new" ? view.slug : "word-dash");
  const result = row?.score
    ? { name: row.name, score: row.score, ref: row.ref }
    : null;
  const host = invite?.host ?? row?.target ?? null;
  const reply = invite?.reply ?? result;
  const invalid = view.kind === "invalid" || (view.kind === "attempt" && !row);
  useEffect(() => {
    if (!row?.score) return;
    try {
      rememberScore(localStorage, row.slug, row);
    } catch {
      setBlocked(true);
    }
  }, [row]);
  const best = host && reply && reply.score > host.score ? reply : host;
  const recorded =
    invite?.reply &&
    historyRows.find(
      (r) =>
        r.slug === slug &&
        r.reply.ref &&
        r.reply.ref === invite.reply?.ref &&
        r.reply.name === invite.reply.name &&
        encodeMatch(slug, r.host) === encodeMatch(slug, invite.host),
    );
  const target = recorded ? opponent(recorded) : invite?.reply ? best : host;
  const cardURL =
    host && reply
      ? "https://webgamearena.com/challenge-arena" +
        encodeMatch(slug, host, reply)
      : "";
  function launch() {
    try {
      const id = crypto.randomUUID().replaceAll("-", "");
      startMatch(localStorage, id, slug, name, target);
      refresh();
      select({ kind: "attempt", id });
      window.open(
        gameLaunchPath(slug) + "?scores=0&duel=" + id,
        "_blank",
        "noopener,noreferrer",
      );
    } catch {
      setError(
        "This browser could not start a challenge. Check site storage and try again.",
      );
    }
  }
  const gameURL = row
    ? gameLaunchPath(row.slug) + "?scores=0&duel=" + row.id
    : "";
  return (
    <section
      id="friends"
      ref={panel}
      className="duels"
      aria-labelledby="friends-heading"
    >
      <div className="maKicker">Play with friends · No account needed</div>
      <h2 id="friends-heading">Beat my score</h2>
      <p>
        Play a game, send your score link and ask a friend to beat it. They send
        a result link back so you can compare both scores and start a rematch.
      </p>
      {!arena && (
        <p>
          <a href="/challenge-arena">Open Challenge Arena</a> for match history,
          rivalries and victory cards.
        </p>
      )}
      {invite?.reply && (
        <p role="status">
          {recorded
            ? recorded.reply.score !== invite.reply.score
              ? "This link shows a different score. Match history keeps the best recorded reply."
              : "In your record. The best reply counts."
            : "Viewing a shared result. Only recognised matches count on this browser."}{" "}
          {arena ? (
            <a href="#matches">Match history</a>
          ) : (
            <a href="/challenge-arena#matches">Match history</a>
          )}
        </p>
      )}
      {invalid ? (
        <div role="status">
          <p>
            This challenge is incomplete or no longer available here. Ask for
            the full link or start your own.
          </p>
          <button onClick={() => select(initial)}>Start a new challenge</button>
        </div>
      ) : (
        <>
          <div className="duelStage">
            <div className="duelCover">
              <GameThumb key={slug} slug={slug} title="" />
            </div>
            <div className="duelSetup">
              <small>
                {invite?.reply
                  ? "Match result"
                  : invite
                    ? "You’ve been challenged"
                    : row
                      ? "Your challenge"
                      : "Set a score to beat"}
              </small>
              {view.kind === "new" ? (
                <label>
                  Choose a game
                  <select
                    value={slug}
                    onChange={(e) =>
                      select({ kind: "new", slug: e.target.value })
                    }
                  >
                    {games.map((g) => (
                      <option value={g.slug} key={g.slug}>
                        {g.game}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <h3>{title(slug)}</h3>
              )}
              {host ? (
                <Scoreboard host={host} reply={reply} local={!invite?.reply} />
              ) : result ? (
                <div className="duelSolo" role="status">
                  {nickname(result.name)} · Your best{" "}
                  <b>{number(result.score)}</b>
                </div>
              ) : null}
              {(!row || !result) && (
                <p>
                  Playing as <b>{nickname(row?.name ?? name)}</b> ·{" "}
                  <a href={arena ? "/my-arcade#profile" : "#profile"}>
                    Player profile
                  </a>
                </p>
              )}
              {invite?.reply && target && (
                <p>Rematch target · {number(target.score)} points</p>
              )}
              <div className="duelActions">
                {row ? (
                  <a
                    className="duelPlay"
                    data-arcade-launch={slug}
                    href={gameURL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {result ? "Try again" : "Open game again"} ↗
                  </a>
                ) : (
                  <button
                    className="duelPlay"
                    disabled={blocked}
                    onClick={launch}
                  >
                    {invite?.reply
                      ? "Play a rematch"
                      : invite
                        ? "Accept & play"
                        : "Play to set a score"}{" "}
                    ↗
                  </button>
                )}
                <a href={gamePagePath(slug)}>Game guide</a>
                {view.kind !== "new" && (
                  <button onClick={() => select(initial)}>New challenge</button>
                )}
              </div>
              {row && !result && (
                <p role="status">
                  Waiting for a score. Finish a round in the game tab, then come
                  back here. If the tab didn’t open, use Open game again.
                </p>
              )}
            </div>
          </div>
          {host && reply && (
            <MatchCard
              key={cardURL}
              slug={slug}
              game={title(slug)}
              names={[nickname(host.name), nickname(reply.name)]}
              scores={[host.score, reply.score]}
              url={cardURL}
            />
          )}
          {invite?.reply && best && (
            <details className="duelHistory">
              <summary>Invite someone to beat the top score</summary>
              <ShareLink
                key={encodeMatch(slug, best)}
                slug={slug}
                host={best}
                reply={null}
              />
            </details>
          )}
          {result && (
            <ShareLink
              key={encodeMatch(slug, host ?? result, host ? result : null)}
              slug={slug}
              host={host ?? result}
              reply={host ? result : null}
            />
          )}
        </>
      )}
      {(blocked || error) && (
        <p role="alert">
          {error || "This browser needs site storage to play a challenge."}
        </p>
      )}
      <p>
        Use the game tab opened here. Return here after playing. Your highest
        reported score counts, including any saved progress the game uses. Agree
        on the same mode or level for a fair match. Some games report only at
        the end of a round.
      </p>
      <small>
        Friendly matches use editable links and do not affect public rankings.
        This browser keeps your last 12 attempts. Only games with compatible
        scoring appear here.
      </small>
      {rows.length > 0 && (
        <details className="duelHistory">
          <summary>Recent challenges ({rows.length})</summary>
          <ul>
            {rows.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => {
                    select({ kind: "attempt", id: r.id });
                    panel.current?.scrollIntoView();
                  }}
                >
                  <strong>{title(r.slug)}</strong>
                  <span>
                    {r.target
                      ? "Against " +
                        nickname(r.target.name) +
                        " · " +
                        number(r.target.score)
                      : "Set a target"}{" "}
                    ·{" "}
                    {r.score
                      ? "Your best " + number(r.score)
                      : "Waiting for a score"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
