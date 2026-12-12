import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";
export const booths = [
    [24, 1.5],
    [54, 1.8],
    [86, 2],
  ],
  gates = [13, 41, 74],
  obstacles = [
    [6, false],
    [33, true],
    [47, false],
    [62, false],
    [68, true],
    [80, true],
    [93, false],
  ],
  notes = [
    [3, 1],
    [6, 2.8],
    [15, 1],
    [24, 2.5],
    [33, 0.7],
    [43, 1],
    [47, 2.8],
    [54, 2.8],
    [62, 2.8],
    [68, 0.7],
    [76, 1],
    [80, 0.7],
    [86, 3],
    [93, 2.8],
    [101, 1],
  ];
export const calls = [
    ["Jump", "Stamp", "Slide"],
    ["Slide", "Jump", "Slide", "Stamp"],
    ["Stamp", "Jump", "Slide", "Jump", "Stamp"],
  ],
  names = ["Gold", "Blue", "Pink"];
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validExtra(a) {
  return (
    !!a &&
    Object.keys(a).length === 5 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 6 &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= 32767 &&
    (!a.star || a.step === 6)
  );
}
export function mergeExtra(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    step: Math.max(a.step, b.step),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    star: a.star || b.star,
  };
}
export function extraDetail(a) {
  return (
    (a.step === 6
      ? "Gate Maestro"
      : a.step < 3
        ? names[a.step] + " ticket booth"
        : "Turnstile Trio · Round " + (a.step - 2)) +
    " · " +
    Math.min(3, a.step) +
    "/3 tickets · " +
    bits(a.notes) +
    "/15 notes" +
    (a.notes === 32767 ? " · Gold halo" : "") +
    (a.star ? " · ★ Clean run" : "")
  );
}
const beat = 60 / 116;
export class Extra {
  constructor(p, emit, replay = false) {
    if (
      p.relay?.step !== 6 ||
      p.stands?.step !== 8 ||
      (replay && p.extra?.step !== 6)
    )
      throw Error("Earn Stand Conductor first");
    this.extraTime = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.relay.active = false;
    p.extra ??= fresh();
    p.extra.active = true;
    this.a = replay ? { ...fresh(), notes: p.extra.notes } : p.extra;
    this.t = 0;
    this.assist = false;
    this.platforms = [
      [0, 111, 0],
      ...booths.map(([x, y]) => [x - 2, x + 2, y]),
    ];
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 6;
  }
  get fight() {
    return this.step >= 3 && !this.won;
  }
  get sliding() {
    return this.slideTime > 0;
  }
  get limit() {
    return [12, 11, 10][this.step - 3] * beat;
  }
  get sequence() {
    return calls[this.step - 3] || [];
  }
  get ready() {
    if (!this.on || this.sliding || this.won) return false;
    const [x, y] = booths[this.step] || [101, 0];
    return Math.abs(this.x - x) < 1.55 && Math.abs(this.y - y) < 0.1;
  }
  surface(i) {
    const [l, r, y] = this.platforms[i];
    return { l, r, y };
  }
  say(msg, d = 1.5) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.place();
  }
  place() {
    this.x = [1, 27, 57, 89, 101, 101, 101][this.step];
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.kick =
      this.stun =
      this.pulseAge =
      this.slideTime =
      this.clock =
      this.cursor =
      this.remaining =
      this.flash =
        0;
    this.face = 1;
    this.on = this.extra = true;
    this.floor = -1;
    this.crossed = this.performing = false;
    this.releaseDirection = false;
    this.until = 0;
  }
  hurt(msg) {
    this.a.miss = true;
    this.place();
    this.say(msg, 2);
    this.emit("railHit");
    this.emit("hit");
    this.emit("save");
    if (--this.hp === 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  // A closing bar cannot hit a runner who already entered on GO.
  gate(i) {
    if (i < this.step || (i === this.step && this.crossed)) return "clear";
    const period = 8 - i,
      phase = (this.clock / beat + i * 2) % period;
    return phase < 2 ? "stop" : phase < period - 1 ? "go" : "closing";
  }
  context() {
    return this.won
      ? "Cheer"
      : this.performing
        ? "Stamp"
        : this.ready
          ? this.fight
            ? "Start"
            : "Punch"
          : "Hint";
  }
  objective() {
    if (this.won) return "Gate Maestro · All three gates are open!";
    if (this.performing)
      return (
        (this.cursor
          ? Math.ceil(this.remaining / (this.assist ? 0.58 : 1)) + "s · "
          : "Copy → ") + this.sequence.slice(this.cursor).join(" → ")
      );
    if (this.ready)
      return this.fight
        ? "Start the Trio call · Tap Start or E"
        : "Punch your ticket · Tap Punch or E";
    if (this.fight && this.x > 94) return "Stand on the gold circle → Start";
    const end = this.fight ? 101 : booths[this.step][0],
      o = obstacles.find(([x]) => x > this.x - 0.75 && x < end);
    if (!this.fight && !this.crossed && (!o || o[0] > gates[this.step]))
      return this.gate(this.step) === "go"
        ? "GO → Run through the turnstile"
        : "Wait behind the stripe for GO";
    if (o)
      return o[1]
        ? "Slide under the low rail · X"
        : "Jump over the ticket cases";
    return "Jump up to the " + names[this.step] + " booth → Punch";
  }
  jump() {
    if (this.failed) return;
    if (this.performing) return this.answer("Jump");
    if (this.sliding) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.failed) return;
    if (this.performing) return this.answer("Slide");
    if (!this.on || this.sliding) return;
    this.slideTime = 0.51;
    this.buffer = 0;
    this.emit("rail");
  }
  use() {
    if (this.failed) return;
    if (this.won) return this.emit("duet");
    if (this.performing) return this.answer("Stamp");
    if (!this.ready) return this.say(this.objective());
    if (!this.fight) return this.advance();
    this.performing = true;
    this.x = 101;
    this.vx = this.vy = this.buffer = 0;
    this.cursor = this.remaining = 0;
    this.until = 0;
    this.emit("bell");
  }
  answer(key) {
    if (key !== this.sequence[this.cursor])
      return this.hurt("Wrong move. Start this call again.");
    if (!this.cursor) this.remaining = this.limit;
    this.cursor++;
    this.flash = 0.34;
    this.emit("trio" + ["Jump", "Slide", "Stamp"].indexOf(key));
    if (this.cursor === this.sequence.length) this.advance();
  }
  advance() {
    this.a.step++;
    this.hp = 3;
    this.crossed = this.performing = false;
    this.cursor = this.remaining = this.flash = 0;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.extra.star ||= this.a.star;
    }
    this.say(
      this.step < 3
        ? "Ticket saved! Next booth →"
        : this.step === 3
          ? "Three tickets! Meet the Trio →"
          : this.won
            ? "The crowd is through!"
            : "Gate open! Press Start for the next call.",
    );
    this.emit("save");
    this.emit(this.won ? "duet" : "bell");
    if (this.won) this.emit("win");
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    const time = dt * (this.assist ? 0.58 : 1);
    this.clock += time;
    this.flash = Math.max(0, this.flash - dt);
    if (this.performing) {
      if (this.cursor && (this.remaining -= time) <= 0)
        this.hurt("Time up. Read the call before your first move.");
      return;
    }
    const low = this.sliding;
    if (low) {
      this.vx = this.face * 9;
      this.vy = 0;
    }
    moveRunner.call(
      this,
      dt,
      low ? this.face : dir,
      [0, 23, 53, 85, 97, 97, 97][this.step],
      [25.75, 55.75, 87.75, 104, 104, 104, 110][this.step],
    );
    this.slideTime = Math.max(0, this.slideTime - dt);
    for (const [x, rail] of obstacles)
      if (Math.abs(x - this.x) < 0.75 && (rail ? !low : this.y < 0.88))
        return this.hurt(
          rail ? "Slide just before the rail." : "Jump over the cases.",
        );
    if (this.step < 3 && !this.crossed && this.x >= gates[this.step]) {
      if (this.gate(this.step) !== "go")
        return this.hurt("Wait for GO before crossing the stripe.");
      this.crossed = true;
      this.emit("bell");
    }
    notes.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(x - this.x) < 1.1 &&
        Math.abs(y - this.y - (low ? 0.55 : 1)) < 1.4
      ) {
        this.a.notes |= 1 << i;
        this.p.extra.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
  }
}
