"use client";
import { Honours } from "../world-championships/Honours";
import { useEffect, useState, useRef } from "react";
import { games } from "@/lib/rooms.mjs";
import {
  day,
  medals,
  request,
  result,
  title,
  titles,
  type Game,
  type Win,
} from "./awards";
import Trophy from "./Trophy";
import Certificate from "./Certificate";
const tabs = {
  rank: "All-time leaderboard",
  history: "Championship history",
  mine: "My trophies",
};
type Tab = keyof typeof tabs;
type Rank = { alias: string; total: number; place: number; latest: number };
type Board = {
  alias: string | null;
  shelf: { game: Game; total: number }[];
  tab: Tab;
  page: number;
  more: boolean;
  rows: (Rank | Win)[];
};
function Cabinet({ board: b }: { board: Board }) {
  const total = b.shelf.reduce((n, g) => n + g.total, 0),
    next = titles.find(([min]) => min > total);
  return (
    <section className="hfCabinet">
      <div className="hfEyebrow">
        {b.alias || "Guest cabinet"} · {total} {total === 1 ? "win" : "wins"}
      </div>
      <h2>{title(total)}</h2>
      <p>
        {next
          ? next[0] -
            total +
            " more " +
            (next[0] - total === 1 ? "cup" : "cups") +
            " to earn " +
            next[1] +
            "."
          : "Every championship title unlocked."}{" "}
        Win a final in each game to complete the set.
      </p>
      <div className="hfShelf">
        {(Object.keys(medals) as Game[]).map((game) => {
          const count = b.shelf.find((x) => x.game === game)?.total || 0;
          return (
            <div key={game} className={count ? "earned" : "locked"}>
              <Trophy game={game} />
              <b>{medals[game][0]}</b>
              <small>{games[game]}</small>
              <span>{count ? "Collected × " + count : "Locked"}</span>
            </div>
          );
        })}
      </div>
      <h3>Championship titles</h3>
      <div className="hfTitles">
        {titles.map(([n, label]) => (
          <span key={n} className={total >= n ? "earned" : ""}>
            {total >= n ? "✓ " : ""}
            {label} · {n}
          </span>
        ))}
      </div>
      <p>
        Collect from your winning bracket before it closes. Saved wins stay
        until deleted. This browser holds your cabinet key. Clearing site data
        loses access. Download certificates you want to keep.
      </p>
    </section>
  );
}
export default function Hall() {
  const [board, set] = useState<Board | null>(null),
    [pending, wait] = useState(true),
    [error, fail] = useState(""),
    [note, say] = useState(""),
    [cert, preview] = useState(""),
    seq = useRef(0);
  async function read(
    tab: Tab,
    page = 0,
    action = "hallRead",
    fields: object = {},
  ) {
    const n = ++seq.current;
    wait(true);
    fail("");
    say("");
    preview("");
    try {
      let b: Board = await request(action, { tab, page, ...fields });
      if (page && !b.rows.length)
        b = await request("hallRead", { tab, page: page - 1 });
      if (seq.current === n) {
        set(b);
        if (action !== "hallRead")
          say(
            action === "hallRemove"
              ? "Trophy deleted and rankings updated."
              : "Visibility saved. Rankings updated.",
          );
      }
    } catch (e) {
      if (seq.current === n) fail((e as Error).message);
    } finally {
      if (seq.current === n) wait(false);
    }
  }
  useEffect(() => {
    const route = () => {
      const key = location.hash.slice(1);
      void read(Object.hasOwn(tabs, key) ? (key as Tab) : "rank");
    };
    route();
    window.addEventListener("hashchange", route);
    return () => {
      seq.current++;
      window.removeEventListener("hashchange", route);
    };
  }, []);
  const tab = board?.tab || "rank",
    page = board?.page || 0,
    mine = tab === "mine";
  function visibility(w: Win) {
    if (
      !w.listed &&
      !confirm(
        "Publish this win for everyone? Your Hall alias links your public results. The date, game, bracket size, final result and rank will be visible. Others can copy them. If you are under 18, ask a grown-up first.",
      )
    )
      return;
    void read("mine", page, "hallVisibility", { id: w.id, listed: !w.listed });
  }
  const turn = (p: number) => {
    void read(tab, p);
    document.getElementById("hfResults")?.focus();
  };
  return (
    <div className="myArcade hall">
      <nav className="maNav">
        <a href="/world-championships">World Championships</a><a href="/arcade-clubs">Arcade Clubs</a><a href="/championship-hub">Live Championship Hub</a>
        <a href="#world">World trophies</a>
        <a href="/knockouts">Knockout tournaments</a>
        <a href="/my-arcade">My Arcade</a>
        <a href="/leaderboard">Leaderboard</a>
      </nav>
      <header className="hfHero">
        <div>
          <div className="hfEyebrow">WebGameArena · Knockout Cup</div>
          <h1>
            Tournament <em>Hall of Fame</em>
          </h1>
          <p>
            Win the final. Lift the cup. Collect a trophy for each game and earn
            a new title as your victories add up.
          </p>
          <a className="hfGold" href="/knockouts">
            Play a Knockout Cup →
          </a>
        </div>
        <Trophy />
      </header>
      <div id="world" style={{ scrollMarginTop: 100 }}>
        <Honours />
      </div>
      <nav aria-label="Hall of Fame sections" className="hfTabs">
        {(Object.keys(tabs) as Tab[]).map((t) => (
          <a
            key={t}
            href={"#" + t}
            aria-current={t === tab ? "page" : undefined}
            onClick={(e) => {
              if (pending) e.preventDefault();
              else if (location.hash === "#" + t) void read(t);
            }}
          >
            {tabs[t]}
          </a>
        ))}
      </nav>
      {error && (
        <p role="alert">
          {error} <button onClick={() => void read(tab, page)}>Retry</button>
        </p>
      )}
      <div role="status">{pending ? "Updating the Hall…" : note}</div>
      {board && (
        <>
          {mine && (
            <>
              <Honours mine />
              <Cabinet board={board} />
            </>
          )}
          <section
            className="hfResults"
            id="hfResults"
            tabIndex={-1}
            aria-busy={pending}
          >
            <div className="hfBar">
              <h2>{mine ? "Championship records" : tabs[tab]}</h2>
              <button disabled={pending} onClick={() => read(tab, page)}>
                Refresh
              </button>
            </div>
            <p>
              {mine
                ? "Keep each win private or list it under your Hall alias. Removing a record also updates your collection, titles and public standings."
                : "Only wins champions choose to publish appear here. Rankings count cups across all games. Equal totals share a rank. Public titles count listed wins only. Dates use UTC."}
            </p>
            {!board.rows.length && (
              <div className="hfEmpty">
                <h3>
                  {mine
                    ? "Your first trophy awaits"
                    : "The first public champion could be you"}
                </h3>
                <p>
                  {mine
                    ? "Win a Knockout Cup and select Collect my trophy on the results screen."
                    : "After collecting a trophy, open My trophies and choose Publish win to enter the standings."}
                </p>
                <a href="/knockouts">Start a tournament →</a>
              </div>
            )}
            {board.rows.map((r) =>
              "place" in r ? (
                <article className="hfRank" key={r.alias}>
                  <strong>#{r.place}</strong>
                  <div>
                    <b>
                      {r.alias}
                      {r.alias === board.alias ? " · You" : ""}
                    </b>
                    <small>
                      {title(r.total)} · Last win {day(r.latest)}
                    </small>
                  </div>
                  <b>
                    {r.total} {r.total === 1 ? "cup" : "cups"}
                  </b>
                </article>
              ) : (
                <article className="hfRecord" key={r.id}>
                  <div className="hfWin">
                    <Trophy game={r.game} />
                    <div>
                      <div className="hfEyebrow">
                        {day(r.won)} UTC · {r.size} players
                        {mine ? (r.listed ? " · Public" : " · Private") : ""}
                      </div>
                      <h3>{mine ? medals[r.game][0] : r.alias}</h3>
                      <p>
                        {games[r.game]} · {result(r)}
                      </p>
                      <small>Record {r.id.slice(0, 12).toUpperCase()}</small>
                    </div>
                  </div>
                  {mine && (
                    <>
                      <div className="hfActions">
                        <button
                          className="hfGold"
                          aria-expanded={cert === r.id}
                          onClick={() => preview(cert === r.id ? "" : r.id)}
                        >
                          {cert === r.id
                            ? "Hide certificate"
                            : "View certificate"}
                        </button>
                        <button
                          disabled={pending}
                          onClick={() => visibility(r)}
                        >
                          {r.listed ? "Make private" : "Publish win"}
                        </button>
                        <button
                          disabled={pending}
                          onClick={() => {
                            if (
                              confirm(
                                "Delete this championship permanently? Once the bracket closes you cannot collect it again. Shared copies remain.",
                              )
                            )
                              void read("mine", page, "hallRemove", {
                                id: r.id,
                              });
                          }}
                        >
                          Delete trophy
                        </button>
                      </div>
                      {cert === r.id && <Certificate win={r} />}
                    </>
                  )}
                </article>
              ),
            )}
            {(page > 0 || board.more) && (
              <div className="hfBar">
                <button
                  disabled={pending || !page}
                  onClick={() => turn(page - 1)}
                >
                  Previous
                </button>
                Page {page + 1}
                <button
                  disabled={pending || !board.more}
                  onClick={() => turn(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </>
      )}
      <p>
        Friendly competitions use scores reported by the games. A championship
        can also end by concession or walkover. Each Hall alias represents one
        browser. For help with a record, see <a href="/privacy">Privacy</a>.
      </p>
    </div>
  );
}
