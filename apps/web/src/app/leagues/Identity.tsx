import { useEffect, useRef, useState } from "react";
import { form, noticeText, palettes, patterns } from "@/lib/leagues.mjs";
import type { League, Action } from "./Standings";
import { paint } from "./art";
type Props = { l: League; busy: boolean; send: Action };
export function Bulletin({ l, busy, send }: Props) {
  const notes = l.notices ?? [];
  const [draft, set] = useState("");
  const pending = useRef<number | null>(null);
  useEffect(() => {
    if (pending.current !== null && notes[0]?.id === pending.current) {
      set("");
      pending.current = null;
    }
  }, [notes[0]?.id]);
  if (!l.owner && !notes.length) return null;
  return (
    <section className="panel bulletin" aria-label="League announcements">
      <div className="maKicker">From the host</div>
      <h2>League announcements</h2>
      {notes.map((n) => (
        <article key={n.id}>
          <small>
            Season {n.season} ·{" "}
            {new Date(n.at).toLocaleString("en-ZA", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </small>
          <p>{n.text}</p>
          {l.owner && (
            <button
              disabled={busy}
              onClick={() => {
                if (confirm("Remove this announcement for everyone?"))
                  send("leagueRemovePost", { post: n.id });
              }}
            >
              Remove announcement
            </button>
          )}
        </article>
      ))}
      {l.owner && (
        <details>
          <summary>Post an announcement</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!busy && noticeText(draft)) {
                pending.current = l.revision + 1;
                send("leaguePost", { text: draft });
              }
            }}
          >
            <label>
              Message for the league
              <input
                maxLength={180}
                disabled={busy}
                value={draft}
                onChange={(e) => set(e.target.value)}
                placeholder="Final starts Saturday at 14:00 SAST!"
              />
            </label>
            <small>
              {draft.length}/180 · Anyone with an invite can read the latest
              five messages. Leave out personal details, links and contact
              information.
            </small>
            {draft.trim() && !noticeText(draft) && (
              <p role="alert">
                Use plain text without links or contact details.
              </p>
            )}
            <button className="primary" disabled={busy || !noticeText(draft)}>
              Post to league
            </button>
          </form>
        </details>
      )}
    </section>
  );
}
export function Banner({
  l,
  send,
  busy,
  id,
  children,
}: Props & { id: number; children: React.ReactNode }) {
  const t = l.teams[id],
    palette = t.palette ?? "Lagoon",
    pattern = t.pattern ?? "Chevron";
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) paint(ctx, palette, pattern, 1200, 540);
  }, [palette, pattern]);
  return (
    <>
      <div className="clubBanner">
        <canvas ref={ref} width="1200" height="540" aria-hidden="true" />
        <span aria-hidden="true">{t.crest}</span>
        <h2>{t.name}</h2>
        {children}
      </div>
      {l.owner && (
        <div className="kitOptions">
          <label>
            Banner colour
            <select
              value={palette}
              disabled={busy}
              onChange={(e) =>
                send("leagueBanner", {
                  team: id,
                  palette: e.target.value,
                  pattern,
                })
              }
            >
              {Object.keys(palettes).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Banner pattern
            <select
              value={pattern}
              disabled={busy}
              onChange={(e) =>
                send("leagueBanner", {
                  team: id,
                  palette,
                  pattern: e.target.value,
                })
              }
            >
              {patterns.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
      )}
    </>
  );
}
export function Rivals({ l, id }: { l: League; id: number }) {
  const [other, pick] = useState(id === 0 ? 1 : 0),
    [season, choose] = useState(-1);
  const matches = (season < 0 ? l.seasons : [l.seasons[season]]).flatMap(
    (s) => s.matches,
  );
  const all = form(matches, id),
    duel = form(matches, id, other);
  return (
    <section className="rivals">
      <h2>Form and rivalries</h2>
      <label>
        Stats period
        <select value={season} onChange={(e) => choose(+e.target.value)}>
          <option value={-1}>All seasons</option>
          {l.seasons.map((_, i) => (
            <option key={i} value={i}>
              Season {i + 1}
            </option>
          ))}
        </select>
      </label>
      <div className="statStrip">
        <div>
          <b>{all.current}</b>Current win streak
        </div>
        <div>
          <b>{all.best}</b>Best win streak
        </div>
      </div>
      <small>
        Across all opponents in this period. A draw or loss ends a streak.
        Unranked matches do not count.
      </small>
      <h3>Head-to-head</h3>
      <label>
        Compare with
        <select value={other} onChange={(e) => pick(+e.target.value)}>
          {l.teams.map(
            (t, k) =>
              k !== id && (
                <option key={k} value={k}>
                  {t.name}
                </option>
              ),
          )}
        </select>
      </label>
      <div aria-live="polite">
        {duel.played ? (
          <>
            <p>
              {l.teams[id].name} against {l.teams[other].name}
            </p>
            <div className="statStrip duel">
              <div>
                <b>{duel.w}</b>Wins
              </div>
              <div>
                <b>{duel.d}</b>Draws
              </div>
              <div>
                <b>{duel.l}</b>Losses
              </div>
            </div>
            <small>
              Last {duel.recent.length} for {l.teams[id].name}, newest first
            </small>
            <div className="resultsStrip">
              {[...duel.recent].reverse().map((v, k) => (
                <span key={k} data-outcome={v}>
                  {v}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p>No ranked meetings in this period yet.</p>
        )}
      </div>
    </section>
  );
}
