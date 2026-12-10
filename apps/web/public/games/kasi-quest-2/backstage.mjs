import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";

export const beat = 60 / 118,
  allNotes = (1 << 21) - 1;
const stops = [24, 42, 24, 6, 24, 42, 24, 6];
const titles = [
  "Raise the sun",
  "Return over the rooftops",
  "Raise the moon",
  "Return over the skyline",
  "First curtain",
  "Counterweight",
  "Final curtain",
  "Wings open",
];
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validBackstage(a) {
  return (
    !!a &&
    Object.keys(a).length === 5 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 14 &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= allNotes &&
    (!a.star || a.step === 14)
  );
}
export function mergeBackstage(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  return {
    ...next,
    step: Math.max(old.step, next.step),
    notes: old.notes | next.notes,
    star: old.star || next.star,
    miss: old.miss || next.miss,
  };
}
export const backstageDetail = (a) =>
  [
    a.step === 14
      ? "Wings open · Stage Director"
      : titles[Math.floor(a.step / 2)] +
        (a.step % 2 ? " · Lift pinned" : " · Echo pad"),
    bits(a.notes) + "/21 notes",
    a.notes === allNotes ? "Gold halo" : "",
    a.star ? "★ Clean show" : "",
  ]
    .filter(Boolean)
    .join(" · ");

export class Backstage {
  constructor(p, emit, replay = false) {
    if (p.spin?.moves.length !== 15 || (replay && p.backstage?.step !== 14))
      throw Error("Earn Floor Captain first");
    this.backstage = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.spin.active = false;
    p.backstage ??= fresh();
    p.backstage.active = true;
    this.a = replay ? { ...fresh(), notes: p.backstage.notes } : p.backstage;
    this.t = 0;
    this.clock = 0;
    this.assist = false;
    this.platforms = Array(5);
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 14;
  }
  get leg() {
    return Math.min(6, Math.floor(this.step / 2));
  }
  get fight() {
    return this.leg >= 4 && !this.won;
  }
  get pinned() {
    return this.step % 2 === 1;
  }
  get from() {
    return stops[this.leg];
  }
  get target() {
    return stops[this.leg + 1];
  }
  get dir() {
    return Math.sign(this.target - this.from);
  }
  get mid() {
    return this.from + 9 * this.dir;
  }
  get arrow() {
    return this.dir > 0 ? "→" : "←";
  }
  get title() {
    return titles[Math.floor(this.step / 2)];
  }
  // Each four-beat call starts with a safe wait. Later ties have shorter
  // openings. Missing a call costs no heart and the cue repeats indefinitely.
  get ready() {
    return (
      !this.fight ||
      this.assist ||
      (this.clock / beat) % 4 >= [1, 1.5, 2][this.leg - 4]
    );
  }
  get action() {
    return ["Raise", "Lock", "Raise", "Lock", "Pull", "Pull", "Open"][this.leg];
  }
  get pose() {
    return this.won ? Math.floor(this.t / beat) % 3 : -1;
  }
  get distance() {
    return (this.x - this.from) * this.dir;
  }
  get raised() {
    return this.step >= 6 ? 2 : this.step >= 2 ? 1 : 0;
  }
  get liftY() {
    return this.won
      ? 0
      : this.pinned
        ? 1.15
        : this.live
          ? -2.8 +
            Math.min(1, this.age * 1.9) *
              (3.95 + 0.39 * Math.sin((this.age * Math.PI) / (2 * beat)))
          : -2.8;
  }
  // Coordinates run from the current wing towards the next. The skyline
  // leaves a wider opening than the sun. Pinning folds the far bridge out.
  surface(i) {
    const gap =
      this.won || this.leg === 0
        ? 0
        : this.leg === 3 || this.leg === 6
          ? 2.6
          : 1.55;
    const rise = this.leg === 1 ? 0.62 : this.leg === 3 ? 1.05 : 0;
    const [a, b, y] = [
      [-2.6, 2.55, 0],
      [
        2.55 + gap,
        7.45,
        this.won ? 0 : this.live ? rise - Math.max(0, 4 - this.age * 12) : -4,
      ],
      [7.45, 10.55, this.liftY],
      [
        10.55 + (!this.won && this.leg >= 2 ? 1.65 : 0),
        15.45,
        this.won
          ? 0
          : this.pinned
            ? 0.55 - Math.max(0, 4 - this.pinAge * 10)
            : -4,
      ],
      [15.45, 20.6, 0],
    ][i];
    const x = this.from + a * this.dir,
      z = this.from + b * this.dir;
    return { l: Math.min(x, z), r: Math.max(x, z), y };
  }
  // The pink hems travel across the boards. Drawing and contact share the
  // same position. Assistance parks them below the deck, retaining the jumps.
  get hems() {
    if (!this.fight || !this.live || this.assist) return [];
    const phase = (this.clock * Math.PI) / (2 * beat);
    return [
      this.leg !== 4 ? 5.7 + 0.48 * Math.sin(phase) : null,
      this.pinned && this.leg !== 5 ? 13.65 + 0.54 * Math.cos(phase) : null,
    ]
      .filter((x) => x !== null)
      .map((d) => ({ x: this.from + d * this.dir, y: d < 9 ? 0 : 0.55 }));
  }
  get coins() {
    return [5.6, 9, 13.9].map((d, i) => ({
      x: this.from + d * this.dir,
      y:
        i === 1
          ? 2.3
          : i === 0
            ? this.leg === 0
              ? 1.05
              : 2.25
            : this.leg < 2
              ? 1.6
              : 2.4,
      bit: 1 << (this.leg * 3 + i),
    }));
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.reset();
    this.releaseDirection = false;
  }
  reset() {
    this.x = this.won ? this.target : this.pinned ? this.mid : this.from;
    this.y = this.pinned ? 1.15 : 0;
    this.face = this.won ? 1 : this.dir;
    this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.pulseAge =
      this.until =
        0;
    this.live = this.pinned;
    this.age = this.pinAge = this.pinned ? 1 : 0;
    this.on = this.extra = true;
    this.floor = -1;
    this.releaseDirection = true;
    this.msg = "";
  }
  say(msg, d = 1.65) {
    this.msg = msg;
    this.until = this.t + d;
  }
  jump() {
    if (this.failed) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (!this.failed && !this.won) {
      this.reset();
      this.say(this.pinned ? "Back on the lift" : "Back on ECHO");
    }
  }
  miss(msg) {
    this.a.miss = true;
    this.hp--;
    this.reset();
    this.say(msg, 2.2);
    this.emit("wrongShape");
    this.emit("save");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  context() {
    if (this.won) return "Bow";
    if (!this.on) return "Hint";
    if (!this.live && Math.abs(this.distance) <= 1.65) return "Echo";
    if (this.live && !this.pinned && Math.abs(this.distance - 9) <= 1.6)
      return "Pin";
    if (this.pinned && Math.abs(this.distance - 18) <= 1.65)
      return this.ready ? this.action : "Wait";
    return "Hint";
  }
  objective() {
    if (this.won) return "Both wings open · Tap Bow for the crew";
    const c = this.context();
    if (c === "Wait")
      return "Wait for GOLD · Then tap " + this.action + " or E";
    if (this.fight && c === this.action) return "GOLD! Tap " + c + " or E";
    if (c !== "Hint")
      return c === "Echo"
        ? "Tap Echo or E to power the lift " + this.arrow
        : c === "Pin"
          ? "Tap Pin or E to hold the lift and extend the bridge"
          : "Tap " + c + " or E · " + this.title;
    if (!this.live) return "Return to ECHO " + (this.x < this.from ? "→" : "←");
    if (!this.pinned && this.distance > 10.5)
      return "Go back and pin the lift " + (this.dir > 0 ? "←" : "→");
    const hazard = this.hems.some((h) => (h.x - this.x) * this.dir > 0);
    if (!this.pinned && this.distance > 5.8 && this.distance < 7.5 && this.on)
      return this.arrow + " Jump onto the lift · Pin at the top";
    const tip = hazard
      ? "Jump the pink hem"
      : this.pinned && this.leg < 2
        ? "Cross the bridge"
        : this.pinned
          ? "Jump from the lift"
          : this.distance < 4 && this.leg
            ? "Jump the gap"
            : "Jump onto the lift";
    return (
      this.arrow +
      " " +
      tip +
      " · " +
      (this.pinned ? this.action : "Pin") +
      " ahead"
    );
  }
  use() {
    if (this.failed) return;
    const c = this.context();
    if (this.won) {
      this.pulseAge = 0.34;
      this.emit("circleWin");
      return;
    }
    if (c === "Wait") {
      this.emit("shape0");
      return;
    }
    if (c === "Hint") return this.say(this.objective(), 0.7);
    if (c === "Echo") {
      this.live = true;
      this.age = 0;
      this.until = 0;
      this.emit("shape0");
      return;
    }
    this.a.step++;
    this.hp = 3;
    this.pulseAge = 0.34;
    if (this.pinned) {
      this.pinAge = 0;
      this.y = 1.15;
      this.floor = 2;
      this.lastL = this.surface(2).l;
      this.say("Lift saved · Follow the gold lights " + this.arrow);
    } else {
      this.reset();
      this.say(
        this.won ? "The hall is open!" : this.title + " " + this.arrow,
        2.4,
      );
    }
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.backstage.star ||= this.a.star;
    }
    this.emit(this.won ? "circleWin" : this.pinned ? "shape1" : "bell");
    this.emit("save");
    if (this.won) this.emit("win");
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt;
    this.pulseAge = Math.max(0, this.pulseAge - dt);
    if (this.live) this.age += dt;
    if (this.pinned) this.pinAge += dt;
    if (
      !moveRunner.call(
        this,
        dt,
        dir,
        Math.min(this.from, this.target) - 2.6,
        Math.max(this.from, this.target) + 2.3,
      )
    )
      return this.miss(
        this.live
          ? "Jump from the edge · Jump again in the air"
          : "Tap Echo before crossing",
      );
    if (
      this.hems.some(
        (h) => Math.abs(h.x - this.x) < 0.54 && this.y < h.y + 0.84,
      )
    )
      return this.miss("Jump the pink hem · Pause for assistance");
    if (!this.live) return;
    for (const { x, y, bit } of this.coins) {
      if (
        !(this.a.notes & bit) &&
        Math.abs(x - this.x) < 1.12 &&
        Math.abs(y - this.y - 1) < 1.65
      ) {
        this.a.notes |= bit;
        this.p.backstage.notes |= bit;
        this.emit("alexCoin");
        this.emit("save");
      }
    }
  }
}
