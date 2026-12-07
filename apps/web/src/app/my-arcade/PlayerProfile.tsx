"use client";
import { useState, useEffect, useRef } from "react";
import { Face } from "./Rewards";
import { stamps, type Rewards } from "./useRewards";
import {
  adjectives,
  nouns,
  profileFor,
  frameArt,
  type Card,
  type Preferences,
} from "./profile";
import { caption, playerCard } from "./playerCard";

function SharePlayer({ card, close }: { card: Card; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null),
    box = useRef<HTMLTextAreaElement>(null);
  const [image, setImage] = useState<{ file: File; url: string }>();
  const [status, notify] = useState("Drawing your card…");
  const text = caption(card);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    let active = true,
      url = "";
    playerCard(card)
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setImage({
          url,
          file: new File([blob], "webgamearena-player.png", {
            type: "image/png",
          }),
        });
        notify("");
      })
      .catch(() => {
        if (active)
          notify("Image unavailable. You can still copy the caption.");
      });
    return () => {
      active = false;
      dialog.close();
      if (url) URL.revokeObjectURL(url);
    };
  }, [card]);
  const canSend =
    !!image &&
    typeof navigator.share === "function" &&
    !!navigator.canShare?.({ files: [image.file] });
  async function send() {
    if (!image || !canSend) return;
    try {
      await navigator.share({ files: [image.file] });
      notify("Use Copy caption if you want to add text.");
    } catch (e) {
      notify(
        (e as Error).name === "AbortError"
          ? "Sharing cancelled."
          : "Save the PNG and attach it in your app instead.",
      );
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      notify("Caption copied.");
    } catch {
      box.current?.focus();
      box.current?.select();
      notify("Copy the selected text using your device.");
    }
  }
  return (
    <dialog
      className="badgeDialog playerDialog"
      ref={ref}
      aria-labelledby="player-share-title"
      onCancel={close}
    >
      <div className="shareHeading">
        <h2 id="player-share-title">Your player card</h2>
        <button type="button" onClick={close}>
          Close
        </button>
      </div>
      {image && (
        <img
          width="1080"
          height="1080"
          src={image.url}
          alt={
            card.name +
            ", " +
            card.title +
            ", " +
            card.character +
            " in the " +
            card.style[0] +
            " frame. " +
            card.pins.map((p) => p.name).join(", ")
          }
        />
      )}
      <p>
        Only the image goes to your chosen app. You can copy the caption
        separately. Its link opens each visitor’s own My Arcade. Check your
        audience and ask a grown-up before sharing if you’re under 18.
      </p>
      <textarea
        ref={box}
        aria-label="Player card caption"
        readOnly
        value={text}
      />
      <div className="shareActions">
        {canSend && <button onClick={send}>Share image</button>}
        {image && (
          <a download={image.file.name} href={image.url}>
            Save player PNG
          </a>
        )}
        <button onClick={copy}>Copy player caption</button>
      </div>
      <div role="status">{status}</div>
    </dialog>
  );
}

export function PlayerProfile({
  state,
  save,
}: {
  state: Rewards;
  save: (next: Preferences) => boolean;
}) {
  const { card, prefs, choices, options } = profileFor(
    state,
    stamps,
    state.profile,
  );
  const [sharing, setSharing] = useState<Card>();
  const [notice, setNotice] = useState("");
  function update(changes: Partial<Preferences>) {
    setNotice(
      save({ ...prefs, ...changes })
        ? "Profile saved in this browser."
        : "Couldn’t save your profile. Check browser storage and try again.",
    );
  }
  const available = choices.filter((c) => c.unlocked).length;
  return (
    <section
      id="profile"
      tabIndex={-1}
      className="player"
      aria-labelledby="player-heading"
    >
      <div className="maKicker">Player profile · On this device</div>
      <div className="playerStage">
        <div className="playerPortrait">
          <Face item={state.avatar} />
          <img src={frameArt(card.style)} alt={card.style[0] + " frame"} />
        </div>
        <div className="playerName">
          <h2 id="player-heading">{card.name}</h2>
          <strong>{card.title}</strong>
          <a href="#avatars">Change character · {state.avatar.name}</a>
        </div>
        <div className="playerShowcase">
          <h3>Achievement showcase</h3>
          {card.pins.length ? (
            <ol>
              {card.pins.map((p) => (
                <li key={p.id}>
                  <small>{p.kind}</small>
                  <strong>{p.name}</strong>
                  <span>{p.detail}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p>
              Pick up to three earned stamps, medals, cups or season rewards to display here and
              on your player card.
            </p>
          )}
        </div>
      </div>
      <div className="playerActions">
        <button type="button" onClick={() => setSharing(card)}>
          Preview & share card
        </button>
        <span>
          {available} of {choices.length} frames and titles unlocked
        </span>
      </div>
      <details className="playerEditor">
        <summary>Customise profile</summary>
        <p>
          Build a nickname from the lists. Changes save automatically in this
          browser. Anyone using this browser profile can see them. Nothing is
          posted to the community or leaderboard.
        </p>
        <div className="playerEnd">
          <a href="#profile-pins">
            Jump to achievements ({card.pins.length}/3)
          </a>
          <a href="#profile">View profile</a>
        </div>
        <div className="playerNames">
          {(["first", "last"] as const).map((k, i) => (
            <label key={k}>
              Nickname · {i ? "second" : "first"} word
              <select
                value={prefs[k]}
                onChange={(e) => update({ [k]: e.target.value })}
              >
                {(i ? nouns : adjectives).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <h3 id="profile-styles" tabIndex={-1}>
          Frames and titles
        </h3>
        <p>
          Player ranks, avatar milestones and championship tiers unlock matching pairs. Mix any two unlocked
          pieces.
        </p>
        <ul className="playerStyles">
          {choices.map((c) => (
            <li key={c.id} id={c.id === "rank/rookie" ? "rank-rewards" : undefined}>
              <div className="playerStylePreview">
                <span className="playerPortrait">
                  <Face item={state.avatar} />
                  <img alt="" src={frameArt(c.style)} />
                </span>
                <div>
                  <strong>{c.style[0]}</strong>
                  <small>
                    {"retained" in c && c.retained ? "Kept from earlier ranks" : c.unlocked ? "Unlocked" : "Locked · " + c.goal}
                  </small>
                </div>
              </div>
              {(["frame", "title"] as const).map((k, i) => (
                <button
                  key={k}
                  type="button"
                  disabled={!c.unlocked}
                  aria-pressed={prefs[k] === c.id}
                  aria-label={"Wear " + c.style[i] + " " + k}
                  onClick={() => update({ [k]: c.id })}
                >
                  {prefs[k] === c.id ? "✓ " : ""}
                  {i ? c.style[1] : "Use frame"}
                </button>
              ))}
            </li>
          ))}
        </ul>
        <h3 id="profile-pins" tabIndex={-1}>
          Pin achievements · {card.pins.length}/3
        </h3>
        {options.length ? (
          <>
            <p>
              Pin in the order you want them shown. Unpin a highlight to make
              room or move it to the end.
            </p>
            <div className="playerEnd">
              <a href="#profile-styles">Back to frames</a>
              <a href="#profile">View profile</a>
            </div>
            <div className="playerPins">
              {options.map((p) => {
                const index = prefs.pins.indexOf(p.id),
                  selected = index >= 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={"Pin " + p.kind + " " + p.name + " " + p.detail}
                    aria-pressed={selected}
                    disabled={!selected && card.pins.length === 3}
                    onClick={() =>
                      update({
                        pins: selected
                          ? prefs.pins.filter((id) => id !== p.id)
                          : [...prefs.pins, p.id],
                      })
                    }
                  >
                    <small>
                      {selected ? "✓ Pinned " + (index + 1) : "Pin"} · {p.kind}
                    </small>
                    <strong>{p.name}</strong>
                    {p.detail}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <p>
            Earn your first <a href="#passport">Passport stamp</a> to start your
            showcase.
          </p>
        )}
        <div className="playerEnd">
          <a href="#profile">View profile ↑</a>
          <button onClick={() => setSharing(card)}>Preview my card</button>
        </div>
      </details>
      <div className="playerNotice" role="status">
        {notice}
      </div>
      {sharing && (
        <SharePlayer card={sharing} close={() => setSharing(undefined)} />
      )}
    </section>
  );
}
