"use client";
import { useEffect, useState, useRef } from "react";
import {
  apply,
  capture,
  containsSave,
  forget,
  groups,
  history,
  openFile,
  plan,
  projected,
  seal,
  select,
  storageView,
  undo,
  limit,
} from "@/lib/guestTransfer.mjs";
import { readResumeCards } from "@/lib/resumeCards.mjs";
import { adventureCards } from "@/lib/adventureSaves.mjs";
import { learningCards } from "@/lib/learningSaves.mjs";
import { progression } from "../progression";
import { stamps } from "../useRewards";
const planet = require("../../../../public/games/planet-builders/campaign.js");
const book = require("../../../../public/games/_shared/arcade-passport.js");
type Values = Record<string, string>;
const title = (id: string) =>
  id === "safari-tycoon" ? "Safari Tycoon" :
  id === "kasi-quest-2" ? "Kasi Quest 2" :
  id === "passport"
    ? "Arcade Passport & rewards"
    : stamps.find((s) => s.slug === id)?.game || id;
function totals(values: Values) {
  const s = storageView(values),
    day = Math.floor(Date.now() / 86400000);
  const earned = stamps
    .filter(({ slug }) => {
      const d = book.readStamp(slug, false, s);
      return d !== null && d <= day;
    })
    .map((x) => x.slug);
  const shelf = book.trophyShelf(day, s),
    cup = book.weeklyCup(day, s);
  if (book.completedCup(cup) && !shelf.some((c) => c.start === cup.start))
    shelf.push(cup);
  const rank = progression(
    { earned, shelf, planetChapters: planet.medals(s), season: book.championship(day, true, s) },
    stamps,
  );
  return (
    rank.total.toLocaleString("en") +
    " XP · " +
    earned.length +
    (earned.length === 1 ? " stamp" : " stamps") +
    " · " +
    shelf.length +
    (shelf.length === 1 ? " cup" : " cups")
  );
}
function useDescriptions(values: Values | undefined) {
  const [labels, set] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    set({});
    if (!values) return;
    const s = storageView(values);
    Promise.all([
      readResumeCards(s as Storage),
      adventureCards(s as Storage),
      learningCards(s as Storage),
    ])
      .then((parts) => {
        if (live)
          set(
            Object.fromEntries(
              parts
                .flat()
                .filter(Boolean)
                .map((c) => [c.slug, c.title + " · " + c.detail]),
            ),
          );
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [values]);
  return (id: string) => {
    if (!values) return "";
    const entries = groups(values).get(id);
    if (!entries) return "No local save";
    if (id === "passport") return totals(values);
    const details: string[] = [];
    for (const [k, v] of Object.entries(entries)) {
      if (k === "gg_brick_blaster_campaign_v1" && !labels[id]) {
        try {
          details.push("Mission " + JSON.parse(String(v)).unlocked);
        } catch {}
      }
      if (k.startsWith("wga.my-arcade.best.v1:")) {
        try {
          details.push("Best " + JSON.parse(String(v)).score);
        } catch {}
      } else if (/_best_1$/.test(k))
        details.push(
          (k.includes("harbour") ? "Harbour " : "Frostline ") +
            Number(v).toFixed(2) +
            " s",
        );
      else if (/(_best(_v\d+)?|\.best)$/.test(k) && Number(v) > 0)
        details.push("Best " + Number(v));
    }
    return (
      [labels[id], ...new Set(details)].filter(Boolean).join(" · ") ||
      Object.keys(entries).length +
        (Object.keys(entries).length === 1 ? " saved record" : " saved records")
    );
  };
}
const filename = "WebGameArena-progress.wga";
export default function Transfer() {
  const [local, setLocal] = useState<ReturnType<typeof capture>>(),
    [pending, setPending] = useState<ReturnType<typeof history>>(null);
  const [mode, setMode] = useState<"send" | "receive">("send"),
    [incoming, setIncoming] = useState<Values>();
  const [chosen, choose] = useState<string[]>([]),
    [confirmed, confirm] = useState(false);
  const [packet, setPacket] = useState<{
      code: string;
      file: Blob;
      url: string;
    }>(),
    [message, say] = useState(""),
    [busy, setBusy] = useState(false);
  const keyInput = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null),
    status = useRef<HTMLParagraphElement>(null);
  const here = useDescriptions(local?.raw),
    there = useDescriptions(incoming);
  function refresh() {
    setPending(history(localStorage));
    setLocal(capture(localStorage));
  }
  useEffect(() => {
    try {
      refresh();
    } catch {
      say(
        "Cannot read this browser’s saves. Check site storage and try again.",
      );
    }
  }, []);
  useEffect(
    () => () => {
      if (packet) URL.revokeObjectURL(packet.url);
    },
    [packet],
  );
  useEffect(() => {
    if (message) status.current?.focus();
  }, [message]);
  useEffect(() => {
    const hide = () => {
      setPacket(undefined);
      setIncoming(undefined);
      choose([]);
      confirm(false);
      form.current?.reset();
      say("");
    };
    const show = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", show);
    window.addEventListener("pagehide", hide);
    return () => {
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", show);
    };
  }, []);
  function reset(next = mode) {
    form.current?.reset();
    setMode(next);
    setPacket(undefined);
    setIncoming(undefined);
    choose([]);
    confirm(false);
    say("");
    try {
      refresh();
    } catch {
      say("Cannot access browser storage.");
    }
  }
  async function task(fn: () => unknown) {
    setBusy(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(
        e instanceof Error ? e.message : "Transfer failed. Please try again.",
      );
      try {
        setPending(history(localStorage));
      } catch {}
    } finally {
      setBusy(false);
    }
  }
  const sending = mode === "send",
    source = sending ? local?.values : incoming;
  const ids = source
    ? [...groups(source).keys()].sort((a, b) =>
        a === "passport"
          ? -1
          : b === "passport"
            ? 1
            : title(a).localeCompare(title(b)),
      )
    : [];
  let updates = [],
    problem = "";
  if (incoming && local)
    try {
      updates = plan(local.raw, incoming, chosen);
    } catch {
      problem =
        "These saves cannot be combined safely. Cancel and check the original device.";
    }
  const existing = groups(local?.raw || {}),
    offered = groups(incoming || {});
  const replaces = (id: string) =>
    id !== "passport" &&
    containsSave(existing.get(id)) &&
    containsSave(offered.get(id));
  const conflicts = chosen.filter(replaces);
  const action = (label: string, fn: () => unknown, primary = false) => (
    <button
      type="button"
      disabled={busy}
      className={primary ? "gold" : ""}
      onClick={() => task(fn)}
    >
      {label}
    </button>
  );
  return (
    <div className="transfer">
      <a href="/my-arcade">← My Arcade</a>
      <header>
        <small>GUEST PLAY · DEVICE TRANSFER</small>
        <h1>Take your progress with you</h1>
        <p>
          Copy your games to another phone or computer. Your original saves stay
          here. No account or automatic sync.
        </p>
      </header>
      <p tabIndex={-1} ref={status} role="status">
        {message}
      </p>
      {pending ? (
        <section>
          <h2>{pending.done ? "Progress copied" : "Transfer interrupted"}</h2>
          <p>
            {pending.done
              ? "Your saves are ready. Keep them to delete the temporary undo copy, or undo before playing."
              : "Close other game tabs and restore the previous saves before playing."}
          </p>
          <div className="actions">
            {action("Restore previous saves", () => {
              undo(localStorage);
              location.reload();
            })}
            {pending.done &&
              action(
                "Keep saves and finish",
                () => {
                  forget(localStorage);
                  location.assign("/my-arcade");
                },
                true,
              )}
          </div>
          {!pending.done && (
            <details>
              <summary>Cannot restore after playing?</summary>
              <p>
                Only if you want to keep the current, possibly incomplete saves,
                discard the undo copy.
              </p>
              {action("Discard undo copy", () => {
                if (
                  window.confirm(
                    "Keep current saves and permanently discard undo?",
                  )
                ) {
                  forget(localStorage);
                  location.reload();
                }
              })}
            </details>
          )}
        </section>
      ) : (
        local && (
          <>
            <div className="modes">
              {(["send", "receive"] as const).map((m) => (
                <button
                  key={m}
                  disabled={busy}
                  aria-pressed={m === mode}
                  onClick={() => reset(m)}
                >
                  {m === "send" ? "↑ Send from here" : "↓ Receive here"}
                </button>
              ))}
            </div>
            {packet ? (
              <section>
                <h2>Save your file and code</h2>
                <ol>
                  <li>
                    Download the encrypted file and move it to your other
                    device.
                  </li>
                  <li>
                    Keep this code separately. Closing this page clears it. You
                    can always make a new file here.
                  </li>
                  <li>
                    On the other device, open My Arcade → Transfer progress →
                    Receive here.
                  </li>
                </ol>
                <output aria-label="Transfer code">{packet.code}</output>
                <div className="actions">
                  <a className="gold" href={packet.url} download={filename}>
                    Download file
                  </a>
                  {action("Copy code", async () => {
                    await navigator.clipboard.writeText(packet.code);
                    say("Code copied. Clear the clipboard after use.");
                  })}
                  {typeof navigator !== "undefined" &&
                    navigator.canShare?.({
                      files: [
                        new File([packet.file], filename, {
                          type: packet.file.type,
                        }),
                      ],
                    }) &&
                    action("Share file", () =>
                      navigator.share({
                        files: [
                          new File([packet.file], filename, {
                            type: packet.file.type,
                          }),
                        ],
                      }),
                    )}
                  {action("Clear code and finish", () => reset())}
                </div>
              </section>
            ) : !sending && !incoming ? (
              <form
                ref={form}
                autoComplete="off"
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  task(async () => {
                    const file = data.get("file");
                    if (
                      !(file instanceof File) ||
                      !file.size ||
                      file.size > limit
                    )
                      throw Error(
                        "Choose a WebGameArena transfer file up to 6 MB.",
                      );
                    const values = await openFile(
                      file,
                      keyInput.current?.value || "",
                    );
                    refresh();
                    setIncoming(values);
                    choose([]);
                    form.current?.reset();
                    say("Preview ready. No saves have changed.");
                  });
                }}
              >
                <h2>Open your transfer</h2>
                <p>
                  Use only a file you made yourself. Close other game tabs
                  first. On a shared device, use your own browser profile.
                </p>
                <label>
                  Progress file
                  <input
                    required
                    type="file"
                    name="file"
                    accept=".wga,application/octet-stream"
                  />
                </label>
                <label>
                  Separate transfer code
                  <input
                    required
                    type="text"
                    ref={keyInput}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={60}
                  />
                </label>
                <button className="gold" disabled={busy}>
                  Preview progress
                </button>
              </form>
            ) : (
              <section>
                <h2>
                  {sending ? "Choose what to copy" : "Compare your saves"}
                </h2>
                <p>
                  {sending
                    ? "Include Arcade Passport for earned XP, stamps, streaks, cups, unlocked cosmetics and Planet Builders chapter records. It covers all games, even if you choose only one save. Learning milestones travel with each game."
                    : "Leave a game unchecked to keep this device’s version. Selecting a game replaces its save, including in-game unlocks. Separate times, medals and personal bests keep the better record. A file with only these records leaves your campaign in place. Passport awards combine once. Your existing profile style takes priority."}
                </p>
                {sending && local.skipped.length > 0 && (
                  <p role="alert">
                    Left out due to incompatible data:{" "}
                    {[...new Set(local.skipped)].join(", ")}. Check the original
                    games before changing devices.
                  </p>
                )}
                {!ids.length ? (
                  <p>
                    No transferable progress yet. Play a game and save your
                    progress first.
                  </p>
                ) : (
                  <>
                    <div className="actions">
                      {action(
                        sending ? "Select all" : "Select new games",
                        () => {
                          choose(
                            ids.filter(
                              (id) =>
                                sending ||
                                (id !== "passport" &&
                                  !groups(local.raw).has(id)),
                            ),
                          );
                          confirm(false);
                        },
                      )}
                      {action("Clear selection", () => {
                        choose([]);
                        confirm(false);
                      })}
                    </div>
                    {ids.map((id) => {
                      const conflict = replaces(id);
                      return (
                        <label key={id} className="choice">
                          <input
                            type="checkbox"
                            disabled={busy}
                            checked={chosen.includes(id)}
                            onChange={(e) => {
                              choose(
                                e.target.checked
                                  ? [...chosen, id]
                                  : chosen.filter((x) => x !== id),
                              );
                              confirm(false);
                            }}
                          />
                          <span>
                            <strong>{title(id)}</strong>
                            {conflict && <b>Replace local save</b>}
                            <span>
                              {sending ? here(id) : "From file · " + there(id)}
                            </span>
                            {!sending && <span>Here · {here(id)}</span>}
                          </span>
                        </label>
                      );
                    })}
                    <div className="review">
                      {sending ? (
                        <p>
                          {chosen.length} selected. The file is encrypted in
                          this browser. Anyone with both the file and code can
                          read it.
                        </p>
                      ) : (
                        <>
                          <strong>
                            After import ·{" "}
                            {totals(projected(local.raw, updates))}
                          </strong>
                          <p>
                            {problem ||
                              (!updates.length
                                ? "No changes selected."
                                : updates.length + " saved items will change.")}
                          </p>
                          {conflicts.length > 0 && (
                            <p>
                              Replace progress in{" "}
                              {conflicts.map(title).join(", ")}.
                            </p>
                          )}
                          <label className="consent">
                            <input
                              type="checkbox"
                              checked={confirmed}
                              onChange={(e) => confirm(e.target.checked)}
                            />
                            I want to apply these choices to this browser. Keep
                            a temporary undo copy here until I finish.
                          </label>
                        </>
                      )}
                      <div className="actions">
                        <button
                          className="gold"
                          disabled={
                            busy ||
                            !chosen.length ||
                            (!sending &&
                              (!confirmed || !updates.length || !!problem))
                          }
                          onClick={() =>
                            task(async () => {
                              if (sending) {
                                if (
                                  JSON.stringify(capture(localStorage).raw) !==
                                  JSON.stringify(local.raw)
                                )
                                  throw Error(
                                    "Progress changed. Refresh this page before making a file.",
                                  );
                                const p = await seal(
                                  select(local.values, chosen),
                                );
                                setPacket({
                                  ...p,
                                  url: URL.createObjectURL(p.file),
                                });
                                say("Your encrypted file is ready.");
                              } else {
                                apply(
                                  localStorage,
                                  local.raw,
                                  incoming!,
                                  chosen,
                                );
                                location.reload();
                              }
                            })
                          }
                        >
                          {sending
                            ? "Create transfer file"
                            : "Apply selected progress"}
                        </button>
                        {!sending && action("Cancel import", () => reset())}
                      </div>
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )
      )}
      <aside>
        <strong>Keep your copy private</strong>
        <p>
          WebGameArena processes the file on this device. Game saves can contain
          your creations and game settings. Favourites and recent activity stay
          here. Sign-ins, chat, multiplayer access, purchases and analytics
          choices stay out. XP is recalculated from achievements. Anyone using
          this browser profile can see imported progress.
        </p>
        <p>
          Delete the downloaded file and code after checking your games.
          Clearing site data erases local progress and undo history. Keep the
          original until you are sure.
        </p>
      </aside>
    </div>
  );
}
