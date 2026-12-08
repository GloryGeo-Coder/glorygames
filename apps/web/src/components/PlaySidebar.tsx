// apps/web/src/components/PlaySidebar.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import { PUBLIC_CHAT_ENABLED, PUBLIC_SCORE_SUBMISSIONS_ENABLED, PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED } from "@/lib/launchPolicy";
import { useCurrentUser } from "@/lib/useCurrentUser";

type LeaderboardEntry = {
  user: string;
  score: number;
};

type ChatMessage = {
  id?: string;
  user: string;
  text: string;
  ts: number;
};

type Props = {
  slug?: string;
  title?: string;
  liveScore?: number;
  refreshKey?: number;

  chatStatus?: "connected" | "error" | "connecting";
  messages?: ChatMessage[];
  onSendChat?: (text: string, playerName?: string) => void | Promise<void>;
};

export default function PlaySidebar({
  slug,
  title,
  liveScore = 0,
  refreshKey = 0,
  chatStatus = "connecting",
  messages = [],
  onSendChat,
}: Props) {
  const { user, loading: userLoading } = useCurrentUser();

  const safeSlug = useMemo(() => slug ?? "", [slug]);

  const safeTitle = useMemo(() => {
    if (title) return title;
    if (safeSlug) return safeSlug.replace(/-/g, " ");
    return "Game";
  }, [title, safeSlug]);

  const [topScore, setTopScore] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatWarning, setChatWarning] = useState<string | null>(null);
  const [reportedMessages, setReportedMessages] = useState<Record<string, boolean>>({});
  const [chatHidden, hideChat] = useState(false);
  const [receipts, setReceipts] = useState<Record<string, "sending" | "received" | "failed" | "limited" | "local">>({});
  const [guestName, setGuestName] = useState("Guest Player");

  const effectivePlayerName =
    user?.displayName?.trim() || guestName.trim() || "Guest Player";

  useEffect(() => {
    try {
      const key = "wga_guest_player_name";
      const existing = localStorage.getItem(key);

      if (existing && existing.trim()) {
        setGuestName(existing.trim());
        return;
      }

      const newName = `Guest-${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem(key, newName);
      setGuestName(newName);
    } catch {
      setGuestName("Guest Player");
    }
  }, []);

  useEffect(() => {
    if (!PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED) {
      setLeaderboard([]);
      setTopScore(null);
      setLoading(false);
      return;
    }
    if (!safeSlug) return;

    let cancelled = false;
    setLoading(true);

    fetch(`/api/leaderboard?gameSlug=${encodeURIComponent(safeSlug)}`, {
      cache: "no-store",
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Leaderboard fetch failed");
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;

        const rawEntries = Array.isArray(data?.entries)
          ? data.entries
          : Array.isArray(data?.rows)
            ? data.rows
            : [];

        const entries: LeaderboardEntry[] = rawEntries.map((entry: any) => ({
          user:
            entry?.displayName ||
            entry?.playerName ||
            entry?.user ||
            entry?.name ||
            "Player",
          score: Number(entry?.score ?? entry?.value ?? 0),
        }));

        setLeaderboard(entries);

        if (typeof data?.topScore === "number") {
          setTopScore(data.topScore);
        } else if (entries.length) {
          setTopScore(
            Math.max(...entries.map((r: LeaderboardEntry) => Number(r.score) || 0))
          );
        } else {
          setTopScore(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setLeaderboard([]);
        setTopScore(null);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [safeSlug, refreshKey]);

  function getMessageKey(message: ChatMessage, index: number) {
    return message.id || `${message.ts}-${index}-${message.user}-${message.text}`;
  }

  function isUnsafeChatText(text: string) {
    const value = text.toLowerCase();

    if (value.length > 180) return true;
    if (value.includes("http://")) return true;
    if (value.includes("https://")) return true;
    if (value.includes("www.")) return true;

    return false;
  }

  async function reportMessage(key: string, id?: string) {
    setReportedMessages(current => ({...current,[key]:true}));
    const update = (state: typeof receipts[string]) => setReceipts(current => ({...current,[key]:state}));
    if (!id || id.startsWith("local-")) { update("local"); return; }
    update("sending");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("/api/chat/report", {
        method:"POST", headers:{"Content-Type":"application/json"},
        credentials:"include",cache:"no-store",signal:controller.signal,
        body:JSON.stringify({messageId:id}),
      });
      if (response.status===429) update("limited");
      else update(response.ok && (await response.json()).ok===true ? "received" : "failed");
    } catch { update("failed"); }
    finally { window.clearTimeout(timeout); }
  }

  async function handleSendChat() {
    const text = chatInput.trim();

    setChatWarning(null);

    if (!text) return;
    if (!onSendChat || sending) return;

    if (isUnsafeChatText(text)) {
      setChatWarning(
        "Message blocked. Keep chat short, respectful and free of links."
      );
      return;
    }

    setSending(true);
    try {
      await onSendChat(text, effectivePlayerName);
      setChatInput("");
    } catch {
      setChatWarning("Delivery unconfirmed. Check chat before retrying. Leave out links and contact details.");
    } finally {
      setSending(false);
    }
  }

  return (
    <aside className="playSidebar">
      <div className="playSidebarHeader">
        <div>
          <h3 className="sidebarTitle">{safeTitle}</h3>

          <div className="mutedTiny" style={{ marginTop: 6 }}>
            <span className="badge">
              {userLoading
                ? "Checking player…"
                : user
                  ? `Playing as ${effectivePlayerName}`
                  : effectivePlayerName}
            </span>
          </div>
        </div>
      </div>

      <div className="scoreBlock">
        <div className="scoreItem">
          <span className="label">Live score</span>
          <strong className="scoreValue">{liveScore}</strong>
        </div>

        <div className="scoreItem">
          <span className="label">Top score</span>
          <strong className="scoreValue">{topScore ?? "—"}</strong>
        </div>
      </div>

      <div className="leaderboard">
        <div className="leaderboardTopRow">
          <h4>Leaderboard</h4>
          <span className="mutedTiny">{safeSlug}</span>
        </div>

        {loading && <p className="muted">Loading…</p>}

        {!loading && leaderboard.length === 0 && (
          <p className="muted">{PUBLIC_HISTORICAL_LEADERBOARDS_ENABLED ? "No scores yet" : "Historical leaderboard display is paused."}</p>
        )}

        {leaderboard.map((row, i) => {
          const isCurrentPlayer =
            row.user?.trim().toLowerCase() ===
            effectivePlayerName.trim().toLowerCase();

          return (
            <div
              key={`${row.user}-${row.score}-${i}`}
              className="leaderboardRow"
              style={
                isCurrentPlayer
                  ? {
                      background: "rgba(56,189,248,.14)",
                      borderColor: "rgba(56,189,248,.28)",
                    }
                  : undefined
              }
            >
              <span className="lbUser">
                {isCurrentPlayer ? "👤 " : ""}
                {row.user}
              </span>
              <span className="lbScore">{row.score}</span>
            </div>
          );
        })}
      </div>

      {!PUBLIC_SCORE_SUBMISSIONS_ENABLED ? <p className="mutedTiny">Online score submissions are paused. Game progress and personal bests can still save on this device.</p> : null}
      {PUBLIC_CHAT_ENABLED ? <div className="ggChat sidebarChat">
        <div className="ggChatHeader">
          <div style={{ display: "grid", gap: 2 }}>
            <b>Game Chat</b>
            <a
              href="/community-guidelines"
              target="_blank"
              rel="noreferrer"
              className="mutedTiny"
            >
              Chat rules
            </a>
          </div>

          <span className={chatStatus === "connected" ? "ggOk" : "ggBad"}>
            {chatStatus === "connected"
              ? "Connected"
              : chatStatus === "connecting"
                ? "Connecting"
                : "Error"}
          </span>
        </div>

        <div className="chatSafety">
          <button type="button" className="safetyButton" aria-expanded={!chatHidden} onClick={()=>hideChat(!chatHidden)}>{chatHidden?"Show chat":"Hide chat"}</button>{" "}
          <a href="/report">Get safety help</a>
          {!chatHidden && <div>Public chat. Use a nickname. Keep contact details and invite codes private.</div>}
          <div role="status" aria-live="polite">
            {Object.entries(receipts).map(([id,state],i)=><div key={id}>
              Report {i+1} · {state==="sending"?"Hidden here. Sending report…":state==="received"?"Report received. Hidden here.":state==="local"?"Hidden here only. No public message reference is available.":state==="limited"?"Hidden here. Too many requests. Wait before retrying.":"Hidden here. Delivery unconfirmed. Try again or get safety help."}
              {(state==="limited"||state==="failed")&&<button type="button" className="safetyButton" onClick={()=>reportMessage(id,id)}>Retry report {i+1}</button>}
              {/^[a-zA-Z0-9_-]{1,128}$/.test(id)&&!id.startsWith("local-")&&<a href={"/report#chat/"+id}>Follow up on report {i+1}</a>}
            </div>)}
          </div>
        </div>
        {!chatHidden && <>
        <div className="ggChatBody sidebarChatBody">
          {messages.filter((m, i) => !reportedMessages[getMessageKey(m, i)])
            .length === 0 ? (
            <div className="ggChatEmpty">No messages yet…</div>
          ) : (
            messages
              .filter((m, i) => !reportedMessages[getMessageKey(m, i)])
              .map((m, i) => (
                <div key={getMessageKey(m, i)} className="ggChatMsg">
                  <b className="ggChatUser">{m.user}:</b>{" "}
                  <span className="ggChatText">{m.text}</span>
                  <button
                    type="button"
                    className="safetyButton"
                    onClick={() => reportMessage(getMessageKey(m, i), m.id)}
                    title="Hide and report this message"
                  >
                    Report
                  </button>
                </div>
              ))
          )}
        </div>

        {chatWarning ? (
          <div role="alert"
            className="mutedTiny"
            style={{
              color: "rgba(255,180,120,.95)",
              marginBottom: 8,
            }}
          >
            {chatWarning}
          </div>
        ) : null}

        <div className="ggChatInputRow">
          <input
            className="ggChatInput"
            aria-label="Public chat message"
            maxLength={180}
            disabled={sending}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={`Message as ${effectivePlayerName}…`}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendChat();
            }}
          />

          <button className="ggBtn" disabled={sending} onClick={handleSendChat}>
            Send
          </button>
        </div>
        </>}
      </div> : <section className="sidebarChat" aria-label="Chat status"><h3>Chat is paused</h3><p>Enjoy the games while we improve community safety.</p></section>}
    </aside>
  );
}
