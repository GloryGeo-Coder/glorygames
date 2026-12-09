import { bits, total } from "./streets.mjs";
export const freshAlley = () => ({
  active: true,
  vents: 0,
  round: 0,
  notes: 0,
  shortcut: false,
  kicks: 0,
  star: false,
});
export function validAlley(a) {
  const n = (v, m) => Number.isInteger(v) && v >= 0 && v <= m;
  return (
    !!a &&
    Object.keys(a).length === 7 &&
    n(a.kicks, 5) &&
    typeof a.star === "boolean" &&
    (!a.star || a.round === 3) &&
    typeof a.active === "boolean" &&
    typeof a.shortcut === "boolean" &&
    n(a.vents, 3) &&
    n(a.round, 3) &&
    n(a.notes, 32767) &&
    (!a.round || a.vents === 3) &&
    (!a.shortcut || a.vents >= 2)
  );
}
export function mergeAlley(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    vents: Math.max(a.vents, b.vents),
    round: Math.max(a.round, b.round),
    notes: a.notes | b.notes,
    shortcut: a.shortcut || b.shortcut,
    kicks: Math.max(a.kicks, b.kicks),
    star: a.star || b.star,
  };
}
export const alleyDetail = (a) =>
  (a.round === 3
    ? "Roof hatch open"
    : a.vents < 3
      ? "Vents " + a.vents + "/3"
      : a.round === 2
        ? "Open the roof hatch"
        : "The Bellows " + a.round + "/2") +
  " · " +
  bits(a.notes) +
  "/15 notes" +
  (a.star ? " · ★ Four-kick climb" : "") +
  (a.shortcut ? " · Roof ribbon" : "") +
  (a.notes === 32767 ? " · Gold halo" : "");
export const heights = [5, 5.6, 6.1],
  pads = [102, 112, 107],
  levels = [1.35, 2, 3.35];
export const coins = heights.flatMap((h, i) =>
  [
    [3, 1],
    [7, h - 0.45],
    [10, h + 0.9],
    [17, h + 2],
    [26, 1],
  ].map(([x, y]) => [x + i * 32, y]),
);
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
export class Alley {
  constructor(p, emit, replay = false) {
    if (replay && p.alex?.alley?.round !== 3)
      throw Error("Open the hatch before replay");
    if (!p.alex?.live) throw Error("Play the duet with Zee first");
    this.p = p;
    this.emit = emit;
    this.alex = this.alley = true;
    this.replay = replay;
    p.alex.active = true;
    if (p.alex.voices) p.alex.voices.active = false;
    if (p.alex.quiet) p.alex.quiet.active = false;
    if (p.alex.paint) p.alex.paint.active = false;
    p.alex.alley ??= freshAlley();
    p.alex.alley.active = true;
    p.roof.active = p.market.active = p.encore.active = false;
    this.a = replay
      ? { ...freshAlley(), notes: p.alex.alley.notes }
      : p.alex.alley;
    this.t = this.clock = this.until = 0;
    this.assist = false;
    this.platforms = [];
    heights.forEach((h, i) => {
      const x = i * 32;
      this.platforms.push(
        [x, x + 18, 0],
        [x + 21 + i * 0.45, x + 32, 0],
        [x + 8, x + 12, h, "wall"],
        [x + 4.1, x + 7.25, h - 0.55, "step"],
        [x + 15, x + 19, h + 1, "roof"],
        [x + 22, x + 25, h - 0.2, "roof"],
      );
    });
    this.platforms.push(
      [96, 118, 0],
      ...pads.map((x, k) => [x - 1.5, x + 1.5, levels[k], "pad" + k]),
    );
    this.spawn();
  }
  get won() {
    return this.a.round === 3;
  }
  get fight() {
    return this.a.vents === 3 && !this.won;
  }
  get power() {
    return total(this.p) >= 30 ? 4.6 : 3.4;
  }
  get cycle() {
    return 6.6 - this.a.round * 0.6;
  }
  get phase() {
    return this.clock % this.cycle;
  }
  get open() {
    return this.a.round >= 2 || this.phase >= 2.55;
  }
  get squeeze() {
    return !this.fight || this.open
      ? 0
      : Math.min(1, this.phase / 1.35, (2.55 - this.phase) / 0.8);
  }
  get span() {
    return 10 - 7 * this.squeeze;
  }
  get target() {
    return this.a.round;
  }
  get side() {
    return this.fight && this.y < 5 && Math.abs(this.x - 107) > this.span - 0.6
      ? Math.sign(this.x - 107)
      : 0;
  }
  get wall() {
    if (this.side) return !this.on && this.y > 0;
    return (
      this.a.vents < 3 &&
      !this.on &&
      Math.abs(this.x - (this.a.vents * 32 + 7.7)) < 0.42 &&
      this.y > 0 &&
      this.y < heights[this.a.vents]
    );
  }
  surface(i) {
    const [l, r, y, type] = this.platforms[i];
    return { l, r, y, type };
  }
  say(msg, d = 1.3) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = total(this.p) >= 120 ? 4 : 3;
    this.failed = false;
    this.reset();
  }
  reset() {
    this.dashTime = 0;
    this.spent = false;
    this.x = this.a.vents === 3 ? 107 : this.a.vents * 32 + 1.6;
    this.face = 1;
    this.floor = -1;
    this.on = this.extra = true;
    this.y =
      this.vx =
      this.vy =
      this.kick =
      this.safe =
      this.cool =
      this.pulseAge =
      this.buffer =
      this.clock =
      this.stun =
      this.coyote =
        0;
    this.ride = 0;
    this.kicked = this.over = false;
  }
  dash() {
    if (this.spent || this.ride || this.dashTime) return;
    this.spent = true;
    this.dashTime = 0.18;
    this.vy = Math.max(0, this.vy);
    this.emit("dash");
  }
  jump() {
    if (this.ride) return;
    if (this.wall) {
      this.kicked = true;
      this.a.kicks = Math.min(5, this.a.kicks + 1);
      if (!this.replay) this.emit("save");
      this.vy = 12.6;
      this.vx = -5.4 * (this.side || 1);
      this.kick = 0.32;
      this.extra = true;
      this.buffer = this.coyote = 0;
      this.emit("spring");
      this.say(
        this.fight ? "Kick! Jump again" : "Hold right · Jump again!",
        1.35,
      );
    } else if (this.on || this.coyote > 0) this.buffer = 0.15;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    } else this.buffer = 0.13;
  }
  damage(msg, fall = false) {
    if (this.safe && !fall) return;
    if (fall) this.reset();
    this.safe = 1.6;
    this.emit("hit");
    this.say(msg);
    if (--this.hp <= 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  bot(i) {
    return {
      x: 24 + 32 * i + 1.25 * Math.sin(this.clock * 2),
      y: 0.6 + 0.32 * i * Math.abs(Math.sin(this.clock * 3)),
    };
  }
  context() {
    if (this.ride) return "Riding";
    if (this.over && this.x >= 85 && this.x <= 90 && this.y > 4) return "Ride";
    if (this.won) return "Jam";
    if (this.fight)
      return this.target === 2 ? "Hatch" : this.open ? "Release" : "Wait";
    if (this.replay && this.x < 3 && this.a.vents === 0) return "Stairs";
    return Math.abs(this.x - (32 * this.a.vents + 29)) < 1.6 ? "Vent" : "Pulse";
  }
  use() {
    if (this.ride) return;
    const a = this.a,
      i = a.vents;
    if (this.won) return this.emit("duet");
    if (this.context() === "Stairs") {
      this.a.kicks = 5;
      this.a.vents = 3;
      this.reset();
      this.say("Roof stairs · Rematch");
      return;
    }
    if (this.fight) {
      if (!this.open) return this.say("Wait for the walls to open");
      if (
        !this.on ||
        this.floor < 0 ||
        this.surface(this.floor).type !== "pad" + a.round
      )
        return this.say(
          "Stand on the lit " + ["left", "right", "centre"][a.round] + " pad",
        );
      this.emit("reply" + a.round);
      a.round++;
      if (this.won && a.kicks >= 3 && a.kicks <= 4)
        this.p.alex.alley.star = a.star = true;
      this.clock = 0;
      this.safe = 1.3;
      this.emit("save");
      if (this.won) {
        this.emit("duet");
        this.emit("win");
      } else
        this.say(
          a.round === 2
            ? "Tabs free! Double jump to the centre hatch"
            : "Left tab free! Return to the centre",
        );
      return;
    }
    if (this.context() === "Ride") {
      this.ride = 0.85;
      this.from = [this.x, this.y];
      this.on = false;
      this.vx = this.vy = 0;
      this.safe = 1.7;
      this.emit("spring");
      this.say("Roof express! Open the vent");
      return;
    }
    if (this.context() === "Vent") {
      if (!this.kicked) return this.say("Use the striped wall first");

      a.vents++;
      this.emit("reply" + i);
      this.reset();
      this.emit("save");
      this.say(
        i === 2
          ? "The Bellows! Watch the walls"
          : "Vent open · Checkpoint saved",
      );
      return;
    }
    if (this.cool) return;
    this.cool = total(this.p) >= 75 ? 0.8 : 1.3;
    this.pulseAge = 0.34;
    this.emit("pulse");
    const b = this.bot(i);
    if (Math.hypot(this.x - b.x, this.y + 0.85 - b.y) < this.power) {
      this.stun = 4;
      this.say("Fan asleep · Run past!");
    }
  }
  objective() {
    if (this.won) return "Alex can hear the band! Jam or pause to replay.";
    if (this.wall && !this.kick && !this.fight)
      return "Wall Kick! Press Jump now";
    if (this.t < this.until) return this.msg;
    if (this.fight) {
      if (this.target === 2)
        return "Double jump onto the centre pad · Open Hatch";
      const side = ["left", "right"][this.target];
      return this.open
        ? (this.target === 0 ? "← " : "→ ") +
            "Release on the " +
            side +
            " pad · " +
            Math.ceil(this.cycle - this.phase) +
            "s"
        : "Walls closing! Stay in the centre · Next " + side;
    }
    const d = this.x - this.a.vents * 32;

    if (this.context() === "Stairs")
      return "Stairs skip to the boss · Run right to replay";
    if (d < 8 && this.y < heights[this.a.vents] - 0.65)
      return "Hold right into the striped wall. Jump, then Jump again.";
    if (this.context() === "Ride")
      return "Roof express! Tap Ride or E to skip the fan";
    if (d < 15) return "Jump right along the roofs or take the street →";
    if (d < 24)
      return this.a.vents === 2
        ? "Ride from the far roof for a ribbon →"
        : "Jump the gap · Pulse slows the fan";
    return "Open the brass vent → E or Vent";
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt * (this.assist ? 0.64 : 1);
    for (const k of ["safe", "cool", "pulseAge", "kick", "stun"])
      this[k] = Math.max(0, this[k] - dt);
    if (this.ride) {
      this.ride = Math.max(0, this.ride - dt);
      const u = 1 - this.ride / 0.85;
      this.x = this.from[0] + (93 - this.from[0]) * u;
      this.y = this.from[1] * (1 - u) + 0.55 * Math.sin(Math.PI * u);
      if (!this.ride) {
        this.on = this.extra = true;
        this.say("Roof ribbon! Open the vent");
        this.a.shortcut = this.p.alex.alley.shortcut = true;
        this.emit("save");
      }
      return;
    }
    const i = this.a.vents,
      x = i * 32,
      h = heights[i],
      prev = this.y;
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
    this.x = clamp(this.x + this.vx * dt, x + 0.25, x + (i === 3 ? 21 : 30.6));
    if (this.fight) {
      const limit = this.span - 0.3;
      if (Math.abs(this.x - 107) > limit) {
        if (this.phase < 1.36 && this.squeeze > 0 && this.phase > 0.08)
          this.damage("Move to the centre before the walls close");
        this.x = clamp(this.x, 107 - limit, 107 + limit);
      }
    }
    if (i < 3 && !this.kicked) this.x = Math.min(this.x, x + 7.7);
    if (i < 3 && this.y < h - 0.03 && this.x > x + 7.7 && this.x < x + 12.3) {
      this.x = this.x < x + 10 ? x + 7.7 : x + 12.3;
      this.vx = 0;
    }
    this.vy -= 23 * dt;
    if (this.wall && dir > 0) this.vy = Math.max(this.vy, -1.25);
    this.y += this.vy * dt;
    this.floor = -1;
    this.on = false;
    this.platforms.forEach(([l, r, y, type], n) => {
      if (
        this.vy > 0 ||
        prev < y - 0.055 ||
        this.y > y ||
        this.x < l - 0.14 ||
        this.x > r + 0.14
      )
        return;
      if (!this.dashTime) this.spent = false;
      this.floor = n;
      this.y = y;
      this.vy = 0;
      this.on = this.extra = true;
      if (i === 2 && type === "roof" && l === 86) this.over = true;
    });
    if (this.y < -2.6) return this.damage("Jump twice across the gap", true);
    coins.forEach(([cx, cy], n) => {
      if (
        !(this.a.notes & (1 << n)) &&
        Math.hypot(this.x - cx, this.y + 0.85 - cy) < 1
      ) {
        this.a.notes |= 1 << n;
        if (this.a.notes === 32767)
          this.say("All 15 notes! Gold halo earned", 2);
        this.p.alex.alley.notes |= 1 << n;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
    if (i < 3) {
      const b = this.bot(i);
      if (!this.stun && Math.abs(this.x - b.x) < 0.76 && this.y < b.y + 0.58)
        this.damage("Jump over the fan or Pulse nearby");
    }
  }
}
