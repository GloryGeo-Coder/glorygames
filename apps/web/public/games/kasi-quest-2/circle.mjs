import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";
export const names = ["Triangle", "Circle", "Diamond"],
  marks = ["△", "○", "◇"],
  centres = [7, 28, 52],
  routines = [
    [0, 1],
    [2, 0, 1],
    [1, 0, 2, 1],
    [2, 1, 0, 2, 0],
  ],
  beat = 60 / 112;
export const decks = [
  [0, 13, 0],
  [15, 18, 1, 0.38],
  [20, 34, 0],
  [36, 38.8, 1, 0.5],
  [41, 44, 1.55, -0.55],
  [46, 59, 0],
];
export const notes = [
  [4, 1],
  [7, 2.6],
  [10, 1],
  [13, 1],
  [16.5, 2.1],
  [20.5, 1],
  [25, 1],
  [28, 2.6],
  [31, 1],
  [34, 1],
  [37.4, 2.2],
  [42.5, 2.8],
  [46.5, 1],
  [49, 1],
  [55, 2.6],
];
const fresh = () => ({
  active: true,
  step: 0,
  arrived: false,
  cursor: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validCircle(a) {
  return (
    !!a &&
    Object.keys(a).length === 7 &&
    ["active", "arrived", "miss", "star"].every(
      (k) => typeof a[k] === "boolean",
    ) &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 4 &&
    Number.isInteger(a.cursor) &&
    a.cursor >= 0 &&
    a.cursor < (routines[a.step]?.length ?? 1) &&
    (!a.cursor || a.arrived) &&
    (a.step < 3 || a.arrived) &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= 32767 &&
    (!a.star || a.step === 4)
  );
}
export function mergeCircle(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  const rank = (a) => a.step * 20 + Number(a.arrived) * 10 + a.cursor;
  return {
    ...(rank(old) > rank(next) ? old : next),
    active: next.active,
    notes: old.notes | next.notes,
    miss: old.miss || next.miss,
    star: old.star || next.star,
  };
}
export const circleDetail = (a) =>
  [
    a.step === 4
      ? "Circle Leader · Rehearsal unlocked"
      : (a.step < 2
          ? "Neo · Lesson " + (a.step + 1)
          : "Step Captain · Round " + (a.step - 1)) +
        (a.cursor ? " · " + a.cursor + " steps saved" : ""),
    bits(a.notes) + "/15 notes",
    a.notes === 32767 ? "Gold halo" : "",
    a.star ? "★ Clean routine" : "",
  ]
    .filter(Boolean)
    .join(" · ");
export class Circle {
  constructor(p, emit, replay = false) {
    if (p.finale?.step !== 6 || (replay && p.circle?.step !== 4))
      throw Error("Earn Mamelodi Lightkeeper first");
    this.circle = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.finale.active = false;
    p.circle ??= fresh();
    p.circle.active = true;
    this.a = replay ? { ...fresh(), notes: p.circle.notes } : p.circle;
    this.platforms = decks;
    this.t = 0;
    this.assist = false;
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 4;
  }
  get fight() {
    return this.step >= 2 && !this.won && this.a.arrived;
  }
  get court() {
    return Math.min(2, this.step);
  }
  get centre() {
    return centres[this.court];
  }
  get seq() {
    return routines[this.step] ?? [];
  }
  get pad() {
    const n = Math.round((this.x - this.centre) / 3) + 1;
    return this.on &&
      n >= 0 &&
      n < 3 &&
      Math.abs(this.x - this.centre - (n - 1) * 3) <= 1.12
      ? n
      : -1;
  }
  get showing() {
    return this.demo >= 0;
  }
  get cue() {
    return this.showing
      ? this.seq[Math.min(this.seq.length - 1, Math.floor(this.demo))]
      : -1;
  }
  get holdTime() {
    return this.step === 2 ? 2 * beat : 4 * beat;
  }
  get pose() {
    return this.hold > 0
      ? this.pad
      : this.won
        ? this.pad
        : this.t < this.poseUntil
          ? this.lastPose
          : -1;
  }
  surface(n) {
    const [l, r, y, amp = 0] = decks[n],
      dx = amp * Math.sin(this.t * 1.6 + n);
    return { l: l + dx, r: r + dx, y };
  }
  say(msg, d = 1.45) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.face = 1;
    this.on = this.extra = true;
    this.floor = -1;
    this.x = this.a.arrived
      ? this.centre
      : this.step
        ? centres[this.step - 1]
        : 1;
    this.y =
      this.vx =
      this.vy =
      this.coyote =
      this.buffer =
      this.dashTime =
      this.hold =
      this.poseUntil =
      this.until =
      this.pulseAge =
        0;
    this.demo = -1;
    this.hint = false;
    this.releaseDirection = false;
    if (this.a.arrived && !this.won)
      this.say("Tap Show or press X to watch again");
  }
  jump() {
    if (!this.failed) {
      if (this.on || this.coyote > 0) this.buffer = 0.14;
      else if (this.extra) {
        this.extra = false;
        this.vy = 9.6;
        this.emit("spring");
      }
    }
  }
  play(n) {
    this.emit("shape" + n);
  }
  dash() {
    if (!this.a.arrived || this.won) return this.say(this.objective());
    this.hold = this.poseUntil = 0;
    this.demo = 0;
    this.say(
      this.fight
        ? "Step Captain · Remember the order and the final pause"
        : "Neo · Watch my feet, then copy the shapes",
      1.65,
    );
    this.play(this.cue);
  }
  context() {
    return this.won
      ? "Dance"
      : !this.a.arrived
        ? "Hint"
        : this.showing
          ? "Watch"
          : this.hold
            ? "Hold"
            : this.pad < 0
              ? "Hint"
              : "Step";
  }
  objective() {
    if (this.won) return "Circle Leader · Dance or pause for rehearsal";
    if (!this.a.arrived) {
      if (this.step > 0 && this.x < centres[this.step - 1] + 4)
        return "Dance complete! Follow the notes to the right →";
      if (this.x >= this.centre - 9)
        return this.step === 2 ? "Meet Step Captain →" : "Run right to Neo →";
      if (this.step === 2 && this.x > 35 && this.x < 42)
        return this.on
          ? "Long gap → Jump twice to the higher deck"
          : "Jump again in the air →";
      if (this.on && [1, 5].includes(this.floor))
        return "Jump right to the next ledge →";
      return "Jump across the moving decks → Jump twice for reach";
    }
    if (this.showing) {
      if (this.demo >= this.seq.length)
        return "Freeze on the last shape · Watch the pause";
      return (
        (this.fight ? "Captain" : "Neo") +
        " · " +
        (Math.floor(this.demo) + 1) +
        "/" +
        this.seq.length +
        "   " +
        marks[this.cue] +
        " " +
        names[this.cue]
      );
    }
    if (this.hold)
      return (
        "Stay still! Hold " +
        names[this.pad] +
        " · " +
        (this.holdTime - this.hold).toFixed(1) +
        "s"
      );
    if (this.fight && !this.assist && !this.hint)
      return (
        this.a.cursor +
        1 +
        "/" +
        this.seq.length +
        " · Copy the order · Step or E" +
        (this.a.cursor === this.seq.length - 1
          ? " then freeze"
          : " · Show to replay")
      );
    const n = this.seq[this.a.cursor],
      dir =
        this.pad === n ? "" : this.x < this.centre + (n - 1) * 3 ? " →" : " ←";
    return (
      this.a.cursor +
      1 +
      "/" +
      this.seq.length +
      " · " +
      marks[n] +
      " " +
      names[n] +
      dir +
      (this.pad === n
        ? " · Tap Step or E" +
          (this.fight && this.a.cursor === this.seq.length - 1
            ? ", then freeze"
            : "")
        : " · Stand on the pad")
    );
  }
  miss(msg) {
    this.hint = true;
    this.a.miss = true;
    this.hold = 0;
    this.say(msg);
    this.emit("save");
    this.emit("wrongShape");
  }
  use() {
    if (this.failed || this.hold || this.showing) return;
    if (this.won) {
      this.play(Math.max(0, this.pad));
      return;
    }
    if (!this.a.arrived || this.pad < 0) return this.say(this.objective());
    if (this.pad !== this.seq[this.a.cursor])
      return this.miss(
        "Try " +
          names[this.seq[this.a.cursor]] +
          " · Your earlier steps are safe",
      );
    this.lastPose = this.pad;
    this.poseUntil = this.t + 0.6;
    this.play(this.pad);
    if (this.fight && this.a.cursor === this.seq.length - 1) {
      this.hold = 0.001;
      this.until = 0;
      this.vx = 0;
      return;
    }
    this.accept();
  }
  accept() {
    this.hint = false;
    this.hold = 0;
    this.until = 0;
    if (++this.a.cursor === this.seq.length) {
      this.a.cursor = 0;
      this.a.step++;
      this.a.arrived = this.step >= 3;
      this.hp = 3;
      this.emit("bell");
      if (this.won) {
        this.a.star = !this.a.miss;
        this.p.circle.star ||= this.a.star;
        this.emit("save");
        this.emit("circleWin");
        this.emit("win");
        return;
      }
      if (this.step === 3) this.dash();
      else
        this.say(
          this.step === 1
            ? "First duet! Follow the notes →"
            : "Neo cheers! Find Step Captain →",
          2,
        );
    }
    this.emit("save");
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    const left = this.a.arrived
      ? this.centre - 6
      : this.step
        ? centres[this.step - 1] - 5
        : 0;
    if (!moveRunner.call(this, dt, dir, left, this.centre + 5.4)) {
      const hp = this.hp - 1;
      this.spawn();
      this.hp = hp;
      this.releaseDirection = true;
      this.miss("Jump near the edge, then jump again in the air");
      if (!hp) {
        this.failed = true;
        this.emit("retry");
      }
      return;
    }
    notes.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(this.x - x) < 1.05 &&
        Math.abs(this.y + 1 - y) < 1.03
      ) {
        this.a.notes |= 1 << i;
        this.p.circle.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
    if (this.won) return;
    if (!this.a.arrived && this.x >= this.centre - 4.6 && this.on) {
      this.a.arrived = true;
      this.emit("save");
      this.dash();
    }
    if (this.showing) {
      const old = this.cue;
      this.demo += dt / (beat * (this.assist ? 3 : 2));
      if (
        this.demo >=
        this.seq.length + (this.fight ? (this.step === 2 ? 1 : 2) : 0)
      ) {
        this.demo = -1;
        this.say(
          this.fight
            ? "Pause for slower steps and visible shapes"
            : "Neo · Stand on a shape and tap Step or E",
          2,
        );
      } else if (old !== this.cue) this.play(this.cue);
    }
    if (this.hold) {
      if (this.pad !== this.seq.at(-1) || dir || !this.on)
        return this.miss(
          "Keep your feet still until the count ends. Try the last pose again.",
        );
      this.hold += dt;
      if (this.hold >= this.holdTime) this.accept();
    }
  }
}
