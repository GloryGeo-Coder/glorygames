import { bits, total } from "./streets.mjs";
export const bands = ["Brass", "Keys", "Drums"],
  volume = [2, 3, 1],
  ledges = [1.5, 2.6, 3.3],
  spots = [94, 100, 106];
export const quietNotes = ledges.flatMap((y, i) =>
  [
    [3, 1],
    [7, 2.4],
    [12, 2.9],
    [18, 1],
    [24, y + 1],
  ].map(([x, h]) => [x + i * 30, h]),
);
const fresh = () => ({
  active: true,
  heard: 0,
  selected: false,
  round: 0,
  notes: 0,
  miss: false,
  solo: false,
  star: false,
});
export function validQuiet(a) {
  const n = (x, m) => Number.isInteger(x) && x >= 0 && x <= m;
  return (
    !!a &&
    Object.keys(a).length === 8 &&
    ["active", "selected", "miss", "solo", "star"].every(
      (k) => typeof a[k] === "boolean",
    ) &&
    n(a.heard, 3) &&
    n(a.round, 2) &&
    n(a.notes, 32767) &&
    (!(a.selected || a.miss) || a.heard === 3) &&
    (!a.round || a.selected) &&
    (!a.solo || a.round === 2) &&
    (!a.star || a.solo)
  );
}
export function mergeQuiet(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    active: b.active,
    heard: Math.max(a.heard, b.heard),
    selected: a.selected || b.selected,
    round: Math.max(a.round, b.round),
    notes: a.notes | b.notes,
    miss: a.miss || b.miss,
    solo: a.solo || b.solo,
    star: a.star || b.star,
  };
}
export const quietDetail = (a) =>
  (a.solo
    ? "Backstage lift open"
    : a.round === 2
      ? "Enter the lift"
      : a.selected
        ? "Hush Hound " + a.round + "/2"
        : a.heard === 3
          ? "Choose the softest solo"
          : "Musicians " + a.heard + "/3") +
  " · " +
  bits(a.notes) +
  "/15 notes" +
  (a.star ? " · ★ First listen" : "") +
  (a.notes === 32767 ? " · Gold halo" : "");
const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export class Quiet {
  constructor(p, emit, replay = false) {
    if (!p.alex?.paint?.patch) throw Error("Open the rehearsal yard first");
    if (replay && !p.alex.quiet?.solo)
      throw Error("Finish the solo before replay");
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    this.alex = this.quiet = true;
    p.alex.active = true;
    p.alex.paint.active =
      p.alex.alley.active =
      p.roof.active =
      p.market.active =
      p.encore.active =
        false;
    p.alex.quiet ??= fresh();
    p.alex.quiet.active = true;
    this.a = replay ? { ...fresh(), notes: p.alex.quiet.notes } : p.alex.quiet;
    this.t = this.until = 0;
    this.assist = false;
    this.platforms = ledges.flatMap((y, i) => {
      const x = i * 30;
      return [
        [x, x + 10, 0],
        [x + 14 + i * 0.5, x + 29, 0],
        [x + 5.7, x + 8.3, 1.4],
        [x + 10.6, x + 13.4, 1.95, "lift"],
        [x + 22, x + 26, y, "balcony"],
      ];
    });
    this.platforms.push([90, 119, 0]);
    this.spawn();
  }
  get won() {
    return this.a.solo;
  }
  get fight() {
    return this.a.selected && this.a.round < 2;
  }
  get bell() {
    return this.a.round === 0 ? 94 : 106;
  }
  get mic() {
    return 200 - this.bell;
  }
  get plates() {
    return this.a.round === 0 ? [100] : [99, 101];
  }
  get choice() {
    return this.on ? spots.findIndex((x) => Math.abs(this.x - x) < 1.56) : -1;
  }
  get atBalcony() {
    return (
      this.street < 3 &&
      this.on &&
      Math.abs(this.x - 30 * this.street - 24) < 1.7 &&
      Math.abs(this.y - ledges[this.street]) < 0.05
    );
  }
  get power() {
    return 2.8;
  }
  get speed() {
    return this.assist ? 0.64 : 1;
  }
  shutter(i) {
    return 0.5 + 0.5 * Math.sin(this.clock * (1.55 + 0.26 * i) + i);
  }
  surface(n) {
    let [l, r, y, type] = this.platforms[n];
    if (type === "lift") {
      let i = Math.floor(l / 30),
        d = (0.35 + i * 0.28) * Math.sin(this.clock * 1.65);
      l += d;
      r += d;
      y += 0.38 * Math.cos(this.clock * 1.7);
    }
    return { l, r, y, type };
  }
  say(msg, d = 1.45) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = total(this.p) >= 120 ? 4 : 3;
    this.failed = false;
    this.reset();
  }
  reset() {
    this.street = this.a.heard;
    this.x =
      this.street < 3
        ? this.street * 30 + 1.5
        : this.a.round === 2
          ? 110
          : this.a.selected
            ? this.bell
            : 100;
    this.face = this.a.round === 1 ? -1 : 1;
    this.on = this.extra = true;
    this.spent = false;
    this.floor = -1;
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
      this.lure =
      this.alert =
      this.until =
        0;
    this.dog = this.a.round === 2 ? 113 : this.mic;
    this.noise = this.dog;
    this.preview = -1;
    this.releaseDirection = false;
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
    if (this.fight) this.disturb();
  }
  damage(fall = false) {
    if (this.safe && !fall) return;
    this.reset();
    this.safe = 1.5;
    this.releaseDirection = true;
    this.emit("hit");
    this.say(
      fall
        ? "Try the moving platform or jump twice"
        : "Release the arrows. Ring the bell and try again",
    );
    if (--this.hp <= 0) {
      this.failed = true;
      this.emit("retry");
    }
  }
  disturb() {
    if (this.alert) return;
    this.lure = 0;
    this.alert = 2.6;
    this.noise = this.x;
    this.emit("bark");
    this.say("Too loud! Return to the bell and try again");
  }
  context() {
    if (this.won) return "Jam";
    if (this.street < 3)
      return this.a.heard > this.street
        ? "Next"
        : this.shutter(this.street) > 0.54
          ? "Ask"
          : "Wait";
    if (!this.a.selected) return "Pick";
    if (!this.fight) return "Lift";
    return Math.abs(this.x - this.bell) < 1.7 ? "Ring" : "Solo";
  }
  objective() {
    if (this.won) return "Solo saved! Pause to replay or jam with the band.";
    if (this.t < this.until) return this.msg;
    const i = this.street;
    if (i < 3) {
      if (this.a.heard > i)
        return bands[i] + " · " + volume[i] + " of 3 bars. Press Next or E.";
      if (!this.atBalcony)
        return this.x < 30 * i + 16
          ? "Reach the " + bands[i] + " balcony → Jump twice across the gap"
          : "Jump onto the balcony → Ask when the shutters open";
      return this.shutter(i) > 0.54
        ? "Press Ask or E now · Remember the number of bars"
        : "Wait for the shutters to open";
    }
    if (!this.a.selected)
      return "Which solo was softest? Stand under the fewest bars and Pick.";
    if (!this.fight)
      return "The pup is resting. Enter the backstage lift on the right →";
    if (this.lure > 0)
      return (
        (this.mic > 100 ? "Right →" : "← Left") +
        " Jump over striped metal. Press Solo at the mic · " +
        Math.ceil(this.lure / this.speed) +
        "s"
      );
    return (
      (this.bell < 100 ? "← Left" : "Right →") +
      " Ring the bell to lure Hush Hound. Avoid dashing."
    );
  }
  use() {
    const a = this.a,
      i = this.street;
    if (this.won) return this.emit("duet");
    if (i < 3) {
      if (a.heard > i) {
        this.reset();
        return;
      }
      if (!this.atBalcony)
        return this.say("Land on the balcony beside the musician");
      if (this.shutter(i) <= 0.54)
        return this.say("Wait for the shutters to open", 0.5);
      a.heard++;
      this.until = 0;
      this.emit("solo" + i);
      this.emit("save");
      return;
    }
    if (!a.selected) {
      if (this.choice < 0) return this.say("Stand under a musician’s sign");
      this.emit("solo" + this.choice);
      if (volume[this.choice] !== Math.min(...volume)) {
        a.miss = true;
        this.emit("save");
        return this.say("Listen again. Fewer bars means softer.");
      }
      a.selected = true;
      this.reset();
      this.emit("save");
      return;
    }
    if (!this.fight) {
      if (!this.on || Math.abs(this.x - 115) > 1.6)
        return this.say("Stand inside the lift on the right");
      a.solo = this.p.alex.quiet.solo = true;
      if (!a.miss) a.star = this.p.alex.quiet.star = true;
      this.emit("save");
      this.emit("duet");
      this.emit("win");
      return;
    }
    if (this.on && Math.abs(this.x - this.bell) < 1.7) {
      this.lure = a.round ? 5.4 : 7;
      this.alert = this.until = 0;
      this.emit("bell");
      return;
    }
    if (!this.lure) return this.say("Ring the bell first");
    if (!this.on || Math.abs(this.x - this.mic) > 1.7)
      return this.say("Reach the microphone on the opposite mat");
    a.round++;
    this.reset();
    this.emit("solo2");
    this.emit("save");
  }
  update(dt, dir) {
    if (this.failed) return;
    const d = dt * this.speed;
    this.t += dt;
    this.clock += d;
    this.safe = Math.max(0, this.safe - dt);
    const i = this.street,
      base = i * 30,
      wasOn = this.on;
    if (this.floor >= 0) {
      const s = this.surface(this.floor);
      this.x += s.l - this.lastL;
      this.y = s.y;
    }
    this.coyote = this.on ? 0.11 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 10;
      this.on = false;
      this.buffer = this.coyote = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    // Do not carry a held direction across a checkpoint teleport.
    if (!dir) this.releaseDirection = false;
    if (this.releaseDirection) dir = 0;
    if (dir) this.face = dir;
    if (this.dashTime) {
      this.dashTime = Math.max(0, this.dashTime - dt);
      this.vx = this.face * 14;
      this.vy = Math.max(this.vy, 0);
    } else this.vx += clamp(dir * 6 - this.vx, -46 * dt, 46 * dt);
    this.x = clamp(
      this.x + dt * this.vx,
      base + 0.3,
      i < 3 ? base + 28 : this.a.round === 2 ? 118 : 109,
    );
    const prev = this.y;
    this.vy -= 23 * dt;
    this.y += this.vy * dt;
    this.floor = -1;
    this.on = false;
    for (let n = 0; n < this.platforms.length; n++) {
      const s = this.surface(n);
      if (
        this.vy > 0 ||
        prev < s.y - 0.055 ||
        this.y > s.y ||
        this.x < s.l - 0.14 ||
        this.x > s.r + 0.14
      )
        continue;
      this.floor = n;
      this.lastL = s.l;
      this.y = s.y;
      this.vy = 0;
      this.on = this.extra = true;
      if (!this.dashTime) this.spent = false;
    }
    if (this.y < -2.6) return this.damage(true);
    quietNotes.forEach(([x, y], n) => {
      if (
        !(this.a.notes & (1 << n)) &&
        Math.hypot(this.x - x, this.y + 0.85 - y) < 1
      ) {
        this.a.notes |= 1 << n;
        this.p.alex.quiet.notes |= 1 << n;
        this.emit("alexCoin");
        this.emit("save");
        if (this.a.notes === 32767)
          this.say("Gold halo! All 15 notes collected");
      }
    });
    if (i === 3 && !this.a.selected && this.choice !== this.preview) {
      this.preview = this.choice;
      if (this.preview >= 0) this.emit("solo" + this.preview);
    }
    if (!this.fight) return;
    this.lure = Math.max(0, this.lure - d);
    this.alert = Math.max(0, this.alert - d);
    const metal = this.plates.some((x) => Math.abs(this.x - x) < 0.73);
    if (this.on && metal && (!wasOn || Math.abs(this.vx) > 0.1) && !this.alert)
      this.disturb();
    const target = this.alert ? this.noise : this.lure ? this.bell : this.mic;
    this.dog += clamp(target - this.dog, -d * 7, d * 7);
    if (
      this.alert &&
      this.alert < 2.15 &&
      Math.abs(this.x - this.dog) < 0.85 &&
      this.y < 1.18
    )
      this.damage();
  }
}
