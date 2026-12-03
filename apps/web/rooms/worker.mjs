import { DurableObject } from "cloudflare:workers";
import { alphabet, codeOf, validCode } from "../src/lib/rooms.mjs";
import { change } from "./state.mjs";
export class ArcadeRoom extends DurableObject {
  async act(key, body) {
    const store = this.ctx.storage;
    // Storage input gates serialize changes for this one room.
    const before = await store.get("room");
    const result = change(before, key, body, Date.now());
    if (result.error) return { status: result.status, error: result.error };
    if (result.remove) {
      await store.deleteAlarm();
      await store.deleteAll();
    } else if (result.dirty) {
      if (!before) await store.setAlarm(result.room.expires);
      await store.put("room", result.room);
    }
    return result.done ? { done: true } : result.view;
  }
  async alarm() {
    const room = await this.ctx.storage.get("room");
    if (room && room.expires > Date.now()) {
      await this.ctx.storage.setAlarm(room.expires);
      return;
    }
    await this.ctx.storage.deleteAll();
  }
}
const reply = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
const fail = (error, status) => reply({ error }, status);
async function bodyOf(req) {
  const reader = req.body?.getReader();
  if (!reader) throw Error();
  let bytes = 0;
  const chunks = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > 1024) {
      await reader.cancel();
      throw Error();
    }
    chunks.push(value);
  }
  return JSON.parse(await new Blob(chunks).text());
}
export async function handleRooms(req, env) {
  if (req.method !== "POST") return fail("Use the multiplayer lobby.", 405);
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Open the room on this site.", 403);
  let body;
  try {
    body = await bodyOf(req);
  } catch {
    return fail("Invalid room request.", 400);
  }
  if (typeof body?.player !== "string" || !/^[a-f0-9]{32}$/.test(body.player))
    return fail("Reopen the lobby.", 400);
  const create = body.action === "create";
  const code = create
    ? Array.from(
        crypto.getRandomValues(new Uint8Array(10)),
        (b) => alphabet[b % 32],
      ).join("")
    : codeOf(body.code);
  if (!validCode(code))
    return fail("Enter the ten characters of your room code.", 400);
  try {
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    if (create || body.action === "join") {
      const { success } = await env.ROOM_ENTRY_LIMIT.limit({ key: ip });
      if (!success)
        return fail("Too many room requests. Try again in a minute.", 429);
    }
    const key = Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(body.player),
        ),
      ),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    const result = await env.ARCADE_ROOMS.getByName(code).act(key, {
      action: body.action,
      mode: body.mode,
      count: body.count,
      order: body.order,
      seconds: body.seconds,
      labels: body.labels,
      ready: body.ready,
      slug: body.slug,
      round: body.round,
      score: body.score,
    });
    return result.error
      ? fail(result.error, result.status)
      : reply({ ...result, code });
  } catch {
    return fail("Room connection interrupted. Try again shortly.", 503);
  }
}
