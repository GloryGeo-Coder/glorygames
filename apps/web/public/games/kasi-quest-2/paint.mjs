import { bits, total } from "./streets.mjs";
export const names = ["Sun", "Star", "Wave"],
  order = [2, 0, 1],
  stencil = [1, 2, 0],
  pads = [95, 100, 105],
  heights = [1.4, 2.65, 1.85],
  pots = [1.65, 3.1, 5.35];
export const paintNotes = pots.flatMap((h, i) =>
  [
    [3, 1],
    [7, 2.45],
    [12, 2.95],
    [17, 1],
    [24, h + 1],
  ].map(([x, y]) => [30 * i + x, y]),
);
export const freshPaint = () => ({
  active: true,
  tins: 0,
  raised: 0,
  locked: 0,
  notes: 0,
  hinted: false,
  patch: false,
  star: false,
});
export function validPaint(a) {
  const n = (x, m) => Number.isInteger(x) && x >= 0 && x <= m;
  return (
    !!a &&
    Object.keys(a).length === 8 &&
    ["active", "hinted", "patch", "star"].every(
      (k) => typeof a[k] === "boolean",
    ) &&
    ["tins", "raised", "locked"].every((k) => n(a[k], 3)) &&
    n(a.notes, 32767) &&
    (!a.raised || a.tins === 3) &&
    (!a.locked || a.raised === 3) &&
    (!a.patch || a.locked === 3) &&
    (!a.star || a.patch)
  );
}
export function mergePaint(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    tins: Math.max(a.tins, b.tins),
    raised: Math.max(a.raised, b.raised),
    locked: Math.max(a.locked, b.locked),
    notes: a.notes | b.notes,
    hinted: a.hinted || b.hinted,
    patch: a.patch || b.patch,
    star: a.star || b.star,
  };
}
export const paintDetail = (a) =>
  (a.patch
    ? "Mural patch earned"
    : a.tins < 3
      ? "Paint tins " + a.tins + "/3"
      : a.raised < 3
        ? "Panels " + a.raised + "/3"
        : a.locked < 3
          ? "Stencil Spinner " + a.locked + "/3"
          : "Walk through the arch") +
  " · " +
  bits(a.notes) +
  "/15 notes" +
  (a.star ? " · ★ Mural reader" : "") +
  (a.notes === 32767 ? " · Gold halo" : "");
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
export class Paint {
  constructor(p, emit, replay = false) {
    if (p.alex?.alley?.round !== 3) throw Error("Open the roof hatch first");
    if (replay && !p.alex.paint?.patch)
      throw Error("Finish the mural before replay");
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    this.alex = this.paint = true;
    p.alex.active = true;
    if (p.alex.voices) p.alex.voices.active = false;
    p.alex.alley.active = false;
    p.roof.active = p.market.active = p.encore.active = false;
    if (p.alex.quiet) p.alex.quiet.active = false;
    p.alex.paint ??= freshPaint();
    p.alex.paint.active = true;
    this.a = replay
      ? { ...freshPaint(), notes: p.alex.paint.notes }
      : p.alex.paint;
    this.t = this.clock = this.until = 0;
    this.assist = false;
    this.platforms = [];
    pots.forEach((h, i) => {
      const x = i * 30;
      this.platforms.push(
        [x, x + 10, 0],
        [x + 14 + i * 0.35, x + 30, 0],
        [x + 5.7, x + 8.3, 1.45],
        [x + 10.6, x + 13.4, 1.95, "lift"],
        [x + 22, x + 26, h, i === 2 ? "wall" : "tin"],
      );
      if (i === 1) this.platforms.push([x + 18, x + 20, 1.55, "step"]);
    });
    this.platforms.push(
      [90, 119, 0],
      ...pads.map((x, k) => [x - 1.48, x + 1.48, heights[k], "pad" + k]),
    );
    this.spawn();
  }
  get won() {
    return this.a.patch;
  }
  get fight() {
    return this.a.raised === 3 && this.a.locked < 3;
  }
  get power() {
    return total(this.p) >= 30 ? 4.6 : 3.4;
  }
  get wall() {
    return (
      this.a.tins === 2 &&
      !this.on &&
      Math.abs(this.x - 81.7) < 0.43 &&
      this.y > 0 &&
      this.y < pots[2]
    );
  }
  get period() {
    return 7.4 - this.a.locked * 0.85;
  }
  get phase() {
    return this.clock % this.period;
  }
  get open() {
    return this.fight && this.phase >= 2;
  }
  get target() {
    return this.fight ? stencil[this.a.locked] : order[this.a.raised];
  }
  get sweep() {
    return !this.fight || this.phase < 0.55 || this.phase > 2
      ? -50
      : 100 +
          (this.a.locked === 1 ? -1 : 1) *
            (9 - ((this.phase - 0.55) * 18) / 1.45);
  }
  get pad() {
    return this.on && this.floor >= 0
      ? pads.findIndex((_, k) => this.platforms[this.floor][3] === "pad" + k)
      : -1;
  }
  surface(n) {
    let [l, r, y, type] = this.platforms[n];
    if (type === "lift") {
      const i = Math.floor(l / 30),
        d = (0.35 + i * 0.36) * Math.sin(this.clock * 1.6);
      l += d;
      r += d;
      y += 0.36 * Math.cos(this.clock * 1.8);
    }
    return { l, r, y, type };
  }
  roller(i) {
    return 18.25 + i * 30 + 1.45 * Math.sin(this.clock * (1.75 + i * 0.35));
  }
  say(msg, d = 1.35) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = total(this.p) >= 120 ? 4 : 3;
    this.failed = false;
    this.reset();
  }
  reset() {
    this.x =
      this.a.tins < 3
        ? 30 * this.a.tins + 1.5
        : this.a.locked === 3
          ? 109
          : 100;
    this.y =
      this.vx =
      this.vy =
      this.safe =
      this.kick =
      this.cool =
      this.stun =
      this.clock =
      this.pulseAge =
      this.coyote =
      this.buffer =
      this.dashTime =
        0;
    if (this.a.tins === 3 && this.a.locked < 3) this.y = heights[1];
    this.face = 1;
    this.floor = -1;
    this.on = this.extra = true;
    this.spent = false;
  }
  damage(msg, fall = false) {
    if (this.safe && !fall) return;
    if (fall) this.reset();
    this.safe = 1.6;
    this.say(msg);
    this.emit("hit");
    if (--this.hp <= 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  jump() {
    if (this.wall && !this.kick) {
      this.vy = 12.6;
      this.vx = -5.4;
      this.kick = 0.32;
      this.buffer = this.coyote = 0;
      this.extra = true;
      this.emit("spring");
      this.say("Hold right and jump again!");
      return;
    }
    if (this.on || this.coyote > 0) this.buffer = 0.15;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    } else this.buffer = 0.12;
  }
  dash() {
    if (this.spent || this.dashTime) return;
    this.spent = true;
    this.dashTime = 0.18;
    this.emit("dash");
  }
  hint() {
    if (this.a.tins !== 3 || this.a.raised === 3) return;
    this.a.hinted = true;
    this.emit("save");
    this.until = 0;
  }
  context() {
    if (this.won) return "Jam";
    if (this.a.tins < 3)
      return this.x > 30 * this.a.tins + 21 ? "Take" : "Pulse";
    if (this.a.raised < 3) return "Raise";
    return this.fight ? (this.open ? "Lock" : "Wait") : "Exit";
  }
  use() {
    const a = this.a,
      i = a.tins;
    if (this.won) return this.emit("duet");
    if (i < 3) {
      if (this.context() === "Take") {
        if (
          !this.on ||
          Math.abs(this.x - 30 * i - 24) > 1.65 ||
          Math.abs(this.y - pots[i]) > 0.05
        )
          return this.say(
            i === 2
              ? "Kick up the striped wall to the tin"
              : "Land beside the tin first",
          );
        a.tins++;
        this.emit("reply" + i);
        this.reset();
        this.emit("save");
        this.say(
          a.tins === 3
            ? "Read the mural from left to right"
            : "Paint saved! Find the next tin",
        );
        return;
      }
      if (this.cool) return;
      this.cool = total(this.p) >= 75 ? 0.8 : 1.3;
      this.pulseAge = 0.34;
      this.emit("pulse");
      if (Math.hypot(this.x - this.roller(i), this.y) < this.power) {
        this.stun = 4;
        this.say("Roller stopped · Cross now");
      }
      return;
    }
    if (a.locked === 3) return this.say("Walk through the open arch →");
    if (this.fight && !this.open)
      return this.say("Wait for the stencil window", 0.7);
    if (this.pad < 0) return this.say("Land on a labelled platform first");
    if (this.pad !== this.target) {
      if (this.fight) this.damage("Match the shape inside the wheel");
      else this.say("Check the next picture from the left");
      return;
    }
    this.emit("reply" + this.target);
    if (this.fight) {
      a.locked++;
      this.say(
        a.locked === 3
          ? "Arch open! Run right →"
          : "Layer locked! Stay above the roller",
        0.7,
      );
    } else {
      a.raised++;
      this.say(
        a.raised === 3
          ? "Stencil Spinner! Stay on a platform"
          : "Panel raised · Read the next picture",
        0.8,
      );
    }
    this.clock = 0;
    this.emit("save");
  }
  objective() {
    const a = this.a,
      i = a.tins;
    if (this.won) return "The yard is open! Jam or pause to replay.";
    if (this.wall && !this.kick) return "Wall Kick · Jump against the stripes";
    if (this.t < this.until) return this.msg;
    if (i < 3) {
      const x = this.x - i * 30;
      if (x < 10) return "Find the paint tin → Jump twice or ride the scaffold";
      if (x < 16) return "Cross to the right · Dash with X or Dash";
      if (x < 21) return "Jump the roller or use Pulse nearby";
      if (i === 2 && this.y < 5)
        return "Hold right · Jump against the wall and jump again";
      return "Land by the tin · E or Take";
    }
    if (a.raised < 3)
      return a.hinted
        ? "Raise " +
            names[this.target] +
            " · Stand on its pad and press E or Raise"
        : "Read the mural left to right · Raise picture " +
            (a.raised + 1) +
            " from its pad";
    if (a.locked === 3) return "Walk right through the painted arch →";
    return this.open
      ? "Lock the matching pad · " +
          names[this.target] +
          " · " +
          Math.ceil((this.period - this.phase) / (this.assist ? 0.62 : 1)) +
          "s"
      : (a.locked === 1
          ? "Roller from the left →"
          : "← Roller from the right") + " Stay on a platform";
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt * (this.assist ? 0.62 : 1);
    for (const k of ["safe", "kick", "cool", "pulseAge", "stun"])
      this[k] = Math.max(0, this[k] - dt);
    const a = this.a,
      i = a.tins,
      base = i * 30;
    if (this.floor >= 0) {
      const s = this.surface(this.floor);
      this.x += s.l - this.lastL;
      this.y = s.y;
    }
    this.coyote = this.on ? 0.11 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 10;
      this.on = false;
      this.buffer = this.coyote = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    if (dir) this.face = dir;
    if (this.dashTime) {
      this.dashTime = Math.max(0, this.dashTime - dt);
      this.vx = this.face * 14;
      this.vy = Math.max(0, this.vy);
    } else if (!this.kick)
      this.vx += clamp(dir * 6 - this.vx, -46 * dt, 46 * dt);
    this.x = clamp(
      this.x + this.vx * dt,
      base + 0.25,
      i < 3 ? base + 27 : i === 3 && a.locked < 3 ? 108 : 118,
    );
    if (i === 2 && this.x > 81.7 && this.x < 86.3 && this.y < 5.32) {
      this.x = this.x < 84 ? 81.7 : 86.3;
      this.vx = 0;
    }
    const prev = this.y;
    this.vy -= 23 * dt;
    if (this.wall && dir > 0) this.vy = Math.max(-1.25, this.vy);
    this.y += this.vy * dt;
    this.floor = -1;
    this.on = false;
    for (let n = 0; n < this.platforms.length; n++) {
      const s = this.surface(n);
      if (
        this.vy > 0 ||
        prev < s.y - 0.055 ||
        this.y > s.y ||
        this.x < s.l - 0.14 ||
        this.x > s.r + 0.14
      )
        continue;
      this.floor = n;
      this.lastL = s.l;
      this.y = s.y;
      this.vy = 0;
      this.on = this.extra = true;
      if (!this.dashTime) this.spent = false;
    }
    if (this.y < -2.6)
      return this.damage("Try the moving scaffold or jump twice", true);
    paintNotes.forEach(([x, y], n) => {
      if (
        !(a.notes & (1 << n)) &&
        Math.hypot(this.x - x, this.y + 0.85 - y) < 1
      ) {
        a.notes |= 1 << n;
        this.p.alex.paint.notes |= 1 << n;
        this.emit("alexCoin");
        this.emit("save");
        if (a.notes === 32767) this.say("Gold halo! All 15 notes collected");
      }
    });
    if (
      i < 3 &&
      !this.stun &&
      Math.abs(this.x - this.roller(i)) < 0.74 &&
      this.y < 1.13
    )
      this.damage("Jump or Pulse before the roller reaches you");
    if (this.fight && Math.abs(this.x - this.sweep) < 0.78 && this.y < 1.12)
      this.damage("Stay on a pad while the roller passes");
    if (
      !this.failed &&
      !this.won &&
      a.locked === 3 &&
      this.x >= 114 &&
      this.on
    ) {
      a.patch = this.p.alex.paint.patch = true;
      if (!a.hinted) a.star = this.p.alex.paint.star = true;
      this.emit("save");
      this.emit("duet");
      this.emit("win");
    }
  }
}
