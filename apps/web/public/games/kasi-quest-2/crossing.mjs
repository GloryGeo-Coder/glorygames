import { freshWest } from "./progress.mjs";
export const centre = 25,
  brakes = [29.5, 20.5],
  decks = [
    [-1, 11, 0],
    [17, 22, 0],
    [28, 34, 0],
    [5.5, 8, 1.42],
    [-0.35, 2.25, 3.01],
    [28.7, 33, 3.75],
  ];
const clamp = (x, l, r) => Math.min(r, Math.max(l, x));
export function startDash(g) {
  if (!g.canDash) return;
  if (g.on) {
    g.say("Jump first, then tap Dash in the air.", 1.6);
    return;
  }
  if (g.spent || g.y < -0.24) return;
  g.spent = true;
  g.dashing = 0.235;
  g.dashDir = g.face;
  g.vy = 0;
  g.emit("dash");
}
export class Crossing {
  constructor(p, emit) {
    if (p.round !== 3) throw Error("The workshop needs the recorder");
    this.p = p;
    this.w = p.west ??= freshWest();
    this.emit = emit;
    this.west = true;
    this.t = 0;
    this.until = 0;
    this.msg = "";
    this.assist = false;
    this.spawn();
  }
  get canDash() {
    return this.w.bits === 3;
  }
  get fight() {
    return this.w.area === "west" && this.w.stage < 3;
  }
  get won() {
    return this.w.stage === 4;
  }
  get lift() {
    return this.w.stage >= 3
      ? 1.39 * (1 - Math.cos(Math.max(0, this.clock - 1.5) * 1.39))
      : 0;
  }
  get period() {
    return (this.assist ? 1.65 : 1) * (this.w.stage === 2 ? 4.8 : 5.8);
  }
  get phase() {
    return (this.clock % this.period) / this.period;
  }
  get open() {
    return this.phase < 0.62;
  }
  get extension() {
    return clamp(Math.min(this.phase, 0.62 - this.phase) * 15, 0, 1);
  }
  get target() {
    return brakes[this.w.stage - 1];
  }
  say(msg, d = 2.7) {
    this.msg = msg;
    this.until = this.t + d;
  }
  bank() {
    this.emit("save");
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
    this.spent = this.passed = false;
    this.buffer = this.dashing = this.stun = this.vx = this.vy = this.y = 0;
    this.face = this.w.area === "west" && this.w.stage === 2 ? -1 : 1;
    this.x =
      this.w.area === "west"
        ? this.w.stage === 2
          ? 29.5
          : 20
        : this.canDash
          ? 9
          : 0;
  }
  miss(msg) {
    this.hp--;
    this.emit("hit");
    this.reset();
    this.say(msg, 2.2);
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  platforms() {
    const a = decks.slice();
    if (this.w.stage >= 3) a.push([22, 28, this.lift]);
    else if (this.fight) {
      const d = this.extension * 1.05;
      a.push([21.97, 22 + d, 0], [28 - d, 28.03, 0]);
    }
    return a;
  }
  context() {
    if (!this.on) return "";
    const near = (x, y = 0) =>
      Math.abs(this.x - x) < 1.04 && Math.abs(this.y - y) < 0.08;
    if (this.won && near(32.6, 3.75)) return "Enter 1.3";
    if (near(0)) return "To Lebo";
    if (near(3) && !(this.w.bits & 1)) return "Fit switch";
    if (near(7, 1.42) && !(this.w.bits & 2)) return "Fit switch";
    if (near(1, 3.01) && !this.w.poster) return "Take poster";
    if (near(10) && this.w.stage >= 1) return "West stage";
    if (this.w.stage >= 3 && near(21.85)) return "Call lift";
    if (near(18)) return "East workshop";
    if (this.fight && near(this.target) && this.passed)
      return "Brake " + this.w.stage;
    if (this.w.stage >= 3 && near(30.7, 3.75))
      return this.won ? "To Lebo" : "Open shortcut";
    if (this.won && near(20.5)) return "To Lebo";
    return "";
  }
  use() {
    const action = this.context();
    if (!action) return;
    switch (action) {
      case "Fit switch":
        this.w.bits |= this.y > 1 ? 2 : 1;
        this.say(
          this.canDash
            ? "Air Dash! Jump, then press X or tap Dash. Land to recharge."
            : "One fitted. Find the other gold switch.",
          3,
        );
        break;
      case "Take poster":
        this.w.poster = true;
        this.say("Collected · Across the Courtyard poster");
        break;
      case "Call lift":
        this.clock = 0;
        this.say("Step right onto the lift now. Jump right near the top.");
        this.emit("note");
        return;
      case "East workshop":
        this.w.area = "shop";
        this.reset();
        break;
      case "West stage":
        this.w.area = "west";
        this.reset();
        break;
      case "Enter 1.3":
        this.emit("encore");
        return;
      case "To Lebo":
        this.emit("east");
        return;
      case "Brake 1":
      case "Brake 2":
        this.w.stage++;
        this.clock = 0;
        this.passed = false;
        if (this.w.stage === 3) this.emit("downbeat");
        this.say(
          this.w.stage === 3
            ? "The downbeat is back! Ride the lift to the right balcony."
            : "One brake locked. Dash back left on the next arrow.",
          3,
        );
        break;
      case "Open shortcut":
        this.w.stage = 4;
        this.bank();
        this.emit("win");
        return;
    }
    this.bank();
    this.emit("note");
  }
  objective() {
    if (this.w.area === "shop") {
      if (!this.canDash)
        return this.w.bits & 1
          ? "Jump onto the workbench → Fit the switch"
          : "Find the gold switch on the workshop floor";
      if (this.y >= 2.95 && this.x < 2.4)
        return this.w.poster
          ? "Poster collected · West →"
          : "Take the balcony poster";
      if (this.w.stage)
        return this.w.poster
          ? "Return to the West stage →"
          : "Optional poster ← Dash left from the bench · West →";
      return this.x < 8
        ? "Optional poster ← Dash left from the bench · West →"
        : "Run right · Jump at the edge, then Dash in midair";
    }
    if (this.won) return "1.3 → Right rooftop or Pause · Shortcut to Lebo";
    if (this.w.stage === 3 && this.x > 28 && this.y < 3)
      return "Return left onto the lift when it comes down";
    if (this.w.stage === 3)
      return this.x < 22
        ? "Call the lift at the edge →"
        : "Ride up · Jump right to open the shortcut";
    if (this.passed)
      return this.w.stage === 1
        ? "Land and press Brake 1 on the right →"
        : "← Land and press Brake 2";
    if (this.open && this.phase > 0.45)
      return "Closing soon · Wait for the next arrows";
    return this.open
      ? this.w.stage === 1
        ? "GO → Jump and Dash through the arrows"
        : "← GO · Jump and Dash back"
      : "STOP · Wait for the turquoise arrows";
  }
  update(dt, dir) {
    if (this.failed) return;
    const oldLift = this.lift,
      wasOpen = this.open,
      x0 = this.x;
    this.t += dt;
    this.clock += dt;
    if (this.fight && wasOpen !== this.open)
      this.emit(this.open ? "note" : "warn");
    if (
      this.w.stage >= 3 &&
      this.on &&
      this.x > 22 &&
      this.x < 28 &&
      Math.abs(this.y - oldLift) < 0.04
    )
      this.y += this.lift - oldLift;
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
      boost = this.dashing > 0;
    if (boost) {
      this.vx = this.dashDir * 17;
      this.vy = 0;
      this.coyote = 0;
      this.dashing = Math.max(0, this.dashing - dt);
    } else {
      this.vx = clamp(this.vx, -5.5, 5.5);
      this.vx += clamp(dir * 5.5 - this.vx, -44 * dt, 44 * dt);
      this.vy -= 22 * dt;
    }
    this.x = clamp(
      this.x + this.vx * dt,
      this.w.area === "west" ? 17.25 : -0.7,
      this.w.area === "west" ? 33.6 : 19,
    );
    this.y += this.vy * dt;
    this.on = false;
    if (
      this.fight &&
      ((x0 < centre && this.x >= centre) || (x0 > centre && this.x <= centre))
    ) {
      const toward = (this.x - x0) * (this.target - centre) > 0;
      if (!this.open || !boost)
        return this.miss(
          "Cross the centre during a Dash while the arrows are lit.",
        );
      this.passed = toward;
      this.emit("note");
    }
    let floor = -Infinity;
    for (const [l, r, h] of this.platforms())
      if (
        this.x >= l - 0.05 &&
        this.x <= r + 0.05 &&
        y0 >= h - 0.046 &&
        this.y <= h &&
        this.vy <= 0
      )
        floor = Math.max(floor, h);
    if (Number.isFinite(floor)) {
      if (this.vy < -3) this.emit("land");
      this.y = floor;
      this.on = true;
      this.spent = false;
      this.dashing = this.vy = 0;
      if (this.w.area === "shop" && this.canDash && this.x >= 16.94) {
        this.w.stage = Math.max(1, this.w.stage);
        this.w.area = "west";
        this.reset();
        this.bank();
        this.emit("note");
        this.say(
          this.fight
            ? "West stage · Dash through the lit centre, then tap the far brake."
            : "West stage · Rail Rumbler is your lift.",
          3,
        );
      }
    }
    if (this.y < -2.6)
      this.miss("Jump near the edge and Dash towards the other side.");
  }
}
