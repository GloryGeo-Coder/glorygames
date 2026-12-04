import {
  games,
  cheers,
  cheerLife,
  names,
  phase,
  standings,
  life,
  duration,
} from "../src/lib/rooms.mjs";
import {
  balanced,
  lengths,
  teams,
  validOrder,
  validTeams,
  smallerTeam,
  partyDuration,
  results,
  rotation,
  circuit,
} from "../src/lib/party.mjs";
const fail = (status, error) => ({ status, error });
const missing = () =>
  fail(404, "Room unavailable. Check the code or ask for a new invite.");
// The server owns the clock, seat allocation, host actions and round boundaries.
// Only seat numbers and best scores are visible to other players.
export function change(previous, key, body, now) {
  const { action, slug, round, score } = body;
  let room = previous,
    dirty = false;
  if (action === "create") {
    if (room) return fail(409, "Please create another room.");
    if (!Object.hasOwn(games, slug))
      return fail(400, "Choose an available game.");
    const mode = body.mode ?? "single";
    if (!["single", "solo", "teams"].includes(mode))
      return fail(400, "Choose a match format.");
    const custom = body.order !== undefined;
    const order = custom
      ? body.order
      : [3, 6].includes(body.count)
        ? rotation(slug, body.count)
        : [];
    const labels = body.labels ?? teams,
      seconds = body.seconds ?? 120;
    if (
      mode !== "single" &&
      (!validOrder(order) || order[0] !== slug || !lengths.includes(seconds))
    )
      return fail(
        400,
        "Choose two to six different games and a listed round duration.",
      );
    if (mode === "teams" && !validTeams(labels))
      return fail(400, "Choose two different team names.");
    room = {
      ...(mode === "single"
        ? {}
        : {
            party: {
              mode,
              order,
              custom,
              seconds,
              labels: mode === "teams" ? labels : teams,
              history: [],
              ended: false,
            },
          }),
      slug,
      expires: now + life,
      start: 0,
      end: 0,
      round: 1,
      players: { [key]: { seat: 0, score: 0, team: 0 } },
    };
    dirty = true;
  }
  if (!room || phase(room, now) === "expired") return missing();
  const stage = phase(room, now);
  const party = room.party;
  const time = party
    ? party.seconds
      ? party.seconds * 1000
      : partyDuration
    : duration;
  const seats = () => Object.values(room.players);
  const board = () => results(party, seats(), standings(room.players));
  const more =
    party && !party.ended && party.history.length + 1 < party.order.length;
  let player = room.players[key];
  if (action === "join" && !player) {
    if (stage !== "lobby")
      return fail(
        409,
        "This round has started. Ask the host to open a rematch.",
      );
    const used = Object.values(room.players).map((x) => x.seat);
    const seat = names.findIndex((_, i) => !used.includes(i));
    if (seat < 0) return fail(409, "All eight places are taken.");
    player = room.players[key] = { seat, score: 0, team: smallerTeam(seats()) };
    dirty = true;
  }
  const watching = action === "watch" || action === "cheer";
  if (!player && !watching) return missing();
  if (
    ["start", "finish", "rematch", "close", "next", "endParty"].includes(
      action,
    ) &&
    player.seat !== 0
  )
    return fail(403, "Only the host can do that.");
  if (
    [
      "start",
      "finish",
      "rematch",
      "score",
      "next",
      "switch",
      "ready",
      "endParty",
    ].includes(action) &&
    round !== room.round
  )
    return fail(409, "Round changed. Refresh the standings.");
  switch (action) {
    case "watch":
      break;
    case "cheer": {
      if (round !== room.round)
        return fail(409, "A new round has started. Cheer again.");
      if (typeof body.emoji !== "string" || !Object.hasOwn(cheers, body.emoji))
        return fail(400, "Choose a reaction.");
      const recent = (room.cheers ?? []).filter((e) => e.at + cheerLife > now);
      if (recent.some((e) => e.by === key && now - e.at < 2000))
        return fail(429, "Give your cheer a moment.");
      room.cheers = [
        ...recent.slice(-31),
        { at: now, by: key, emoji: body.emoji },
      ];
      dirty = true;
      break;
    }
    case "create":
    case "join":
    case "sync":
      break;
    case "close":
      return { status: 200, remove: true, done: true };
    case "leave":
      if (!player.seat) return fail(409, "The host can close the room.");
      if (stage !== "lobby")
        room.players["left-" + player.seat] = { ...player, left: true };
      delete room.players[key];
      return { status: 200, room, dirty: true, done: true };
    case "ready":
      if (
        (stage !== "lobby" && !(stage === "final" && more)) ||
        typeof body.ready !== "boolean"
      )
        return fail(409, "Ready checks open before the next game.");
      player.ready = body.ready;
      dirty = true;
      break;
    case "switch":
      if (party?.mode !== "teams" || stage !== "lobby")
        return fail(409, "Choose teams before the first game.");
      player.team = 1 - player.team;
      player.ready = false;
      dirty = true;
      break;
    case "start":
      if (stage !== "lobby" || Object.keys(room.players).length < 2)
        return fail(409, "Wait for at least two players in the lobby.");
      if (party?.mode === "teams" && !balanced(seats()))
        return fail(409, "Balance the teams before starting.");
      if (
        now + (party ? (3000 + time) * party.order.length : 3000 + duration) >
        room.expires
      )
        return fail(
          409,
          "There is no time for another round. Create a new room.",
        );
      room.start = now + 3000;
      for (const p of seats()) p.ready = false;
      room.end = room.start + time;
      dirty = true;
      break;
    case "finish":
      if (stage !== "playing") return fail(409, "There is no active round.");
      room.end = now;
      dirty = true;
      break;
    case "next":
      if (!more || stage !== "final")
        return fail(409, "Finish the current game first.");
      if (now + 3000 + time > room.expires)
        return fail(
          409,
          "There is no time for another game. Show the final podium.",
        );
      room.cheers = [];
      party.history.push(board().awards);
      room.slug = party.order[party.history.length];
      room.round++;
      for (const p of seats()) {
        p.score = 0;
        p.ready = false;
      }
      room.start = now + 3000;
      room.end = room.start + time;
      dirty = true;
      break;
    case "endParty":
      if (!more || stage !== "final")
        return fail(409, "Finish the current game first.");
      party.ended = true;
      dirty = true;
      break;
    case "rematch":
      if (more) return fail(409, "Complete the championship first.");
      if (stage !== "final") return fail(409, "Finish this round first.");
      room.cheers = [];
      room.round++;
      room.start = room.end = 0;
      for (const [id, p] of Object.entries(room.players)) {
        if (p.left) delete room.players[id];
        else {
          p.score = 0;
          p.ready = false;
        }
      }
      if (party) {
        if (!party.custom)
          party.order = rotation(
            circuit[(circuit.indexOf(room.slug) + 1) % circuit.length],
            party.order.length,
          );
        room.slug = party.order[0];
        party.history = [];
        party.ended = false;
        seats()
          .sort((a, b) => a.seat - b.seat)
          .forEach((p, i) => {
            p.team = i % 2;
          });
      }
      dirty = true;
      break;
    case "score":
      if (stage !== "playing" || slug !== room.slug)
        return fail(409, "This round is not accepting scores.");
      if (!Number.isSafeInteger(score) || score < 1 || score > 2000000000)
        return fail(400, "Invalid score.");
      if (score > player.score) {
        player.score = score;
        dirty = true;
      }
      break;
    default:
      return fail(400, "Unknown room action.");
  }
  const { expires, start, end } = room;
  return {
    status: 200,
    room,
    dirty,
    view: {
      now,
      expires,
      start,
      end,
      round: room.round,
      slug: room.slug,
      me: watching ? -1 : player.seat,
      cheers: (room.cheers ?? [])
        .filter((e) => e.at + cheerLife > now)
        .map(({ at, emoji }) => ({ at, emoji })),
      players: standings(room.players),
      ...(party ? { party: board() } : {}),
    },
  };
}
