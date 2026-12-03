import { useEffect, useState } from "react";
import { games, names } from "@/lib/rooms.mjs";
import { teams } from "@/lib/party.mjs";
import { gameThumbnailSources } from "@/lib/gameThumbnails";
import type { Party } from "./Party";

type Game = keyof typeof games;
type Result = {
  winners: string[];
  lineup: Game[];
  format: string;
  score: string;
  detail: string;
};
const fmt = (n: number) => n.toLocaleString("en", { maximumFractionDigits: 2 });
async function draw(result: Result) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const c = canvas.getContext("2d");
  if (!c) throw Error();
  const gold = "#ffda6f",
    mint = "#80ffda",
    white = "#fffbea";
  const bg = c.createRadialGradient(540, 380, 30, 540, 600, 790);
  bg.addColorStop(0, "#17775e");
  bg.addColorStop(0.62, "#042f34");
  bg.addColorStop(1, "#021329");
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 1080);
  const covers = result.lineup.slice(0, 3);
  await Promise.all(
    covers.map(async (slug, i) => {
      const img = new Image();
      img.src = gameThumbnailSources(slug)[0];
      try {
        await img.decode();
      } catch {
        return;
      }
      const w = 1080 / covers.length,
        h = 390,
        k = Math.max(w / img.width, h / img.height);
      c.save();
      c.beginPath();
      c.rect(i * w, 0, w - 3, h);
      c.clip();
      c.drawImage(
        img,
        i * w + (w - img.width * k) / 2,
        (h - img.height * k) / 2,
        img.width * k,
        img.height * k,
      );
      c.restore();
    }),
  );
  const veil = c.createLinearGradient(0, 0, 0, 390);
  veil.addColorStop(0, "#001b23e8");
  veil.addColorStop(0.45, "#001b2320");
  veil.addColorStop(1, "#073a37");
  c.fillStyle = veil;
  c.fillRect(0, 0, 1080, 390);
  c.strokeStyle = "#91ddbd";
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(21, 21, 1038, 1038, 40);
  c.stroke();
  c.textAlign = "center";
  c.textBaseline = "middle";
  function text(
    t: string,
    x: number,
    y: number,
    size: number,
    width: number,
    color = white,
  ) {
    c.fillStyle = color;
    c.font = "900 " + size + "px Arial, sans-serif";
    while (c.measureText(t).width > width && size > 23)
      c.font = "900 " + --size + "px Arial, sans-serif";
    c.fillText(t, x, y, width);
  }
  text("WebGameArena", 540, 81, 48, 930);
  for (let i = 0; i < 42; i++) {
    const x = 65 + ((i * 137) % 951),
      y = 270 + ((i * 79) % 570);
    if (x > 110 && x < 970 && y > 410) continue;
    c.save();
    c.translate(x, y);
    c.rotate(i * 1.91);
    c.fillStyle = i % 2 ? gold : mint;
    c.fillRect(0, 0, 7, 16);
    c.restore();
  }
  c.fillStyle = "#052831";
  c.beginPath();
  c.arc(540, 325, 110, 0, 2 * Math.PI);
  c.fill();
  c.strokeStyle = gold;
  c.lineWidth = 5;
  c.stroke();
  c.save();
  c.translate(540, 322);
  c.strokeStyle = gold;
  c.lineWidth = 11;
  c.lineCap = "round";
  c.stroke(
    new Path2D(
      "M -46 -31 H -68 Q -68 10 -27 17 M 46 -31 H 68 Q 68 10 27 17 M 0 27 V 57 M -32 59 H 32",
    ),
  );
  c.fillStyle = gold;
  c.fill(new Path2D("M -48 -50 H 48 Q 48 21 0 38 Q -48 21 -48 -50"));
  c.fillStyle = "#a15e12";
  c.fill(
    new Path2D(
      "M0 -36 L7 -20 L24 -18 L11 -6 L15 12 L0 3 L-15 12 L-11 -6 L-24 -18 L-7 -20 Z",
    ),
  );
  c.restore();
  text(result.format.toUpperCase(), 540, 482, 35, 920, mint);
  text(
    result.winners.length > 1 ? "JOINT WINNERS" : "WINNER",
    540,
    546,
    50,
    900,
    gold,
  );
  const columns = result.winners.length > 4 ? 2 : 1,
    rows = Math.ceil(result.winners.length / columns),
    gap = Math.min(98, 211 / rows);
  result.winners.forEach((name, i) =>
    text(
      name,
      columns === 1 ? 540 : i % 2 ? 777 : 303,
      685 + (Math.floor(i / columns) - (rows - 1) / 2) * gap,
      rows === 1 ? 106 : gap * 0.82,
      columns === 1 ? 890 : 437,
    ),
  );
  text(result.score, 540, 846, 63, 940, gold);
  text(result.detail, 540, 919, 35, 942);
  text("webgamearena.com/rooms", 540, 1002, 35, 930, mint);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error())),
      "image/png",
    ),
  );
}

export default function VictoryCard({
  party,
  players,
  game,
}: {
  party?: Party;
  players: { seat: number; rank: number; score: number }[];
  game: Game;
}) {
  const team = party?.mode === "teams",
    labels = party?.labels ?? teams;
  const rows = party
    ? team
      ? party.sides
      : party.totals
    : players.map((p) => ({ id: p.seat, rank: p.rank, points: p.score }));
  const best = rows.filter((p) => p.rank === 1);
  const lineup = party
    ? party.order.slice(0, party.history.length + 1)
    : [game];
  const result: Result = {
    winners: best.map((w) => (team ? "Team " + labels[w.id] : names[w.id])),
    lineup,
    format: party
      ? team
        ? "Team championship"
        : "Individual championship"
      : games[game],
    score:
      fmt(best[0]?.points ?? 0) +
      (team ? " average pts" : party ? " championship pts" : " points"),
    detail: party
      ? lineup.length +
        " " +
        (lineup.length === 1 ? "game" : "games") +
        " played · " +
        players.length +
        " players"
      : "Single match · " + players.length + " players",
  };
  const data = JSON.stringify(result);
  const caption =
    result.winners.join(" & ") +
    " won the " +
    result.format +
    " on WebGameArena with " +
    result.score +
    ". " +
    result.detail +
    ". https://webgamearena.com/rooms";
  const [card, setCard] = useState<{ url: string; file: File } | null>(null);
  const [note, setNote] = useState("");
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    let active = true,
      url = "";
    const info: Result = JSON.parse(data);
    if (info.winners.length)
      draw(info)
        .then((blob) => {
          if (!active) return;
          url = URL.createObjectURL(blob);
          setCard({
            url,
            file: new File([blob], "WebGameArena-victory.png", {
              type: "image/png",
            }),
          });
        })
        .catch(() => {
          if (active)
            setNote("Image unavailable. You can still copy the result.");
        });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [data]);
  if (!best.length) return null;
  async function share() {
    if (!card) return;
    try {
      if (navigator.share && navigator.canShare?.({ files: [card.file] })) {
        await navigator.share({
          title: "WebGameArena victory",
          text: caption,
          files: [card.file],
        });
        setNote("Share menu closed.");
        return;
      }
      setNote(
        "Download the PNG and attach it in your favourite app. You can copy the caption too.",
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setNote(
          "Sharing unavailable. Download the PNG and share it from your device.",
        );
    }
  }
  return (
    <div className="victoryExport">
      <h3>Share the win</h3>
      <p>
        Preview the card before sharing. It includes the winning names and
        result. Your room code stays private.
      </p>
      {card && (
        <img
          src={card.url}
          width="1080"
          height="1080"
          alt={"Victory card. " + caption}
        />
      )}
      <div className="roomButtons">
        {card && (
          <>
            <button className="primary" onClick={share}>
              Share victory card
            </button>
            <a download={card.file.name} href={card.url}>
              Download PNG
            </a>
          </>
        )}
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(caption);
              setNote("Caption copied.");
            } catch {
              setFallback(true);
              setNote("Select and copy the caption below.");
            }
          }}
        >
          Copy caption
        </button>
      </div>
      {fallback && (
        <textarea
          aria-label="Victory caption"
          readOnly
          value={caption}
          onFocus={(e) => e.target.select()}
        />
      )}
      <small role="status">{note}</small>
    </div>
  );
}
