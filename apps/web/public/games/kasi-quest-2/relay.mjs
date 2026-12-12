import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";
export const groups = ["Sun drums", "Wave choir", "Star brass"];
export const bridges = [12, 38, 68],
  barriers = [
    [6, false],
    [32, true],
    [57, false],
    [63, true],
  ];
export const stations = [
  [22, 1.6],
  [48, 1.8],
  [76, 2],
  [84, 0],
  [99, 4.5],
  [113, 9],
];
export const notes = [
  [3, 1],
  [6, 2.9],
  [15, 1],
  [22, 2.6],
  [32, 0.65],
  [41, 1],
  [48, 2.8],
  [57, 2.9],
  [63, 0.65],
  [71, 1],
  [76, 3],
  [84, 1],
  [94, 4],
  [108, 8.5],
  [113, 10],
];
const starts = [
  [1, 0],
  [26, 0],
  [52, 0],
  [79, 0],
  [86, 0],
  [99, 4.5],
  [113, 9],
];
const fresh = () => ({
  active: true,
  step: 0,
  notes: 0,
  miss: false,
  star: false,
});
export function validRelay(a) {
  return (
    !!a &&
    Object.keys(a).length === 5 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 6 &&
    Number.isInteger(a.notes) &&
    a.notes >= 0 &&
    a.notes <= 32767 &&
    (!a.star || a.step === 6)
  );
}
export function mergeRelay(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    step: Math.max(a.step, b.step),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    star: a.star || b.star,
  };
}
export function relayDetail(a) {
  return (
    [
      ...groups,
      "Centre flag",
      "Kit King · First crown",
      "Kit King · High crown",
      "Stand Conductor",
    ][a.step] +
    " · " +
    Math.min(a.step, 3) +
    "/3 groups · " +
    bits(a.notes) +
    "/15 notes" +
    (a.star ? " · ★ Clean run" : "") +
    (a.notes === 32767 ? " · Gold halo" : "")
  );
}
export class Relay {
  constructor(p, emit, replay = false) {
    if (
      p.stands?.step !== 8 ||
      !p.mamelodi?.desk ||
      (replay && p.relay?.step !== 6)
    )
      throw Error("Open the pitch tunnel first");
    this.relay = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.stands.active = false;
    p.relay ??= fresh();
    p.relay.active = true;
    this.a = replay ? { ...fresh(), notes: p.relay.notes } : p.relay;
    this.platforms = [
      [0, 90, 0],
      [20, 24, 1.6],
      [46, 50, 1.8],
      [74, 78, 2],
      [89, 92, 1.5, 1],
      [92.6, 95.6, 3, -1],
      [96.5, 102, 4.5],
      [102.8, 105.8, 6, -1],
      [106.5, 109.5, 7.5, 1],
      [110.5, 118, 9],
    ];
    this.assist = false;
    this.t = 0;
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 6;
  }
  get fight() {
    return this.step >= 4 && !this.won;
  }
  get sliding() {
    return this.slideTime > 0;
  }
  get exposed() {
    return (
      !this.fight ||
      this.clock % (this.step === 4 ? 3.6 : 3) >= (this.step === 4 ? 1.25 : 1.6)
    );
  }
  get ready() {
    return this.atStation && this.exposed;
  }
  get atStation() {
    const q = stations[this.step];
    return (
      !!q &&
      this.on &&
      !this.sliding &&
      Math.abs(this.x - q[0]) < 1.64 &&
      Math.abs(this.y - q[1]) < 0.13
    );
  }
  // One bank goes dark in turn. The lights warn before blackout. Once a runner enters on an arrow the whole crossing stays safe.
  light(i) {
    if (i < this.step || (i === this.step && this.crossed)) return "lit";
    const u = (this.clock + i * 2) % 6;
    return u < 2 ? "dark" : u > 5.25 ? "warning" : "lit";
  }
  surface(i) {
    const [l, r, y, m] = this.platforms[i],
      d =
        m && !this.won
          ? m * 0.65 * Math.sin(this.clock * (i > 6 ? 2.35 : 1.65))
          : 0;
    return { l: l + d, r: r + d, y };
  }
  say(msg, d = 1.6) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.place();
  }
  place() {
    [this.x, this.y] = starts[this.step];
    this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.kick =
      this.pulseAge =
      this.stun =
      this.slideTime =
      this.clock =
        0;
    this.face = 1;
    this.on = this.extra = true;
    this.releaseDirection = false;
    this.floor = -1;
    this.crossed = false;
  }
  hurt(msg) {
    this.a.miss = true;
    this.emit("railHit");
    this.emit("hit");
    this.place();
    this.say(msg, 2.1);
    this.emit("save");
    if (--this.hp === 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  jump() {
    if (this.sliding || this.failed) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.failed || !this.on || this.sliding) return;
    this.slideTime = 0.51;
    this.buffer = 0;
    this.emit("rail");
  }
  context() {
    return this.won
      ? "Cheer"
      : this.atStation && !this.exposed
        ? "Wait"
        : !this.ready
          ? "Hint"
          : this.step < 3
            ? "Record"
            : this.step === 3
              ? "Raise"
              : "Crown";
  }
  use() {
    if (this.failed) return;
    if (this.won) return this.emit("duet");
    if (!this.ready) return this.say(this.objective());
    const k = this.step;
    this.a.step++;
    this.hp = 3;
    this.crossed = false;
    if (k < 3) {
      this.emit("solo" + k);
      this.say(groups[k] + " recorded!");
    } else if (k === 3) this.say("Kit King! Climb the rolling trunks.");
    else if (k === 4) this.say("One more crown. Start from the high stand.");
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.relay.star ||= this.a.star;
    }
    this.emit("save");
    this.emit(this.won ? "duet" : "bell");
    if (this.won) this.emit("win");
  }
  objective() {
    if (this.won) return "Full Stand · All three groups are singing!";
    if (this.ready) return this.context() + " · Tap the button or press E";
    if (this.atStation && !this.exposed)
      return "Wait for raised arms, then take the crown";
    if (this.fight)
      return this.step === 4
        ? "Climb the moving trunks → Take the crown"
        : "High stand → Jump up to the second crown";
    if (this.step === 3) return "Raise the centre flag →";
    const obstacle = barriers.find(
      ([x]) => x > this.x - 0.8 && x < bridges[this.step],
    );
    if (obstacle)
      return obstacle[1]
        ? "Slide under the rail · Tap X or Slide just before it"
        : "Jump the striped hurdle →";
    if (!this.crossed)
      return this.light(this.step) === "lit"
        ? "Arrow lit → Run across now"
        : "Wait before the stripe for the green arrow";
    return "Jump to the microphone → Record " + groups[this.step];
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.clock += dt * (this.assist ? 0.58 : 1);
    const low = this.sliding;
    if (low) {
      this.vx = this.face * 9;
      this.vy = 0;
    }
    const left = [0, 21, 47, 75, 83, 96.5, 96.5][this.step],
      right = [23.8, 49.8, 77.8, 85.5, 101.7, 117, 117][this.step];
    if (!moveRunner.call(this, dt, low ? this.face : dir, left, right))
      return this.hurt("Jump from the edge. Tap twice for more reach.");
    this.slideTime = Math.max(0, this.slideTime - dt);
    for (const [x, rail] of barriers)
      if (Math.abs(this.x - x) < 0.78 && (rail ? !low : this.y < 0.87))
        return this.hurt(
          rail
            ? "Land first. Slide just before the low rail."
            : "Jump over the striped hurdle.",
        );
    if (this.step < 3 && !this.crossed && this.x >= bridges[this.step]) {
      if (this.light(this.step) !== "lit")
        return this.hurt("Wait for the green arrow before crossing.");
      this.crossed = true;
      this.emit("bell");
    }
    notes.forEach(([x, y], i) => {
      if (
        !(this.a.notes & (1 << i)) &&
        Math.abs(x - this.x) < 1.1 &&
        Math.abs(y - this.y - (low ? 0.55 : 1)) < 1.38
      ) {
        this.a.notes |= 1 << i;
        this.p.relay.notes |= 1 << i;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
  }
}
