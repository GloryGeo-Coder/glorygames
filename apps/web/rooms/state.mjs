import {
  games,
  names,
  phase,
  standings,
  life,
  duration,
} from "../src/lib/rooms.mjs";
import {
  balanced,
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
    if (
      !["single", "solo", "teams"].includes(mode) ||
      (mode !== "single" && ![3, 6].includes(body.count))
    )
      return fail(400, "Choose a match format.");
    room = {
      ...(mode === "single"
        ? {}
        : {
            party: {
              mode,
              order: rotation(slug, body.count),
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
  if (!player) return missing();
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
      "endParty",
    ].includes(action) &&
    round !== room.round
  )
    return fail(409, "Round changed. Refresh the standings.");
  switch (action) {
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
    case "switch":
      if (party?.mode !== "teams" || stage !== "lobby")
        return fail(409, "Choose teams before the first game.");
      player.team = 1 - player.team;
      dirty = true;
      break;
    case "start":
      if (stage !== "lobby" || Object.keys(room.players).length < 2)
        return fail(409, "Wait for at least two players in the lobby.");
      if (party?.mode === "teams" && !balanced(seats()))
        return fail(409, "Balance the teams before starting.");
      if (
        now +
          (party
            ? (3000 + partyDuration) * party.order.length
            : 3000 + duration) >
        room.expires
      )
        return fail(
          409,
          "There is no time for another round. Create a new room.",
        );
      room.start = now + 3000;
      room.end = room.start + (party ? partyDuration : duration);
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
      if (now + 3000 + partyDuration > room.expires)
        return fail(
          409,
          "There is no time for another game. Show the final podium.",
        );
      party.history.push(board().awards);
      room.slug = party.order[party.history.length];
      room.round++;
      for (const p of seats()) p.score = 0;
      room.start = now + 3000;
      room.end = room.start + partyDuration;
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
      room.round++;
      room.start = room.end = 0;
      for (const [id, p] of Object.entries(room.players)) {
        if (p.left) delete room.players[id];
        else p.score = 0;
      }
      if (party) {
        room.slug = circuit[(circuit.indexOf(room.slug) + 1) % circuit.length];
        party.order = rotation(room.slug, party.order.length);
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
      me: player.seat,
      players: standings(room.players),
      ...(party ? { party: board() } : {}),
    },
  };
}
