import founder from "../../../public/games/_shared/founder.js";
import { useEffect, useRef, useState } from "react";
import { games } from "@/lib/rooms.mjs";
import { day, result, medals, type Win } from "./awards";
import Trophy from "./Trophy";
async function make(w: Win, svg: SVGElement) {
  const c = document.createElement("canvas");
  c.width = 1440;
  c.height = 960;
  const g = c.getContext("2d")!;
  const bg = g.createRadialGradient(720, 220, 5, 720, 360, 890);
  bg.addColorStop(0, "#126055");
  bg.addColorStop(1, "#03161e");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1440, 960);
  g.strokeStyle = "#eac165";
  g.lineWidth = 4;
  g.strokeRect(32, 32, 1376, 896);
  g.lineWidth = 1;
  g.strokeRect(47, 47, 1346, 866);
  const art = new Image();
  art.src =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await art.decode();
  g.drawImage(art, 570, 129, 300, 275);
  function line(
    t: string,
    y: number,
    size: number,
    color = "#fff8dc",
    face = "Arial",
  ) {
    g.textAlign = "center";
    g.fillStyle = color;
    g.font = "bold " + size + "px " + face;
    g.fillText(t, 720, y, 1250);
  }
  line(
    "W E B G A M E A R E N A     /     H A L L   O F   F A M E",
    114,
    26,
    "#7aeace",
  );
  line("Knockout Champion", 468, 69, "#ffdc79", "Georgia");
  line(w.alias, 551, 68);
  line(
    medals[w.game][0] +
      "   ·   " +
      games[w.game] +
      "   ·   " +
      w.size +
      " players",
    614,
    37,
  );
  line(result(w) + "   /   " + day(w.won) + " UTC", 666, 29, "#a8e9da");
  founder.draw(g, 720, 778);
  line(
    "Friendly tournament    •    " +
      w.id.slice(0, 12).toUpperCase() +
      "    •    webgamearena.com",
    877,
    24,
    "#ffdc79",
  );
  const blob = await new Promise<Blob | null>((resolve) =>
    c.toBlob(resolve, "image/png"),
  );
  if (!blob) throw Error();
  return new File([blob], "WebGameArena-" + w.id.slice(0, 12) + ".png", {
    type: "image/png",
  });
}
export default function Certificate({ win: w }: { win: Win }) {
  const art = useRef<HTMLDivElement>(null),
    [file, set] = useState<File | null>(null),
    [url, link] = useState(""),
    [note, say] = useState("");
  useEffect(() => {
    let alive = true,
      src = "";
    make(w, art.current!.querySelector("svg")!)
      .then((f) => {
        if (alive) {
          src = URL.createObjectURL(f);
          set(f);
          link(src);
        }
      })
      .catch(() => say("Certificate unavailable. Reopen to try again."));
    return () => {
      alive = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [w]);
  async function share() {
    if (!file) return;
    try {
      await navigator.share({
        title: "WebGameArena Knockout Champion",
        files: [file],
      });
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        say("Download the PNG and share it from your photos or files.");
    }
  }
  return (
    <div className="hfCert">
      <div hidden ref={art}>
        <Trophy game={w.game} />
      </div>
      {url && (
        <>
          <img
            src={url}
            alt={
              "Championship certificate for " +
              w.alias +
              ", " +
              games[w.game] +
              ", " +
              result(w) +
              ", " +
              day(w.won) +
              ". " + founder.caption
            }
          />
          <p>
            Anyone you share this with can keep and forward the image, even if
            your trophy is private. Ask a grown-up before sharing if you’re
            under 18.
          </p>
          <a className="hfGold" download={file!.name} href={url}>
            Download PNG
          </a>{" "}
          {navigator.canShare?.({ files: [file!] }) ? (
            <button onClick={share}>Share certificate</button>
          ) : (
            <small>Share the downloaded image in your favourite app.</small>
          )}
        </>
      )}
      <p role="status">{note || (!url ? "Preparing certificate…" : "")}</p>
    </div>
  );
}
