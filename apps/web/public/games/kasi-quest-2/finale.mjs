import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";
export const flags = [28, 64, 110],
  centre = 121,
  beams = [43, 86],
  hurdles = [
    [6, false],
    [13, true],
    [36, true],
    [72, false],
    [79, true],
  ];
export const decks = [
  [0, 19, 0],
  [22, 49, 0],
  [57, 91, 0],
  [104, 131, 0],
  [51.3, 54.7, 1, 0.62],
  [93.3, 96.7, 1, 0.56],
  [98.25, 101.75, 1.65, -0.56],
];
export const notes = [
  [3, 1],
  [6, 2.85],
  [13, 0.6],
  [20.6, 2.85],
  [28, 1],
  [36, 0.6],
  [44, 1],
  [53, 2],
  [64, 1],
  [72, 2.85],
  [79, 0.6],
  [95, 2],
  [100, 2.65],
  [110, 1],
  [121, 1],
];
export const patterns = [
  ["Jump", "Left", "Slide"],
  ["Right", "Slide", "Left", "Jump"],
  ["Jump", "Right", "Slide", "Left", "Jump"],
];
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validFinale(a) {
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
export function mergeFinale(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    step: Math.max(a.step, b.step),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    star: a.star || b.star,
  };
}
export function finaleDetail(a) {
  return (
    (a.step === 6
      ? "Mamelodi Lightkeeper"
      : a.step < 3
        ? "Reach banner " + (a.step + 1)
        : "Floodlight Giant · Bank " + (a.step - 2)) +
    " · " +
    Math.min(a.step, 3) +
    "/3 banners · " +
    bits(a.notes) +
    "/15 notes" +
    (a.notes === 32767 ? " · Gold halo" : "") +
    (a.star ? " · ★ Clean run" : "")
  );
}
export class Finale {
  constructor(p, emit, replay = false) {
    if (
      p.extra?.step !== 6 ||
      p.relay?.step !== 6 ||
      (replay && p.finale?.step !== 6)
    )
      throw Error("Earn Gate Maestro first");
    this.finale = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.extra.active = false;
    p.finale ??= fresh();
    p.finale.active = true;
    this.a = replay ? { ...fresh(), notes: p.finale.notes } : p.finale;
    this.platforms = decks;
    this.t = 0;
    this.assist = false;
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
  get sequence() {
    return patterns[this.step - 3] || [];
  }
  get attack() {
    return this.engaged ? this.sequence[this.cursor] || "Light" : null;
  }
  get limit() {
    return this.attack === "Light" ? 3.6 : [2.6, 2.2, 1.9][this.step - 3];
  }
  get rate() {
    return this.assist ? 0.62 : 1;
  }
  get ready() {
    return (
      !this.won &&
      this.on &&
      !this.sliding &&
      Math.abs(this.x - (flags[this.step] ?? centre)) < 1.46
    );
  }
  get safe() {
    switch (this.attack) {
      case "Left":
        return this.x <= centre - 1.7;
      case "Right":
        return this.x >= centre + 1.7;
      case "Jump":
        return this.y > 0.72;
      case "Slide":
        return this.sliding;
      case "Light":
        return this.ready;
      default:
        return false;
    }
  }
  surface(i) {
    const [l, r, y, m = 0] = decks[i],
      dx = m * Math.sin(this.clock * (i === 4 ? 1.55 : 2.05));
    return { l: l + dx, r: r + dx, y };
  }
  gate(i) {
    if (this.step > i + 1 || (this.step === i + 1 && this.crossed))
      return "clear";
    const u = this.clock % (i ? 3.4 : 4.2);
    return u < 1.6 ? "stop" : u < (i ? 2.85 : 3.65) ? "go" : "wait";
  }
  say(msg, d = 1.7) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.place();
  }
  place() {
    this.x = [1, 30, 66, 112, centre, centre, centre][this.step];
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
      this.until =
        0;
    this.face = 1;
    this.on = this.extra = true;
    this.floor = -1;
    this.crossed =
      this.engaged =
      this.evaded =
      this.warned =
      this.releaseDirection =
        false;
  }
  hurt(msg) {
    this.a.miss = true;
    this.place();
    this.say(msg, 2.2);
    this.releaseDirection = true;
    this.emit("railHit");
    this.emit("hit");
    this.emit("save");
    if (--this.hp === 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  context() {
    return this.won
      ? "Cheer"
      : this.engaged
        ? this.attack === "Light"
          ? "Light"
          : "Hint"
        : this.ready
          ? this.fight
            ? "Start"
            : "Raise"
          : "Hint";
  }
  objective() {
    if (this.won) return "Mamelodi shines! · Lightkeeper earned";
    if (this.engaged) {
      const a = this.attack,
        time = (this.remaining / this.rate).toFixed(1) + "s",
        now = this.remaining / this.rate <= 0.7;
      if (a === "Light")
        return (
          (this.ready ? "Tap Light or E" : "Back to the gold circle") +
          " · " +
          time
        );
      if (a === "Left" || a === "Right")
        return (
          (this.safe
            ? "Hold the lit side"
            : a === "Left"
              ? "← Run left into green"
              : "Run right into green →") +
          " · " +
          time
        );
      return this.evaded
        ? "Clear!"
        : a + (now ? " NOW!" : " when the bar turns green") + " · " + time;
    }
    if (this.ready)
      return this.fight
        ? "Start the next light bank · Start or E"
        : "Keep running through the flag →";
    if (this.fight)
      return this.x > centre
        ? "← Return to the gold circle"
        : "Stand on the gold circle to face the Giant →";
    const x = this.x;
    const obstacle = hurdles.find(([v]) => v > x - 0.8 && v < flags[this.step]);
    if (obstacle) {
      const [at, rail] = obstacle;
      if (rail && this.sliding) return "Keep moving under the rail →";
      if (rail)
        return at - x > 3.25
          ? "Low rail ahead · Run closer →"
          : "Slide now · Slide or X →";
      if (!this.on) return "Keep moving over the hurdle →";
      return at - x > 3.65
        ? "Hurdle ahead · Run closer →"
        : "Jump now · ↑ or Space →";
    }
    if (this.step && !this.crossed && x < beams[this.step - 1] - 3)
      return "Approach the stripe → Cross on GO";
    if (this.step && !this.crossed)
      return this.gate(this.step - 1) === "go"
        ? "GO → Cross the light curtain"
        : "Wait behind the stripe for GO";
    if (this.step === 0 && x < 22)
      return !this.on && x > 16
        ? "Hold right · Jump again in the air"
        : x < 16.7
          ? "Gap ahead · Run to the edge →"
          : "Jump now → Hold right";
    if ((this.step === 1 && x < 57) || (this.step === 2 && x < 104))
      return (
        "Jump via the moving lift" +
        (this.step === 2 ? "s" : "") +
        " · Double jump for reach"
      );
    return "Run through the flag to save →";
  }
  jump() {
    if (this.failed || this.sliding) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.failed || !this.on || this.sliding) return;
    this.slideTime = 0.51;
    this.buffer = 0;
    this.emit("rail");
  }
  beginCue() {
    this.until = 0;
    this.remaining = this.limit;
    this.evaded = this.warned = false;
    this.emit(this.attack === "Light" ? "bell" : "giant" + this.attack);
  }
  use() {
    if (this.failed) return;
    if (this.won) return this.emit("duet");
    if (this.engaged && this.attack !== "Light")
      return this.say(
        this.attack === "Left" || this.attack === "Right"
          ? "Stay on green until the next move"
          : "Use the movement button when NOW appears",
      );
    if (!this.ready) return this.say(this.objective());
    if (!this.fight || this.attack === "Light") return this.advance();
    if (this.engaged) return;
    this.engaged = true;
    this.vx = this.buffer = 0;
    this.cursor = this.until = 0;
    this.beginCue();
  }
  advance() {
    this.a.step++;
    this.hp = 3;
    this.engaged = this.crossed = false;
    this.cursor = this.remaining = 0;
    this.flash = 0.62;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.finale.star ||= this.a.star;
    }
    this.say(
      this.won
        ? "Mamelodi Lightkeeper!"
        : this.step === 3
          ? "All banners up! Find the Giant →"
          : this.fight
            ? "Bank lit! Start the next round."
            : "Banner " + this.step + " up! Keep running →",
    );
    this.emit("save");
    this.emit(this.won ? "duet" : "bell");
    if (this.won) this.emit("win");
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    const time = dt * this.rate;
    this.clock += time;
    this.flash = Math.max(0, this.flash - dt);
    const low = this.sliding;
    if (low) {
      this.vx = this.engaged ? 0 : this.face * 9;
      this.vy = 0;
    }
    const alive = moveRunner.call(
      this,
      dt,
      low ? (this.engaged ? 0 : this.face) : dir,
      this.engaged ? centre - 5.2 : [0, 27, 63, 109, 116, 116, 116][this.step],
      this.engaged ? centre + 4.9 : 128,
    );
    this.slideTime = Math.max(0, this.slideTime - dt);
    if (!alive)
      return this.hurt(
        "Missed the landing. Jump near the edge and tap again in the air.",
      );
    for (const [x, rail] of hurdles)
      if (Math.abs(this.x - x) < 0.75 && (rail ? !low : this.y < 0.88))
        return this.hurt(
          rail ? "Slide just before the rail." : "Jump over the hurdle.",
        );
    if (
      (this.step === 1 || this.step === 2) &&
      !this.crossed &&
      this.x >= beams[this.step - 1]
    ) {
      if (this.gate(this.step - 1) !== "go")
        return this.hurt("Wait for GO before the stripe.");
      this.crossed = true;
      this.emit("bell");
    }
    notes.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(x - this.x) < 1.26 &&
        Math.abs(y - this.y - (low ? 0.55 : 1)) < 1.48
      ) {
        this.a.notes |= 1 << i;
        this.p.finale.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
    // Touching the pole banks the checkpoint even during a jump or slide.
    // The next step targets a different pole, so backtracking cannot bank twice.
    if (this.step < flags.length && this.x >= flags[this.step] - 0.4)
      this.advance();
    if (!this.engaged) return;
    this.remaining -= time;
    // Match the visible dodge window to real jump and slide durations, even in assist mode.
    if (this.remaining <= 0.7 * this.rate) {
      if (!this.warned) {
        this.warned = true;
        this.emit("wave");
      }
      if ((this.attack === "Jump" || this.attack === "Slide") && this.safe)
        this.evaded = true;
    }
    if (this.remaining > 0) return;
    if (this.attack === "Light")
      return this.hurt(
        "Return to the centre and tap Light before time runs out.",
      );
    if (
      !(this.attack === "Jump" || this.attack === "Slide"
        ? this.evaded
        : this.safe)
    )
      return this.hurt(
        this.attack === "Jump" || this.attack === "Slide"
          ? this.attack + " when the bar turns green."
          : "Stay on the marked side until the beam passes.",
      );
    this.cursor++;
    this.flash = 0.28;
    this.beginCue();
  }
}
