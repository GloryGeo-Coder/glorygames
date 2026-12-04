import {
  first,
  last,
  patterns,
  icons,
  colours,
  capacity,
  round,
  total,
} from "../src/lib/clubs.mjs";
import { names, codeOf } from "../src/lib/rooms.mjs";
const fail = (error, status = 409) => ({ error, status });
const face = (c) => ({ name: c.name, badge: c.badge });
const emblem = (d) =>
  d &&
  Object.hasOwn(colours, d.colour) &&
  typeof d.colour === "string" &&
  typeof d.icon === "string" &&
  Object.hasOwn(icons, d.icon) &&
  patterns.includes(d.pattern)
    ? { colour: d.colour, icon: d.icon, pattern: d.pattern }
    : null;
export function initClubs(sql) {
  sql.exec(
    "CREATE TABLE IF NOT EXISTS clubs(id TEXT PRIMARY KEY, invite TEXT UNIQUE, duel TEXT UNIQUE, data TEXT NOT NULL)",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS seats(owner TEXT PRIMARY KEY, club TEXT NOT NULL)",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS club_history(club TEXT, week INTEGER, data TEXT NOT NULL, PRIMARY KEY(club,week))",
  );
}
export function clubs(sql, owner, d, now, random) {
  const q = (s, ...a) => sql.exec(s, ...a).toArray(),
    week = round(now),
    action = d.action;
  const unpack = (row) => (row ? JSON.parse(row.data) : null);
  const byId = (id) =>
    id ? unpack(q("SELECT data FROM clubs WHERE id=?", id)[0]) : null;
  const save = (c) =>
    q(
      "INSERT INTO clubs VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET invite=excluded.invite,duel=excluded.duel,data=excluded.data",
      c.id,
      c.invite,
      c.duel,
      JSON.stringify(c),
    );
  function unlock(c) {
    const scores = c.members.filter((p) => p.score > 0).length;
    [
      true,
      c.members.length >= 3,
      scores > 0,
      scores >= 3,
      !!c.opponent && scores > 0,
      c.wins > 0,
      c.wins >= 3,
    ].forEach((yes, i) => {
      if (yes && !c.badges[i]) c.badges[i] = now;
    });
  }
  function record(c, other, forfeit = false) {
    const score = total(c),
      against = other && !forfeit ? total(other) : 0;
    const outcome = !other
      ? null
      : !score && !against
        ? "No scores"
        : forfeit && score
          ? "Won"
          : score === against
            ? "Draw"
            : score > against
              ? "Won"
              : "Lost";
    if (outcome === "Won") c.wins++;
    unlock(c);
    const best = Math.max(0, ...c.members.map((m) => m.score));
    const winners = c.members.filter((m) => best && m.score === best);
    for (const m of winners) m.titles++;
    if (best || other)
      q(
        "INSERT INTO club_history VALUES(?,?,?)",
        c.id,
        c.week.n,
        JSON.stringify({
          week: c.week,
          score,
          against,
          other: other ? face(other) : null,
          outcome,
          forfeit,
          best,
          winners: winners.map((m) => m.alias),
        }),
      );
  }
  function reset(c) {
    c.week = week;
    c.opponent = null;
    c.duel = null;
    c.closed = null;
    for (const m of c.members) m.score = 0;
    save(c);
  }
  // Both sides close in the same SQLite transaction, even if only one returns.
  function settle(c) {
    if (!c || c.week.n >= week.n) return c;
    const rival = byId(c.opponent);
    record(c, rival || c.closed, !!c.closed);
    if (rival) {
      record(rival, c);
      reset(rival);
    }
    reset(c);
    return c;
  }
  function add(c) {
    const id = random(12);
    c.members.push({
      owner,
      id,
      alias: names[c.next % names.length] + " " + ++c.next,
      score: 0,
      titles: 0,
    });
    q("INSERT INTO seats VALUES(?,?)", owner, c.id);
  }
  function remove(c, m) {
    q("DELETE FROM seats WHERE owner=?", m.owner);
    c.members = c.members.filter((p) => p !== m);
    // Remove the departed alias from past internal podiums, preserving team totals.
    for (const row of q(
      "SELECT week,data FROM club_history WHERE club=? AND instr(data,?)>0",
      c.id,
      m.alias,
    )) {
      const r = JSON.parse(row.data);
      r.winners = r.winners.filter((x) => x !== m.alias);
      q(
        "UPDATE club_history SET data=? WHERE club=? AND week=?",
        JSON.stringify(r),
        c.id,
        row.week,
      );
    }
    c.invite = "J" + random(15);
    c.duel = null;
    if (c.members.length) {
      save(c);
      return;
    }
    const rival = byId(c.opponent);
    if (rival) {
      rival.closed = face(c);
      rival.opponent = null;
      save(rival);
    }
    q("DELETE FROM club_history WHERE club=?", c.id);
    q("DELETE FROM clubs WHERE id=?", c.id);
  }
  let c = settle(
    byId(q("SELECT club FROM seats WHERE owner=?", owner)[0]?.club),
  );
  const member = c?.members.find((m) => m.owner === owner),
    captain = !!member && member === c.members[0];
  const code = codeOf(d.code);
  if (action === "clubCreate" || action === "clubJoin") {
    if (c) return fail("Leave your current club first.");
    if (d.agree !== true)
      return fail("Confirm the club sharing details first.");
    if (action === "clubCreate") {
      const badge = emblem(d.badge);
      if (!badge || !first.includes(d.first) || !last.includes(d.last))
        return fail("Choose a club name and emblem.");
      c = {
        id: random(20),
        name: d.first + " " + d.last,
        badge,
        invite: "J" + random(15),
        duel: null,
        opponent: null,
        closed: null,
        next: 0,
        week,
        members: [],
        badges: {},
        wins: 0,
      };
    } else {
      c = settle(unpack(q("SELECT data FROM clubs WHERE invite=?", code)[0]));
      if (!c) return fail("Ask the captain for a current membership code.");
      if (c.members.length >= capacity) return fail("This club is full.");
    }
    add(c);
    unlock(c);
    save(c);
  } else if (action !== "clubRead") {
    if (!member || d.club !== c.id)
      return fail("Refresh your membership first.");
    if (d.week !== week.n)
      return fail("A new week has started. Refresh the club.");
    if (action === "clubLeave") {
      remove(c, member);
      return { now, week, club: null };
    }
    if (action === "clubScore") {
      if (
        d.slug !== week.slug ||
        !Number.isSafeInteger(d.score) ||
        d.score < 1 ||
        d.score > 2000000000
      )
        return fail("Play this week’s game to post a score.");
      member.score = Math.max(member.score, d.score);
    } else {
      if (!captain) return fail("Only the club captain can do that.", 403);
      if (action === "clubBadge") {
        const badge = emblem(d.badge);
        if (!badge) return fail("Choose a valid emblem.");
        c.badge = badge;
      } else if (action === "clubRotate") c.invite = "J" + random(15);
      else if (action === "clubRemove" || action === "clubTransfer") {
        const m = c.members.find((p) => p.id === d.seat);
        if (!m || m === member) return fail("Choose another member.");
        if (action === "clubRemove") remove(c, m);
        else {
          c.members = [m, ...c.members.filter((p) => p !== m)];
          c.invite = "J" + random(15);
          c.duel = null;
        }
      } else if (
        ["clubOffer", "clubCancel", "clubAccept", "clubPreview"].includes(
          action,
        )
      ) {
        if (c.opponent || c.closed)
          return fail("Your club already has a match this week.");
        if (action === "clubOffer") c.duel = "D" + random(15);
        else if (action === "clubCancel") c.duel = null;
        else {
          const rival = settle(
            unpack(q("SELECT data FROM clubs WHERE duel=?", code)[0]),
          );
          if (
            !rival ||
            rival.id === c.id ||
            rival.duel !== code ||
            rival.opponent ||
            rival.closed
          )
            return fail("Ask another captain for an open championship code.");
          if (action === "clubPreview") return { preview: face(rival) };
          if (d.agree !== true) return fail("Confirm the pairing.");
          c.opponent = rival.id;
          rival.opponent = c.id;
          c.duel = rival.duel = null;
          unlock(rival);
          save(rival);
        }
      } else return fail("Unknown club action.", 400);
    }
    unlock(c);
    save(c);
  }
  if (!c) return { now, week, club: null };
  const lead = c.members[0].owner === owner,
    rival = byId(c.opponent);
  return {
    now,
    week,
    club: {
      ...face(c),
      id: c.id,
      captain: lead,
      invite: lead ? c.invite : null,
      duel: lead ? c.duel : null,
      score: total(c),
      wins: c.wins,
      badges: c.badges,
      opponent: rival
        ? { ...face(rival), score: total(rival) }
        : c.closed
          ? { ...c.closed, score: 0, withdrawn: true }
          : null,
      members: c.members
        .map(({ owner: key, ...m }, i) => ({
          ...m,
          mine: key === owner,
          captain: i === 0,
        }))
        .sort((a, b) => b.score - a.score),
      history: q(
        "SELECT data FROM club_history WHERE club=? ORDER BY week DESC LIMIT 12",
        c.id,
      ).map(unpack),
    },
  };
}
