import { bits } from "./streets.mjs";
export const beat = 60 / 115,
  names = ["Triangle", "Circle", "Diamond"],
  slots = ["left", "middle", "right"];
const mod = (n) => ((n % 3) + 3) % 3;
export const rounds = [0, 2, 4, 7, 11, 15];
const roundOf = (n) => rounds.filter((x) => x <= n).length - 1;
const leads = new Set([2, 3, 5, 7, 9, 11, 12]);
// Spin Master plays the last two player-authored moves back in reverse.
export function targetFor(moves) {
  const n = moves.length;
  if (leads.has(n) || n === 15) return -1;
  if (n === 13) return moves[12];
  if (n === 14) return moves[11];
  return n === 0 ? 0 : mod(moves[n - 1] + (n % 2 ? 2 : 1));
}
export function allowed(moves, pad) {
  return (
    moves.length < 15 &&
    Number.isInteger(pad) &&
    pad >= 0 &&
    pad < 3 &&
    (leads.has(moves.length) ? pad !== moves.at(-1) : pad === targetFor(moves))
  );
}
const fresh = () => ({
  active: true,
  moves: [],
  notes: 0,
  miss: false,
  star: false,
});
export function validSpin(a) {
  if (
    !a ||
    Object.keys(a).length !== 5 ||
    !["active", "miss", "star"].every((k) => typeof a[k] === "boolean") ||
    !Array.isArray(a.moves) ||
    a.moves.length > 15 ||
    !Number.isInteger(a.notes) ||
    a.notes < 0 ||
    a.notes >= 2 ** a.moves.length ||
    (a.star && a.moves.length !== 15)
  )
    return false;
  for (let i = 0; i < a.moves.length; i++)
    if (!allowed(a.moves.slice(0, i), a.moves[i])) return false;
  return true;
}
export function mergeSpin(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  // Preserve one coherent choreography when two tabs take different leads.
  return {
    active: next.active,
    moves: [...(old.moves.length > next.moves.length ? old.moves : next.moves)],
    notes: old.notes | next.notes,
    miss: old.miss || next.miss,
    star: old.star || next.star,
  };
}
export const spinDetail = (a) =>
  [
    a.moves.length === 15
      ? "Floor Captain · Split soles and practice circle"
      : (a.moves.length < 4 ? "Rehearsal" : "Spin Master") +
        " · " +
        a.moves.length +
        "/15 steps",
    bits(a.notes) + "/15 notes",
    a.notes === 32767 ? "Gold halo" : "",
    a.star ? "★ Clean duet" : "",
  ]
    .filter(Boolean)
    .join(" · ");
export class Spin {
  constructor(p, emit, replay = false) {
    if (p.hold?.step !== 5 || (replay && p.spin?.moves.length !== 15))
      throw Error("Earn Echo Keeper first");
    this.spin = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.hold.active = false;
    p.spin ??= fresh();
    p.spin.active = true;
    this.a = replay ? fresh() : p.spin;
    this.t = 0;
    this.assist = false;
    this.spawn();
  }
  get step() {
    return this.a.moves.length;
  }
  get round() {
    return roundOf(this.step);
  }
  get won() {
    return this.step === 15;
  }
  get fight() {
    return !this.won && this.step >= 4;
  }
  get lead() {
    return !this.won && leads.has(this.step);
  }
  get target() {
    return targetFor(this.a.moves);
  }
  get last() {
    return this.a.moves.at(-1) ?? 1;
  }
  get turning() {
    return this.turn > 0;
  }
  get limit() {
    return this.fight && !this.assist ? [0, 0, 10, 8, 6][this.round] : Infinity;
  }
  get quick() {
    return this.elapsed <= 8 * beat;
  }
  // Tile zero begins on the left. Each third-turn advances or reverses the ring.
  turns(n = this.step, other = false) {
    let k = 0;
    for (let i = 1; i <= n; i++)
      k += other && i >= 4 ? -1 : i >= 7 && i % 2 === 0 ? -1 : 1;
    return k;
  }
  angle(other = false) {
    const k = this.turns(this.step, other);
    if (!this.turning) return k;
    const u = Math.max(0, 1 - this.turn / (1.5 * beat)),
      v = u * u * (3 - 2 * u);
    return this.turns(this.step - 1, other) * (1 - v) + k * v;
  }
  slot(tile, other = false) {
    return mod(tile + this.turns(this.step, other));
  }
  tile(slot) {
    return mod(slot - this.turns());
  }
  get pose() {
    return this.selected;
  }
  get memory() {
    return (
      this.step >= 13 &&
      !this.won &&
      !this.turning &&
      !this.assist &&
      !this.hint
    );
  }
  // The victory circle performs the player's own lead phrase until Dance takes over.
  get crowdPose() {
    if (!this.won) return this.turning ? this.last : -1;
    if (this.freestyle) return this.selected;
    const phrase = [2, 3, 5, 7, 9, 11, 12];
    return this.a.moves[
      phrase[Math.floor(this.t / (2 * beat)) % phrase.length]
    ];
  }
  get partner() {
    return this.turning
      ? this.last
      : this.won
        ? this.crowdPose
        : this.lead
          ? this.last
          : this.target;
  }
  get noteMask() {
    return this.p.spin.notes | this.a.notes;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.turn = this.elapsed = this.until = 0;
    this.msg = "";
    this.hint = false;
    this.selected = this.last;
    this.x = this.y = this.vx = this.vy = this.buffer = 0;
    this.face = 1;
    this.on = true;
  }
  say(msg, d = 1.5) {
    this.msg = msg;
    this.until = this.t + d;
  }
  move(dir) {
    if (this.failed || this.turning) return;
    const pos = this.slot(this.selected);
    this.selected = this.tile(Math.max(0, Math.min(2, pos + dir)));
    this.until = 0;
  }
  jump() {
    if (!this.failed && !this.turning) {
      this.selected = this.tile(1);
      this.until = 0;
    }
  }
  dash() {
    if (this.turning || this.failed) return;
    this.hint = true;
    this.say(
      this.won
        ? "Choose a tile and dance"
        : this.lead
          ? "Choose either shape except " + names[this.last]
          : "Match " + names[this.target] + " on your left floor",
      2,
    );
    this.emit("shape" + (this.target < 0 ? this.selected : this.target));
  }
  context() {
    return this.won
      ? "Dance"
      : this.turning
        ? "Turn"
        : this.lead
          ? "Lead"
          : "Step";
  }
  objective() {
    if (this.won) return "Your routine · Pick a tile and tap Dance to lead";
    if (this.turning)
      return this.step === 4
        ? "Spin Master joins the circle!"
        : this.step === 13
          ? "Now copy your last two moves backwards"
          : "Both floors turn · Watch the light";
    if (!this.step)
      return this.selected === 0
        ? "Triangle ready · Tap Step or E"
        : "Tap the left triangle, then Step or E";
    const choice = this.memory
      ? (this.step === 13
          ? "Recall your last lead"
          : "Recall your first lead") + " · Hint if stuck"
      : this.lead
        ? "Lead · Avoid " + names[this.last]
        : "Follow · " + names[this.target];
    const loc =
      !this.lead && (!this.fight || this.hint || this.assist)
        ? " (" + slots[this.slot(this.target)] + ")"
        : "";
    const clock = Number.isFinite(this.limit)
      ? " · " + Math.ceil(this.limit - this.elapsed) + "s"
      : "";
    return choice + loc + " · On " + names[this.selected] + clock;
  }
  miss(msg) {
    this.a.miss = true;
    this.hint = true;
    this.hp--;
    this.elapsed = 0;
    this.say(msg, 2);
    this.emit("wrongShape");
    this.emit("save");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  use() {
    if (this.failed || this.turning) return;
    if (this.won) {
      this.freestyle = true;
      this.emit("shape" + this.selected);
      this.say("The circle copies your " + names[this.selected] + "!", 1.4);
      return;
    }
    if (!allowed(this.a.moves, this.selected))
      return this.miss(
        this.lead
          ? "Lead with a different shape"
          : "Match the shape, even when the floors turn differently",
      );
    if (this.quick) {
      this.a.notes |= 1 << this.step;
      this.p.spin.notes |= 1 << this.step;
      this.say("♫ Quick step!", 0.65);
    } else this.say("Step saved", 0.65);
    this.a.moves.push(this.selected);
    this.hint = false;
    this.elapsed = 0;
    if (rounds.includes(this.step)) this.hp = 3;
    this.emit("shape" + this.selected);
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.spin.star ||= this.a.star;
      this.emit("save");
      this.emit("circleWin");
      this.emit("win");
      return;
    }
    this.turn = 2.5 * beat;
    this.emit("save");
  }
  update(dt) {
    if (this.failed) return;
    this.t += dt;
    if (this.won) return;
    if (this.turning) {
      this.turn = Math.max(0, this.turn - dt);
      if (!this.turn)
        this.emit(this.lead || this.memory ? "bell" : "shape" + this.target);
      return;
    }
    this.elapsed += dt;
    if (this.elapsed >= this.limit)
      this.miss("Time! Try that step again. Pause for untimed play.");
  }
}
