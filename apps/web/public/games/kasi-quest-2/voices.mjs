import { bits, total } from "./streets.mjs";
import { moveRunner } from "./rooftop-motion.mjs";
// Each successful crossing restores a part to the rooftop band.
export const phrases = [
  [0, 1],
  [2, 1, 0],
  [0, 2, 1, 2],
];
export function bandNotes(round, beat) {
  const step = beat % 16,
    parts = [];
  if (round >= 1 && [1, 4, 9, 12].includes(step))
    parts.push([156, 0.18, "sine", 64, 0.1]);
  if (round >= 2 && [2, 6, 10, 14].includes(step)) {
    const f = step === 6 ? 622.25 : 523.25;
    parts.push([f, 0.36, "triangle", f, 0.045]);
  }
  if (round >= 3 && [3, 7, 11].includes(step)) {
    const f = step === 7 ? 466.16 : 392;
    parts.push(
      [f, 0.43, "triangle", f, 0.055],
      [2 * f, 0.27, "sine", 2 * f, 0.025],
    );
  }
  return parts;
}
export const heights = [1.4, 2.45, 3.25],
  hoops = [2.1, 3.05, 4.45];
export const voiceNotes = heights.flatMap((y, i) =>
  [
    [3, 1],
    [7, 2.35],
    [12, 2.9],
    [18, 1],
    [24, y + 1],
  ].map(([x, h]) => [x + i * 30, h]),
);
const fresh = () => ({
  active: true,
  masts: 0,
  round: 0,
  notes: 0,
  miss: false,
  live: false,
  star: false,
});
export function validVoices(a) {
  const n = (v, m) => Number.isInteger(v) && v >= 0 && v <= m;
  return (
    !!a &&
    Object.keys(a).length === 7 &&
    ["active", "miss", "live", "star"].every(
      (k) => typeof a[k] === "boolean",
    ) &&
    n(a.masts, 3) &&
    n(a.round, 3) &&
    n(a.notes, 32767) &&
    (!a.round || a.masts === 3) &&
    (!a.live || a.round === 3) &&
    (!a.star || a.live)
  );
}
export function mergeVoices(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    masts: Math.max(a.masts, b.masts),
    round: Math.max(a.round, b.round),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    live: a.live || b.live,
    star: a.star || b.star,
  };
}
export const voicesDetail = (a) =>
  (a.live
    ? "Alexandra live · Duet badge"
    : a.round === 3
      ? "Broadcast with Zee"
      : a.masts === 3
        ? "Echo Fan " + a.round + "/3"
        : "Roof relays " + a.masts + "/3") +
  " · " +
  bits(a.notes) +
  "/15 notes" +
  (a.star ? " · ★ Unbroken duet" : "") +
  (a.notes === 32767 ? " · Gold halo" : "");
export class Voices {
  constructor(p, emit, replay = false) {
    if (!p.alex?.quiet?.solo || (replay && !p.alex.voices?.live))
      throw Error("Finish the previous performance first");
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    this.alex = this.voices = p.alex.active = true;
    for (const m of [
      p.alex.quiet,
      p.alex.paint,
      p.alex.alley,
      p.roof,
      p.market,
      p.encore,
    ])
      m.active = false;
    p.alex.voices ??= fresh();
    p.alex.voices.active = true;
    this.a = replay
      ? { ...fresh(), notes: p.alex.voices.notes }
      : p.alex.voices;
    this.t = 0;
    this.assist = false;
    this.power = 3;
    this.platforms = heights.flatMap((y, i) => {
      let x = 30 * i;
      return [
        [x, x + 10, 0],
        [x + 14 + i * 0.5, x + 29, 0],
        [x + 5.6, x + 8.4, 1.35],
        [x + 10.35, x + 13.65, 1.85, "lift"],
        [x + 22, x + 26, y, "mast"],
      ];
    });
    this.platforms.push([90, 119, 0]);
    this.spawn();
  }
  get won() {
    return this.a.live;
  }
  get fight() {
    return this.a.masts === 3 && this.a.round < 3;
  }
  get call() {
    return this.a.round === 1 ? 106 : 94;
  }
  get reply() {
    return 200 - this.call;
  }
  get speed() {
    return this.assist ? 0.64 : 1;
  }
  get height() {
    return hoops[this.a.round] ?? 0;
  }
  get gust() {
    return Math.sin(this.clock * 2.1 + 0.4) > -0.15;
  }
  get wind() {
    if (!this.gust) return 0;
    if (this.fight)
      return (this.call < 100 ? -1 : 1) * (1.1 + this.a.round * 0.65);
    return this.street < 3 && this.x % 30 > 8 && this.x % 30 < 21
      ? [-1.35, 1.6, -2.35][this.street]
      : 0;
  }
  surface(n) {
    let [l, r, y, type] = this.platforms[n];
    if (type === "lift") {
      let d = 0.65 * Math.sin(this.clock * 1.4);
      l += d;
      r += d;
      y += 0.32 * Math.sin(this.clock * 1.7);
    }
    return { l, r, y, type };
  }
  say(msg, d = 1.45) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.failed = false;
    this.hp = total(this.p) >= 120 ? 4 : 3;
    this.reset();
  }
  reset() {
    this.street = this.a.masts;
    this.x =
      this.street < 3 ? 30 * this.street + 1.5 : this.fight ? this.call : 110;
    this.face = this.fight && this.call === 106 ? -1 : 1;
    this.on = this.extra = true;
    this.floor = -1;
    this.spent = this.tagged = this.releaseDirection = false;
    this.y =
      this.vy =
      this.vx =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.clock =
      this.safe =
      this.cool =
      this.stun =
      this.kick =
      this.pulseAge =
      this.timer =
      this.until =
        0;
  }
  jump() {
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.spent || this.dashTime) return;
    this.spent = true;
    this.dashTime = 0.18;
    this.emit("dash");
  }
  damage() {
    this.a.miss = true;
    this.reset();
    this.releaseDirection = true;
    this.emit("hit");
    this.emit("save");
    this.say("Try again. Jump from the edge or dash in midair.");
    if (--this.hp <= 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  near(x) {
    return this.on && Math.abs(this.x - x) < 1.72;
  }
  get atMast() {
    return (
      this.street < 3 &&
      this.near(this.street * 30 + 24) &&
      Math.abs(this.y - heights[this.street]) < 0.03
    );
  }
  context() {
    return this.won
      ? "Duet"
      : this.street < 3
        ? this.a.masts > this.street
          ? "Next"
          : "Tune"
        : !this.fight
          ? "Live"
          : this.timer
            ? "Reply"
            : "Call";
  }
  objective() {
    if (this.t < this.until) return this.msg;
    if (this.won) return "Two voices on air! Play the duet or pause to replay.";
    if (this.street < 3) {
      if (this.a.masts > this.street) return "Relay saved. Press Next or E.";
      if (this.atMast) return "Press Tune or E beside the gold aerial.";
      if (this.x % 30 > 17)
        return "Jump twice onto the high roof and tune the aerial →";
      return (
        "Cross the gap → Double jump or dash. " +
        (this.wind < 0
          ? "Headwind!"
          : this.wind > 0
            ? "Tailwind!"
            : "Watch the ribbons.")
      );
    }
    if (!this.fight)
      return "Join Zee at the mast on the right → Press Live or E.";
    if (!this.timer && this.near(this.call))
      return "Press Call or E here. Then jump through the ring.";
    if (this.tagged && this.near(this.reply))
      return (
        "Press Reply or E now · " + Math.ceil(this.timer / this.speed) + "s"
      );
    const goal = this.tagged ? this.reply : 100;
    let dir = this.x < goal ? "→" : "←";
    if (!this.timer)
      return (
        (this.x > this.call ? "← Left" : "Right →") +
        " gold mic · Press Call or E to start the duet."
      );
    return (
      dir +
      " " +
      (this.tagged
        ? "Land at the blue mic and press Reply or E"
        : this.a.round === 2
          ? "Jump twice through the high ring"
          : "Jump through the glowing ring") +
      " · " +
      Math.ceil(this.timer / this.speed) +
      "s"
    );
  }
  use() {
    const a = this.a;
    if (this.won) return this.emit("duet");
    if (this.street < 3) {
      if (a.masts > this.street) return this.reset();
      if (!this.atMast)
        return this.say("Land beside the rooftop aerial on the right.");
      a.masts++;
      this.until = 0;
      this.emit("solo" + this.street);
      this.emit("save");
      return;
    }
    if (!this.fight) {
      if (!this.near(115))
        return this.say("Stand beside Zee at the broadcast mast →");
      a.live = this.p.alex.voices.live = true;
      if (!a.miss) a.star = this.p.alex.voices.star = true;
      this.emit("save");
      this.emit("duet");
      this.emit("win");
      return;
    }
    if (!this.timer) {
      if (!this.near(this.call))
        return this.say("Start on the gold microphone pad.");
      this.timer = 7 - this.a.round;
      this.tagged = false;
      this.until = 0;
      this.emit("fanCall");
      return;
    }
    if (!this.tagged || !this.near(this.reply))
      return this.say(
        this.tagged ? "Land at the blue microphone." : "Catch the ring first!",
        0.6,
      );
    this.emit("fanReply");
    a.round++;
    this.reset();
    this.releaseDirection = true;
    this.emit("save");
  }
  update(dt, dir) {
    if (this.failed) return;
    const d = dt * this.speed;
    this.t += dt;
    this.clock += d;
    this.pulseAge = Math.max(0, this.pulseAge - dt);
    if (
      !moveRunner.call(
        this,
        dt,
        dir,
        30 * this.street,
        this.street < 3 ? 30 * this.street + 28 : this.fight ? 109 : 118,
        this.on ? 0 : this.wind * this.speed,
      )
    )
      return this.damage();
    voiceNotes.forEach(([x, y], n) => {
      if (
        !(this.a.notes & (1 << n)) &&
        Math.hypot(this.x - x, this.y + 0.85 - y) < 1
      ) {
        this.a.notes |= 1 << n;
        this.p.alex.voices.notes |= 1 << n;
        this.emit("alexCoin");
        this.emit("save");
      }
    });
    if (!this.timer) return;
    this.timer = Math.max(0, this.timer - d);
    if (!this.timer) {
      this.a.miss = true;
      this.reset();
      this.releaseDirection = true;
      this.emit("save");
      this.emit("hit");
      this.say("Echo faded. Call again. Pause for slower timing.");
      return;
    }
    if (
      !this.tagged &&
      Math.hypot(this.x - 100, this.y + 0.95 - this.height) < 1.13
    ) {
      this.tagged = true;
      this.pulseAge = 0.34;
      this.until = 0;
      this.emit("alexCoin");
    }
  }
}
