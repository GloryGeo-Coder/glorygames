// The order is shared by the lobby preview and the server. Each circuit
// visits distinct games, starting with the host's pick.
export const circuit = [
  "word-dash",
  "brick-blaster",
  "stack-tower",
  "bubble-pop-arena",
  "fruit-slice",
  "math-sprint-arena",
];
export const partyDuration = 120000;
export const teams = ["Sun", "Tide"];
export const lengths = [60, 120, 180, 300];
export const prefixes = [
  "",
  "Blazing",
  "Cosmic",
  "Electric",
  "Emerald",
  "Flying",
  "Golden",
  "Lucky",
  "Mighty",
  "Neon",
  "Rapid",
  "Royal",
  "Solar",
  "Turbo",
  "Wild",
];
export const mascots = [
  "Sun",
  "Tide",
  "Comets",
  "Dragons",
  "Falcons",
  "Foxes",
  "Geckos",
  "Jaguars",
  "Lions",
  "Mambas",
  "Orcas",
  "Otters",
  "Owls",
  "Panthers",
  "Rhinos",
  "Sharks",
  "Stars",
  "Storm",
  "Tigers",
  "Wolves",
];
export function validTeams(labels) {
  return (
    Array.isArray(labels) &&
    labels.length === 2 &&
    labels[0] !== labels[1] &&
    labels.every((label) =>
      mascots.some((m) =>
        prefixes.some((p) => (p ? p + " " : "") + m === label),
      ),
    )
  );
}
export function validOrder(order) {
  return (
    Array.isArray(order) &&
    order.length >= 2 &&
    order.length <= circuit.length &&
    new Set(order).size === order.length &&
    order.every((s) => circuit.includes(s))
  );
}
export function pick(order, index, slug) {
  const next = [...order],
    old = next.indexOf(slug);
  if (old >= 0) next[old] = next[index];
  next[index] = slug;
  return next;
}
export const prizes = [10, 8, 6, 5, 4, 3, 2, 1];
export function rotation(first, count) {
  return Array.from(
    { length: count },
    (_, i) => circuit[(circuit.indexOf(first) + i) % circuit.length],
  );
}
export function balanced(players) {
  const sun = players.filter((p) => p.team === 0).length;
  return players.length >= 2 && Math.abs(2 * sun - players.length) <= 1;
}
export function smallerTeam(players) {
  return players.filter((p) => p.team === 0).length * 2 <= players.length
    ? 0
    : 1;
}
function ranked(rows) {
  rows.sort((a, b) => b.points - a.points || a.id - b.id);
  let rank = 0;
  return rows.map((p, i) => {
    if (!i || rows[i - 1].points !== p.points) rank = i + 1;
    return { ...p, rank: p.points ? rank : 0 };
  });
}
// Compute the current round from best scores every time. A previous round
// becomes immutable only when the host advances. Polling cannot award twice.
export function results(party, players, standings) {
  const awards = Object.fromEntries(
    standings.map((p) => [p.seat, prizes[p.rank - 1] || 0]),
  );
  const totals = ranked(
    players.map((p) => ({
      id: p.seat,
      team: p.team,
      left: !!p.left,
      earned: awards[p.seat],
      points: party.history.reduce((sum, r) => sum + r[p.seat], awards[p.seat]),
    })),
  );
  const sides =
    party.mode === "teams"
      ? ranked(
          teams.map((_, id) => {
            const members = totals.filter((p) => p.team === id);
            const sum = members.reduce((s, p) => s + p.points, 0);
            return {
              id,
              size: members.length,
              sum,
              points: sum / (members.length || 1),
            };
          }),
        )
      : [];
  return { ...party, awards, totals, sides };
}
