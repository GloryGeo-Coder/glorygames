import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";
export const flags = [
  [24, 1.5, "Gold sun", 0xffbb23],
  [54, 2, "Blue wave", 0x14cbea],
  [80, 4.8, "Pink star", 0xff4380],
];
export const hurdles = [18, 50.65, 78.4];
export const tokens = [
  [3, 1],
  [9, 2.6],
  [13, 2.1],
  [18, 2.85],
  [24, 2.5],
  [33, 1],
  [39, 2],
  [44, 2.3],
  [50.65, 2.85],
  [54, 3],
  [63, 1],
  [70, 2],
  [78.4, 2.85],
  [84, 2.5],
  [80, 5.8],
];
export const freshKick = () => ({
  active: true,
  order: "",
  round: 0,
  notes: 0,
  miss: false,
  desk: false,
  star: false,
});
export function validKick(a) {
  return (
    !!a &&
    Object.keys(a).length === 7 &&
    ["active", "miss", "desk", "star"].every(
      (k) => typeof a[k] === "boolean",
    ) &&
    ["", "G", "GB", "GBP"].includes(a.order) &&
    Number.isInteger(a.round) &&
    a.round >= 0 &&
    a.round <= 2 &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= 32767 &&
    (!a.round || a.order === "GBP") &&
    (!a.desk || a.round === 2) &&
    (!a.star || a.desk)
  );
}
export function mergeKick(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    ...b,
    order: a.order.length > b.order.length ? a.order : b.order,
    round: Math.max(a.round, b.round),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    desk: a.desk || b.desk,
    star: a.star || b.star,
  };
}
export const kickoffDetail = (a) =>
  (a.desk
    ? "Lighting desk · Stand Leader badge"
    : a.round === 2
      ? "Light the stand"
      : a.order.length === 3
        ? "Pennant Hawk " + a.round + "/2"
        : a.order.length + "/3 flags · " + flags[a.order.length][2] + " next") +
  " · " +
  bits(a.notes) +
  "/15 notes" +
  (a.star ? " · ★ Clean sheet" : "") +
  (a.notes === 32767 ? " · Gold halo" : "");
export class Kickoff {
  constructor(p, emit, replay = false) {
    if (!p.alex?.voices?.live || (replay && !p.mamelodi?.desk))
      throw Error("Finish Two Voices first");
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    this.kickoff = true;
    p.alex.active = false;
    for (const a of [p.roof, p.market, p.encore]) a.active = false;
    if (p.runs) {
      p.runs.active = -1;
      p.runs.replay = false;
    }
    p.mamelodi ??= freshKick();
    p.mamelodi.active = true;
    this.a = replay ? { ...freshKick(), notes: p.mamelodi.notes } : p.mamelodi;
    this.t = this.clock = 0;
    this.assist = false;
    this.platforms = [
      [0, 10, 0],
      [13, 30, 0],
      [22, 26, 1.5],
      [30, 40, 0],
      [42, 46, 1, "cart"],
      [48, 60, 0],
      [52, 56, 2],
      [60, 71, 0],
      [74, 90, 0],
      [77.7, 81.8, 4.8],
      [90, 121, 0],
    ];
    this.spawn();
  }
  say(message, duration = 3) {
    this.msg = message;
    this.until = this.t + duration;
  }
  get stage() {
    return this.a.order.length;
  }
  get won() {
    return this.a.desk;
  }
  get fight() {
    return this.stage === 3 && this.a.round < 2;
  }
  get target() {
    return this.a.round === 0 ? 94 : 106;
  }
  get ball() {
    return [8, 37, 69][this.stage] + 1.35 * Math.sin(this.clock * 2.3);
  }
  surface(i) {
    let [l, r, y, type] = this.platforms[i];
    if (type) {
      const dx = 2 * Math.sin(this.clock * 1.6);
      l += dx;
      r += dx;
    }
    return { l, r, y, type };
  }
  resetFlight() {
    this.phase = "track";
    this.timer = this.a.round ? 1.55 : 2.1;
    this.mark = this.x;
    this.tagged = false;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.safe = 0;
    this.place();
  }
  place() {
    this.x = [1, 31, 61, this.won ? 115 : this.fight ? 100 : 109][this.stage];
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.kick =
      this.stun =
      this.pulseAge =
      this.cool =
        0;
    this.floor = -1;
    this.on = this.extra = this.releaseDirection = true;
    this.face = 1;
    this.spent = this.kicked = false;
    this.resetFlight();
  }
  jump() {
    if (
      this.stage === 2 &&
      this.x >= 83.4 &&
      !this.on &&
      this.y > 0.35 &&
      !this.kicked
    ) {
      this.kicked = true;
      this.releaseDirection = false;
      this.kick = (this.x - 80.45) / 6;
      this.vy = 14.9;
      this.face = -1;
      this.dashTime = 0;
      this.vx = -6;
      this.extra = false;
      this.buffer = 0;
      this.emit("spring");
      return;
    }
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.spent || this.kick) return;
    this.spent = true;
    this.dashTime = 0.18;
    this.emit("dash");
  }
  damage(fall) {
    if (!fall && this.safe > 0) return;
    this.a.miss = true;
    this.emit("hit");
    this.emit("save");
    this.safe = 1.6;
    if (--this.hp <= 0) {
      this.failed = true;
      this.emit("retry");
      return;
    }
    if (fall) this.place();
  }
  get wave() {
    if (!this.fight || this.phase !== "turn" || !this.behind) return null;
    const elapsed = (this.a.round ? 2.7 : 3.4) - this.timer;
    return (
      this.mark + (this.a.round ? 1 : -1) * elapsed * (this.a.round ? 9.8 : 8)
    );
  }
  get waveAhead() {
    return (
      this.wave !== null &&
      (this.wave - this.x) * (this.a.round ? -1 : 1) > -0.74
    );
  }
  get behind() {
    return (this.mark - this.target) * (this.a.round ? -1 : 1) >= 4;
  }
  get near() {
    return (
      this.stage < 3 &&
      Math.abs(this.x - flags[this.stage][0]) < 1.9 &&
      Math.abs(this.y - flags[this.stage][1]) < 0.55 &&
      this.on &&
      (this.stage !== 2 || this.kicked)
    );
  }
  context() {
    if (this.won) return "Cheer";
    if (this.stage < 3) return this.near ? "Raise" : "Flag";
    if (!this.fight) return Math.abs(this.x - 115) < 2 ? "Light" : "Desk";
    return this.phase === "turn" &&
      this.behind &&
      !this.waveAhead &&
      Math.abs(this.x - this.target) < 2
      ? "Raise"
      : "Wait";
  }
  objective() {
    if (this.won) return "Stand lit! Gold sun → Blue wave → Pink star";
    if (this.near)
      return "Raise " + flags[this.stage][2] + " to save and follow Palesa";
    if (
      this.stage < 3 &&
      this.x < hurdles[this.stage] + 0.65 &&
      this.x > hurdles[this.stage] - 6
    )
      return "Jump the striped hurdle → Follow the high note";
    if (this.stage === 0)
      return this.x < 10
        ? "Palesa · Jump the football and gap →"
        : "Jump onto the gold stand →";
    if (this.stage === 1)
      return this.x < 48
        ? "Blue wave → Jump onto the rolling stand. Jump twice for reach."
        : "Jump twice to the blue flag →";
    if (this.stage === 2)
      return this.x < 76
        ? "Pink star → Jump the ball and gap"
        : this.kicked
          ? "Land on the pink stand ←"
          : "Run to the striped wall → Jump, then tap Jump again against it";
    if (!this.fight) return "Go right to Palesa. Light the desk →";
    const side = this.a.round ? "right" : "left",
      bait = this.a.round ? "left" : "right";
    if (this.phase === "track")
      return "Lure the stripes " + bait + " · " + Math.ceil(this.timer) + "s";
    if (this.phase !== "turn")
      return (
        "Dodge! Run " +
        side +
        " to the " +
        (this.a.round ? "blue" : "gold") +
        " flag"
      );
    if (this.waveAhead) {
      // Time the cue to relative motion, including the slower assist wave.
      const direction = this.a.round ? 1 : -1;
      const closing =
        (this.a.round ? 9.8 : 8) * (this.assist ? 0.62 : 1) -
        direction * this.vx;
      return Math.abs(this.wave - this.x) < Math.max(1.8, closing * 0.43)
        ? "Jump now! Clear the ripple"
        : "Watch the ripple. Jump as it reaches you.";
    }
    return this.behind
      ? "Raise the " + side + " flag now · " + Math.ceil(this.timer) + "s"
      : "Next dive, lure it further " + bait;
  }
  use() {
    if (this.won) return this.emit("duet");
    if (this.near) {
      this.say(flags[this.stage][2] + " raised!");
      this.a.order += "GBP"[this.stage];
      this.hp = 3;
      this.place();
    } else if (this.fight && this.context() === "Raise") {
      this.a.round++;
      this.say(
        this.a.round === 1
          ? "Gold secured! Switch sides."
          : "Both flags up! The desk is open.",
      );
      this.resetFlight();
      this.safe = 1;
    } else if (this.context() === "Light") {
      this.a.desk = true;
      this.a.star = !this.a.miss;
      this.p.mamelodi.star ||= this.a.star;
      this.emit("save");
      this.emit("duet");
      this.emit("win");
      return;
    } else return;
    this.emit("bell");
    this.emit("save");
  }
  flight(dt) {
    this.timer -= dt;
    if (this.phase === "track") this.mark = this.x;
    if (
      this.phase === "dive" &&
      this.timer < 0.24 &&
      !this.tagged &&
      Math.abs(this.x - this.mark) < 1.85 &&
      this.y < 2
    ) {
      this.tagged = true;
      this.damage(false);
    }
    if (
      this.wave !== null &&
      Math.abs(this.x - this.wave) < 0.69 &&
      this.y < 0.68
    ) {
      this.damage(false);
      this.resetFlight();
      this.say("Jump over the ripple. Try the same flag again.");
      return;
    }
    if (this.timer > 0) return;
    switch (this.phase) {
      case "track":
        this.phase = "lock";
        this.timer = 0.85;
        this.emit("warn");
        break;
      case "lock":
        this.phase = "dive";
        this.timer = 0.52;
        this.emit("wave");
        break;
      case "dive":
        if (this.tagged) {
          this.resetFlight();
          this.say("Dodge the dive before the ripple.");
          break;
        }
        this.phase = "turn";
        this.emit("wave");
        this.timer = this.a.round ? 2.7 : 3.4;
        break;
      default:
        this.resetFlight();
    }
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    const step = dt * (this.assist ? 0.62 : 1);
    this.clock += step;
    this.safe = Math.max(0, this.safe - dt);
    this.kick = Math.max(0, this.kick - dt);
    const airborne = !this.on;
    if (
      !moveRunner.call(
        this,
        dt,
        this.kick ? -1 : this.kicked && !this.on ? 0 : dir,
        30 * this.stage,
        [28, 58, 84.65, this.fight ? 109 : 120][this.stage],
      )
    )
      return this.damage(true);
    // Require a fresh direction after the wall kick so held touch input cannot run past the flag.
    if (airborne && this.on && this.kicked && this.y > 4)
      this.releaseDirection = true;
    if (this.stage === 2 && this.on && this.y < 1) this.kicked = false;
    if (
      this.stage < 3 &&
      Math.abs(this.x - hurdles[this.stage]) < 0.61 &&
      this.y < 0.89 &&
      this.safe <= 0
    ) {
      this.damage(false);
      this.say("Jump the striped hurdle under the high note.");
    }
    if (this.stage < 3 && Math.abs(this.x - this.ball) < 0.73 && this.y < 0.78)
      this.damage(false);
    if (this.failed) return;
    tokens.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(this.x - x) < 0.85 &&
        Math.abs(this.y + 1 - y) < 1.45
      ) {
        this.a.notes |= 1 << i;
        this.p.mamelodi.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
    if (this.fight) this.flight(step);
  }
}
