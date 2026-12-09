import { freshRoof } from "./progress.mjs";
export const aerialX = 4.6,
  coverRadius = 1.13,
  dialEnds = [1, 3, 6];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export class Broadcast {
  constructor(p, emit) {
    if (p.market?.locks !== 3) throw Error("Finish Canopy Crab first");
    this.p = p;
    this.emit = emit;
    this.roof = true;
    this.canDash = true;
    this.t = 0;
    this.assist = false;
    this.replay = false;
    this.r = p.roof ??= freshRoof();
    p.market.active = false;
    p.encore.active = false;
    this.r.active = true;
    this.msg = "";
    this.until = 0;
    this.spawn();
  }
  get won() {
    return this.r.live;
  }
  get fight() {
    return this.r.linked && this.r.tuned < 6;
  }
  get round() {
    return dialEnds.filter((n) => this.r.tuned >= n).length;
  }
  get side() {
    return this.round === 1 ? 1 : -1;
  }
  get shield() {
    return this.side * aerialX;
  }
  get target() {
    return -this.shield;
  }
  get sheltered() {
    return this.on && Math.abs(this.x - this.shield) <= coverRadius;
  }
  get wait() {
    return 4.8 - this.round * 0.48;
  }
  get duration() {
    return 1.9 - this.round * 0.19;
  }
  get end() {
    return this.wait + this.duration;
  }
  get limit() {
    return this.end + 5.6 - this.round * 0.4;
  }
  get sweeping() {
    return this.fight && this.clock >= this.wait && this.clock < this.end;
  }
  get clear() {
    return this.fight && this.clock >= this.end;
  }
  get beamX() {
    return (
      this.side *
      8 *
      (2 * clamp((this.clock - this.wait) / this.duration, 0, 1) - 1)
    );
  }
  // Each dish has four detents. The two motors advance in opposite local orders.
  angle(i) {
    return (
      (i ? -1 : 1) *
      [-30, 0, 30, 60][(i ? 1 + 3 * this.r.right : this.r.left) % 4]
    );
  }
  aligned(i) {
    return this.r.linked || Math.abs(this.angle(i)) === 60;
  }
  say(msg, d = 2) {
    this.msg = msg;
    this.until = this.t + d;
  }
  save() {
    this.emit("save");
  }
  spawn() {
    this.jam = false;
    this.x = this.fight
      ? this.shield
      : this.r.linked
        ? 0
        : !this.aligned(0)
          ? -aerialX
          : !this.aligned(1)
            ? aerialX
            : 0;
    this.y = this.vx = this.vy = this.dashing = this.buffer = this.stun = 0;
    this.face = this.x > 0 ? -1 : 1;
    this.on = true;
    this.coyote = 0.1;
    this.spent = this.failed = false;
    this.hp = 3;
    this.reset();
  }
  reset() {
    this.clock = 0;
    this.crossed = false;
    this.until = 0;
  }
  hint() {
    if (this.r.linked) return;
    this.r.hinted = true;
    this.save();
  }
  near(x) {
    return this.on && Math.abs(this.x - x) <= 1.26;
  }
  towards(x, text) {
    return (this.x < x ? "→ " : "← ") + text;
  }
  context() {
    if (this.won) {
      if (this.jam)
        return this.near(-aerialX)
          ? "Leave studio"
          : this.near(0)
            ? this.bass
              ? "Stop bass"
              : "Play bass"
            : this.near(aerialX)
              ? this.keys
                ? "Stop keys"
                : "Play keys"
              : "";
      if (this.near(0)) return "Play chorus";
      if (this.near(-aerialX)) return "Rehearse";
      if (this.near(aerialX)) return "Replay";
      return "";
    }
    if (!this.r.linked) {
      if (this.near(-aerialX)) return "Turn left dish";
      if (this.near(aerialX)) return "Turn right dish";
      if (this.near(0)) return "Link beams";
    } else if (!this.fight && this.near(0)) return "Go live";
    else if (this.clear && this.near(this.target))
      return "Tune " + (this.r.tuned + 1);
    return "";
  }
  use() {
    const a = this.context();
    if (!a) return;
    if (a === "Replay") {
      this.replay = true;
      this.r = freshRoof();
      this.spawn();
      this.emit("phrase");
      return;
    }
    if (a === "Leave studio") {
      this.jam = false;
      this.emit("note");
      return;
    }
    if (a.endsWith("bass") || a.endsWith("keys")) {
      const part = a.split(" ")[1];
      this[part] = !this[part];
      this.emit("note");
      return;
    }
    if (a === "Rehearse") {
      this.jam = true;
      this.bass = this.keys = false;
    }
    if (a === "Rehearse" || a === "Play chorus") {
      this.emit(a === "Rehearse" ? "rehearse" : "phrase");
      this.say(
        a === "Rehearse"
          ? "Rehearsal roof · The host joins your keys"
          : "Orlando is singing along!",
      );
      return;
    }
    if (a.startsWith("Turn")) {
      const i = Number(this.x > 0);
      this.r[i ? "right" : "left"]++;
      this.emit(this.aligned(i) ? "catch2" : "note");
      this.save();
      return;
    }
    if (a === "Link beams") {
      if (!this.aligned(0) || !this.aligned(1)) {
        this.say("No signal yet. Aim both beams at the gold diamond.");
        return;
      }
      this.r.linked = true;
      this.r.star ||= !this.r.hinted;
      this.reset();
      this.emit("warn");
      this.save();
      return;
    }
    if (a === "Go live") {
      this.r.live = true;
      if (this.replay) {
        this.p.roof.star ||= this.r.star;
        this.r = this.p.roof;
        this.replay = false;
      }
      this.save();
      this.emit("phrase");
      this.emit("win");
      return;
    }
    const previous = this.round;
    this.r.tuned++;
    this.emit("catch" + (previous + 1));
    if (previous !== this.round) this.reset();
    this.save();
  }
  objective() {
    if (this.won)
      return this.jam
        ? "Exit left · Bass " +
            (this.bass ? "on" : "off") +
            " at centre · Keys " +
            (this.keys ? "on" : "off") +
            " right"
        : "Rehearse left · Chorus centre · Replay right";
    if (!this.r.linked) {
      if (this.t < this.until) return this.msg;
      const i = this.aligned(0) ? 1 : 0;
      if (this.aligned(0) && this.aligned(1))
        return this.near(0)
          ? "Link both beams here"
          : this.towards(0, "Link beams at the centre mic");
      const x = i ? aerialX : -aerialX;
      if (!this.near(x))
        return this.towards(x, "Turn the " + (i ? "right" : "left") + " dish");
      if (this.r.hinted)
        return (
          "Turn " +
          (i ? (6 - (this.r.right % 4)) % 4 : 3 - (this.r.left % 4)) +
          " more · Aim at the gold diamond"
        );
      return "Turn until the beam hits the gold diamond";
    }
    if (!this.fight)
      return this.near(0)
        ? "Go live to finish Orlando!"
        : this.towards(0, "Go live at the centre mic");
    if (this.clear) {
      const n = dialEnds[this.round] - this.r.tuned;
      return (
        (this.near(this.target)
          ? "Tap Tune " + n + "×"
          : this.towards(
              this.target,
              "Tune the " + (this.target > 0 ? "right" : "left") + " radio",
            )) +
        " · " +
        Math.ceil((this.limit - this.clock) / (this.assist ? 0.58 : 1)) +
        " s"
      );
    }
    if (this.crossed)
      return (
        "Safe! Get ready to tune " + (this.target > 0 ? "right →" : "left ←")
      );
    if (!this.sheltered)
      return this.towards(
        this.shield,
        "Stand on the striped " +
          (this.side < 0 ? "left" : "right") +
          " panel!",
      );
    return this.sweeping
      ? "Stay here until the static passes"
      : "In cover · Stay here · " +
          Math.ceil((this.wait - this.clock) / (this.assist ? 0.58 : 1)) +
          " s";
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    if (dir && !this.dashing) this.face = dir;
    this.coyote = this.on ? 0.1 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 9.45;
      this.on = false;
      this.coyote = this.buffer = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    if (this.dashing > 0) {
      this.vx = this.dashDir * 17;
      this.vy = this.coyote = 0;
      this.dashing = Math.max(0, this.dashing - dt);
    } else {
      this.vx = clamp(this.vx, -5.5, 5.5);
      this.vx += clamp(dir * 5.5 - this.vx, -44 * dt, 44 * dt);
      this.vy -= 22 * dt;
    }
    this.x = clamp(this.x + dt * this.vx, -7, 7);
    this.y += this.vy * dt;
    this.on = this.y <= 0;
    if (this.on) {
      if (this.vy < -3) this.emit("land");
      this.y = this.vy = this.dashing = 0;
      this.spent = false;
    }
    if (!this.fight) return;
    const before = this.clock;
    this.clock += dt * (this.assist ? 0.58 : 1);
    if (before < this.wait - 0.85 && this.clock >= this.wait - 0.85)
      this.emit("warn");
    if (before < this.wait && this.clock >= this.wait) this.emit("static");
    if (
      this.sweeping &&
      !this.crossed &&
      this.side * (this.beamX - this.x) >= 0
    ) {
      if (!this.sheltered) {
        this.hp--;
        this.stun = this.t + 0.5;
        this.emit("hit");
        this.reset();
        if (!this.hp) {
          this.failed = true;
          this.emit("retry");
        }
        return;
      }
      this.crossed = true;
      this.emit("note");
    }
    if (before < this.end && this.clear) this.emit("key" + this.round);
    if (this.clock >= this.limit) {
      this.reset();
      this.emit("warn");
    }
  }
}
