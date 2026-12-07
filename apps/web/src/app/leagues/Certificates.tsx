import founder from "../../../public/games/_shared/founder.js";
import { useEffect, useState } from "react";
import { certificate, type Award } from "./art";
export function Certificate({ award: a }: { award: Award }) {
  const [image, set] = useState(""),
    [note, tell] = useState(""),
    [copy, show] = useState(false);
  const data = JSON.stringify(a);
  useEffect(() => {
    try {
      set(certificate(JSON.parse(data)));
    } catch {
      tell("Image unavailable. You can still copy the result.");
    }
  }, [data]);
  const name =
    "WebGameArena-season-" +
    a.season +
    "-" +
    a.team.replaceAll(" ", "-") +
    ".png";
  const caption =
    a.team +
    " " +
    (a.shared ? "shared first place in" : "won") +
    " " +
    a.league +
    " Season " +
    a.season +
    " with " +
    a.points +
    " league points. " +
    a.record +
    ". Friendly league on WebGameArena.";
  async function share() {
    try {
      const bytes = Uint8Array.from(atob(image.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
      const files = [new File([bytes], name, { type: "image/png" })];
      if (navigator.share && navigator.canShare?.({ files })) {
        await navigator.share({
          title: "WebGameArena champions",
          text: caption,
          files,
        });
        tell("Share menu closed.");
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        tell("Sharing cancelled.");
        return;
      }
    }
    tell("Download the PNG and attach it in your chosen app.");
  }
  return (
    <section className="leagueAward">
      <h3>{a.team} · Championship certificate</h3>
      {image && <img width={1200} height={900} src={image} alt={caption + " " + founder.caption} />}
      <small>
        Share only with people you choose. The certificate shows the team,
        league and result. Invite codes stay private.
      </small>
      <div className="roomButtons">
        {image && (
          <>
            <button className="primary" onClick={share}>
              Share certificate
            </button>
            <a download={name} href={image}>
              Download PNG
            </a>
          </>
        )}
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(caption);
              tell("Caption copied.");
            } catch {
              show(true);
              tell("Select and copy the caption below.");
            }
          }}
        >
          Copy caption
        </button>
      </div>
      {copy && (
        <input
          readOnly
          aria-label="Certificate caption"
          value={caption}
          onFocus={(e) => e.target.select()}
        />
      )}
      <small role="status">{note}</small>
    </section>
  );
}
