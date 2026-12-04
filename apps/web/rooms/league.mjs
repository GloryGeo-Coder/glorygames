import { change } from "./state.mjs";
import { results, validTeams } from "../src/lib/party.mjs";
import { standings } from "../src/lib/rooms.mjs";
import {
  validBanner,
  noticeText,
  crests,
  titles,
  retention,
  seasonLimit,
  matchLimit,
} from "../src/lib/leagues.mjs";
const fail = (status, error) => ({ status, error });
const missing = () =>
  fail(404, "League or match closed, expired or unavailable.");
const season = () => ({ closed: 0, matches: [] });
const current = (l) => l.seasons.at(-1);
const profile = (t) =>
  t &&
  typeof t.name === "string" &&
  validTeams([t.name, t.name === "Sun" ? "Tide" : "Sun"]) &&
  crests.includes(t.crest);
export const wake = (l) =>
  l.fixture ? Math.min(l.expires, l.fixture.room.expires) : l.expires;
// The only durable result is the two teams' final average. No per-player
// identity or per-player score is copied into season history.
export function settle(l, now) {
  const f = l.fixture;
  if (!f) return false;
  const r = f.room;
  let dirty = false;
  if (
    !f.recorded &&
    r.start &&
    now >= r.end &&
    r.party.history.length === r.party.order.length - 1
  ) {
    const board = results(
      r.party,
      Object.values(r.players),
      standings(r.players),
    );
    current(l).matches.push({
      at: r.end,
      pair: f.pair,
      scores: [0, 1].map((i) => board.sides.find((s) => s.id === i).points),
      order: r.party.order,
      seconds: r.party.seconds,
    });
    f.recorded = true;
    l.expires = r.end + retention;
    dirty = true;
  }
  if (now >= r.expires) {
    l.fixture = null;
    dirty = true;
  }
  return dirty;
}
function view(l, key) {
  const f = l.fixture;
  return {
    title: l.title,
    teams: l.teams,
    notices: l.notices ?? [],
    seasons: l.seasons,
    expires: l.expires,
    owner: key === l.owner,
    revision: l.revision,
    fixture: f
      ? {
          code: f.code,
          watchTag: f.watchTag ?? f.code.slice(12),
          pair: f.pair,
          recorded: f.recorded,
          started: !!f.room.start,
          expires: f.room.expires,
        }
      : null,
  };
}
export function leagueChange(l, key, b, now) {
  const a = b.action;
  if (a === "leagueCreate") {
    if (l) return fail(409, "Try creating a new league.");
    if (
      !titles.includes(b.title) ||
      !Array.isArray(b.teams) ||
      b.teams.length < 2 ||
      b.teams.length > 6 ||
      !b.teams.every(profile) ||
      new Set(b.teams.map((t) => t.name)).size !== b.teams.length
    )
      return fail(
        400,
        "Choose two to six teams with different names and a crest each.",
      );
    l = {
      owner: key,
      title: b.title,
      teams: b.teams.map(({ name, crest }) => ({ name, crest })),
      seasons: [season()],
      fixture: null,
      expires: now + retention,
      revision: 1,
    };
    return { state: l, dirty: true, value: view(l, key) };
  }
  if (!l || now >= l.expires) return missing();
  let dirty = settle(l, now);
  const out = (value) => ({ state: l, dirty, value });
  const error = (s, m) => out(fail(s, m));
  const f = l.fixture;
  if (b.match) {
    if (
      !f ||
      (b.watchTag
        ? !["watch", "cheer"].includes(a) ||
          b.watchTag !== (f.watchTag ?? f.code.slice(12))
        : b.match !== f.code)
    )
      return out(missing());
    if (["create", "rematch", "endParty"].includes(a))
      return error(
        409,
        "League matches require the full lineup. Schedule another match from the league.",
      );
    const res = change(f.room, key, b, now);
    if (res.error) return out(res);
    if (res.remove) {
      l.fixture = null;
      l.revision++;
      dirty = true;
    } else if (res.dirty) {
      f.room = res.room;
      dirty = true;
      settle(l, now);
    }
    return out(
      res.done
        ? { done: true }
        : {
            ...res.view,
            watchTag: f.watchTag ?? f.code.slice(12),
            league: {
              title: l.title,
              season: l.seasons.length,
              recorded: f.recorded,
            },
          },
    );
  }
  if (a === "leagueRead") return out(view(l, key));
  if (key !== l.owner)
    return error(403, "Only the league host can manage this league.");
  if (b.revision !== l.revision)
    return error(409, "The league changed. Refresh and try again.");
  if (a === "leagueDelete") return { remove: true, value: { done: true } };
  if (a === "leaguePost") {
    const text = noticeText(b.text);
    if (!text)
      return error(
        400,
        "Use up to 180 characters. Leave out links and contact details.",
      );
    l.notices = [
      { id: l.revision + 1, at: now, season: l.seasons.length, text },
      ...(l.notices ?? []),
    ].slice(0, 5);
  } else if (a === "leagueRemovePost") {
    if (!l.notices?.some((n) => n.id === b.post))
      return error(409, "This announcement is no longer available.");
    l.notices = l.notices.filter((n) => n.id !== b.post);
  } else if (a === "leagueBanner") {
    if (
      !Number.isInteger(b.team) ||
      !l.teams[b.team] ||
      !validBanner(b.palette, b.pattern)
    )
      return error(400, "Choose a team, colour and pattern.");
    Object.assign(l.teams[b.team], { palette: b.palette, pattern: b.pattern });
  } else if (a === "leagueCloseMatch") {
    if (!f || b.fixture !== f.code)
      return error(409, "Refresh the league first.");
    l.fixture = null;
  } else {
    if (f) return error(409, "Close the current match first.");
    const s = current(l);
    if (a === "leagueSchedule") {
      const pair = b.pair;
      if (s.closed || s.matches.length >= matchLimit)
        return error(409, "Start another season first.");
      if (
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        pair[0] === pair[1] ||
        !pair.every((i) => Number.isInteger(i) && l.teams[i])
      )
        return error(400, "Select two different teams.");
      if (!Array.isArray(b.order)) return error(400, "Choose the games.");
      const res = change(
        null,
        key,
        {
          action: "create",
          mode: "teams",
          order: b.order,
          slug: b.order[0],
          seconds: b.seconds,
          labels: pair.map((i) => l.teams[i].name),
        },
        now,
      );
      if (res.error) return out(res);
      l.fixture = {
        code: b.newCode,
        watchTag: b.newWatchTag,
        pair,
        room: res.room,
        recorded: false,
      };
    } else if (a === "leagueEnd") {
      if (s.closed || !s.matches.length)
        return error(409, "Complete a match before ending this season.");
      s.closed = now;
    } else if (a === "leagueNext") {
      if (!s.closed || l.seasons.length >= seasonLimit)
        return error(409, "Finish this season or create another league.");
      l.seasons.push(season());
    } else if (a === "leagueCrest") {
      if (
        !Number.isInteger(b.team) ||
        !l.teams[b.team] ||
        !crests.includes(b.crest)
      )
        return error(400, "Choose a team and crest.");
      l.teams[b.team].crest = b.crest;
    } else return error(400, "Unknown league action.");
  }
  l.revision++;
  l.expires = now + retention;
  dirty = true;
  return out(view(l, key));
}
