import { validVoices, mergeVoices } from "./voices.mjs";
import { validQuiet, mergeQuiet } from "./quiet.mjs";
import { validPaint, mergePaint } from "./paint.mjs";
import { validAlley, mergeAlley } from "./alley.mjs";
import { bits, total } from "./streets.mjs";
export const symbols = ["Sun", "Moon", "Star"],
  calls = [[0], [2, 1], [1, 0, 2]],
  duels = [
    [0, 2],
    [2, 1, 0],
  ],
  base = 96;
export const freshAlex = () => ({
  active: true,
  answered: 0,
  heard: 0,
  bots: 0,
  notes: 0,
  round: 0,
  live: false,
});
export function validAlex(a) {
  const n = (v, m) => Number.isInteger(v) && v >= 0 && v <= m;
  if (
    !a ||
    Object.keys(a).length !==
      7 +
        Number(Object.hasOwn(a, "alley")) +
        Number(Object.hasOwn(a, "voices")) +
        Number(Object.hasOwn(a, "quiet")) +
        Number(Object.hasOwn(a, "paint")) ||
    (Object.hasOwn(a, "voices") &&
      (!a.quiet?.solo ||
        !validVoices(a.voices) ||
        (a.voices.active &&
          (a.quiet.active || a.paint?.active || a.alley?.active)))) ||
    (Object.hasOwn(a, "quiet") &&
      (!a.paint?.patch ||
        !validQuiet(a.quiet) ||
        (a.quiet.active && (a.paint.active || a.alley?.active)))) ||
    (Object.hasOwn(a, "paint") &&
      (a.alley?.round !== 3 ||
        !validPaint(a.paint) ||
        (a.paint.active && a.alley.active))) ||
    (Object.hasOwn(a, "alley") && (!a.live || !validAlley(a.alley))) ||
    typeof a.active !== "boolean" ||
    typeof a.live !== "boolean" ||
    !n(a.answered, 3) ||
    !n(a.heard, 7) ||
    !n(a.bots, 7) ||
    !n(a.notes, 32767) ||
    !n(a.round, 2)
  )
    return false;
  const required = (1 << a.answered) - 1,
    allowed = (1 << Math.min(3, a.answered + 1)) - 1;
  return (
    (a.heard & required) === required &&
    (a.bots & required) === required &&
    (a.heard | a.bots) <= allowed &&
    (!a.round || a.answered === 3) &&
    (!a.live || a.round === 2)
  );
}
export function mergeAlex(a, b) {
  if (!a || !b) return b ?? { ...a, active: false };
  return {
    ...(a.voices || b.voices
      ? { voices: mergeVoices(a.voices, b.voices) }
      : {}),
    ...(a.quiet || b.quiet ? { quiet: mergeQuiet(a.quiet, b.quiet) } : {}),
    ...(a.paint || b.paint ? { paint: mergePaint(a.paint, b.paint) } : {}),
    ...(a.alley || b.alley ? { alley: mergeAlley(a.alley, b.alley) } : {}),
    active: b.active,
    answered: Math.max(a.answered, b.answered),
    heard: a.heard | b.heard,
    bots: a.bots | b.bots,
    notes: a.notes | b.notes,
    round: Math.max(a.round, b.round),
    live: a.live || b.live,
  };
}
export function alexDetail(a) {
  return (
    (a.live
      ? "Zee’s balcony unlocked"
      : a.answered < 3
        ? "Horn calls " + a.answered + "/3"
        : a.round < 2
          ? "Shutter Snap " + a.round + "/2"
          : "Play the duet with Zee") +
    " · " +
    bits(a.notes) +
    "/15 notes" +
    (a.notes === 32767 ? " · Gold halo" : "")
  );
}
const near = (a, b, r) => Math.abs(a - b) <= r,
  clamp = (x, a, b) => Math.max(a, Math.min(x, b));
export const order = [
  [2, 0, 1],
  [1, 2, 0],
  [0, 2, 1],
];
export const bellX = (i, k) => 32 * i + 20 + order[i].indexOf(k) * 4;
export const balcony = (k) => base + 5 + k * 5;
export const notes = Array.from({ length: 15 }, (_, n) => [
  32 * Math.floor(n / 5) + [5, 8, 11.7, 15, 26][n % 5],
  [1, 2.45, 2.7, 2.65, 3.65][n % 5],
]);
export class Alex {
  constructor(p, emit, replay = false) {
    if (!p.roof?.live) throw Error("Earn the Alexandra pass first");
    this.alex = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.alex ??= freshAlex();
    p.alex.active = true;
    if (p.alex.voices) p.alex.voices.active = false;
    if (p.alex.quiet) p.alex.quiet.active = false;
    if (p.alex.paint) p.alex.paint.active = false;
    if (p.alex.alley) p.alex.alley.active = false;
    p.roof.active = p.market.active = p.encore.active = false;
    this.a = replay ? { ...freshAlex(), notes: p.alex.notes } : p.alex;
    this.t =
      this.clock =
      this.until =
      this.flash =
      this.stun =
      this.pulseAge =
        0;
    this.assist = false;
    this.platforms = [];
    for (let i = 0; i < 3; i++) {
      const x = i * 32;
      this.platforms.push(
        [x, x + 10, 0],
        [x + 13 + i * 0.55, x + 32, 0],
        [x + 6.6, x + 9.1, 1.5],
        [x + 14.2, x + 16.6, 1.65],
        [x + 24.6, x + 27.3, 2.65],
      );
      if (i > 0) this.platforms.push([x + 10, x + 12, 0.38, "lift"]);
    }
    this.platforms.push(
      [base, base + 21, 0],
      ...[0, 1, 2].map((k) => [
        balcony(k) - 1.32,
        balcony(k) + 1.32,
        [1.45, 2.65, 1.85][k],
        "balcony" + k,
      ]),
    );
    this.spawn();
  }
  get won() {
    return this.a.live;
  }
  get fight() {
    return this.a.answered === 3 && this.a.round < 2;
  }
  get pattern() {
    return this.fight ? duels[this.a.round] : (calls[this.a.answered] ?? []);
  }
  get target() {
    return this.pattern[this.step];
  }
  get timed() {
    return this.fight && this.left > 0;
  }
  get power() {
    return total(this.p) >= 30 ? 4.6 : 3.4;
  }
  get activeWindow() {
    return this.t < this.flash
      ? (this.pattern[Math.floor((this.t - this.start) / 0.66)] ?? -1)
      : -1;
  }
  say(msg, d = 1.25) {
    this.msg = msg;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = total(this.p) >= 120 ? 4 : 3;
    this.failed = false;
    this.reset();
  }
  reset() {
    this.x = this.a.answered * 32 + (this.a.answered === 3 ? 2 : 1.4);
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.cool =
      this.safe =
      this.left =
      this.step =
      this.stun =
      this.flash =
      this.pulseAge =
        0;
    this.on = this.extra = true;
    this.coyote = 0.1;
    this.face = 1;
    this.floor = -1;
  }
  surface(n) {
    let [l, r, y, type] = this.platforms[n];
    if (type === "lift") {
      const d = 0.85 * Math.sin(this.clock * 1.8 + l);
      l += d;
      r += d;
      y += 0.38 * Math.cos(this.clock * 2);
    }
    return { l, r, y, type };
  }
  bot(i) {
    return {
      x: 32 * i + 7.35 + 1.35 * Math.sin(this.clock * (1.65 + i * 0.37)),
      y: 0.53 + i * 0.46 * Math.abs(Math.sin(this.clock * 2.4)),
      closed: i === 2 && Math.cos(this.clock * 2) > 0.12,
    };
  }
  gate(i) {
    const t = (this.clock + i * 0.7) % (3.6 - i * 0.25);
    return {
      x: 32 * i + 17.95,
      up: t > 1.72,
      warn: t > 1.24 && t <= 1.72,
      h: 0.85 + 0.52 * i,
    };
  }
  wave() {
    return this.timed && this.a.round === 1
      ? base + 19 - ((this.elapsed * 5.4) % 21)
      : -100;
  }
  jump() {
    if (this.on || this.coyote > 0) this.buffer = 0.14;
    else if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.emit("spring");
    } else this.buffer = 0.12;
  }
  listen() {
    if (!this.pattern.length) return;
    this.start = this.t;
    this.flash = this.t + this.pattern.length * 0.66;
    this.emit("horn");
  }
  replayCall() {
    if (this.fight || this.a.heard & (1 << this.a.answered)) this.listen();
  }
  damage(msg, fall = false) {
    if (this.failed || (!fall && this.safe > 0)) return;
    this.emit("hit");
    this.hp--;
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
      return;
    }
    if (fall) this.reset();
    else {
      this.vy = 6;
      this.on = false;
      this.floor = -1;
      this.stun = this.t + 0.22;
    }
    this.safe = 1.45;
    this.say(msg);
  }
  clear(i) {
    this.a.bots |= 1 << i;
    this.emit("catch" + (i + 1));
    this.emit("save");
    this.say("Drum bot quiet! Cross to the windows.");
  }
  context() {
    const i = this.a.answered;
    if (this.won) return "Duet";
    if (i === 3) {
      if (!this.fight) return near(this.x, base + 19, 1.6) ? "Duet" : "To Zee";
      if (!this.timed) return near(this.x, base + 2, 1.5) ? "Start" : "To mic";
      return "Answer";
    }
    if (near(this.x, i * 32 + 2, 1.45))
      return this.a.heard & (1 << i) ? "Listen" : "Call";
    if (this.x >= i * 32 + 18.65) return "Answer";
    return this.cool > 0 ? this.cool.toFixed(1) : "Pulse";
  }
  use() {
    const i = this.a.answered;
    if (this.won) {
      this.emit("duet");
      return;
    }
    if (i === 3) {
      if (!this.fight) {
        if (near(this.x, base + 19, 1.6) && this.on) {
          this.a.live = true;
          this.emit("save");
          this.emit("duet");
          this.emit("win");
        }
        return;
      }
      if (!this.timed) {
        if (near(this.x, base + 2, 1.5) && this.on) {
          this.left = this.a.round ? 15 : 12;
          this.elapsed = 0;
          this.step = 0;
          this.listen();
          this.until = 0;
        } else this.say("Start at the microphone on the left");
        return;
      }
      if (
        !this.on ||
        this.floor < 0 ||
        this.surface(this.floor).type !== "balcony" + this.target
      ) {
        this.say("Land on the open balcony before answering");
        return;
      }
      this.emit("reply" + this.target);
      this.step++;
      if (this.step === this.pattern.length) {
        this.a.round++;
        this.reset();
        this.emit("save");
        this.say(
          this.fight
            ? "First reply saved! Start the final call."
            : "Shutters open! Join Zee on the right.",
          2,
        );
      }
      return;
    }
    if (near(this.x, i * 32 + 2, 1.45)) {
      this.a.heard |= 1 << i;
      this.emit("save");
      this.listen();
      this.until = 0;
      return;
    }
    if (this.x < i * 32 + 18.65) {
      if (this.cool > 0) return;
      this.cool = total(this.p) >= 75 ? 0.85 : 1.45;
      this.pulseAge = 0.34;
      this.emit("pulse");
      const b = this.bot(i);
      if (
        !(this.a.bots & (1 << i)) &&
        Math.hypot(this.x - b.x, this.y + 0.9 - b.y) < this.power
      ) {
        if (b.closed) this.say("Blue shell! Wait for it to open.");
        else this.clear(i);
      }
      return;
    }
    if (!(this.a.heard & (1 << i))) {
      this.say("Return left and play the horn call first");
      return;
    }
    if (!(this.a.bots & (1 << i))) {
      this.say("Clear the drum bot on the left first");
      return;
    }
    const k = [0, 1, 2].find((k) => near(this.x, bellX(i, k), 1.23));
    if (k === undefined || !this.on || this.y > 0.1) {
      this.say("Stand on a street symbol and press Answer");
      return;
    }
    if (k !== this.target) {
      this.step = 0;
      this.listen();
      this.say("Try the call again", 0.7);
      return;
    }
    this.emit("reply" + k);
    this.step++;
    if (this.step === this.pattern.length) {
      this.a.answered++;
      this.step = 0;
      this.flash = 0;
      this.emit("save");
      this.say(
        this.fight
          ? "Balcony checkpoint! Meet Shutter Snap →"
          : "Gate open! Follow the next call →",
        2,
      );
    }
  }
  objective() {
    if (this.t < this.until) return this.msg;
    const i = this.a.answered;
    if (this.won) return "Alex is on air! Play the duet or pause to travel.";
    if (i === 3) {
      if (!this.fight) return "Run right to Zee and play the duet →";
      if (!this.timed)
        return (
          (this.x < base + 0.5 ? "→ " : this.x > base + 3.5 ? "← " : "") +
          "Shutter Snap · Start at the mic · Jump twice"
        );
      return (
        (this.x > balcony(this.target) + 0.6
          ? "← "
          : this.x < balcony(this.target) - 0.6
            ? "→ "
            : "") +
        "Land on " +
        symbols[this.target] +
        " and answer · " +
        Math.ceil(this.left) +
        "s" +
        (this.a.round ? " · Jump the ripple" : "")
      );
    }
    if (!(this.a.heard & (1 << i)))
      return (
        (this.x < i * 32 + 0.6 ? "→ " : this.x > i * 32 + 3.4 ? "← " : "") +
        "Play the blue mic · E or Call"
      );
    if (this.activeWindow >= 0) return "Listen · " + symbols[this.activeWindow];
    if (!(this.a.bots & (1 << i)))
      return this.bot(i).closed
        ? "Blue shell · Wait for pink"
        : (this.x > this.bot(i).x ? "← " : "") +
            "Stomp the drum bot or use Pulse nearby";
    if (this.x < i * 32 + 12) return "Cross the gap · Jump again in midair →";
    if (this.x < i * 32 + 18)
      return "Jump the pink shutter or wait for it to fall";
    return (
      (this.x > bellX(i, this.target) + 1
        ? "← "
        : this.x < bellX(i, this.target) - 1
          ? "→ "
          : "") +
      "Answer · " +
      this.pattern
        .map(
          (k, n) =>
            (n < this.step ? "✓ " : n === this.step ? "› " : "") + symbols[k],
        )
        .join("  ")
    );
  }
  update(dt, dir) {
    if (this.failed) return;
    const i = this.a.answered;
    this.t += dt;
    const pace = dt * (this.assist ? 0.65 : 1);
    this.clock += pace;
    for (const k of ["cool", "safe", "pulseAge"])
      this[k] = Math.max(0, this[k] - dt);
    if (this.timed) {
      this.elapsed += pace;
      this.left -= pace;
      if (this.left <= 0) {
        this.reset();
        this.damage("Time! Restart the call at the mic.");
        return;
      }
    }
    if (this.floor >= 0) {
      const s = this.surface(this.floor);
      this.y = s.y;
      this.x = clamp(this.x + s.l - this.lastL, s.l - 0.13, s.r + 0.13);
    }
    if (dir) this.face = dir;
    this.coyote = this.on ? 0.11 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 10;
      this.on = false;
      this.buffer = this.coyote = 0;
      this.emit("jump");
    }
    this.buffer -= dt;
    this.vx += clamp(dir * 6 - this.vx, -46 * dt, 46 * dt);
    this.x = clamp(
      this.x + this.vx * dt,
      0.25,
      i === 3 ? base + 20 : i * 32 + 30.6,
    );
    const prev = this.y;
    this.vy -= 23 * dt;
    this.y += this.vy * dt;
    this.on = false;
    this.floor = -1;
    for (let n = 0; n < this.platforms.length; n++) {
      const s = this.surface(n);
      if (
        this.x < s.l - 0.14 ||
        this.x > s.r + 0.14 ||
        prev < s.y - 0.055 ||
        this.y > s.y ||
        this.vy > 0
      )
        continue;
      if (this.floor < 0 || s.y > this.surface(this.floor).y) this.floor = n;
    }
    if (this.floor >= 0) {
      const s = this.surface(this.floor);
      this.y = s.y;
      this.lastL = s.l;
      this.vy = 0;
      this.on = this.extra = true;
    }
    if (this.y < -2.7) {
      this.damage("Jump again in midair. Your notes are safe.", true);
      return;
    }
    for (let n = 0; n < notes.length; n++) {
      const [x, y] = notes[n];
      if (
        !(this.a.notes & (1 << n)) &&
        Math.hypot(this.x - x, this.y + 0.85 - y) < 0.95
      ) {
        this.a.notes |= 1 << n;
        this.p.alex.notes |= 1 << n;
        this.emit("alexCoin");
        if (this.a.notes === 32767)
          this.say("All 15 notes! Gold halo unlocked", 2);
        this.emit("save");
      }
    }
    for (let k = 0; k < 3; k++) {
      const h = this.gate(k);
      if (h.up && near(this.x, h.x, 0.55) && this.y < h.h)
        this.damage("Wait for the shutter to drop.");
      if (k !== i || this.a.bots & (1 << k)) continue;
      const b = this.bot(k);
      if (
        near(this.x, b.x, 0.69) &&
        this.y < b.y + 0.56 &&
        this.y + 1.65 > b.y - 0.46
      ) {
        if (!b.closed && prev > b.y + 0.32 && this.vy <= 0) {
          this.clear(k);
          this.vy = 8;
          this.floor = -1;
          this.on = false;
          this.extra = true;
        } else this.damage("Pulse from a few steps away.");
      }
    }
    if (near(this.x, this.wave(), 0.52) && this.y < 0.59)
      this.damage("Jump the pink ripple or stay on a balcony.");
  }
}
