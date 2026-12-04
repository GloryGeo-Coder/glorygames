import { DurableObject } from "cloudflare:workers";
import { alphabet, codeOf, validCode, watchCode } from "../src/lib/rooms.mjs";
import { leagueChange, settle, wake } from "./league.mjs";
import { leagueCode, fixtureCode } from "../src/lib/leagues.mjs";
import { cupChange } from "./knockout.mjs";
import { isCup, isAudience } from "../src/lib/knockout.mjs";
import { clubs, initClubs } from "./clubs.mjs";
import { digest, award, archive, hallRequest, initHall } from "./hall.mjs";
import { world, initWorld } from "./world.mjs";
import { change } from "./state.mjs";
export class ArcadeRoom extends DurableObject {
  async club(owner, body) {
    const store = this.ctx.storage;
    if (!this.clubsReady) {
      store.transactionSync(() => initClubs(store.sql));
      this.clubsReady = true;
    }
    return store.transactionSync(() =>
      clubs(store.sql, owner, body, Date.now(), randomPart),
    );
  }
  async claimAward(key, owner) {
    return this.ctx.blockConcurrencyWhile(() =>
      award(this.ctx.storage, this.ctx.id.toString(), key, owner),
    );
  }
  async worldLeague() {
    const l = await this.ctx.storage.get("league");
    return l && l.expires > Date.now()
      ? {
          title: l.title,
          teams: l.teams.map(({ name, crest }) => ({ name, crest })),
        }
      : null;
  }
  async world(owner, alias, action, data) {
    if (!this.worldReady) {
      this.ctx.storage.transactionSync(() => initWorld(this.ctx.storage.sql));
      this.worldReady = true;
    }
    return this.ctx.storage.transactionSync(() =>
      world(this.ctx.storage.sql, owner, alias, action, data, Date.now()),
    );
  }
  async hall(owner, alias, action, data) {
    if (!this.hallReady) {
      this.ctx.storage.transactionSync(() => initHall(this.ctx.storage.sql));
      this.hallReady = true;
    }
    return this.ctx.storage.transactionSync(() =>
      archive(this.ctx.storage.sql, owner, alias, action, data),
    );
  }
  async cup(key, body) {
    const store = this.ctx.storage;
    return this.ctx.blockConcurrencyWhile(async () => {
      const old = await store.get("cup");
      const result = cupChange(
        old,
        key,
        body,
        Date.now(),
        () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
      );
      if (result.remove) {
        await store.deleteAlarm();
        await store.deleteAll();
      } else if (result.dirty) {
        if (!old) await store.setAlarm(result.state.expires);
        await store.put("cup", result.state);
      }
      return result.value ?? result;
    });
  }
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
  async league(key, body) {
    const store = this.ctx.storage;
    return this.ctx.blockConcurrencyWhile(async () => {
      const before = await store.get("league"),
        oldWake = before ? wake(before) : 0;
      const result = leagueChange(before, key, body, Date.now());
      if (result.remove) {
        await store.deleteAlarm();
        await store.deleteAll();
      } else if (result.dirty) {
        const next = wake(result.state);
        if (next !== oldWake) await store.setAlarm(next);
        await store.put("league", result.state);
      }
      return result.value ?? result;
    });
  }
  async alarm() {
    const cup = await this.ctx.storage.get("cup");
    if (cup) {
      if (Date.now() >= cup.expires) await this.ctx.storage.deleteAll();
      else await this.ctx.storage.setAlarm(cup.expires);
      return;
    }
    const l = await this.ctx.storage.get("league");
    if (l) {
      const now = Date.now();
      if (now >= l.expires) {
        await this.ctx.storage.deleteAll();
        return;
      }
      if (settle(l, now)) await this.ctx.storage.put("league", l);
      await this.ctx.storage.setAlarm(wake(l));
      return;
    }
    const room = await this.ctx.storage.get("room");
    if (room && room.expires > Date.now()) {
      await this.ctx.storage.setAlarm(room.expires);
      return;
    }
    await this.ctx.storage.deleteAll();
  }
}
const randomPart = (n) =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(n)),
    (b) => alphabet[b % 32],
  ).join("");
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
  if (
    typeof body?.action === "string" &&
    (body.action.startsWith("hall") || body.action.startsWith("world"))
  ) {
    try {
      const result = await hallRequest(
        body,
        env,
        req.headers.get("CF-Connecting-IP") || "local",
      );
      return result.error ? fail(result.error, result.status) : reply(result);
    } catch {
      return fail("Hall unavailable. Please retry.", 503);
    }
  }
  if (typeof body?.player !== "string" || !/^[a-f0-9]{32}$/.test(body.player))
    return fail("Reopen the lobby.", 400);
  if (typeof body.action === "string" && body.action.startsWith("club")) {
    try {
      if (body.action !== "clubRead") {
        const limit = await env.ROOM_ENTRY_LIMIT.limit({
          key: req.headers.get("CF-Connecting-IP") || "local",
        });
        if (!limit.success) return fail("Please wait a minute and try again.", 429);
      }
      const ns = env.ARCADE_ROOMS;
      const owner = await digest("clubs:" + body.player);
      const result = await ns.get(ns.idFromName("clubs:v1")).club(owner, body);
      return result.error ? fail(result.error, result.status) : reply(result);
    } catch {
      return fail("Club unavailable. Refresh and try again.", 503);
    }
  }
  if (typeof body.action === "string" && body.action.startsWith("cup")) {
    const createCup = body.action === "cupCreate",
      audience = !createCup && isAudience(body.code);
    const code = createCup ? "K" + randomPart(13) : codeOf(body.code);
    if (!audience && !isCup(code))
      return fail("Check your tournament code.", 400);
    try {
      if (["cupCreate", "cupJoin", "cupCheer"].includes(body.action)) {
        const { success } = await env.ROOM_ENTRY_LIMIT.limit({
          key: req.headers.get("CF-Connecting-IP") || "local",
        });
        if (!success)
          return fail("Please wait a minute before trying again.", 429);
      }
      const ns = env.ARCADE_ROOMS;
      let id;
      try {
        id = audience
          ? ns.idFromString(body.code.slice(1))
          : ns.idFromName("cup:" + code);
      } catch {
        return fail("Watch link unavailable.", 404);
      }
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(body.player),
      );
      const key = Array.from(new Uint8Array(digest), (x) =>
        x.toString(16).padStart(2, "0"),
      ).join("");
      const result = await ns.get(id).cup(key, { ...body, audience });
      if (result.error) return fail(result.error, result.status);
      const watch = "V" + id.toString();
      return reply({ ...result, watch, code: audience ? watch : code });
    } catch {
      return fail("Tournament connection interrupted. Try again.", 503);
    }
  }
  const makeLeague = body.action === "leagueCreate";
  const create = body.action === "create";
  const code = create
    ? Array.from(
        crypto.getRandomValues(new Uint8Array(10)),
        (b) => alphabet[b % 32],
      ).join("")
    : makeLeague
      ? "L" + randomPart(11)
      : codeOf(body.code);
  const watching = body.action === "watch" || body.action === "cheer";
  const watch = watching && watchCode(body.code) ? body.code : null;
  const isLeague = leagueCode(code),
    match = fixtureCode(code);
  if ((!watch && !isLeague && !validCode(code)) || (watching && isLeague))
    return fail("Enter the full room or league code.", 400);
  try {
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    if (
      create ||
      makeLeague ||
      body.action === "join" ||
      body.action === "cheer"
    ) {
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
    const fields = {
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
      emoji: body.emoji,
    };
    const ns = env.ARCADE_ROOMS;
    const tag = watch?.split(".")[1];
    let id;
    if (watch) {
      try {
        id = ns.idFromString(watch.slice(1, 65));
      } catch {
        return fail("Watch link unavailable.", 404);
      }
    } else
      id = ns.idFromName(
        isLeague || match ? "league:" + code.slice(0, 12) : code,
      );
    const target = ns.get(id);
    const result =
      isLeague || match || tag
        ? await target.league(key, {
            ...fields,
            match: tag || (match ? code : null),
            watchTag: tag,
            newWatchTag:
              body.action === "leagueSchedule" ? randomPart(24) : undefined,
            newCode: code + randomPart(6),
            title: body.title,
            teams: body.teams,
            team: body.team,
            crest: body.crest,
            palette: body.palette,
            pattern: body.pattern,
            text: body.text,
            post: body.post,
            pair: body.pair,
            revision: body.revision,
            fixture: body.fixture,
          })
        : await target.act(key, fields);
    if (result.error) return fail(result.error, result.status);
    if (isLeague && result.fixture) {
      const { watchTag, ...fixture } = result.fixture;
      return reply({
        ...result,
        code,
        fixture: { ...fixture, watch: "S" + id.toString() + "." + watchTag },
      });
    }
    if (result.done || isLeague) return reply({ ...result, code });
    const { watchTag, ...view } = result;
    const spectator = "S" + id.toString() + (watchTag ? "." + watchTag : "");
    return reply({
      ...view,
      watch: spectator,
      code: watching ? spectator : code,
    });
  } catch {
    return fail("Room connection interrupted. Try again shortly.", 503);
  }
}
