"use client";
import { useEffect, useRef, useState } from "react";
import { GameThumb } from "@/components/GameThumb";
import { gameLaunchPath } from "@/lib/gameLaunchPath";
import {
  games,
  names,
  clock,
  phase,
  pretty,
  validCode,
  watchCode,
  codeOf,
} from "@/lib/rooms.mjs";
import { parseGameScore } from "../../../public/games/_shared/game-tab-score.mjs";

import { saved as leagueSeat } from "../leagues/book";
import {
  Broadcast,
  Celebration,
  Crowd,
  Places,
  WatchInvite,
  type Cheer,
} from "./Crowd";
import VictoryCard from "./VictoryCard";
import { balanced, circuit, teams, validTeams } from "@/lib/party.mjs";
import {
  Format,
  Setup,
  Podium,
  RouteStrip,
  Rules,
  Totals,
  title,
  type Mode,
  type Party,
} from "./Party";
type Game = keyof typeof games;
type Player = {
  seat: number;
  rank: number;
  score: number;
  left: boolean;
  ready?: boolean;
};
export type Room = {
  watch: string;
  cheers: Cheer[];
  code: string;
  slug: Game;
  round: number;
  start: number;
  end: number;
  expires: number;
  now: number;
  me: number;
  players: Player[];
  party?: Party;
  league?: { title: string; season: number; recorded: boolean };
};
type Seat = { code: string; player: string; expires: number };
const key = "wga_rooms_v1";
function seats(): Seat[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]").filter(
      (s: Seat) =>
        validCode(s.code) &&
        /^[a-f0-9]{32}$/.test(s.player) &&
        s.expires > Date.now(),
    );
  } catch {
    return [];
  }
}
function remember(list: Seat[]) {
  localStorage.setItem(key, JSON.stringify(list.slice(0, 12)));
}
const fmt = (n: number) => n.toLocaleString("en");
const hashCode = () => codeOf(location.hash.replace(/^#join=/, ""));
async function request(action: string, seat: Seat, extra: object = {}) {
  const response = await fetch("/api/rooms", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      code: seat.code,
      player: seat.player,
      ...extra,
    }),
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(data.error || "Room unavailable."), {
      status: response.status,
    });
  return data;
}
export default function Rooms() {
  const [mode, setMode] = useState<Mode>("single");
  const [count, setCount] = useState(3);
  const [order, setOrder] = useState<Game[]>(circuit as Game[]),
    [seconds, setSeconds] = useState(120),
    [labels, setLabels] = useState<string[]>(teams);
  const game = order[0];
  const [room, setRoom] = useState<Room | null>(null),
    [code, setCode] = useState(""),
    [saved, setSaved] = useState<Seat[]>([]);
  const [now, setNow] = useState(0),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [offline, setOffline] = useState(false),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState(""),
    [share, setShare] = useState(false);
  const active = useRef<Seat | null>(null),
    current = useRef<Room | null>(null),
    offset = useRef(0),
    sequence = useRef(0),
    pending = useRef(0),
    sending = useRef(false),
    acting = useRef(false),
    frame = useRef<HTMLIFrameElement>(null),
    scoreTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (confirm && !dialog.current?.open) dialog.current?.showModal();
  }, [confirm]);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(0);
  function update(next: Room) {
    if (
      next.round !== current.current?.round ||
      next.code !== current.current?.code
    ) {
      pending.current = 0;
      setConfirm("");
      setNotice("");
      setShare(false);
    }
    current.current = next;
    offset.current = next.now - Date.now();
    setNow(next.now);
    setRoom(next);
    setOffline(false);
    const mine = next.players.find((p) => p.seat === next.me)!;
    if (!mine || mine.score >= pending.current) pending.current = 0;
    setWaiting(pending.current);
  }
  function reset(drop: boolean) {
    const old = active.current;
    sequence.current++;
    active.current = null;
    current.current = null;
    setRoom(null);
    setOffline(false);
    setConfirm("");
    setNotice("");
    setError("");
    setCode("");
    setShare(false);
    const list = seats().filter((s) => !drop || s.code !== old?.code);
    try {
      remember(list);
    } catch {}
    setSaved(list);
    history.replaceState(history.state, "", location.pathname);
  }
  async function watch(raw: string) {
    if (acting.current) return;
    acting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    const ticket = ++sequence.current;
    try {
      const seat = {
        code: watchCode(raw) ? raw : codeOf(raw),
        player: crypto.randomUUID().replaceAll("-", ""),
        expires: 0,
      };
      const next: Room = await request("watch", seat);
      if (ticket !== sequence.current) return;
      active.current = { ...seat, code: next.watch };
      update(next);
      setCode("");
      history.replaceState(history.state, "", "#watch=" + next.watch);
      window.scrollTo(0, 0);
    } catch {
      if (ticket === sequence.current)
        setError(
          "Unable to watch. Check your connection or ask for a current room link.",
        );
    } finally {
      acting.current = false;
      setBusy(false);
    }
  }
  async function enter(action: "create" | "join", raw: string) {
    if (acting.current) return;
    acting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const code = codeOf(raw),
        list = seats();
      remember(list);
      const old = list.find((s) => s.code === code);
      const seat = old || {
        code,
        player:
          (code.length === 18 ? leagueSeat(code.slice(0, 12))?.player : null) ??
          crypto.randomUUID().replaceAll("-", ""),
        expires: 0,
      };
      const next: Room = await request(action, seat, {
        slug: game,
        mode,
        count,
        ...(mode !== "single"
          ? { order: order.slice(0, count), seconds, labels }
          : {}),
      });
      const joined = {
        ...seat,
        code: next.code,
        expires: Date.now() + next.expires - next.now,
      };
      sequence.current++;
      active.current = joined;
      update(next);
      history.replaceState(history.state, "", "#join=" + next.code);
      const keep = [joined, ...list.filter((s) => s.code !== next.code)];
      setSaved(keep);
      try {
        remember(keep);
      } catch {
        setError("Keep this tab open. This browser could not save your place.");
      }
    } catch (e) {
      if ((e as { status?: number }).status === 404) {
        const keep = seats().filter((s) => s.code !== codeOf(raw));
        setSaved(keep);
        try {
          remember(keep);
        } catch {}
      }
      setError((e as Error).message || "Allow site storage and try again.");
    } finally {
      acting.current = false;
      setBusy(false);
    }
  }
  async function sync() {
    const seat = active.current,
      r = current.current;
    if (!seat || !r || sending.current || acting.current) return;
    const score = pending.current,
      action =
        r.me === -1
          ? "watch"
          : score && phase(r, Date.now() + offset.current) === "playing"
            ? "score"
            : "sync";
    sending.current = true;
    const ticket = ++sequence.current;
    try {
      const next = await request(action, seat, {
        score,
        round: r.round,
        slug: r.slug,
      });
      if (ticket === sequence.current) update(next);
    } catch (e) {
      if (ticket !== sequence.current) return;
      const status = (e as { status?: number }).status;
      if (status === 404) {
        reset(true);
        setError("This room has closed or expired.");
      } else if (status === 409) {
        pending.current = 0;
        setWaiting(0);
      } else setOffline(true);
    } finally {
      sending.current = false;
    }
  }
  async function act(action: string, emoji?: string) {
    const seat = active.current,
      r = current.current;
    if (!seat || !r || acting.current) return;
    acting.current = true;
    const ticket = ++sequence.current;
    setBusy(true);
    setConfirm("");
    setError("");
    setNotice("");
    try {
      const next = await request(action, seat, {
        round: r.round,
        emoji,
        ...(action === "ready"
          ? { ready: !r.players.find((p) => p.seat === r.me)?.ready }
          : {}),
      });
      if (ticket !== sequence.current) return;
      if (next.done) {
        reset(true);
        setNotice(
          action === "close"
            ? "Room closed for everyone."
            : "You left the room.",
        );
      } else update(next);
    } catch (e) {
      if (ticket === sequence.current) setError((e as Error).message);
    } finally {
      acting.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    const list = seats();
    setSaved(list);
    try {
      remember(list);
    } catch {}
    function invite() {
      const viewing = location.hash.startsWith("#watch=")
        ? location.hash.slice(7)
        : "";
      const code = viewing || hashCode();
      if (active.current && code !== active.current.code) {
        sequence.current++;
        active.current = null;
        current.current = null;
        setRoom(null);
        setSaved(seats());
      }
      if (viewing) {
        if (!active.current) void watch(viewing);
        return;
      }
      setCode(code);
      if (code && seats().some((s) => s.code === code) && !active.current)
        void enter("join", code);
    }
    invite();
    setReady(true);
    function message(e: MessageEvent) {
      const r = current.current;
      if (
        !r ||
        e.origin !== location.origin ||
        !frame.current ||
        e.source !== frame.current.contentWindow ||
        phase(r, Date.now() + offset.current) !== "playing"
      )
        return;
      const score = parseGameScore(e.data, r.slug)?.score || 0;
      const best = r.players.find((p) => p.seat === r.me)?.score || 0;
      if (score <= Math.max(best, pending.current) || score > 2000000000)
        return;
      pending.current = score;
      setWaiting(score);
      if (!scoreTimer.current)
        scoreTimer.current = setTimeout(() => {
          scoreTimer.current = undefined;
          void sync();
        }, 250);
    }
    const ticker = setInterval(() => {
      if (active.current) setNow(Date.now() + offset.current);
    }, 250);
    let last = 0;
    const poll = setInterval(() => {
      const r = current.current;
      if (!r || (document.hidden && !pending.current)) return;
      const time = Date.now(),
        stage = phase(r, time + offset.current);
      const delay = stage === "final" ? (r.now < r.end ? 1000 : 5000) : 2000;
      if (time - last >= delay - 100) {
        last = time;
        void sync();
      }
    }, 1000);
    window.addEventListener("message", message);
    window.addEventListener("hashchange", invite);
    window.addEventListener("online", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(ticker);
      clearInterval(poll);
      clearTimeout(scoreTimer.current);
      window.removeEventListener("message", message);
      window.removeEventListener("hashchange", invite);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const playing = !!room && phase(room, now) === "playing";
  useEffect(() => {
    if (playing) frame.current?.scrollIntoView({ block: "start" });
  }, [playing]);
  const wasPlaying = useRef(false);
  useEffect(() => {
    if (wasPlaying.current && !playing)
      document.querySelector(".roomStage")?.scrollIntoView({ block: "start" });
    wasPlaying.current = playing;
  }, [playing]);
  const stage = room ? phase(room, now) : "",
    spectator = room?.me === -1,
    host = room?.me === 0,
    leader = room?.players[0],
    mine = room?.players.find((p) => p.seat === room.me);
  const settling = !!room && stage === "final" && room.now < room.end;
  const party = room?.party,
    team = party?.mode === "teams";
  const index = party?.history.length ?? 0;
  const nextGame = party && !party.ended ? party.order[index + 1] : undefined;
  const myTeam = party?.totals.find((p) => p.id === room?.me)?.team ?? 0;
  const uneven = team && !balanced(party!.totals);
  const teamNames = party?.labels ?? teams;
  const partyDuration = (party?.seconds ?? 120) * 1000;
  const showReady =
    stage === "lobby" || (!settling && stage === "final" && !!nextGame);
  const here = room?.players.filter((p) => !p.left) ?? [];
  const needed = party ? (partyDuration + 3000) * party.order.length : 303000;
  const winners = room?.players.filter((p) => p.rank === 1) || [];
  const url = room ? location.origin + "/rooms#join=" + room.code : "";
  async function invite(useShare: boolean) {
    if (!room) return;
    try {
      if (useShare)
        await navigator.share({
          title: "WebGameArena multiplayer",
          text:
            "Join my " +
            games[room.slug] +
            " room with code " +
            pretty(room.code),
          url,
        });
      else await navigator.clipboard.writeText(url);
      setNotice(useShare ? "" : "Invite link copied.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setShare(true);
        setNotice("Select the invite link to copy it.");
      }
    }
  }
  const alerts = (
    <>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </>
  );
  return (
    <div className="myArcade rooms">
      <nav className="maNav" aria-label="Multiplayer links">
        <a href="/knockouts">Knockout tournaments</a><a href="/leagues">Team leagues</a>
        <a href="/my-arcade">← My Arcade</a>
        <a href="/challenge-arena">Challenge Arena</a>
        <a href="/tournaments">Weekly tournaments</a>
      </nav>
      {!room ? (
        <>
          <header className="roomIntro">
            <div className="maKicker">
              2–8 friends · Single matches and parties · No account
            </div>
            <h1>
              Multiplayer <em>rooms</em>
            </h1>
            <p>
              Race friends in one game or play a whole championship. Pick your
              lineup, name your teams and share the final podium. Watch from the
              stands and cheer without taking a player place.
            </p>
          </header>
          {alerts}
          <div
            className={
              "roomGrid" +
              (code && typeof location !== "undefined" && validCode(hashCode())
                ? " invited"
                : "")
            }
          >
            <section>
              <div className="maKicker">Host a match</div>
              <h2>Create a room</h2>
              <Format {...{ mode, setMode }} />
              {mode === "single" && (
                <div className="roomCover">
                  <GameThumb slug={game} key={game} title="" />
                </div>
              )}
              <Setup
                {...{
                  mode,
                  order,
                  setOrder,
                  count,
                  setCount,
                  seconds,
                  setSeconds,
                  labels,
                  setLabels,
                }}
              />
              <button
                className="primary"
                disabled={
                  !ready || busy || (mode === "teams" && !validTeams(labels))
                }
                onClick={() => enter("create", "")}
              >
                Create room →
              </button>
            </section>
            <section>
              <div className="maKicker">Got an invite?</div>
              <h2>Join friends</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void enter("join", code);
                }}
              >
                <label>
                  Room code
                  <input
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={24}
                    placeholder="ABCDE-FGHJK"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </label>
                <button
                  className="primary"
                  disabled={busy || !validCode(codeOf(code))}
                >
                  Join room →
                </button>{" "}
                <button
                  type="button"
                  disabled={busy || !validCode(codeOf(code))}
                  onClick={() => watch(code)}
                >
                  Watch as spectator
                </button>
              </form>
              {saved.length > 0 && (
                <>
                  <h3>Return to a room</h3>
                  <div className="roomButtons">
                    {saved.map((s) => (
                      <button
                        key={s.code}
                        disabled={busy}
                        onClick={() => enter("join", s.code)}
                      >
                        Rejoin {pretty(s.code)}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <p>
                Anyone with the code can watch or join while the lobby is open.
                Spectator links only allow watching and emoji reactions. Share
                privately with people you know. Under 18? Ask a grown-up before
                sharing.
              </p>
              <p>
                League match invites also give access to that league’s standings
                and history. Room players see your assigned nickname, team,
                ready status, scores and points. Rooms expire after one hour.
                Scores stay off public rankings. Games can still keep local
                saves and achievements.
              </p>
            </section>
          </div>
        </>
      ) : (
        <>
          <header className="roomTop">
            <div>
              <div className="maKicker">
                {party
                  ? title(party.mode) +
                    " · Game " +
                    (index + 1) +
                    " of " +
                    party.order.length
                  : "Round " + room.round}{" "}
                ·{" "}
                {spectator
                  ? "Spectator"
                  : (host ? "You host" : "Guest") + " · " + names[room.me]}
                {team && !spectator ? " · Team " + teamNames[myTeam] : ""}
              </div>
              <h1>{games[room.slug]}</h1>
            </div>
            {spectator ? (
              <div className="roomButtons">
                <button
                  onClick={() =>
                    document
                      .getElementById("standings")
                      ?.scrollIntoView({ block: "start" })
                  }
                >
                  View standings
                </button>
                <button onClick={() => reset(false)}>Stop watching</button>
              </div>
            ) : (
              <div className="roomCode">
                <small>Room code</small>
                <strong>{pretty(room.code)}</strong>
                <WatchInvite key={room.code} code={room.watch} />
              </div>
            )}
          </header>
          {room.league && !spectator && (
            <p className="leagueReturn">
              <a href={"/leagues#" + room.code.slice(0, 12)}>
                ← {room.league.title} · Season {room.league.season}
              </a>{" "}
              ·{" "}
              {room.league.recorded
                ? "Result saved in league history."
                : "Complete the full lineup to record this match. Anyone with this invite can view the league."}
            </p>
          )}
          {party && stage !== "playing" && <RouteStrip party={party} />}
          {offline && (
            <p role="alert">
              Reconnecting… Standings may be behind. Only scores received before
              time runs out count.
            </p>
          )}
          {alerts}
          {showReady && !spectator && (
            <div className="readyBar">
              <div>
                <b role="status">
                  {here.filter((p) => p.ready).length} of {here.length} ready
                </b>
                <small>The host can start at any time.</small>
              </div>
              <button
                aria-pressed={!!mine?.ready}
                disabled={busy}
                onClick={() => act("ready")}
              >
                {mine?.ready ? "✓ Ready · Undo" : "I’m ready"}
              </button>
              <button
                onClick={() =>
                  document.getElementById("standings")?.scrollIntoView()
                }
              >
                View players
              </button>
            </div>
          )}
          {stage === "playing" && !spectator && (
            <div className="raceStrip">
              <Crowd compact events={room.cheers ?? []} now={now} />
              <time role="timer">{clock(room.end - now)}</time>
              <span>
                You · {fmt(Math.max(waiting, mine?.score || 0))}
                {waiting ? " ↑" : ""}
              </span>
              <button
                aria-label="View standings"
                onClick={() =>
                  document.getElementById("standings")?.scrollIntoView()
                }
              >
                {leader?.score
                  ? names[leader.seat] + " · " + fmt(leader.score)
                  : "Standings"}{" "}
                ↓
              </button>
            </div>
          )}
          {spectator && (
            <p className="watchUpdate" role="status">
              {stage === "lobby"
                ? "Lobby open"
                : stage === "countdown"
                  ? "Starting soon"
                  : stage === "playing"
                    ? "Playing now"
                    : stage === "final"
                      ? settling
                        ? "Checking scores"
                        : nextGame
                          ? "Round complete"
                          : "Final results"
                      : "Room closed"}{" "}
              ·{" "}
              {party
                ? "Game " + (index + 1) + " of " + party.order.length
                : "Round " + room.round}{" "}
              · {games[room.slug]}
            </p>
          )}
          {spectator && (
            <Crowd
              key={room.round}
              events={room.cheers ?? []}
              now={now}
              busy={busy || stage === "expired"}
              send={(emoji) => act("cheer", emoji)}
            />
          )}
          <div
            className={
              "roomGrid " +
              (spectator ? "watchGrid" : stage === "playing" ? "racing" : "")
            }
          >
            <section className="roomStage">
              {spectator && (stage === "lobby" || stage === "playing") && (
                <Broadcast
                  room={room}
                  now={now}
                  stage={stage}
                  next={nextGame}
                />
              )}
              {stage === "lobby" && !spectator && (
                <>
                  <div className="roomCover">
                    <GameThumb slug={room.slug} title="" />
                  </div>
                  <h2>Invite your friends</h2>
                  <div className="roomButtons">
                    <button className="primary" onClick={() => invite(false)}>
                      Copy invite link
                    </button>
                    {typeof navigator.share === "function" && (
                      <button onClick={() => invite(true)}>Share invite</button>
                    )}
                    <button onClick={() => setShare(!share)}>
                      {share ? "Hide link" : "Show link"}
                    </button>
                  </div>
                  {share && (
                    <input
                      aria-label="Invite link"
                      readOnly
                      value={url}
                      onFocus={(e) => e.target.select()}
                    />
                  )}
                  <p>
                    Keep the player code private. Use Invite spectators above
                    for friends who only want to watch.
                  </p>
                  {team && (
                    <button
                      onClick={() =>
                        document.getElementById("standings")?.scrollIntoView()
                      }
                    >
                      Choose teams
                    </button>
                  )}
                  {party ? (
                    <>
                      <Rules teamsMode={team} seconds={party.seconds} />
                      <p>
                        Agree on the same mode and level. The roster locks when
                        the first game starts. Leaving keeps earned points in
                        the standings.
                      </p>
                    </>
                  ) : (
                    <p>
                      Everyone gets five minutes. Your highest reported score
                      wins. Ties share a place. Agree on the same mode and level
                      if the game offers a choice.
                    </p>
                  )}
                  {host ? (
                    <>
                      <button
                        className="primary"
                        disabled={
                          busy ||
                          room.players.length < 2 ||
                          uneven ||
                          room.expires - now < needed
                        }
                        onClick={() => act("start")}
                      >
                        {party ? "Start championship" : "Start round"}
                      </button>
                      {room.players.length < 2 && (
                        <p>Waiting for another player.</p>
                      )}
                      {room.expires - now < needed && (
                        <p>Create a fresh room for another full round.</p>
                      )}
                    </>
                  ) : (
                    <p role="status">
                      You’re in. Wait for the host to start the round.
                    </p>
                  )}
                </>
              )}
              {stage === "countdown" && (
                <div className="roomCountdown" role="status">
                  {spectator ? "Starting in" : "Get ready"}
                  <strong>{Math.ceil((room.start - now) / 1000)}</strong>
                </div>
              )}
              {stage === "playing" && !spectator && (
                <>
                  <iframe
                    ref={frame}
                    key={room.code + room.round}
                    id="room-game"
                    title={games[room.slug] + " multiplayer"}
                    src={gameLaunchPath(room.slug) + "?scores=0&roomPlay=1"}
                    allowFullScreen
                  />
                  <p>
                    Start the game above. Your best score updates automatically.
                    Reopening keeps your place and submitted best, but may
                    restart play.
                  </p>
                  {host && (
                    <button onClick={() => setConfirm("finish")}>
                      End round early
                    </button>
                  )}
                </>
              )}
              {settling && (
                <p role="status">Checking the final scores with the room…</p>
              )}
              {!settling && stage === "final" && party && (
                <>
                  {nextGame ? (
                    <>
                      <div className="maKicker">
                        Game {index + 1} complete · Points awarded
                      </div>
                      <h2>Next up · {games[nextGame]}</h2>
                      <div className="roomCover">
                        <GameThumb slug={nextGame} title="" />
                      </div>
                      {host ? (
                        <div className="roomButtons">
                          <button
                            className="primary"
                            disabled={
                              busy || room.expires - now < partyDuration + 3000
                            }
                            onClick={() => act("next")}
                          >
                            Start next game
                          </button>
                          {!room.league && (
                            <button
                              disabled={busy}
                              onClick={() => setConfirm("endParty")}
                            >
                              Finish championship early
                            </button>
                          )}
                        </div>
                      ) : (
                        <p>
                          Check the standings while the host gets the next game
                          ready.
                        </p>
                      )}
                      {room.expires - now < partyDuration + 3000 && (
                        <p>
                          {room.league
                            ? "There is no time to complete this fixture. Incomplete matches do not count."
                            : "Time is running out. The host can finish now to see the podium."}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      {(team ? party.sides : party.totals).some(
                        (r) => r.rank === 1,
                      ) && <Celebration />}
                      <Podium
                        rows={team ? party.sides : party.totals}
                        team={team}
                        labels={teamNames}
                      />
                      <VictoryCard
                        key={room.code + ":" + room.round}
                        party={party}
                        players={room.players}
                        game={room.slug}
                      />
                      {spectator ? null : room.league ? (
                        <p>
                          <a href={"/leagues#" + room.code.slice(0, 12)}>
                            View league standings and trophies →
                          </a>
                        </p>
                      ) : host ? (
                        <button
                          className="primary"
                          disabled={busy}
                          onClick={() => act("rematch")}
                        >
                          New championship
                        </button>
                      ) : (
                        <p>
                          The host can open a new championship. Save your card
                          before the scores reset.
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
              {!settling && stage === "final" && !party && (
                <>
                  <div className="maKicker">
                    Final result · Round {room.round}
                  </div>
                  <h2>
                    {!winners.length
                      ? "No scores this round"
                      : winners.length > 1
                        ? "Joint winners"
                        : names[winners[0].seat] + " wins!"}
                  </h2>
                  {winners.length > 0 && (
                    <p>
                      {winners.map((p) => names[p.seat]).join(", ")} ·{" "}
                      {fmt(winners[0].score)} points
                    </p>
                  )}
                  {!!winners.length && (
                    <>
                      <Celebration />
                      <Places players={room.players} />
                    </>
                  )}
                  <VictoryCard
                    key={room.code + ":" + room.round}
                    players={room.players}
                    game={room.slug}
                  />
                  {host ? (
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() => act("rematch")}
                    >
                      Open rematch lobby
                    </button>
                  ) : (
                    <p>The host can open a rematch with fresh scores.</p>
                  )}
                </>
              )}
              {stage === "expired" && <h2>This room has expired.</h2>}
            </section>
            <section id="standings">
              <div className="maKicker">
                {room.players.length} / 8 players ·{" "}
                {stage === "final" && !settling ? "Final" : "Room only"}
              </div>
              {party && stage !== "lobby" && (
                <Totals
                  party={party}
                  me={room.me}
                  live={
                    settling || stage === "playing" || stage === "countdown"
                  }
                />
              )}
              {team && !spectator && stage === "lobby" && (
                <>
                  <h2>Team {teamNames[myTeam]}</h2>
                  <button disabled={busy} onClick={() => act("switch")}>
                    Switch to {teamNames[1 - myTeam]}
                  </button>
                  {uneven && (
                    <p>
                      Put at least one friend on each team. Team sizes can
                      differ by one.
                    </p>
                  )}
                </>
              )}
              <h2>
                {stage === "lobby"
                  ? "In the lobby"
                  : party
                    ? games[room.slug] + " scores"
                    : stage === "final"
                      ? "Final standings"
                      : "Live standings"}
              </h2>
              <ol>
                {room.players.map((p) => (
                  <li key={p.seat} data-me={p.seat === room.me}>
                    <b>{p.rank ? "#" + p.rank : "–"}</b>
                    <span>
                      {names[p.seat]}
                      {p.seat === room.me ? " · You" : ""}
                      <small>
                        {team
                          ? teamNames[
                              party!.totals.find((t) => t.id === p.seat)!.team
                            ] + " · "
                          : ""}
                        {p.left ? "Left" : p.seat === 0 ? "Host" : "Player"}
                        {showReady && !p.left && (
                          <span className="readyMark" data-ready={!!p.ready}>
                            {p.ready ? "✓ Ready" : "Waiting"}
                          </span>
                        )}
                      </small>
                    </span>
                    <strong>{fmt(p.score)}</strong>
                  </li>
                ))}
              </ol>
              {!spectator && <Crowd events={room.cheers ?? []} now={now} />}
              {stage === "playing" && !spectator && (
                <button onClick={() => frame.current?.scrollIntoView()}>
                  Back to game
                </button>
              )}
              <p>
                Friendly browser scores update every few seconds. Room expires
                in {clock(room.expires - now)}.
              </p>
              <div className="roomButtons">
                <button onClick={() => sync()}>Refresh</button>
                <button onClick={() => reset(false)}>Back to rooms</button>
                {!spectator && (
                  <button onClick={() => setConfirm(host ? "close" : "leave")}>
                    {host ? "Close room" : "Leave room"}
                  </button>
                )}
              </div>
            </section>
          </div>
          {confirm && (
            <dialog
              ref={dialog}
              onCancel={() => setConfirm("")}
              className="roomConfirm"
              aria-label="Confirm room action"
            >
              <p>
                {confirm === "close"
                  ? room.league
                    ? "Close this match for everyone? Completed results stay in league history. Incomplete matches do not count."
                    : "Close this room for everyone and clear its standings?"
                  : confirm === "endParty"
                    ? "Skip the remaining games and award the podium using points earned so far?"
                    : confirm === "finish"
                      ? "End the round now for everyone?"
                      : party
                        ? "Leave the championship? Once play begins, your points stay on the board and you cannot rejoin until the next championship."
                        : "Leave your place? Your current round score stays until the rematch."}
              </p>
              <div className="roomButtons">
                <button onClick={() => setConfirm("")}>Cancel</button>
                <button disabled={busy} onClick={() => act(confirm)}>
                  Confirm{" "}
                  {confirm === "endParty" ? "finish championship" : confirm}
                </button>
              </div>
            </dialog>
          )}
        </>
      )}
    </div>
  );
}
