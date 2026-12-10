import { moveRunner } from "./rooftop-motion.mjs";
import { bits } from "./streets.mjs";

export const beat = 60 / 106,
  allSuns = (1 << 20) - 1;
export const stalls = [
  "Fruit canopy",
  "Fabric canopy",
  "Market stage",
  "First sail",
  "Final sail",
];
export const start = (i) => 3 + 20 * i,
  post = (i) => start(i) + 12,
  latch = (i) => start(i) + 20;
const fresh = () => ({
  active: true,
  step: 0,
  suns: 0,
  miss: false,
  star: false,
});
export function validShower(a) {
  return (
    !!a &&
    Object.keys(a).length === 5 &&
    ["active", "miss", "star"].every((k) => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) &&
    a.step >= 0 &&
    a.step <= 10 &&
    Number.isInteger(a.suns) &&
    a.suns >= 0 &&
    a.suns <= allSuns &&
    (!a.star || a.step === 10)
  );
}
export function mergeShower(old, next) {
  if (!old || !next) return next ?? { ...old, active: false };
  return {
    ...next,
    step: Math.max(old.step, next.step),
    suns: old.suns | next.suns,
    miss: old.miss || next.miss,
    star: old.star || next.star,
  };
}
export const showerDetail = (a) =>
  [
    a.step === 10
      ? "Drying deck open · Wind indicator earned"
      : stalls[Math.floor(a.step / 2)] +
        (a.step % 2 ? " · Shelter post" : " · Approach"),
    bits(a.suns) + "/20 suns",
    a.suns === allSuns ? "Sun halo" : "",
    a.star ? "★ Clean crossing" : "",
  ]
    .filter(Boolean)
    .join(" · ");

// All openings, ferries and landing edges are shared by physics and scenery.
export const decks = [{ l: 0, r: 7.4 }];
export const suns = [];
for (let i = 0; i < 5; i++) {
  const x = start(i),
    ferry = i === 2 || i === 4;
  if (ferry) decks.push({ l: x + 6, r: x + 8.7, ferry: true });
  decks.push({ l: x + (ferry ? 10 : i === 0 ? 6.1 : 7.2), r: x + 14.2 });
  decks.push({
    l: x + 14.2 + [0, 1.55, 2.35, 1.85, 3.15][i],
    r: x + (i === 4 ? 28 : 24.4),
  });
  for (const [dx, y] of [
    [2, 1],
    [6.7, 2.45],
    [12, 1.04],
    [16, i === 0 ? 1.08 : 2.35],
  ])
    suns.push([x + dx, y]);
}
export function wind(i, clock, assist = false) {
  const rest = [9, 8, 7, 6, 5][i] * beat,
    warning = 2 * beat,
    blast = (i < 3 ? 3 : 4) * beat;
  if (assist) return { state: "calm", left: Infinity, force: 0 };
  const t = clock % (rest + warning + blast);
  if (t < rest) return { state: "calm", left: rest - t, force: 0 };
  if (t < rest + warning)
    return { state: "warning", left: rest + warning - t, force: 0.36 };
  return { state: "gust", left: rest + warning + blast - t, force: 1 };
}
export class Shower {
  constructor(p, emit, replay = false) {
    if (p.mirror?.step !== 36 || (replay && p.shower?.step !== 10))
      throw Error("Finish The Mirror Crew first");
    this.shower = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.mirror.active = false;
    p.shower ??= fresh();
    p.shower.active = true;
    this.a = replay ? { ...fresh(), suns: p.shower.suns } : p.shower;
    this.t = 0;
    this.assist = false;
    this.platforms = decks;
    this.spawn();
  }
  get step() {
    return this.a.step;
  }
  get won() {
    return this.step === 10;
  }
  get lane() {
    return Math.min(4, Math.floor(this.step / 2));
  }
  get fight() {
    return this.lane >= 3 && !this.won;
  }
  get checkpoint() {
    return this.won
      ? latch(4)
      : this.step % 2
        ? post(this.lane)
        : start(this.lane);
  }
  get distance() {
    return this.x - start(this.lane);
  }
  get weather() {
    return wind(this.lane, this.clock, this.assist || this.won);
  }
  get exposed() {
    return this.distance > 13.55;
  }
  get atLatch() {
    return this.on && Math.abs(this.x - latch(this.lane)) <= 1.64;
  }
  get pose() {
    return this.won ? Math.floor(this.t / beat) % 3 : -1;
  }
  surface(i) {
    const d = decks[i],
      shift = d.ferry ? 0.48 * Math.sin(this.t * 1.7 + i) : 0;
    return {
      l: d.l + shift,
      r: d.r + shift,
      y: d.ferry ? 0.16 + 0.12 * Math.cos(this.t * 2.1 + i) : 0,
    };
  }
  spawn() {
    this.hp = 3;
    this.failed = false;
    this.reset();
    this.releaseDirection = false;
  }
  reset() {
    this.x = this.checkpoint;
    this.face = 1;
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.coyote =
      this.dashTime =
      this.pulseAge =
      this.until =
        0;
    this.on = this.extra = true;
    this.floor = -1;
    this.releaseDirection = true;
    this.msg = "";
    // A fresh shelter always gives a full warning and gust to observe before GO.
    this.clock = this.step % 2 ? [9, 8, 7, 6, 5][this.lane] * beat : 0;
  }
  say(msg, d = 1.7) {
    this.msg = msg;
    this.until = this.t + d;
  }
  jump() {
    if (this.failed) return;
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    }
  }
  dash() {
    if (this.failed || this.won) return;
    this.reset();
    this.say(
      this.step % 2
        ? "Back in shelter · Watch the sock"
        : "Back at the crossing",
    );
  }
  miss(msg) {
    if (this.won) {
      this.reset();
      this.say("Back at the drying deck");
      return;
    }
    this.hp--;
    this.a.miss = true;
    this.reset();
    this.say(msg, 2.1);
    this.emit("wrongShape");
    this.emit("save");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
    }
  }
  context() {
    return this.won
      ? "Cheer"
      : this.atLatch
        ? this.weather.state === "calm"
          ? "Latch"
          : "Wait"
        : "Hint";
  }
  objective() {
    if (this.won) return "Drying deck open · Wind indicator earned";
    const w = this.weather,
      sec = Number.isFinite(w.left) ? " · " + w.left.toFixed(1) + "s" : "";
    if (this.atLatch)
      return w.state === "calm"
        ? "SLACK · Tap Latch or E" + sec
        : this.fight
          ? "Tail flick! Return to shelter now"
          : "Wait for the sock to hang down";
    if (this.distance > 20) return "← Return to the gold latch";
    if (!(this.step % 2))
      return this.distance < 3
        ? "Run right → Jump at the striped edge"
        : this.distance < 10
          ? "Jump again in the air → Reach the post"
          : "Reach the striped post →";
    if (this.fight && w.state !== "calm")
      return this.exposed
        ? "← Get behind the post!"
        : w.state === "warning"
          ? "STAY · Tail flick" + sec
          : "SHELTER · Wait for GO" + sec;
    if (this.distance < 10) return "Return to the striped post →";
    if (w.state === "calm")
      return (this.lane ? "GO → Jump to gold" : "GO → Run to gold") + sec;
    return "→ Reach gold · Latch when the sock drops";
  }
  use() {
    if (this.failed) return;
    if (this.won) {
      this.pulseAge = 0.34;
      this.emit("circleWin");
      return;
    }
    if (!(this.step % 2) || !this.atLatch || this.weather.state !== "calm") {
      this.say(
        this.fight
          ? "Stay at the striped post until GO. Then jump and latch."
          : "Jump twice to cross. Stand inside gold and latch when the sock drops.",
        2.8,
      );
      return;
    }
    this.a.step++;
    this.hp = 3;
    this.pulseAge = 0.34;
    this.clock = 0;
    this.until = 0;
    if (this.won) {
      this.a.star = !this.a.miss;
      this.p.shower.star ||= this.a.star;
      this.emit("circleWin");
    } else {
      this.emit("bell");
      this.say(
        [
          "",
          "Fruit stall open! Jump to the next post",
          "Fabric secured! Use the floating board",
          "Gust Gecko! Shelter when the tail rises",
          "One sail left · Watch the shorter calm",
        ][this.lane],
        2.6,
      );
    }
    this.emit("save");
    if (this.won) this.emit("win");
  }
  update(dt, dir) {
    if (this.failed) return;
    this.t += dt;
    this.pulseAge = Math.max(0, this.pulseAge - dt);
    const before = this.weather.state;
    this.clock += dt;
    const w = this.weather;
    if (before !== w.state && !this.won) {
      this.emit(
        w.state === "calm"
          ? "shape2"
          : w.state === "warning"
            ? "shape1"
            : "shape0",
      );
    }
    const drift =
      !this.fight && this.exposed && !this.atLatch && w.state === "gust"
        ? -1.05
        : 0;
    if (
      !moveRunner.call(
        this,
        dt,
        dir,
        0,
        this.won ? 110.6 : latch(this.lane) + 1.38,
        drift,
      )
    )
      return this.miss("Jump at the stripe · Jump again in midair");
    if (this.fight && this.exposed && w.state === "gust")
      return this.miss("Gust! Wait by the post for GO · Pause for steady air");
    let changed = false;
    if (!this.won && !(this.step % 2) && this.distance >= 10.65) {
      this.a.step++;
      changed = true;
      this.emit("shape1");
      this.say(
        this.fight
          ? "Post saved · Stay here until GO"
          : "Post saved · Find the gold latch",
      );
    }
    suns.forEach(([x, y], i) => {
      if (
        !(this.a.suns & (1 << i)) &&
        Math.abs(x - this.x) < 1.05 &&
        Math.abs(y - this.y - 1) < 1.68
      ) {
        this.a.suns |= 1 << i;
        this.p.shower.suns |= 1 << i;
        this.emit("alexCoin");
        changed = true;
      }
    });
    if (changed) this.emit("save");
  }
}
