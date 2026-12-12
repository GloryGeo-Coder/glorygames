import { bits } from "./streets.mjs";
export const beat = 60 / 110,
  allNotes = 32767;
export const stops = [2, 18, 37, 56, 77, 98];
export const names = [
  "First current",
  "Flute landing",
  "West perch",
  "East perch",
  "Thermal Ray",
  "Hillside return",
];
export const phrases = [
  [440, 554.37],
  [493.88, 659.25, 554.37],
  [554.37, 659.25, 739.99],
  [659.25, 554.37, 493.88, 440],
  [440, 554.37, 659.25, 880],
  [880, 739.99, 659.25, 554.37, 659.25, 880],
];
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  centres: 0,
  miss: false,
  star: false,
});
const mask = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
export function validValley(a) {
  return (
    !!a &&
    Object.keys(a).length === 6 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    mask(a.step, 5) &&
    mask(a.notes, 2 ** Math.min(15, 3 * (a.step + 1)) - 1) &&
    mask(a.centres, (1 << a.step) - 1) &&
    (!a.star || a.step === 5)
  );
}
export function mergeValley(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  return {
    ...next,
    step: Math.max(old.step, next.step),
    notes: old.notes | next.notes,
    centres: old.centres | next.centres,
    miss: old.miss || next.miss,
    star: old.star || next.star,
  };
}
export const valleyDetail = (a) =>
  [
    a.step === 5
      ? "Glide earned · Hillside open"
      : names[a.step] + " · Flight " + (a.step + 1) + "/5",
    bits(a.notes) + "/15 notes",
    bits(a.centres) + "/5 bullseyes",
    a.star ? "★ Clean flight" : "",
  ]
    .filter(Boolean)
    .join(" · ");
export const half = (i) => [3.55, 3.35, 3, 2.72, 2.49, 2.35][i];
// The moving back, gold landing marks and collision surface use the same coordinates.
export function perch(i, t, steady = false) {
  const f = i === 5 && !steady ? 1 : 0;
  return {
    x: stops[i] + f * 0.68 * Math.sin(t * 1.6),
    y: i + f * 0.24 * Math.sin(t * 2.1),
    r: half(i),
  };
}
export function current(i, clock, assist) {
  if (i < 2 || assist) return { up: true, left: Infinity };
  const down = 4 * beat,
    up = (10 - i) * beat,
    t = clock % (down + up);
  return t < down
    ? { up: false, left: down - t }
    : { up: true, left: up + down - t };
}
export const notes = stops.slice(0, 5).flatMap((x, i) => [
  [x + 3.6, i + 3.16],
  [x + 8, i + 4.94],
  [stops[i + 1] - 3.7, i + 4.1],
]);
export class Valley {
  constructor(p, emit, replay = false) {
    if (p.shower?.step !== 10 || (replay && p.valley?.step !== 5))
      throw Error("Open the drying deck first");
    this.valley = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.shower.active = false;
    p.valley ??= fresh();
    p.valley.active = true;
    this.a = replay
      ? { ...fresh(), notes: p.valley.notes, centres: p.valley.centres }
      : p.valley;
    this.t = 0;
    this.assist = false;
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 5;
  }
  get fight() {
    return this.step >= 2 && !this.won;
  }
  get pose() {
    return this.won && this.pulseAge > 0 ? 2 : -1;
  }
  get air() {
    return current(this.step, this.clock, this.assist);
  }
  get target() {
    return this.surface(Math.min(5, this.step + 1));
  }
  surface(i) {
    return perch(i, this.t, this.assist || this.won);
  }
  get near() {
    return Math.abs(this.x - this.target.x) <= this.target.r - 0.23;
  }
  get ready() {
    return this.launched === true && this.lifted;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.reset();
    // Fresh entry and retry have no held controls. Only in-flight resets need the release guard.
    this.releaseDirection = false;
  }
  reset() {
    this.x = stops[this.step];
    this.y = this.step;
    this.face = 1;
    this.vx = this.vy = this.clock = this.pulseAge = this.until = 0;
    this.on = true;
    this.gliding = this.lifted = false;
    this.launched = null;
    this.releaseDirection = true;
    this.msg = "";
  }
  say(msg, d = 2) {
    this.msg = msg;
    this.until = this.t + d;
  }
  jump() {
    if (!this.on || this.failed) return;
    // Commit the fin signal at takeoff. A late colour change never spoils an airborne run.
    this.releaseDirection = false;
    this.launched = this.air.up;
    this.on = false;
    this.vy = 9.4;
    this.emit("jump");
  }
  dash() {
    if (!this.failed) {
      this.reset();
      this.say("Back at your last landing");
    }
  }
  context() {
    return this.won ? "Flute" : "Hint";
  }
  use() {
    if (this.failed) return;
    this.pulseAge = 0.34;
    this.emit("flute");
    this.say(
      this.won
        ? "Follow the bunting to the hillside →"
        : this.on
          ? "Hold right and Jump together. Wait for UP on the perches."
          : "Keep Jump held through the stream. Release both controls over gold.",
      3,
    );
  }
  objective() {
    if (this.won)
      return this.x >= 111
        ? "Hillside reached · Play the flute!"
        : "Glide earned · Follow the hillside path →";
    if (this.on) {
      const a = this.air,
        left = Number.isFinite(a.left) ? " · " + a.left.toFixed(1) + "s" : "";
      return a.up ? "UP → Hold right + Jump" + left : "WAIT · Fins down" + left;
    }
    if (!this.launched) return "Downwind! Reset and launch on UP";
    if (this.ready && this.near) return "RELEASE BOTH · Land on gold";
    if (this.x > this.target.x + this.target.r)
      return "← Steer back towards gold";
    if (!this.gliding) return "Hold Jump to unfold the wing";
    return this.lifted
      ? "Glide right → Release over gold"
      : "Hold right + Jump through the arrows";
  }
  miss(msg) {
    this.reset();
    if (this.won) return;
    this.hp--;
    this.a.miss = true;
    this.say(msg, 2.8);
    this.emit("wrongShape");
    this.emit("save");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  land() {
    const centre = Math.abs(this.x - this.target.x) <= 1;
    if (centre) {
      this.a.centres |= 1 << this.step;
      this.p.valley.centres |= this.a.centres;
    }
    this.a.step++;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.valley.star ||= this.a.star;
    }
    this.hp = 3;
    this.reset();
    this.pulseAge = 0.34;
    this.say(
      (centre ? "Bullseye! " : "Saved! ") +
        [
          "",
          "Now find the flute player",
          "Listen! Watch the Ray’s fins",
          "One more perch",
          "Land on the Ray’s back",
          "Hillside open",
        ][this.step],
      2.8,
    );
    this.emit("flute");
    this.emit("save");
    if (this.won) this.emit("win");
  }
  update(dt, dir, holding = false) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt;
    this.pulseAge = Math.max(0, this.pulseAge - dt);
    if (!dir) this.releaseDirection = false;
    if (this.releaseDirection) dir = 0;
    if (dir) this.face = dir;
    const i = this.step,
      x0 = stops[i],
      oldY = this.y;
    this.gliding = !this.on && holding;
    // Brake when folding above a landing. Releasing Jump alone works even on a narrow phone.
    const braking = this.ready && this.near && !holding;
    const speed = (braking ? 0 : dir) * (this.gliding ? 6.85 : 6);
    this.vx += Math.max(-48 * dt, Math.min(48 * dt, speed - this.vx));
    this.x = Math.max(
      x0 - half(i) + 0.15,
      Math.min(this.won ? 115 : this.target.x + 4, this.x + dt * this.vx),
    );
    if (this.on) {
      if (this.won || this.x <= x0 + half(i)) return;
      this.on = false;
      this.launched = this.air.up;
    }
    const d = this.x - x0,
      inAir = d >= 3 && d <= 9.6;
    if (this.gliding && inAir && this.launched) {
      this.lifted = true;
      this.vy = Math.max(-2, Math.min(6, (i + 4.35 - this.y) * 5));
    } else if (this.gliding) {
      this.vy = Math.max(
        this.launched === false && inAir ? -8 : -0.83,
        this.vy - 19 * dt,
      );
    } else this.vy -= 23 * dt;
    this.y += dt * this.vy;
    if (!this.won)
      for (let k = 3 * i; k < 3 * i + 3; k++) {
        const [x, y] = notes[k];
        if (
          !(this.a.notes & (1 << k)) &&
          this.gliding &&
          Math.abs(x - this.x) < 0.77 &&
          Math.abs(y - this.y - 1) < 1.42
        ) {
          this.a.notes |= 1 << k;
          this.p.valley.notes |= this.a.notes;
          this.emit("alexCoin");
          this.emit("save");
        }
      }
    if (this.vy <= 0) {
      if (
        oldY >= i - 0.001 &&
        this.y <= i &&
        (this.won || this.x <= x0 + half(i))
      ) {
        this.y = i;
        this.vy = 0;
        this.on = true;
        this.gliding = this.lifted = false;
        this.launched = null;
        return;
      }
      const p = this.target;
      if (
        !this.won &&
        this.y <= p.y &&
        oldY >= p.y - 0.02 &&
        Math.abs(this.x - p.x) <= p.r
      ) {
        if (this.ready && !holding) return this.land();
        return this.miss(
          this.ready
            ? "Release Jump above the gold pad"
            : "Fly through the rising arrows first",
        );
      }
    }
    if (this.y < i - 3)
      return this.miss(
        this.launched
          ? "Hold right and Jump until the gold pad"
          : "Wait for UP before taking off",
      );
  }
}
