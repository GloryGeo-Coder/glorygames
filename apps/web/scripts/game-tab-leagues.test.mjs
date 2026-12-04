import test from "node:test";
import assert from "node:assert/strict";
import { leagueChange, settle, wake } from "../rooms/league.mjs";
import {
  collection,
  table,
  retention,
  fixtureCode,
  leagueCode,
} from "../src/lib/leagues.mjs";
import { pretty, codeOf, validCode } from "../src/lib/rooms.mjs";
const teams = [
  { name: "Sun", crest: "🦁" },
  { name: "Tide", crest: "🐬" },
  { name: "Neon Foxes", crest: "🦊" },
];
const create = { action: "leagueCreate", title: "Sunset Cup", teams };
const code = "LABCDEFGHJKMABCDEF";
const schedule = {
  action: "leagueSchedule",
  newCode: code,
  pair: [0, 1],
  order: ["word-dash", "brick-blaster"],
  seconds: 60,
};
function fixture() {
  let state,
    now = 100;
  function send(key, action, extra = {}) {
    const res = leagueChange(
      state,
      key,
      { action, revision: state?.revision, ...extra },
      now,
    );
    if (res.dirty) state = structuredClone(res.state);
    if (res.remove) state = null;
    return res.value ?? res;
  }
  function ok(k, a, e) {
    const r = send(k, a, e);
    assert(!r.error, r.error);
    return r;
  }
  ok("host", "leagueCreate", create);
  const room = (key, a, extra = {}) =>
    ok(key, a, { match: code, round: state.fixture.room.round, ...extra });
  function play() {
    ok("host", "leagueSchedule", schedule);
    room("friend", "join");
    const start = room("host", "start");
    now = start.start;
    room("host", "score", { slug: start.slug, score: 100 });
    room("host", "finish");
    const next = room("host", "next");
    now = next.start;
    room("host", "score", { slug: next.slug, score: 7 });
    room("friend", "score", { slug: next.slug, score: 5 });
    now = next.end;
  }
  return {
    send,
    ok,
    room,
    play,
    get: () => state,
    time: (t) => {
      now = t;
    },
  };
}
test("league and fixture codes round trip separately from ordinary rooms", () => {
  assert(leagueCode(code.slice(0, 12)));
  assert(fixtureCode(code));
  assert(validCode(codeOf(pretty(code))));
  assert(!validCode(code.slice(0, 12)));
});
test("league creation, team ownership, public view and stale actions", () => {
  assert.equal(
    leagueChange(null, "a", { ...create, teams: [teams[0], teams[0]] }, 10)
      .status,
    400,
  );
  const { send, ok } = fixture();
  assert.equal(ok("friend", "leagueRead").owner, false);
  for (const action of [
    "leagueEnd",
    "leagueDelete",
    "leagueCrest",
    "leagueSchedule",
    "leagueNext",
    "leagueCloseMatch",
  ])
    assert.equal(send("friend", action).status, 403);
  ok("host", "leagueCrest", { team: 1, crest: "🐉" });
  assert.equal(send("host", "leagueDelete", { revision: 1 }).status, 409);
  assert.equal(
    send("host", "leagueSchedule", { ...schedule, pair: [0, 0] }).status,
    400,
  );
  assert.equal(ok("friend", "leagueRead").teams[1].crest, "🐉");
});
test("one final result survives duplicate reads, room closure, season rollover and trophy collection", () => {
  const { play, room, ok, send, get } = fixture();
  play();
  assert(room("friend", "sync").league.recorded);
  assert.equal(send("host", "rematch", { match: code }).status, 409);
  const guest = ok("friend", "leagueRead");
  assert.equal(guest.seasons[0].matches.length, 1);
  assert.deepEqual(guest.seasons[0].matches[0].scores, [20, 8]);
  assert(!JSON.stringify(guest).includes('"host"'));
  room("host", "close");
  assert(!get().fixture);
  ok("host", "leagueEnd");
  ok("host", "leagueNext");
  const { seasons } = ok("friend", "leagueRead");
  assert.equal(seasons[1].matches.length, 0);
  assert.deepEqual(collection(teams, seasons, 0), [[1], [1], [], [], [1]]);
  assert.deepEqual(collection(teams, seasons, 1), [[1], [], [], [], []]);
  assert.equal(send("host", "sync", { match: code }).status, 404);
  assert(ok("host", "leagueDelete").done);
  assert.equal(send("friend", "leagueRead").status, 404);
});
test("expiry settles a finished match even with no open tabs, then removes temporary seats", () => {
  const { play, get, send, time } = fixture();
  play();
  const l = get(),
    deadline = l.fixture.room.expires;
  assert.equal(wake(l), deadline);
  assert(settle(l, deadline));
  assert(!l.fixture);
  assert.equal(l.seasons[0].matches.length, 1);
  assert.equal(settle(l, deadline + 1), false);
  assert.equal(wake(l), l.seasons[0].matches[0].at + retention);
  time(l.expires);
  assert.equal(send("host", "leagueRead").status, 404);
});
test("abandoned fixtures do not award points and previous room codes cannot change a new match", () => {
  const { ok, send, get } = fixture();
  ok("host", "leagueSchedule", schedule);
  assert.equal(send("host", "endParty", { match: code }).status, 409);
  ok("host", "leagueCloseMatch", { fixture: code });
  assert.equal(get().seasons[0].matches.length, 0);
  ok("host", "leagueSchedule", {
    ...schedule,
    newCode: code.slice(0, -1) + "G",
  });
  assert.equal(send("host", "close", { match: code }).status, 404);
  assert(get().fixture);
});
test("league points, ties, scoreless results and repeated trophy seasons", () => {
  const matches = [
    [10, 10],
    [0, 0],
    [10, 10],
    [10, 10],
  ].map((scores) => ({ pair: [0, 1], scores }));
  const rows = table(teams, matches);
  assert.deepEqual(
    rows.map((r) => [r.points, r.rank, r.played]),
    [
      [3, 1, 3],
      [3, 1, 3],
      [0, 0, 0],
    ],
  );
  const wins = matches.map((m) => ({ ...m, scores: [10, 0] }));
  const seasons = [
    { matches, closed: 1 },
    { matches: wins, closed: 2 },
  ];
  assert.deepEqual(collection(teams, seasons, 0), [
    [1, 2],
    [2],
    [2],
    [1, 2],
    [1, 2],
  ]);
  assert.deepEqual(collection(teams, seasons, 2), [[], [], [], [], []]);
});

import { form, winners, noticeText } from "../src/lib/leagues.mjs";
test("rivalries respect reversed sides, unrelated games, draws and unranked scores", () => {
  const m = [
    [
      [1, 0],
      [2, 3],
    ],
    [
      [0, 2],
      [8, 1],
    ],
    [
      [0, 1],
      [0, 0],
    ],
    [
      [1, 0],
      [2, 2],
    ],
    [
      [0, 1],
      [1, 3],
    ],
    [
      [0, 1],
      [4, 1],
    ],
  ].map(([pair, scores]) => ({ pair, scores }));
  assert.deepEqual(form(m, 0), {
    w: 3,
    d: 1,
    l: 1,
    played: 5,
    current: 1,
    best: 2,
    recent: ["Win", "Win", "Draw", "Loss", "Win"],
  });
  assert.equal(form(m, 0, 1).best, 1);
  assert.equal(form(m, 1, 0).current, 0);
  assert.equal(form(m, 2, 1).played, 0);
  assert.equal(form(m.slice(0, 3), 0).current, 2);
  assert.equal(form(m.slice(0, 4), 0).current, 0);
});
test("awards only closed, ranked seasons and includes every co-champion", () => {
  const matches = [{ pair: [0, 1], scores: [5, 5] }];
  assert.deepEqual(winners(teams, { closed: 0, matches }), []);
  assert.deepEqual(winners(teams, { closed: 1, matches: [] }), []);
  assert.deepEqual(
    winners(teams, { closed: 1, matches }).map((r) => r.id),
    [0, 1],
  );
});
test("existing leagues accept host banners and announcements without replacing match progress", () => {
  const { ok, send } = fixture();
  ok("host", "leagueSchedule", schedule);
  const banner = { team: 1, palette: "Galaxy", pattern: "Rays" };
  for (const [a, data] of [
    ["leagueBanner", banner],
    ["leaguePost", { text: "Welcome" }],
    ["leagueRemovePost", { post: 2 }],
  ])
    assert.equal(send("friend", a, data).status, 403);
  for (const bad of [
    { team: 7 },
    { pattern: "unknown" },
    { palette: "unknown" },
  ])
    assert.equal(
      send("host", "leagueBanner", { ...banner, ...bad }).status,
      400,
    );
  ok("host", "leagueBanner", banner);
  for (let n = 0; n < 6; n++)
    ok("host", "leaguePost", { text: "  Round   " + n });
  const r = ok("friend", "leagueRead");
  assert.equal(r.teams[1].palette, "Galaxy");
  assert.equal(r.teams[1].pattern, "Rays");
  assert.equal(r.fixture.code, code);
  assert.equal(r.notices.length, 5);
  assert.equal(r.notices[0].text, "Round 5");
  assert.equal(r.notices[4].text, "Round 1");
  assert.equal(send("host", "leagueRemovePost", { post: 0 }).status, 409);
  ok("host", "leagueRemovePost", { post: r.notices[0].id });
  assert.equal(ok("friend", "leagueRead").notices.length, 4);
});
test("announcement text limits and stale updates", () => {
  const { send, ok } = fixture();
  for (const text of [
    " ",
    "a".repeat(181),
    "a@example.com",
    "https://example.com",
    "call 123 456 7890",
    null,
    {},
  ])
    assert.equal(send("host", "leaguePost", { text }).status, 400);
  assert.equal(noticeText("a".repeat(180)).length, 180);
  ok("host", "leaguePost", { text: "Final at 17:30 SAST!" });
  assert.equal(
    send("host", "leaguePost", { revision: 1, text: "Old draft" }).status,
    409,
  );
});
