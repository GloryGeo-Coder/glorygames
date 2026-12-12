import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";

// Each step is the next task. A single cursor keeps the gates, lights and Slide unlock in order.
export const steps = [
  "Learn Slide",
  "West shutter",
  "West light bank",
  "East shutter",
  "East light bank",
  "Roller Gate I",
  "Roller Gate II",
  "Stop switch",
  "Pitch tunnel open",
];
const starts = [1, 12, 31, 47.5, 59, 76.5, 89, 101, 108];
export const gates = [
  { step: 0, x: 9 },
  { step: 1, x: 28 },
  { step: 3, x: 56 },
  { step: 5, x: 86 },
  { step: 6, x: 98 },
];
export const cases = [null, 20, null, 50.2, null, 79.2, 92.1];
export const lamps = [
  [45, 1.55],
  [74, 2.1],
];
export const notes = [
  [3, 1.6],
  [9, 0.58],
  [17, 1],
  [24, 1],
  [28, 0.58],
  [37.5, 2.7],
  [45, 2.55],
  [50.2, 2.88],
  [56, 0.58],
  [65.5, 2.8],
  [74, 3.1],
  [86, 0.58],
  [92.1, 2.88],
  [98, 0.58],
  [104, 1],
];
export const ramp = (x) => Math.max(0, 1 - x / 6);
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validStands(a) {
  return (
    !!a &&
    Object.keys(a).length === 5 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 8 &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= 32767 &&
    (!a.star || a.step === 8)
  );
}
export function mergeStands(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    step: Math.max(a.step, b.step),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    star: a.star || b.star,
  };
}
export const standsDetail = (a) =>
  steps[a.step] +
  (a.step ? " · Slide" : "") +
  (a.step === 8 ? " · Tunnel Keeper" : "") +
  " · " +
  bits(a.notes) +
  "/15 notes" +
  (a.star ? " · ★ Clean run" : "") +
  (a.notes === 32767 ? " · Gold halo" : "");
export class Stands {
  constructor(p, emit, replay = false) {
    if (!p.mamelodi?.desk || (replay && p.stands?.step !== 8))
      throw Error("Light the stand in Before Kickoff first");
    this.stands = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.mamelodi.active = false;
    p.stands ??= fresh();
    p.stands.active = true;
    this.a = replay ? { ...fresh(), notes: p.stands.notes } : p.stands;
    this.platforms = [
      [0, 36, 0],
      [39, 64, 0],
      [67, 118, 0],
      [43, 47, 1.55],
      [72, 76, 2.1],
    ];
    this.assist = false;
    this.t = this.clock = 0;
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 8;
  }
  get fight() {
    return this.step >= 5 && !this.won;
  }
  get gate() {
    return gates.find((q) => q.step === this.step);
  }
  get bank() {
    return this.step === 2 ? lamps[0] : this.step === 4 ? lamps[1] : null;
  }
  get ready() {
    return (
      this.bank &&
      this.on &&
      Math.abs(this.x - this.bank[0]) < 1.8 &&
      Math.abs(this.y - this.bank[1]) < 0.12
    );
  }
  get kitX() {
    const x = cases[this.step];
    return x == null
      ? null
      : x + 0.24 * Math.sin(this.clock * (this.fight ? 3 : 2));
  }
  get exposed() {
    return this.step === 7 && this.clock % 3.2 < 2.1;
  }
  get sliding() {
    return this.slideTime > 0;
  }
  surface(i) {
    const [l, r, h] = this.platforms[i];
    return { l, r, y: i ? h : ramp(this.x) };
  }
  say(msg, d = 1.8) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.place();
  }
  place() {
    this.x = starts[this.step];
    this.y = ramp(this.x);
    this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.kick =
      this.pulseAge =
      this.stun =
      this.slideTime =
        0;
    this.face = 1;
    this.on = this.extra = true;
    this.releaseDirection = false;
    this.floor = -1;
    this.committed = false;
    this.clock = 0;
  }
  advance() {
    if (this.won) return;
    this.a.step++;
    this.clock = 0;
    this.committed = false;
    this.hp = 3;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.stands.star ||= this.a.star;
    }
    this.emit("save");
    this.emit(this.won ? "duet" : "bell");
    if (this.won) this.emit("win");
  }
  hurt(msg) {
    this.a.miss = true;
    this.emit("railHit");
    this.emit("hit");
    this.emit("save");
    this.place();
    this.say(msg, 2.3);
    if (--this.hp <= 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  // The green arrow promises a complete crossing. Latch the clearance once the
  // player commits from the painted approach, even at the last frame of green.
  shutter(q) {
    if (q.step < this.step) return { height: 4.25, open: false };
    if (q.step > this.step) return { height: 0.08, open: false };
    if (!q.step || this.committed) return { height: 1.79, open: true };
    const period = [0, 4, 0, 3.65, 0, 3.3, 2.95][q.step],
      u = this.clock % period;
    // The second drum makes a short partial lift before its narrower full opening.
    if (q.step === 6 && u < 1.18)
      return {
        height: 0.08 + 0.91 * Math.sin((Math.PI * u) / 1.18) ** 2,
        open: false,
      };
    const lift = Math.max(
      0,
      Math.min(
        1,
        (u - (q.step === 6 ? 1.18 : q.step === 5 ? 0.83 : 0.4)) / 0.46,
        (period - 0.32 - u) / 0.46,
      ),
    );
    return { height: 0.08 + 1.72 * lift, open: lift > 0.94 };
  }
  jump() {
    if (this.sliding) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (!this.on || this.sliding || this.failed) return;
    const q = this.gate,
      d = q ? q.x - this.x : Infinity;
    if (q && d >= 1 && d <= 4.651) {
      if (!this.shutter(q).open) {
        this.say("Wait for the arrow, then tap Slide.", 1);
        return;
      }
      this.committed = true;
      this.face = 1;
      this.slideTime = (d + 2.04) / 9;
    } else this.slideTime = 0.49;
    this.buffer = 0;
    this.releaseDirection = false;
    this.emit("rail");
  }
  context() {
    return this.won
      ? "Cheer"
      : this.ready
        ? "Power"
        : this.gate
          ? "Hint"
          : this.bank
            ? "Lamp"
            : "Hint";
  }
  use() {
    if (this.won) return this.emit("duet");
    if (this.ready) {
      this.say(
        this.step === 2
          ? "West lights on!"
          : "Both banks lit. Find Roller Gate.",
      );
      this.advance();
      return;
    }
    this.say(
      this.gate
        ? "Stand on the gold mat. Slide when the arrow appears."
        : this.bank
          ? "Jump onto the raised switch, then press Power."
          : "Stand on the green pad when its cover opens.",
    );
  }
  objective() {
    if (this.won) return "Tunnel open · The band can reach the pitch!";
    if (this.gate) {
      if (this.kitX !== null && this.x < this.kitX + 0.85)
        return "Jump the rolling kit case → Land before the shutter";
      const d = this.gate.x - this.x;
      if (this.committed) return "Stay low!";
      if (d > 4.651)
        return this.step === 0
          ? "Run right to the gold mat →"
          : this.fight
            ? "Roller Gate · Reach the next gold mat →"
            : "Follow the gold arrows →";
      return this.shutter(this.gate).open
        ? "→ Slide now! Tap Slide or press X"
        : this.step === 6
          ? "Ignore the short lift. Wait for the arrow."
          : "Wait on the mat for the arrow";
    }
    if (this.bank)
      return this.ready
        ? "Press Power to light the " +
            (this.step === 2 ? "west" : "east") +
            " stand"
        : this.x < this.bank[0] - 6
          ? "Jump the gap → Tap Jump again for extra reach"
          : "Jump onto the raised light switch →";
    return this.exposed
      ? "Step on the open stop pad →"
      : "Stand on the stop pad and wait for green →";
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt * (this.assist ? 0.58 : 1);
    const q = this.gate,
      bank = this.bank,
      sliding = this.sliding;
    if (sliding) {
      this.vx = this.face * 9;
      this.vy = 0;
    }
    const limit = bank
      ? bank[0] + 2
      : q && !this.committed
        ? q.x - 1.12
        : this.step === 7
          ? 106.75
          : 117;
    const left = [0, 10.4, 29.4, 46, 57.4, 75, 87.4, 99.4, 99.4][this.step];
    if (!moveRunner.call(this, dt, sliding ? this.face : dir, left, limit))
      return this.hurt("Jump from the edge. Tap Jump twice for reach.");
    if (this.x < 6 && this.on) this.y = ramp(this.x);
    if (
      this.kitX !== null &&
      Math.abs(this.x - this.kitX) < 0.74 &&
      this.y < 0.86
    )
      return this.hurt("Jump over the rolling case. Slide only at the mat.");
    if (q && !this.committed && this.x >= limit - 0.001) {
      if (q.step && (!this.on || sliding))
        return this.hurt("Land on the mat first. Slide on the arrow.");
      this.vx = 0;
      this.slideTime = 0;
    }
    this.slideTime = Math.max(0, this.slideTime - dt);
    notes.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(x - this.x) < 0.85 &&
        Math.abs(y - this.y - (sliding ? 0.55 : 1)) < 1.45
      ) {
        this.a.notes |= 1 << i;
        this.p.stands.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
    if (this.committed && this.x > q.x + 1.55) {
      this.say(
        !q.step
          ? "Slide learned!"
          : q.step === 6
            ? "Both shutters clear!"
            : "Shutter clear!",
      );
      this.advance();
    }
    if (this.exposed && this.on && Math.abs(this.x - 106) < 1.24) {
      this.vx = 0;
      this.advance();
    }
  }
}
