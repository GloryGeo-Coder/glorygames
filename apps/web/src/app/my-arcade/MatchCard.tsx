"use client";
import { useEffect, useState } from "react";
import { gameThumbnailSources } from "@/lib/gameThumbnails";
type Props = {
  slug: string;
  game: string;
  names: [string, string];
  scores: [number, number];
  url: string;
};
const fmt = (n: number) => n.toLocaleString("en");
async function paint({ slug, game, names, scores }: Props) {
  const c = document.createElement("canvas");
  c.width = c.height = 1080;
  const ctx = c.getContext("2d");
  if (!ctx) throw Error();
  const gold = "#ffdd73",
    mint = "#77f6cb",
    white = "#fffbeb";
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
  bg.addColorStop(0, "#137559");
  bg.addColorStop(1, "#021724");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1080);
  const img = new Image();
  img.src = gameThumbnailSources(slug)[0];
  try {
    await img.decode();
    const k = Math.max(1080 / img.width, 510 / img.height);
    ctx.drawImage(
      img,
      (1080 - img.width * k) / 2,
      (510 - img.height * k) / 2,
      img.width * k,
      img.height * k,
    );
    const shade = ctx.createLinearGradient(0, 0, 0, 1080);
    shade.addColorStop(0, "#01151ce6");
    shade.addColorStop(0.2, "#00171c22");
    shade.addColorStop(0.42, "#032928");
    shade.addColorStop(1, "#021724");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1080, 1080);
  } catch {
    /* Use the gradient when offline. */
  }
  function line(
    text: string,
    x: number,
    y: number,
    size: number,
    color = white,
    width = 940,
  ) {
    const g = ctx!;
    g.textAlign = "center";
    g.fillStyle = color;
    do {
      g.font = "900 " + size-- + "px Arial, sans-serif";
    } while (g.measureText(text).width > width && size > 18);
    g.fillText(text, x, y, width);
  }
  const tie = scores[0] === scores[1],
    w = scores[0] > scores[1] ? 0 : 1;
  line("WEBGAMEARENA    /    CHALLENGE ARENA", 540, 76, 33, gold);
  line(game, 540, 498, 54);
  line(tie ? "Dead heat!" : names[w] + " wins!", 540, 617, 88, gold);
  const gap = Math.abs(scores[0] - scores[1]);
  line(
    tie
      ? "Level on points. Time for a rematch."
      : "Victory by " + fmt(gap) + (gap === 1 ? " point" : " points"),
    540,
    678,
    36,
    mint,
  );
  ctx.fillStyle = "#73e5bd";
  ctx.fillRect(105, 715, 870, 2);
  ctx.fillRect(105, 965, 870, 2);
  scores.forEach((score, i) => {
    const x = i ? 790 : 290;
    const color = tie || i === w ? gold : white;
    line(
      (i ? "OPPONENT" : "CHALLENGER") + (!tie && i === w ? "  /  WINNER" : ""),
      x,
      763,
      26,
      mint,
    );
    line(names[i], x, 822, 42, white, 440);
    line(fmt(score), x, 924, 86, color, 430);
  });
  line("VS", 540, 844, 25, mint);
  line("Friendly match   •   webgamearena.com", 540, 1022, 31);
  return new Promise<File>((resolve, reject) =>
    c.toBlob(
      (blob) =>
        blob
          ? resolve(
              new File([blob], "arena-" + slug + ".png", { type: "image/png" }),
            )
          : reject(Error()),
      "image/png",
    ),
  );
}
export function MatchCard(props: Props) {
  const [open, setOpen] = useState(false),
    [file, setFile] = useState<File | null>(null),
    [src, setSrc] = useState(""),
    [notice, setNotice] = useState("");
  const { names, scores, game, url } = props;
  const label = scores[0] === scores[1] ? "Draw card" : "Victory card";
  const caption =
    game +
    " · Challenger " +
    names[0] +
    " " +
    fmt(scores[0]) +
    " vs opponent " +
    names[1] +
    " " +
    fmt(scores[1]) +
    ". " +
    (scores[0] === scores[1]
      ? "Draw!"
      : (scores[0] > scores[1] ? "Challenger" : "Opponent") + " wins!") +
    " Play a rematch on WebGameArena.";
  useEffect(() => {
    if (!open) return;
    let active = true,
      object = "";
    paint(props)
      .then((f) => {
        if (active) {
          object = URL.createObjectURL(f);
          setSrc(object);
          setFile(f);
        }
      })
      .catch(() => {
        if (active) setNotice("Image unavailable. Copy the result instead.");
      });
    return () => {
      active = false;
      if (object) URL.revokeObjectURL(object);
    };
  }, [open, url]);
  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: caption + " " + url });
      setNotice("");
    } catch (e) {
      setNotice(
        (e as Error).name === "AbortError"
          ? "Sharing cancelled."
          : "Save the image and copy the result to share manually.",
      );
    }
  }
  let native = false;
  try {
    native = !!(
      file &&
      navigator.share &&
      navigator.canShare?.({ files: [file] })
    );
  } catch {}
  return (
    <div className="matchCard">
      <button
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setNotice("");
          setFile(null);
          setSrc("");
        }}
      >
        {open ? "Close card" : "Create " + label.toLowerCase()}
      </button>
      {open && (
        <div className="matchExport">
          {src ? (
            <img src={src} alt={caption} width="1080" height="1080" />
          ) : (
            <span>{notice ? "" : "Drawing your card…"}</span>
          )}
          <div>
            <h3>{label}</h3>
            <p>{caption}</p>
            <small>
              Anyone you share with can forward both nicknames and scores. Send
              the result link too so your friend can record the match. Under 18?
              Ask a grown-up first.
            </small>
            <div className="duelActions">
              {native && <button onClick={share}>Share card</button>}
              {src && file && (
                <a className="duelPlay" href={src} download={file.name}>
                  Save PNG
                </a>
              )}
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(caption + " " + url);
                    setNotice("Caption and link copied.");
                  } catch {
                    setNotice("Select and copy the text below.");
                  }
                }}
              >
                Copy caption and link
              </button>
            </div>
            <details>
              <summary>Show caption and link</summary>
              <p>
                {caption} {url}
              </p>
            </details>
            <div role="status">{notice}</div>
          </div>
        </div>
      )}
    </div>
  );
}
