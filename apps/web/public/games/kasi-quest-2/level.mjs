export const pads = [
    [4, 0],
    [12, 1.25],
    [20, 2.25],
  ],
  targets = [29, 31.3, 33.6];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Level {
  constructor(p, notify) {
    this.p = p;
    this.emit = notify;
    this.t = 0;
    this.face = 1;
    this.assist = false;
    this.replay = false;
    this.msg = "";
    this.until = 0;
    this.liftOn = false;
    this.liftClock = 0;
    this.spawn();
  }
  get canDash() {
    return this.won && this.p.west?.bits === 3;
  }
  get won() {
    return this.p.round === 3 && !this.replay;
  }
  get fight() {
    return this.p.arena && !this.won;
  }
  get round() {
    return this.replay ? this.repeatRound : this.p.round;
  }
  get lift() {
    return 0.08 + 1.12 * (1 - Math.cos(this.liftClock * 1.5));
  }
  say(s, d = 3) {
    this.msg = s;
    this.until = this.t + d;
  }
  bank() {
    this.emit("save");
  }
  spawn() {
    const p = this.p;
    this.x = this.won
      ? 34
      : this.fight
        ? 28
        : p.pads === 3
          ? 20
          : p.pads === 2
            ? 12
            : p.pads === 1
              ? 4
              : -1;
    this.y = !p.arena && p.pads ? pads[p.pads - 1][1] : 0;
    this.vx = this.vy = this.buffer = 0;
    this.on = true;
    this.coyote = 0.1;
    this.hp = 3;
    this.dashing = 0;
    this.spent = false;
    this.stun = 0;
    this.failed = false;
    this.resetWave();
  }
  resetWave() {
    this.wave = null;
    this.wait = 1.55;
    this.beats = 0;
    this.ready = false;
    this.warned = false;
  }
  context() {
    const near = (x) => Math.abs(this.x - x) < 1.65;
    if (this.fight) return "";
    if (near(0.5) && this.p.west?.stage === 4) return "West shortcut";
    if (near(0.5)) return this.p.met ? "Ask Lebo" : "Talk to Lebo";
    if (near(7)) return this.p.shade ? "Ask vendor" : "Raise awning";
    if (near(15.65) && !this.liftOn) return "Start lift";
    if (near(12) && this.won && !this.p.clean && this.on && this.y > 1)
      return "Retry crossing";
    if (near(4) && this.p.met) return "Greet dancer";
    if (near(20)) return "Ask stagehand";
    if (near(24) && this.p.pads === 3)
      return this.won ? "Replay boss" : "Enter stage";
    if (this.won && near(36)) return "Play a note";
    if (this.won && near(39)) return "Workshop";
    return "";
  }
  use() {
    switch (this.context()) {
      case "Talk to Lebo":
        this.p.met = true;
        this.bank();
        this.say(
          "Lebo   /   Run right. Jump onto the three gold pads to wake the stage!",
          4,
        );
        break;
      case "Ask Lebo":
        this.say(
          this.won
            ? "Lebo   /   Hear that? Everyone is playing together!"
            : "Lebo   /   Follow the gold pads. Start the lift at its switch, then ride it up.",
        );
        break;
      case "Raise awning":
        this.p.shade = true;
        this.bank();
        this.say(
          "Vendor   /   Thanks! Jump onto the awning for a hidden poster.",
        );
        break;
      case "Ask vendor":
        this.say(
          "Vendor   /   Lebo is on the left. The stage is beyond the lift on your right.",
        );
        break;
      case "Greet dancer":
        this.say(
          this.won
            ? "Dancer   /   Hear my new step? Try playing those pads on stage."
            : "Dancer   /   See the fruit stall? Help raise the awning and look above it.",
        );
        this.emit("note");
        break;
      case "Ask stagehand":
        this.say(
          this.won
            ? "Stagehand   /   The flag starts a rematch. Your recorder stays yours."
            : "Stagehand   /   Run through the flag. Jump each ripple, then stand on the marked pad.",
        );
        break;
      case "Retry crossing":
        this.crossing = true;
        this.say("Reach the high deck without touching the ground.");
        break;
      case "Start lift":
        this.liftOn = true;
        this.say("Ride up, then jump right to the high deck.");
        break;
      case "Replay boss":
        this.replay = true;
        this.repeatRound = 0;
        this.spawn();
        this.say("Encore! Your original win is safe.");
        break;
      case "Enter stage":
        this.p.arena = true;
        this.bank();
        this.spawn();
        this.emit("stage");
        this.say(
          "Bass Bouncer! Wait for the jump cue, then find the lit pad.",
          2,
        );
        break;
      case "Workshop":
        this.emit("workshop");
        return;
      case "West shortcut":
        this.emit("shortcut");
        return;
      case "Play a note":
        this.emit("note");
        this.say("Bass Bouncer   /   Your turn! Play along on the stage pads.");
        break;
      default:
        return;
    }
    this.emit("talk");
  }
  objective() {
    const p = this.p;
    if (this.won && this.p.west?.stage === 4)
      return "West shortcut at Lebo · Workshop on the right";
    if (this.won) return "Recorder earned · Workshop →   /   ← Replay at flag";
    if (this.fight) {
      if (this.ready) {
        const dx = targets[this.round] - this.x;
        return (dx < -0.96 ? "← " : "") + "Stand on lit pad " +
          (this.round + 1) + (dx > 0.96 ? " →" : "");
      }
      if (this.wave !== null) {
        const gap = this.wave - this.x;
        if (gap < 0 || this.y > 0.48) return "Clear the pink ripple";
        return gap <= 0.48 + 0.48 * (this.waveSpeed + this.vx)
          ? "Jump now!  ↑  or Space"
          : "Wait for the pink ripple to get closer";
      }
      return this.beats ? "One more wave · Wait for the jump cue" : "Watch for the pink ripple";
    }
    if (!p.met)
      return this.context() === "Talk to Lebo"
        ? "Press E or tap Talk to Lebo"
        : this.x > 1 ? "← Return to Lebo at the decks" : "Meet Lebo at the decks →";
    if (p.pads === 3) return "Run through the cyan flag →";
    if (p.pads === 1 && Math.abs(this.x - 12) < 1.7 && this.y < 1.25)
      return "Jump straight up onto the gold pad";
    if (p.pads === 2 && this.x > 17 && this.on && this.y < 2.25)
      return "← Ride the lift higher, then jump right";
    if (p.pads === 2 && this.context() === "Start lift")
      return "Press E or tap Start lift";
    if (this.x > pads[p.pads][0] + 0.85)
      return "← Return to sound check " + (p.pads + 1);
    return [
      "Step on the gold music pad →",
      "Jump onto the raised gold pad →",
      this.liftOn
        ? "Ride the lift and jump to the high pad →"
        : "Start the lift at the turquoise switch →",
    ][p.pads];
  }
  get waveSpeed() {
    return this.assist ? 3.65 : 5.7 + this.round * 0.55;
  }
  platforms() {
    return [
      [10.45, 13.55, 1.25],
      [14.65, 16.85, this.lift],
      [18.35, 21.5, 2.25],
      ...(this.p.shade ? [[5.6, 8.45, 1.4]] : []),
    ];
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    let oldLift = this.lift;
    if (this.liftOn) this.liftClock += dt;
    if (
      this.on &&
      Math.abs(this.y - oldLift) < 0.001 &&
      this.x >= 14.46 &&
      this.x <= 17.04
    )
      this.y = this.lift;
    if (dir && !this.dashing) this.face = dir;
    this.vx += clamp(dir * 5.45 - this.vx, -42 * dt, 42 * dt);
    if (this.dashing > 0) {
      this.vx = this.dashDir * 17;
      this.vy = 22 * dt;
      this.dashing = Math.max(0, this.dashing - dt);
      this.coyote = 0;
    } else this.vx = clamp(this.vx, -5.45, 5.45);
    this.x = clamp(
      this.x + this.vx * dt,
      this.fight ? 26.7 : -2.5,
      this.fight ? 34.95 : this.won ? 39.6 : 24.65,
    );
    this.coyote = this.on ? 0.105 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 9.45;
      this.on = false;
      this.coyote = this.buffer = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    let prev = this.y;
    this.vy -= 22 * dt;
    this.y += this.vy * dt;
    this.on = false;
    let floor = 0;
    for (let [l, r, h] of this.platforms())
      if (this.x >= l - 0.19 && this.x <= r + 0.19 && prev >= h - 0.04)
        floor = Math.max(floor, h);
    if (this.y <= floor && this.vy <= 0) {
      this.spent = false;
      this.dashing = 0;
      this.y = floor;
      this.on = true;
      if (this.vy < -3) this.emit("land");
      this.vy = 0;
    }
    let p = this.p;
    if (!this.fight) {
      // Walking through the flag starts the first encounter. Rematches
      // stay opt-in so returning players can walk straight to the workshop.
      if (!this.won && p.pads === 3 && this.x >= 24) {
        this.use();
        return;
      }
      if (
        p.shade &&
        !p.poster &&
        Math.abs(this.x - 7) < 0.95 &&
        this.y >= 1.32
      ) {
        p.poster = true;
        this.bank();
        this.emit("note");
        this.say("Poster found · Orlando East rehearsal");
      }
      if (p.met && p.pads < 3) {
        const [x, y] = pads[p.pads];
        if (
          this.on &&
          Math.abs(this.x - x) < 0.86 &&
          Math.abs(this.y - y) < 0.05
        ) {
          p.pads++;
          this.bank();
          this.emit("note");
          this.say(
            [
              "",
              "First key! Follow the gold lights.",
              "Two keys! Use the lift ahead.",
              "Sound check complete. Find the cyan flag.",
            ][p.pads],
            1.7,
          );
        }
        if (p.pads === 2 && this.x > 17.1 && this.y === 0 && p.clean) {
          p.clean = false;
          this.bank();
          this.say("Try the lift again. Your checks are safe.");
        }
      }
      if (this.crossing && this.on && this.y === 0) {
        this.crossing = false;
        this.say("Return to the raised pad to try again.");
      }
      if (
        this.crossing &&
        this.on &&
        this.y === 2.25 &&
        Math.abs(this.x - 20) < 1.3
      ) {
        p.clean = true;
        this.crossing = false;
        this.bank();
        this.emit("note");
        this.say("Clean crossing star earned!");
      }
      if (this.won) {
        let pad = targets.findIndex(
          (x) => Math.abs(this.x - x) < 0.78 && this.on,
        );
        if (pad >= 0 && pad !== this.lastPad) this.emit("note");
        this.lastPad = pad;
      }
      return;
    }
    if (this.ready) {
      if (this.on && Math.abs(this.x - targets[this.round]) < 0.96) {
        if (this.replay) this.repeatRound++;
        else {
          p.round++;
          this.bank();
        }
        this.emit("note");
        this.resetWave();
        if (this.round === 3) {
          this.replay = false;
          this.hp = 3;
          this.emit("win");
        } else this.say("Channel restored!", 1);
      }
      return;
    }
    if (this.wave === null) {
      this.wait -= dt;
      if (this.wait < 0.76 && !this.warned) {
        this.warned = true;
        this.emit("warn");
      }
      if (this.wait <= 0) {
        this.wave = 35.8;
        this.emit("wave");
      }
      return;
    }
    this.wave -= dt * this.waveSpeed;
    if (Math.abs(this.wave - this.x) < 0.48 && this.y < 0.48) {
      this.hp--;
      this.stun = this.t + 0.48;
      this.emit("hit");
      this.resetWave();
      this.say("Jump a little earlier. Watch the floor.", 1.4);
      if (!this.hp) {
        this.failed = true;
        this.emit("retry");
      }
      return;
    }
    if (this.wave < this.x - 0.53) {
      this.wave = null;
      this.beats++;
      if (this.round === 2 && this.beats === 1) {
        this.wait = 1.05;
        this.warned = false;
      } else this.ready = true;
    }
  }
}
