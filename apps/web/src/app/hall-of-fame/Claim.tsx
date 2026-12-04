"use client";
import { useState } from "react";
import { request } from "./awards";
export default function Claim({ code, seat }: { code: string; seat: string }) {
  const [state, set] = useState(""),
    [error, say] = useState("");
  async function save() {
    set("busy");
    say("");
    try {
      await request("hallClaim", { code, seat });
      set("done");
    } catch (e) {
      say((e as Error).message);
      set("");
    }
  }
  return (
    <div className="cupClaim">
      {state === "done" ? (
        <p role="status">
          Trophy collected.{" "}
          <a href="/hall-of-fame#mine">Open my cabinet and certificate →</a>
        </p>
      ) : (
        <>
          <p>
            Collect before the host closes the cup. Your win stays in a private
            Cloudflare cabinet until deleted. This browser keeps your return
            key. You choose whether to publish.
          </p>
          <button className="primary" disabled={!!state} onClick={save}>
            Collect my trophy
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
