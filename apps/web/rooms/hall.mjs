import { leagueCode } from "../src/lib/leagues.mjs";
import { isCup } from "../src/lib/knockout.mjs";
// Only the cup object can establish a winner. Never copy a seat, invite or opponent into the archive.
const fail = (status, error) => ({ status, error });
export async function digest(value) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export async function award(store, id, key, owner) {
  const cup = await store.get("cup");
  if (!cup || Date.now() >= cup.expires)
    return fail(404, "This tournament has closed.");
  const final = cup.matches.at(-1);
  if (
    cup.champion === null ||
    cup.keys[cup.champion] !== key ||
    final?.winner !== cup.champion
  )
    return fail(403, "Only the champion can collect this cup.");
  if (cup.collector && cup.collector !== owner)
    return fail(409, "Use the browser that collected this cup.");
  if (!cup.collector) {
    cup.collector = owner;
    await store.put("cup", cup);
  }
  return {
    id: await digest("result:" + id),
    game: cup.lineup[2],
    size: cup.keys.length,
    reason: final.reason,
    score:
      final.reason === "score"
        ? final.scores[final.pair.indexOf(cup.champion)]
        : null,
    won: cup.finishedAt || Date.now(),
  };
}
const columns = "id,alias,game,size,reason,score,won";
const limit = 12;
export function initHall(sql) {
  const run = (query, ...params) => sql.exec(query, ...params).toArray();
  run(
    "CREATE TABLE IF NOT EXISTS wins(id TEXT PRIMARY KEY,owner TEXT NOT NULL,alias TEXT NOT NULL,game TEXT NOT NULL,size INTEGER NOT NULL,reason TEXT NOT NULL,score INTEGER,won INTEGER NOT NULL,listed INTEGER NOT NULL DEFAULT 0)",
  );
  run("CREATE INDEX IF NOT EXISTS cabinet ON wins(owner,won DESC,id)");
  run("CREATE INDEX IF NOT EXISTS history ON wins(listed,won DESC,id)");
  run("CREATE INDEX IF NOT EXISTS standings ON wins(listed,owner)");
}
export function archive(sql, owner, alias, action, data) {
  const run = (query, ...params) => sql.exec(query, ...params).toArray();
  if (action !== "hallRead" && !owner)
    return fail(403, "Open your trophy cabinet.");
  if (action === "hallClaim") {
    const { id, game, size, reason, score, won } = data;
    run(
      "INSERT OR IGNORE INTO wins(id,owner,alias,game,size,reason,score,won) VALUES(?,?,?,?,?,?,?,?)",
      id,
      owner,
      alias,
      game,
      size,
      reason,
      score,
      won,
    );
    if (!run("SELECT 1 FROM wins WHERE id=? AND owner=?", id, owner).length)
      return fail(409, "Already collected.");
    return { saved: true };
  }
  if (action === "hallVisibility" || action === "hallRemove") {
    if (
      typeof data.id !== "string" ||
      !run("SELECT 1 FROM wins WHERE id=? AND owner=?", data.id, owner).length
    )
      return fail(404, "No matching trophy here. Refresh the cabinet.");
    if (action === "hallRemove")
      run("DELETE FROM wins WHERE id=? AND owner=?", data.id, owner);
    else if (typeof data.listed === "boolean")
      run(
        "UPDATE wins SET listed=? WHERE id=? AND owner=?",
        +data.listed,
        data.id,
        owner,
      );
    else return fail(400, "Choose whether to list this win.");
  } else if (action !== "hallRead") return fail(400, "Unknown Hall action.");
  const page =
    Number.isSafeInteger(data.page) && data.page >= 0 && data.page <= 1000000
      ? data.page
      : 0;
  const args = [limit + 1, page * limit];
  const shelf = owner
    ? run(
        "SELECT game,count(*) AS total FROM wins WHERE owner=? GROUP BY game",
        owner,
      )
    : [];
  const tab =
    data.tab === "mine" ? "mine" : data.tab === "history" ? "history" : "rank";
  const rows =
    tab === "mine"
      ? owner
        ? run(
            "SELECT " +
              columns +
              ",listed FROM wins WHERE owner=? ORDER BY won DESC,id LIMIT ? OFFSET ?",
            owner,
            ...args,
          )
        : []
      : tab === "history"
        ? run(
            "SELECT " +
              columns +
              " FROM wins WHERE listed=1 ORDER BY won DESC,id LIMIT ? OFFSET ?",
            ...args,
          )
        : run(
            "SELECT alias,total,latest,rank() OVER (ORDER BY total DESC) AS place FROM (SELECT owner,alias,count(*) AS total,max(won) AS latest FROM wins WHERE listed=1 GROUP BY owner,alias) ORDER BY total DESC,alias LIMIT ? OFFSET ?",
            ...args,
          );
  return {
    alias,
    shelf,
    tab,
    page,
    rows: rows.slice(0, limit),
    more: rows.length > limit,
  };
}
export async function hallRequest(body, env, ip) {
  const { action, player } = body,
    ns = env.ARCADE_ROOMS;
  const read = ["hallRead", "worldRead", "worldHonours"].includes(action);
  if (!read || player) {
    if (typeof player !== "string" || !/^[0-9a-f]{32}$/.test(player))
      return fail(400, "Open the Hall in your original browser.");
  }
  if (!read && !(await env.ROOM_ENTRY_LIMIT.limit({ key: ip })).success)
    return fail(429, "Wait a minute and try again.");
  const owner = player ? await digest("hall:" + player) : null;
  const tag = owner ? await digest("alias:" + owner) : null;
  const alias = tag
    ? ["Falcon", "Comet", "Orca", "Lynx", "Otter", "Fox", "Panda", "Gecko"][
        parseInt(tag[0], 16) % 8
      ] +
      " " +
      tag.slice(1, 11).toUpperCase()
    : null;
  if (action.startsWith("world")) {
    const data = {
      month: body.month,
      round: body.round,
      score: body.score,
      slug: body.slug,
      publish: body.publish,
      team: body.team,
    };
    if (body.league) {
      if (!leagueCode(body.league)) return fail(400, "Check the league code.");
      const group = await ns
        .get(ns.idFromName("league:" + body.league))
        .worldLeague();
      if (!group)
        return fail(
          404,
          "League closed or unavailable. Open World Championships without the league link.",
        );
      Object.assign(data, group, {
        club: await digest("world-league:" + body.league),
      });
    }
    return ns.get(ns.idFromName("hall:v1")).world(owner, alias, action, data);
  }
  let data = {
    id: body.id,
    listed: body.listed,
    page: body.page,
    tab: body.tab,
  };
  if (action === "hallClaim") {
    if (
      typeof body.code !== "string" ||
      !isCup(body.code) ||
      typeof body.seat !== "string" ||
      !/^[0-9a-f]{32}$/.test(body.seat)
    )
      return fail(400, "Open your winning bracket first.");
    const cup = ns.get(ns.idFromName("cup:" + body.code));
    data = await cup.claimAward(await digest(body.seat), owner);
    if (data.error) return data;
  }
  return ns.get(ns.idFromName("hall:v1")).hall(owner, alias, action, data);
}
