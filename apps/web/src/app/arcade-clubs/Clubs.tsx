"use client";
import { useEffect, useRef, useState } from "react";
import { achievements, capacity, initial } from "@/lib/clubs.mjs";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import { parseGameScore } from "../../../public/games/_shared/game-tab-score.mjs";
import { countdown } from "../../../public/games/_shared/tournament.mjs";
import PostScore from "../world-championships/PostScore";
import Crown from "../world-championships/Crown";
import { request } from "../hall-of-fame/awards";
import {
  Shield,
  Designer,
  Join,
  Code,
  type Club,
  type Week,
  type Face,
  type Send,
} from "./Parts";

const key = "wga_club_member_v1",
  fmt = (n: number) => n.toLocaleString("en-GB");
type State = { now: number; week: Week; club: Club | null };
function identity(create: boolean) {
  let id: string | null;
  try {
    id = localStorage.getItem(key);
  } catch {
    if (!create) return null;
    throw Error(
      "Allow site storage in this browser to keep your club membership.",
    );
  }
  if (!id && create) {
    id = crypto.randomUUID().replaceAll("-", "");
    localStorage.setItem(key, id);
  }
  return id;
}
function Match({
  club: c,
  send,
  preview,
  clear,
}: {
  club: Club;
  send: Send;
  preview: Face | null;
  clear: () => void;
}) {
  const [code, set] = useState(""),
    r = c.opponent;
  return (
    <section id="championship" className="acPanel">
      <small>Club vs club</small>
      <h2>Weekly championship</h2>
      {r ? (
        <>
          <div className="acVersus">
            {[c, r].map((x, i) => (
              <div key={i}>
                <Shield badge={x.badge} />
                <h3>{x.name}</h3>
                <strong>{fmt(x.score)}</strong>
              </div>
            ))}
          </div>
          <p>
            {r.withdrawn
              ? "The rival club disbanded. Post a score to win by forfeit."
              : c.score === r.score
                ? "The clubs are level."
                : (c.score > r.score ? "You lead by " : "You trail by ") +
                  fmt(Math.abs(c.score - r.score)) +
                  " points."}
          </p>
        </>
      ) : (
        <p>
          No opponent yet. Keep playing the internal ladder while your captain
          arranges a match.
        </p>
      )}
      <p>
        Each side counts its three best individual scores, including scores
        already posted this week. A tie is a draw. Only the club name, emblem
        and team total go to your opponent.
      </p>
      {!r && c.captain && (
        <>
          <h3>Invite another captain</h3>
          <p>
            Send a championship code privately. The first other captain to
            accept locks the pairing until Monday. This code cannot add members.
          </p>
          {c.duel ? (
            <>
              <Code key={c.duel} label="Championship code" value={c.duel} />
              <button
                onClick={() => send("clubCancel", {}, "Challenge cancelled.")}
              >
                Cancel challenge
              </button>
            </>
          ) : (
            <button onClick={() => send("clubOffer", {}, "Challenge ready.")}>
              Create championship code
            </button>
          )}
          <h3>Or accept a challenge</h3>
          <label>
            Rival championship code
            <input
              autoComplete="off"
              maxLength={40}
              value={code}
              onChange={(e) => {
                clear();
                set(e.target.value);
              }}
            />
          </label>
          <button
            disabled={!code.trim()}
            onClick={() => send("clubPreview", { code })}
          >
            Check opponent
          </button>
          {preview && (
            <div className="acConfirm">
              <Shield badge={preview.badge} />
              <h3>{preview.name}</h3>
              <p>
                This pairing lasts until the weekly deadline and closes any open
                challenge.
              </p>
              <button
                className="acGold"
                onClick={() =>
                  send(
                    "clubAccept",
                    { code, agree: true },
                    "Championship started.",
                  )
                }
              >
                Accept championship
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
function Roster({ club: c, send }: { club: Club; send: Send }) {
  return (
    <section className="acPanel">
      <small>
        {c.members.length} of {capacity} seats
      </small>
      <h2>Club ladder</h2>
      <p>
        The highest score wins the weekly title. Tied leaders share it. Titles
        stay with your membership.
      </p>
      <ol className="acRoster">
        {c.members.map((m) => (
          <li key={m.id}>
            <div>
              <b>
                {m.score
                  ? "#" +
                    (1 + c.members.filter((p) => p.score > m.score).length)
                  : "–"}{" "}
                · {m.alias}
                {m.mine ? " (you)" : ""}
              </b>
              <div>
                {m.captain ? "Captain · " : ""}
                {m.titles} weekly {m.titles === 1 ? "title" : "titles"}
              </div>
            </div>
            <strong>{m.score ? fmt(m.score) : "—"}</strong>
            {c.captain && !m.mine && (
              <details>
                <summary>Manage {m.alias}</summary>
                <button
                  onClick={() =>
                    confirm(
                      "Give " +
                        m.alias +
                        " captain access? This changes the invite and cancels any open challenge.",
                    ) &&
                    send("clubTransfer", { seat: m.id }, "Captain changed.")
                  }
                >
                  Make captain
                </button>{" "}
                <button
                  onClick={() =>
                    confirm(
                      "Remove " +
                        m.alias +
                        " and their current score and titles? The invite will change.",
                    ) &&
                    send(
                      "clubRemove",
                      { seat: m.id },
                      "Member removed. Use the new invite.",
                    )
                  }
                >
                  Remove member
                </button>
              </details>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
function Cabinet({ club: c }: { club: Club }) {
  return (
    <section id="cabinet" className="acPanel">
      <small>Shared by the whole club</small>
      <h2>
        Club cabinet · {Object.keys(c.badges).length}/{achievements.length}
      </h2>
      <div className="acBadges">
        {achievements.map(([name, goal], i) => (
          <article key={name} className={c.badges[i] ? "earned" : ""}>
            <Crown place={[4, 4, 3, 2, 2, 1, 1][i]} />
            <h3>{name}</h3>
            <p>{goal}</p>
            <small>
              {c.badges[i]
                ? "Earned " + new Date(c.badges[i]).toLocaleDateString("en-GB")
                : "Locked"}
            </small>
          </article>
        ))}
      </div>
      <h3>Recent results</h3>
      {!c.history.length && (
        <p>
          Completed weeks with a score or a match appear here. The club keeps
          its achievements between weeks.
        </p>
      )}
      {c.history.map((h) => (
        <article className="acResult" key={h.week.n}>
          <small>
            Week of{" "}
            {new Date(h.week.start).toLocaleDateString("en-GB", {
              timeZone: "UTC",
            })}{" "}
            · {h.week.game}
          </small>
          <b>
            {h.best
              ? (h.winners.join(" & ") || "Former member") + " · " + fmt(h.best)
              : "No internal winner"}
          </b>
          {h.other && (
            <p>
              {h.outcome}
              {h.forfeit ? " by withdrawal" : ""} against {h.other.name} ·{" "}
              {fmt(h.score)} to {fmt(h.against)}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}

export default function Clubs() {
  const [data, set] = useState<State | null>(null),
    [now, tick] = useState(0),
    [busy, wait] = useState(false),
    [note, say] = useState(""),
    [error, fail] = useState(""),
    [preview, see] = useState<Face | null>(null),
    [playing, play] = useState(false),
    [best, score] = useState(0);
  const current = useRef<State | null>(null),
    seq = useRef(0),
    writing = useRef(false),
    offset = useRef(0),
    frame = useRef<HTMLIFrameElement>(null);
  function clear() {
    see(null);
  }
  async function sync(
    action: string,
    fields: object = {},
    message = "",
    silent = false,
  ) {
    const change = action !== "clubRead";
    if (writing.current) return false;
    const ticket = ++seq.current;
    if (change) {
      writing.current = true;
      wait(true);
      say("");
    }
    try {
      const player = identity(action === "clubCreate" || action === "clubJoin");
      const old = current.current;
      const next = player
        ? await request(action, {
            player,
            club: old?.club?.id,
            week: old?.week?.n,
            ...fields,
          })
        : { now: Date.now(), club: null, week: null };
      if (ticket !== seq.current) return false;
      if (next.preview) {
        see(next.preview);
        fail("");
        return true;
      }
      if (next.club?.id !== old?.club?.id || next.week?.n !== old?.week?.n) {
        play(false);
        score(0);
        clear();
        say("");
        if (old?.club && !next.club && !message)
          message = "Your membership ended.";
        else if (old?.club && next.club && old.week.n !== next.week.n)
          message =
            "A new week has started. Check the club cabinet for results.";
      }
      if (!next.club?.captain || next.club?.opponent) clear();
      current.current = next;
      offset.current = next.now - Date.now();
      tick(next.now);
      set(next);
      if (!silent || message || action === "clubRead") fail("");
      if (message || !silent) say(message || "Club refreshed.");
      return true;
    } catch (e) {
      if (!silent)
        requestAnimationFrame(() =>
          document
            .querySelector<HTMLElement>(".arcClubs [role=alert]")
            ?.focus(),
        );
      fail((e as Error).message || "Could not reach your club. Try again.");
      return false;
    } finally {
      if (change) {
        writing.current = false;
        wait(false);
      }
    }
  }
  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      if (document.hidden) return;
      last = Date.now();
      void sync("clubRead", {}, "", true);
    };
    refresh();
    const id = setInterval(() => {
      if (document.hidden) return;
      const n = Date.now() + offset.current;
      tick(n);
      const w = current.current?.week;
      if (
        Date.now() - last > 20000 ||
        (w && n >= w.end && Date.now() - last > 2500)
      )
        refresh();
    }, 1000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      seq.current++;
      clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  useEffect(() => {
    function receive(e: MessageEvent) {
      const w = current.current?.week;
      if (
        !w ||
        !frame.current ||
        e.origin !== location.origin ||
        e.source !== frame.current.contentWindow ||
        Date.now() + offset.current >= w.end
      )
        return;
      const n = parseGameScore(e.data, w.slug)?.score || 0;
      if (Number.isSafeInteger(n) && n > 0 && n <= 2000000000)
        score((v) => Math.max(v, n));
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  const c = data?.club,
    w = data?.week,
    me = c?.members.find((m) => m.mine);
  return (
    <div className="arcClubs">
      <nav aria-label="Club destinations">
        <a href="/my-arcade">My Arcade</a>
        <a href="/championship-hub">Championship Hub</a>
        <a href="/leagues">Team leagues</a>
        <a href="/world-championships">World Championships</a>
      </nav>
      <header className="acHero">
        <div>
          <small>
            {c
              ? "Arcade Clubs · " + (c.captain ? "Captain" : "Member")
              : "Private teams · Weekly cups"}
          </small>
          <h1>{c?.name || "Arcade Clubs"}</h1>
          {c ? (
            <>
              <p>Playing as {me.alias}</p>
              <div className="acStats">
                <b>{c.members.length} members</b>
                <b>{fmt(c.score)} team points</b>
                <b>{c.wins} cup wins</b>
              </div>
            </>
          ) : (
            <p>
              Design your crest. Bring your friends. Play for the weekly title
              together and challenge another club for the cup.
            </p>
          )}
        </div>
        <Shield badge={c?.badge || initial} />
      </header>
      <div className="acStatus">
        {data && (
          <nav aria-label="Club shortcuts">
            {c ? (
              <>
                {c.captain && <a href="#invites">Invite members</a>}
                <a href="#championship">Championship</a>
                <a href="#cabinet">Club cabinet</a>
              </>
            ) : (
              <a href="#join-club">Have a code? Join a club</a>
            )}
          </nav>
        )}
        <span role="status">{note}</span>
        <button disabled={busy} onClick={() => sync("clubRead")}>
          Refresh club
        </button>
      </div>
      {error && (
        <p role="alert" tabIndex={-1}>
          {error}
        </p>
      )}
      {!data ? (
        <p>Checking this browser for your club…</p>
      ) : (
        <fieldset disabled={busy}>
          {!c ? (
            <>
              <p>
                One club per browser. Return here on the same device to keep
                your membership. Clearing site data breaks access. Creating or
                joining shares a generated alias and posted results with club
                members. Ask a grown-up first if you’re under 18.{" "}
                <a href="/privacy">Privacy</a>
              </p>
              <div className="acGrid">
                <section className="acPanel">
                  <small>Start a team</small>
                  <h2>Design your club</h2>
                  <Designer send={sync} />
                </section>
                <Join send={sync} />
              </div>
            </>
          ) : (
            <>
              <section className="acPanel acPlay">
                <small>Internal competition · Resets Monday at 00:00 UTC</small>
                <h2>{w.game}</h2>
                <b role="timer">{countdown(w.end - now)} left</b>
                <p>
                  Play for the highest score. Post before closing this page.
                  Only your best posted score counts. These friendly scores come
                  from players’ browsers.
                </p>
                <div className="acControls">
                  <button className="acGold" onClick={() => play(!playing)}>
                    {playing ? "Close game" : "Play " + w.game}
                  </button>
                  <span>
                    Practice {fmt(best)} · Posted {fmt(me.score)}
                  </span>
                  <PostScore
                    score={best}
                    disabled={busy || best <= me.score || now >= w.end}
                    submit={() =>
                      sync(
                        "clubScore",
                        { slug: w.slug, score: best },
                        "Best score posted.",
                      )
                    }
                  >
                    Post score
                  </PostScore>
                </div>
                {playing && (
                  <iframe
                    id="clubGame"
                    ref={frame}
                    title={w.game + " club game"}
                    src={gameLaunchPath(w.slug) + "?scores=0&roomPlay=1"}
                    allowFullScreen
                  />
                )}
              </section>
              <div className="acGrid">
                <div>
                  <Roster club={c} send={sync} />
                  {c.captain && (
                    <section id="invites" className="acPanel">
                      <small>Captain tools</small>
                      <h2>Invite members</h2>
                      <p>
                        Anyone with this code can join. Share it privately.
                        Replacing it keeps existing members.
                      </p>
                      <Code
                        key={c.invite}
                        value={c.invite}
                        label="Membership code"
                      />
                      <button
                        onClick={() =>
                          confirm("Replace the membership code?") &&
                          sync("clubRotate", {}, "Membership code replaced.")
                        }
                      >
                        Replace code
                      </button>
                      <details>
                        <summary>Edit club emblem</summary>
                        <Designer
                          key={JSON.stringify(c.badge)}
                          club={c}
                          send={sync}
                        />
                      </details>
                    </section>
                  )}
                </div>
                <Match
                  key={c.id + w.n}
                  club={c}
                  send={sync}
                  preview={preview}
                  clear={clear}
                />
              </div>
              <Cabinet club={c} />
              <section className="acPanel">
                <h2>Membership</h2>
                <p>
                  Return using this browser. Leave before clearing site data.
                  Leaving removes your current contribution, membership titles
                  and name from the internal history. Completed team results
                  remain.{" "}
                  {c.captain
                    ? c.members.length === 1
                      ? "As the last member, leaving disbands the club and forfeits its match."
                      : "If you leave, your longest-standing remaining teammate becomes captain."
                    : ""}
                </p>
                <button
                  onClick={() =>
                    confirm(
                      c.members.length === 1
                        ? "Disband this club and erase its cabinet?"
                        : "Leave this club and give up your titles?",
                    ) && sync("clubLeave", {}, "You left the club.")
                  }
                >
                  Leave club
                </button>
              </section>
            </>
          )}
        </fieldset>
      )}
    </div>
  );
}
