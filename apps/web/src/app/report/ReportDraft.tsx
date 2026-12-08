"use client";
import { useState, useEffect } from "react";

// Read only known public references. Never forward arbitrary fragments,
// the referring URL, a private invitation or the reported message itself.
function reference(hash: string) {
  const chat = /^#chat\/([a-zA-Z0-9_-]{1,128})$/.exec(hash);
  if (chat) return "Game chat message " + chat[1];
  const parts = hash.slice(1).split("/");
  const [type, post, page, replies, comment] = parts;
  const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
  if (!uuid.test(post) || !/^\d{1,5}$/.test(page) || !/^\d{1,5}$/.test(replies))
    return "";
  const url =
    "https://webgamearena.com/community?page=" +
    page +
    "&post=" +
    post +
    "&replies=" +
    replies;
  if (type === "post" && parts.length === 4)
    return "Community post " + post + "\n" + url + "#p-" + post;
  if (type === "comment" && parts.length === 5 && uuid.test(comment))
    return "Community comment " + comment + "\n" + url + "#c-" + comment;
  return "";
}
export default function ReportDraft() {
  const [ref, set] = useState("");
  useEffect(() => {
    const update = () => set(reference(location.hash));
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const body = [
    ref,
    "What happened (briefly)",
    "Approximate time and game or page",
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <section
      style={{
        padding: "1rem",
        background: "#07382f",
        border: "1px solid #438873",
        borderRadius: 18,
      }}
    >
      <h2>Email the safety team</h2>
      <p>
        Describe what happened, where and roughly when. Leave out private names,
        schools, phone numbers, passwords, invite codes and sensitive images.
      </p>
      {ref && (
        <p style={{ whiteSpace: "pre-wrap" }}>
          <strong>Include this reference</strong>
          {"\n"}
          {ref}
        </p>
      )}
      <p>
        Opening a draft sends nothing. Review it in your email app and press
        Send. Support will see your sending address. If your email app does not
        open, write to support@webgamearena.com directly.
      </p>
      <a
        className="boardSafety"
        href={
          "mailto:support@webgamearena.com?subject=WebGameArena%20safety%20concern&body=" +
          encodeURIComponent(body)
        }
      >
        Open email draft
      </a>
    </section>
  );
}
