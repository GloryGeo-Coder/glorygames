// Keys for Orlando. The simulation owns every cue, including when audio is muted.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const notes = ["D", "F", "A"];
export class Encore {
  constructor(p, emit) {
    if (p.west?.stage !== 4) throw Error("Open the West shortcut first");
    this.p = p;
    this.emit = emit;
    this.encore = true;
    this.canDash = true;
    this.t = 0;
    this.assist = false;
    this.replay = false;
    this.e = p.encore ??= { keys: 0, pin: false, active: true };
    this.e.active = true;
    this.msg = "";
    this.until = 0;
    this.spawn();
  }
  get round() {
    return this.replay ? this.again : this.e.keys;
  }
  get won() {
    return !this.replay && this.e.pin;
  }
  get fight() {
    return ["waves", "gold", "crossed"].includes(this.phase);
  }
  get dir() {
    return this.round === 1 ? -1 : 1;
  }
  get origin() {
    return -4 * this.dir;
  }
  get target() {
    return 4 * this.dir;
  }
  get limit() {
    return [4.5, 3.9, 3.35][this.round];
  }
  get speed() {
    return [4.5, 5.3, 6.1][this.round];
  }
  get wave() {
    return this.phase === "waves" && this.clock >= 0
      ? -this.dir * this.clock * this.speed
      : null;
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
    this.phase = this.round === 3 ? "finish" : "ready";
    this.clock = 0;
    this.cleared = 0;
    this.x = this.round === 3 ? 4 : this.origin;
    this.face = this.dir;
    this.vx = this.vy = this.y = this.buffer = this.stun = this.dashing = 0;
    this.on = true;
    this.coyote = 0.1;
    this.spent = false;
  }
  miss(m) {
    this.emit("hit");
    this.hp--;
    this.reset();
    this.say(m);
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  context() {
    if (!this.on) return "";
    if (this.phase === "ready" && Math.abs(this.x - this.origin) < 1.22)
      return "Cue Guard";
    if (this.phase === "crossed" && Math.abs(this.x - this.target) < 1.22)
      return "Pulse " + notes[this.round];
    if (this.phase === "finish" && this.x > 3.1)
      return this.won ? "Play encore" : this.replay ? "Finish set" : "Take pin";
    if (this.won && Math.abs(this.x) < 1.2) return "To market";
    if (this.won && this.x < -3) return "To West";
    return "";
  }
  use() {
    const a = this.context();
    if (!a) return;
    if (a === "To market") return this.emit("market");
    if (a === "To West") return this.emit("shortcut");
    if (a === "Play encore") {
      this.replay = true;
      this.again = 0;
      this.spawn();
      this.say("Encore! Your relay pin stays yours.");
      return;
    }
    if (a === "Take pin" || a === "Finish set") {
      this.e.pin = true;
      this.replay = false;
      this.emit("save");
      this.emit("phrase");
      this.emit("win");
      return;
    }
    if (a === "Cue Guard") {
      this.phase = "waves";
      this.clock = -1;
      this.until = 0;
      this.emit("warn");
      return;
    }
    this.emit("key" + this.round);
    if (this.replay) this.again++;
    else this.e.keys++;
    this.reset();
    this.emit("save");
    this.say(
      this.round === 3
        ? "Lebo   /   I hear all three notes! Collect your relay pin."
        : "Key restored! Cue the Guard here for the next pair.",
    );
  }
  objective() {
    if (this.won) return "Market at centre · Encore right · West left";
    if (this.phase === "finish" && this.replay)
      return "Finish the set on the right →";
    if (this.phase === "finish") return "Take the relay pin on the right →";
    if (this.phase === "ready")
      return (
        (this.dir === 1 ? "Left" : "Right") +
        " pad · Cue Guard, then jump two pink waves"
      );
    if (this.phase === "waves")
      return (
        (this.clock < 0 ? "Get ready" : "Jump the pink ripple") +
        " · Wave " +
        (this.cleared + 1) +
        " of 2"
      );
    if (this.phase === "gold")
      return (
        (this.dir === 1 ? "GO →" : "← GO") +
        " Run, jump and Dash through gold · " +
        Math.ceil(this.limit - this.clock) +
        " s"
      );
    return (
      "Pulse " +
      notes[this.round] +
      (this.dir === 1 ? " on the right pad →" : " on the left pad ←")
    );
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    const before = this.x,
      oldWave = this.wave;
    if (dir && !this.dashing) this.face = dir;
    this.coyote = this.on ? 0.1 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 9.45;
      this.on = false;
      this.buffer = this.coyote = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    const boost = this.dashing > 0;
    if (boost) {
      this.vx = this.dashDir * 17;
      this.vy = 0;
      this.coyote = 0;
      this.dashing = Math.max(0, this.dashing - dt);
    } else {
      this.vx = clamp(this.vx, -5.5, 5.5);
      this.vx += clamp(5.5 * dir - this.vx, -44 * dt, 44 * dt);
      this.vy -= 22 * dt;
    }
    this.x = clamp(this.x + this.vx * dt, -5.65, 5.65);
    this.y += this.vy * dt;
    this.on = this.y <= 0;
    if (this.on) {
      if (this.vy < -3) this.emit("land");
      this.y = this.dashing = this.vy = 0;
      this.spent = false;
    }
    if (this.phase === "finish") return;
    const u = this.x * this.dir;
    if (this.phase === "crossed") {
      if (u < 0.72) this.x = 0.72 * this.dir;
      return;
    }
    if (this.phase === "ready") {
      if (u > -0.72) this.x = -0.72 * this.dir;
      return;
    }
    this.clock += dt * (this.assist ? 0.68 : 1);
    if (this.phase === "waves") {
      if (u > -0.72) this.x = -0.72 * this.dir;
      if (this.wave === null) return;
      if (oldWave === null) this.emit("wave");
      if (Math.abs(this.wave - this.x) < 0.44 && this.y < 0.48)
        return this.miss(
          "Wait for pink to approach, then jump. Cue the Guard to retry.",
        );
      if (Math.abs(this.wave) > 6.2) {
        this.cleared++;
        if (this.cleared === 2) {
          this.phase = "gold";
          this.clock = 0;
          this.emit("note");
        } else {
          this.clock = -[0.84, 0.62, 0.46][this.round];
          this.emit("warn");
        }
      }
      return;
    }
    if (this.clock >= this.limit)
      return this.miss("The gate closed. Try longer windows in Pause.");
    if (before * this.dir < 0 && u >= 0) {
      if (!boost || this.y < 0.15)
        return this.miss(
          "Jump from your pad, then Dash through the gold centre.",
        );
      this.phase = "crossed";
      this.emit("note");
    }
  }
}
