import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";
export const pads = [3, 17, 31, 45],
  beat = 60 / 115;
export const notes = pads
  .slice(0, 3)
  .flatMap((x, i) =>
    [0, 4, 7, 10, 13].map((dx, j) => [
      x + dx,
      i && j === 2 ? 2.5 : i && (j === 1 || j === 3) ? 1.65 : 1,
    ]),
  );
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validHold(a) {
  return (
    !!a &&
    Object.keys(a).length === 5 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 5 &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= 32767 &&
    (!a.star || a.step === 5)
  );
}
export function mergeHold(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  return {
    active: next.active,
    step: Math.max(old.step, next.step),
    notes: old.notes | next.notes,
    miss: old.miss || next.miss,
    star: old.star || next.star,
  };
}
export const holdDetail = (a) =>
  [
    a.step === 5
      ? "Echo Keeper · Echo Hold earned"
      : a.step < 2
        ? "Bridge lesson " + (a.step + 1)
        : "Twin Deck · Round " + (a.step - 1) + " of 3",
    bits(a.notes) + "/15 notes",
    a.notes === 32767 ? "Gold halo" : "",
    a.star ? "★ Clean crossing" : "",
  ]
    .filter(Boolean)
    .join(" · ");
export class Hold {
  constructor(p, emit, replay = false) {
    if (p.circle?.step !== 4 || (replay && p.hold?.step !== 5))
      throw Error("Earn Circle Leader first");
    this.holdStage = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.circle.active = false;
    p.hold ??= fresh();
    p.hold.active = true;
    this.a = replay ? { ...fresh(), notes: p.hold.notes } : p.hold;
    this.t = 0;
    this.assist = false;
    this.platforms = Array(10);
    this.spawn();
    if (!this.step)
      this.say("Your copy holds ECHO. Run right and tap Link on gold.", 5);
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
  get lane() {
    return Math.min(2, this.step);
  }
  get dir() {
    return this.step === 3 ? -1 : 1;
  }
  get from() {
    return this.won ? 45 : pads[this.lane + (this.dir < 0 ? 1 : 0)];
  }
  get target() {
    return this.from + 14 * this.dir;
  }
  get live() {
    return this.left > 0;
  }
  get pad() {
    return this.on ? pads.findIndex((x) => Math.abs(x - this.x) <= 1.43) : -1;
  }
  get waves() {
    return this.step === 4 ? [38, 41.55] : this.fight ? [38] : [];
  }
  get arrow() {
    return this.dir > 0 ? "→" : "←";
  }
  get pose() {
    return this.won
      ? Math.floor(this.t / beat / 2) % 3
      : this.live && pads[this.pad] === this.from
        ? 0
        : -1;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.releaseDirection = false;
    this.reset();
  }
  reset() {
    this.x = this.from;
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.pulseAge =
      this.left =
      this.duration =
      this.elapsed =
      this.until =
        0;
    this.floor = -1;
    this.face = this.dir;
    this.on = this.extra = true;
    this.msg = "";
  }
  say(msg, d = 1.55) {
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
  // The two heads count independently. The first deck on the route drops first.
  drop(side) {
    if (!this.fight) return Infinity;
    const first = side === (this.dir > 0 ? 0 : 1);
    if (!first && this.step < 4) return Infinity;
    return (first ? (this.step === 4 ? 2 : 2.5) : 3.75) * beat - this.elapsed;
  }
  surface(n) {
    if (n < 4) return { l: pads[n] - 3, r: pads[n] + 3, y: 0 };
    const lane = Math.floor((n - 4) / 2),
      side = n % 2,
      x = pads[lane] + 3 + 4 * side;
    const gap = lane === 1 ? 1.25 : 0;
    let y = -4;
    if (this.won || lane < this.lane) y = 0;
    else if (lane === this.lane && this.live)
      y = Math.max(
        -4,
        Math.min(0, -4 + this.elapsed * 12, this.drop(side) * 7),
      );
    return { l: x + (side ? gap : 0), r: x + 4 - (side ? 0 : gap), y };
  }
  context() {
    return this.won
      ? "Dance"
      : pads[this.pad] === this.from
        ? "Echo"
        : this.live && pads[this.pad] === this.target
          ? "Link"
          : "Hint";
  }
  objective() {
    if (this.won) return "Echo Keeper · Pause to replay or return to 4.1";
    if (!this.live)
      return pads[this.pad] === this.from
        ? "Tap Echo or E to leave your copy " + this.arrow
        : "Stand on the glowing ECHO pad " + (this.x < this.from ? "→" : "←");
    if (pads[this.pad] === this.target) return "Both pads lit! Tap Link or E";
    const hint =
      this.step === 0
        ? "Run to LINK"
        : this.step === 1
          ? "Jump over the centre gap"
          : this.step === 4
            ? "Jump again above the first wave"
            : "Jump over the pink sound wave";
    return (
      this.arrow +
      " " +
      hint +
      " · " +
      (this.left * (this.assist ? 2 : 1)).toFixed(1) +
      "s"
    );
  }
  dash() {
    if (!this.failed && !this.won) {
      this.reset();
      this.releaseDirection = true;
      this.say("Back on the pad · Echo to try again");
    }
  }
  miss(msg) {
    this.a.miss = true;
    this.hp--;
    this.reset();
    this.releaseDirection = true;
    this.say(msg, 2.3);
    this.emit("wrongShape");
    this.emit("save");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  use() {
    if (this.failed) return;
    if (this.won) {
      this.pulseAge = 0.34;
      this.emit("shape2");
      return;
    }
    if (pads[this.pad] === this.from) {
      this.duration = this.left = [10, 9, 8, 7, 6][this.step];
      this.elapsed = 0;
      this.until = 0;
      this.emit("shape0");
      return;
    }
    if (!this.live || pads[this.pad] !== this.target)
      return this.say(this.objective());
    this.a.step++;
    this.hp = 3;
    this.reset();
    this.releaseDirection = true;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.hold.star ||= this.a.star;
      this.emit("circleWin");
    } else {
      this.emit("bell");
      this.say(
        [
          "",
          "Now jump the gap",
          "Twin Deck! Watch the striped deck",
          "Reverse! Leave your echo here and go left",
          "Last link! Both decks drop",
        ][this.step],
        2.3,
      );
    }
    this.emit("save");
    if (this.won) this.emit("win");
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.pulseAge = Math.max(0, this.pulseAge - dt);
    if (this.live) {
      const d = dt / (this.assist ? 2 : 1),
        before = this.left;
      this.elapsed += d;
      this.left = Math.max(0, this.duration - this.elapsed);
      if (!this.live)
        return this.miss("Echo faded · Try again or pause for more time");
      if (Math.ceil(before) !== Math.ceil(this.left) && this.left < 3)
        this.emit("shape1");
    }
    const min = this.won ? 0 : pads[this.lane] - 3,
      max = this.won ? 47.6 : min + 19.6;
    if (!moveRunner.call(this, dt, dir, min, max))
      return this.miss("Jump near the edge · Tap jump again in the air");
    if (
      this.fight &&
      this.live &&
      this.y < 0.89 &&
      this.waves.some((x) => Math.abs(this.x - x) < 0.63)
    )
      return this.miss(
        this.step === 4
          ? "Jump again above the first wave"
          : "Jump just before the pink wave",
      );
    notes.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(x - this.x) < 1.1 &&
        Math.abs(y - this.y - 1) < 1.18
      ) {
        this.a.notes |= 1 << i;
        this.p.hold.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
  }
}
