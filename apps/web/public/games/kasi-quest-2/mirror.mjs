import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";

export const beat = 60 / 118,
  allNotes = 0xffffff,
  names = ["Copy the call", "Play it backwards", "Across the mirror"];
// The crew's call stays visible. Each duet changes the transformation, not the controls.
export const calls = [
  [1, 2],
  [2, 3],
  [3, 5],
  [3, 5],
  [5, 3],
  [2, 5],
  [4, 2],
  [2, 4],
  [4, 1],
  [1, 3],
  [3, 5],
  [5, 1],
];
export const padX = (n) => (n - 3) * 3.2;
export const duetOf = (i) => (i < 3 ? 0 : i < 7 ? 1 : 2);
export function answer(i) {
  const [a, b] = calls[i];
  return i < 3 ? [a, b] : i < 7 ? [b, a] : [6 - a, 6 - b];
}
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validMirror(a) {
  if (
    !a ||
    Object.keys(a).length !== 5 ||
    !["active", "miss", "star"].every((k) => typeof a[k] === "boolean") ||
    !Number.isInteger(a.step) ||
    a.step < 0 ||
    a.step > 36 ||
    !Number.isInteger(a.notes) ||
    a.notes < 0 ||
    a.notes > allNotes ||
    (a.star && a.step !== 36)
  )
    return false;
  // A saved echo earns its first note. A second note requires a completed pair.
  for (let i = 0; i < 12; i++) {
    const first = !!(a.notes & (1 << (2 * i))),
      bonus = !!(a.notes & (2 << (2 * i)));
    if (first !== a.step > 3 * i || (bonus && a.step < 3 * i + 3)) return false;
  }
  return true;
}
export function mergeMirror(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  return {
    ...next,
    step: Math.max(old.step, next.step),
    notes: old.notes | next.notes,
    miss: old.miss || next.miss,
    star: old.star || next.star,
  };
}
export const mirrorDetail = (a) =>
  [
    a.step === 36
      ? "Thembisa complete · Harmony Keeper"
      : names[duetOf(Math.floor(a.step / 3))] +
        " · " +
        ["Place Echo", "Land", "Sync"][a.step % 3],
    Math.floor(a.step / 3) + "/12 pairs",
    bits(a.notes) + "/24 notes",
    a.notes === allNotes ? "Gold halo" : "",
    a.star ? "★ Clean show" : "",
  ]
    .filter(Boolean)
    .join(" · ");

export class Mirror {
  constructor(p, emit, replay = false) {
    if (p.backstage?.step !== 14 || (replay && p.mirror?.step !== 36))
      throw Error("Open both wings first");
    this.mirror = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.backstage.active = false;
    p.mirror ??= fresh();
    p.mirror.active = true;
    this.a = replay ? fresh() : p.mirror;
    this.t = this.clock = 0;
    this.assist = false;
    this.platforms = [0];
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 36;
  }
  get pair() {
    return Math.min(11, Math.floor(this.step / 3));
  }
  get duet() {
    return duetOf(this.pair);
  }
  get phase() {
    return this.step % 3;
  }
  get call() {
    return calls[this.pair];
  }
  get source() {
    return answer(this.pair)[0];
  }
  get target() {
    return answer(this.pair)[1];
  }
  get pad() {
    const n = Math.round(this.x / 3.2) + 3;
    return this.on && n >= 1 && n <= 5 && Math.abs(this.x - padX(n)) <= 1.32
      ? n
      : 0;
  }
  get show() {
    return this.duet === 0 || this.hint || this.assist;
  }
  get wanted() {
    return this.phase ? this.target : this.source;
  }
  get rhythm() {
    return Math.floor(this.clock / beat) % 4;
  }
  get gold() {
    return this.assist || this.rhythm === 0;
  }
  get ready() {
    return this.gold || this.rhythm === 1;
  }
  get pose() {
    return this.won ? this.freePose : this.phase === 2 ? this.target % 3 : -1;
  }
  get noteMask() {
    return this.p.mirror.notes | this.a.notes;
  }
  get rule() {
    return ["Copy", "Reverse", "Mirror 1↔5, 2↔4, 3 stays"][this.duet];
  }
  surface() {
    return { l: -8.4, r: 8.4, y: 0 };
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.freePose = 0;
    this.hint = false;
    this.x = padX(
      this.won
        ? 3
        : this.phase === 2
          ? this.target
          : this.phase
            ? this.source
            : this.pair
              ? answer(this.pair - 1)[1]
              : 1,
    );
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.pulseAge =
      this.until =
        0;
    this.on = this.extra = true;
    this.floor = -1;
    this.face = this.target > this.source ? 1 : -1;
    this.msg = "";
    this.releaseDirection = false;
  }
  say(msg, d = 1.7) {
    this.msg = msg;
    this.until = this.t + d;
  }
  jump() {
    if (this.failed || this.phase === 2) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.failed || this.won) return;
    this.hint = true;
    this.say(
      this.phase === 2
        ? "Gold earns an extra note. The cue repeats."
        : "Echo on " + this.source + " · Jump and land on " + this.target,
      3,
    );
    this.emit("shape" + (this.wanted % 3));
  }
  miss(msg) {
    this.a.miss = true;
    this.hp--;
    this.say(msg);
    this.emit("wrongShape");
    this.emit("save");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  context() {
    if (this.won) return "Dance";
    if (this.phase === 2) return this.ready ? "Sync" : "Wait";
    if (this.phase) return "Return";
    return "Echo";
  }
  objective() {
    if (this.won) return "Thembisa · Tap Dance to lead the crew";
    if (this.phase === 2)
      return this.gold
        ? "GOLD! Sync or E · Bonus note"
        : this.ready
          ? "Sync now or wait for gold"
          : "Wait · Tap Sync or E on gold";
    const [a, b] = this.call;
    if (this.show) {
      const arrow = this.x < padX(this.wanted) ? "→" : "←";
      if (!this.phase)
        return this.pad === this.source
          ? "Pad " + this.source + " · Tap Echo or E"
          : arrow + " Place Echo on " + this.source;
      return this.pad === this.target
        ? "Jump in place on " + this.target + " to land"
        : "Echo on " +
            this.source +
            " · Jump and land on " +
            this.target +
            " " +
            arrow;
    }
    return (
      this.rule +
      " · " +
      a +
      " then " +
      b +
      " · " +
      (this.phase ? "Land" : "Echo")
    );
  }
  bank() {
    this.p.mirror.notes |= this.a.notes;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.mirror.star ||= this.a.star;
    }
    this.emit("save");
  }
  use() {
    if (this.failed) return;
    if (this.won) {
      this.freePose = (this.freePose + 1) % 3;
      this.emit("shape" + this.freePose);
      return;
    }
    if (this.phase === 1) {
      this.x = padX(this.source);
      this.y = this.vx = this.vy = this.buffer = this.coyote = 0;
      this.on = this.extra = true;
      this.floor = -1;
      this.releaseDirection = true;
      this.say("Back on your echo · Jump to the other pad");
      return;
    }
    if (this.phase === 0) {
      if (!this.pad) return this.say("Stand on a numbered pad first");
      if (this.pad !== this.source) {
        this.hint = true;
        return this.miss(
          "Try Echo on " + this.source + " · Hint shows both pads",
        );
      }
      this.a.notes |= 1 << (this.pair * 2);
      this.a.step++;
      this.until = 0;
      this.emit("shape" + (this.source % 3));
      this.bank();
      return;
    }
    // Waiting is safe, including when a touch arrives just after the cue.
    if (!this.ready) return this.say("Watch for gold again", 0.55);
    const bonus = this.gold;
    if (bonus) this.a.notes |= 2 << (this.pair * 2);
    const before = this.duet;
    this.a.step++;
    this.hp = 3;
    this.hint = false;
    this.until = 0;
    this.releaseDirection = true;
    this.bank();
    if (this.won) {
      this.emit("circleWin");
      this.emit("win");
      return;
    }
    if (this.duet !== before) {
      this.emit("bell");
      this.say(
        this.duet === 1
          ? "Duet 2 · Last number first, then the first"
          : "Duet 3 · Reflect BOTH numbers across pad 3",
        4,
      );
    } else {
      this.say(
        bonus ? "Gold sync · Bonus note!" : "In step · Catch gold on replay",
        0.85,
      );
      this.emit("shape" + (this.pair % 3));
    }
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt;
    if (this.phase === 2) return;
    const airborne = !this.on;
    moveRunner.call(this, dt, dir, -8.4, 8.1);
    if (this.phase !== 1 || !airborne || !this.on) return;
    // Walking onto a pad does not complete the landing. Intermediate jumps
    // are safe so the widest pairs can be divided into smaller hops.
    if (this.pad !== this.target) {
      this.say(
        this.show
          ? "Jump onto " + this.target
          : "Keep your echo · Try another landing or use Hint",
        1.4,
      );
      return;
    }
    this.a.step++;
    this.x = padX(this.target);
    this.vx = this.vy = this.buffer = 0;
    this.until = 0;
    this.emit("shape" + (this.target % 3));
    this.bank();
  }
}
