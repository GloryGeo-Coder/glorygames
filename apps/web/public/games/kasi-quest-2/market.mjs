// Both the cloth mesh and the one-way landing surface use the same moving edge.
export const carts = [-6, -1, 4],
  roofs = [-4, 1, 6],
  heights = [1.25, 2.4, 3.55],
  half = 1.83;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (x) => x * x * (3 - 2 * x);
export class Market {
  constructor(p, emit) {
    if (!p.encore?.pin) throw Error("Collect the Orlando relay pin first");
    this.p = p;
    this.emit = emit;
    this.market = true;
    this.canDash = true;
    this.t = 0;
    this.assist = false;
    this.replay = false;
    this.m = p.market ??= { parked: 0, locks: 0, clean: false, active: true };
    p.encore.active = false;
    this.m.active = true;
    this.msg = "";
    this.until = 0;
    this.rolling = -1;
    this.attempt = this.m.locks;
    this.climbing = this.attempt > 0;
    this.continuous = false;
    this.spawn();
  }
  get round() {
    return this.replay ? this.attempt : this.m.locks;
  }
  get won() {
    return this.round === 3;
  }
  get fight() {
    return this.climbing && !this.won;
  }
  get span() {
    return [4.3, 3.6, 3.05][this.round] ?? 4;
  }
  get phase() {
    return this.clock % (this.span + 2);
  }
  get open() {
    return this.fight && this.phase >= 0.34 && this.phase < this.span;
  }
  get closing() {
    return this.open && this.span - this.phase < 1.12;
  }
  say(m, d = 2.5) {
    this.msg = m;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.reset();
  }
  reset() {
    this.clock = 0;
    this.on = true;
    this.coyote = 0.1;
    this.face = 1;
    this.spent = false;
    this.vx = this.vy = this.buffer = this.stun = this.dashing = 0;
    this.floor = this.round - 1;
    this.x = this.round
      ? roofs[this.floor]
      : this.climbing
        ? -7.05
        : this.m.parked === 3
          ? 6
          : carts[this.m.parked];
    this.y = this.round ? heights[this.floor] : 0;
  }
  fraction(i) {
    return this.rolling === i
      ? ease(clamp((this.t - this.rollAt) / 1.12, 0, 1))
      : Number(this.m.parked > i);
  }
  cart(i) {
    return carts[i] + 2 * this.fraction(i);
  }
  extension(i) {
    if (!this.climbing) return 0;
    if (i < this.round) return 1;
    if (i !== this.round) return 0;
    return ease(
      clamp(
        Math.min(this.phase / 0.34, (this.span + 0.46 - this.phase) / 0.46),
        0,
        1,
      ),
    );
  }
  surface(i) {
    const right = this.cart(i) + half;
    return {
      left: right - 2 * half * this.extension(i),
      right,
      y: 1.1 + (heights[i] - 1.1) * this.fraction(i),
    };
  }
  begin(replay = false) {
    this.replay = replay;
    this.attempt = 0;
    this.climbing = true;
    this.continuous = true;
    this.spawn();
    this.emit("warn");
    this.say("Follow the claw. Release each catch.", 0.85);
  }
  miss() {
    this.hp--;
    this.continuous = this.round === 0;
    this.emit("hit");
    this.reset();
    this.say(
      "Wait for the cloth to open. Land and use the catch before it folds.",
    );
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  context() {
    if (!this.on || this.rolling >= 0) return "";
    const near = (x) => Math.abs(this.x - x) < 1.28;
    if (this.won) {
      if (this.floor === 2 && near(6)) return "To alley";
      if (this.floor === -1 && near(-7)) return "To roof";
      if (this.floor === -1 && near(-4)) return "Race again";
    }
    if (!this.climbing) {
      if (this.m.parked < 3 && near(carts[this.m.parked]) && this.floor === -1)
        return "Roll stall";
      if (this.m.parked === 3 && (near(6) || near(-7))) return "Call Crab";
    }
    if (this.fight && this.floor === this.round && near(roofs[this.round]))
      return "Release " + (this.round + 1);
    return "";
  }
  use() {
    const a = this.context();
    if (!a) return;
    if (a === "Roll stall") {
      this.rolling = this.m.parked++;
      this.rollAt = this.t;
      this.emit("roll");
      this.emit("save");
      return;
    }
    if (a === "Call Crab" || a === "Race again")
      return this.begin(a === "Race again");
    if (a === "To alley" || a === "To roof") {
      this.reset();
      if (a === "To alley") {
        this.x = -7;
        this.y = 0;
        this.floor = -1;
      }
      this.emit("note");
      this.say("Market shortcut · Both ends connected");
      return;
    }
    const n = this.round + 1;
    if (this.replay) this.attempt = n;
    else this.m.locks = n;
    this.clock = 0;
    this.emit("catch" + n);
    if (n === 3) {
      this.m.clean ||= this.continuous;
      this.replay = false;
      this.emit("save");
      this.emit("win");
    } else {
      this.emit("save");
      this.say("Catch released! This awning stays open.", 1.35);
    }
  }
  objective() {
    if (this.rolling >= 0) return "Rolling into shade · Watch the awning rise";
    if (this.won)
      return this.floor === 2
        ? "Shortcut to the alley at the right end"
        : "Shortcut at the left arch · Replay at stall 1";
    if (!this.climbing) {
      if (this.m.parked === 3)
        return "Call Canopy Crab at the right cart or far left";
      const x = carts[this.m.parked];
      return Math.abs(this.x - x) < 1.28
        ? "Roll the stall into shade"
        : (this.x < x ? "→ " : "← ") +
            "Find stall " +
            (this.m.parked + 1) +
            " on the street";
    }
    if (this.floor === this.round)
      return this.closing
        ? "Folding! Release the catch now"
        : "Use Release at the centre of this awning!";
    if (this.x < (this.round ? roofs[this.round - 1] - 1.5 : -8.3))
      return "Move right to your last open awning";
    if (!this.open || this.closing)
      return "Wait for canopy " + (this.round + 1) + " to open fully";
    return (
      (this.round ? "Jump right and Air Dash" : "Jump right") +
      " → Catch " +
      (this.round + 1) +
      " · " +
      Math.ceil(this.span - this.phase) +
      " s"
    );
  }
  update(dt, dir) {
    if (this.failed) return;
    const wasOpen = this.open,
      wasClosing = this.closing;
    this.t += dt;
    this.clock += dt * (this.assist ? 0.58 : 1);
    if (this.rolling >= 0 && this.fraction(this.rolling) >= 1) {
      this.rolling = -1;
      this.emit("note");
    }
    if (!wasOpen && this.open) this.emit("note");
    if (!wasClosing && this.closing) this.emit("warn");
    if (dir && !this.dashing) this.face = dir;
    this.coyote = this.on ? 0.1 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 9.45;
      this.on = false;
      this.buffer = this.coyote = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    const y0 = this.y,
      grounded = this.on && this.floor === -1;
    if (this.dashing > 0) {
      this.vx = this.dashDir * 17;
      this.vy = this.coyote = 0;
      this.dashing = Math.max(0, this.dashing - dt);
    } else {
      this.vx = clamp(this.vx, -5.5, 5.5);
      this.vx += clamp(dir * 5.5 - this.vx, -44 * dt, 44 * dt);
      this.vy -= 22 * dt;
    }
    this.x = clamp(this.x + this.vx * dt, -8.45, 8.15);
    this.y += this.vy * dt;
    this.on = false;
    this.floor = -1;
    let top = 0;
    for (let i = 0; i < 3; i++) {
      if (this.extension(i) < 0.04 || i === this.rolling) continue;
      const { left, right, y } = this.surface(i);
      if (
        this.x >= left &&
        this.x <= right &&
        y0 >= y - 0.015 &&
        this.y <= y &&
        this.vy <= 0 &&
        y > top
      ) {
        top = y;
        this.floor = i;
      }
    }
    if (this.y <= top && this.vy <= 0) {
      if (this.fight && top === 0 && !grounded) return this.miss();
      if (this.vy < -3) this.emit("land");
      this.on = true;
      this.y = top;
      this.spent = false;
      this.dashing = this.vy = 0;
    }
  }
}
