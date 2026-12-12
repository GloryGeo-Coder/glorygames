export const rimX = [2, 15, 30, 47];
export const rimY = [0, 1.8, 4, 6.5];
export const valveX = [48.5, 53, 57.5];
export const ridgeBeat = 60 / 113;
const fresh = () => ({active: true, step: 0, rims: 0});
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export function validRidge(record) {
  if (!record || Object.keys(record).length !== 3 || typeof record.active !== "boolean") return false;
  const {step, rims} = record;
  return Number.isInteger(step) && step >= 0 && step <= 9 &&
    Number.isInteger(rims) && rims >= 0 && rims < 2 ** Math.min(3, Math.floor(step / 2));
}
export function mergeRidge(old, next) {
  if (!next) return {...old, active: false};
  if (!old) return next;
  return {...next, step: Math.max(old.step, next.step), rims: old.rims | next.rims};
}
const countRims = mask => [1, 2, 4].filter(bit => mask & bit).length;
export function ridgeDetail(a) {
  const place = a.step === 9 ? "Ridge organ powered" : a.step >= 6 ?
    "Wheel of Rain · " + (a.step - 6) + "/3 valves" : "Gutter " + (1 + Math.floor(a.step / 2)) + (a.step % 2 ? " · Fan powered" : " · Gate closed");
  return place + " · " + countRims(a.rims) + "/3 marked rims";
}
export class Ridge {
  constructor(p, emit, replay = false) {
    if (p.delivery?.step !== 4 || (replay && p.ridge?.step !== 9)) throw Error("Reopen the lower market first");
    this.ridge = true;
    this.p = p;
    this.emit = emit;
    this.replay = replay;
    p.delivery.active = false;
    p.ridge ??= fresh();
    p.ridge.active = true;
    this.a = replay ? fresh() : p.ridge;
    this.assist = false;
    this.t = 0;
    this.spawn();
  }
  get step() { return this.a.step; }
  get deck() { return Math.min(3, Math.floor(this.step / 2)); }
  get gates() { return Math.min(3, Math.ceil(this.step / 2)); }
  get climb() { return this.step < 6 && this.step % 2 === 1; }
  get fight() { return this.step >= 6 && this.step < 9; }
  get won() { return this.step === 9; }
  get pose() { return this.won && this.pulseAge > 0 ? 2 : -1; }
  get target() { return rimX[Math.min(3, this.deck + 1)]; }
  get valve() { return valveX[Math.min(2, Math.max(0, this.step - 6))]; }
  get gust() {
    const cycle = [8, 6, 5][Math.min(2, this.deck)] * ridgeBeat;
    return this.assist || this.clock % cycle < cycle * .60;
  }
  get spray() {
    const cycle = (8 - Math.min(2, Math.max(0, this.step - 6))) * ridgeBeat;
    const duration = cycle * (this.assist ? 1.75 : 1);
    const phase = (this.clock % duration) / duration;
    return phase < .36 ? "burst" : phase < .84 ? "gap" : "warning";
  }
  spawn() {
    this.hp = 3; this.failed = false; this.reset();
  }
  reset() {
    this.x = this.step > 6 ? valveX[this.step - 7] : rimX[this.deck];
    if (this.fight && this.step === 6) this.x = rimX[3] - 1;
    this.y = rimY[this.deck]; this.vx = this.vy = 0; this.on = true;
    this.face = 1; this.gliding = this.boosted = false;
    this.clock = this.pulseAge = this.until = 0; this.msg = "";
  }
  say(message) { this.msg = message; this.until = this.t + 2.2; }
  takeHit(message) {
    this.hp--; this.reset(); this.say(message); this.emit("hit");
    if (this.hp === 0) { this.failed = true; this.emit("retry"); }
  }
  advance() {
    this.a.step++; this.clock = 0; this.hp = 3;
    this.emit("note"); this.emit("save");
    if (this.won) this.emit("win");
  }
  context() { return this.won ? "Organ" : this.fight ? "Valve" : this.climb ? "Hint" : "Gutter"; }
  jump() {
    if (!this.on || this.failed || this.won) return;
    if (!this.climb && !this.fight) { this.say("Open the brass gutter lever first."); return; }
    this.boosted = this.climb && this.gust;
    this.vy = this.boosted ? 12.5 : 7.2;
    this.on = false; this.emit("jump");
  }
  dash() {
    if (!this.failed && !this.won) { this.reset(); this.say("Back at your checkpoint"); }
  }
  use() {
    if (this.failed) return;
    this.pulseAge = .34;
    if (this.won) {
      if (Math.abs(this.x - 59.15) < 1.8) this.emit("organ");
      else this.say("The organ is at the end of the brass pipes →");
      return;
    }
    if (!this.on) return;
    if (this.fight) {
      if (Math.abs(this.x - this.valve) > 1.05) return this.say("Move to the numbered valve.");
      if (this.spray !== "gap") return this.say("Wait for the spray to stop.");
      this.say("Valve closed!"); this.advance(); return;
    }
    if (this.climb) return this.say("Launch on LIFT. Hold Jump, then fold on the gold rim.");
    if (Math.abs(this.x - rimX[this.deck]) > 1.65) return this.say("Return to the gutter lever.");
    this.say("Gutter open · Follow the fan"); this.advance();
  }
  objective() {
    if (this.won) return this.x < 57.4 ? "Ridge open · Visit the organ →" : "Ridge open · Play the organ";
    if (this.fight) {
      const label = "Valve " + (this.step - 5) + " · ";
      if (this.spray === "burst") return label + "SPRAY · Stand clear";
      if (this.spray === "warning") return label + "Spokes filling · Step back";
      return label + (Math.abs(this.x - this.valve) <= 1.05 ? "CLOSE NOW" : "GAP · Move to the valve →");
    }
    if (!this.climb && Math.abs(this.x - rimX[this.deck]) > 1.65)
      return this.x < rimX[this.deck] ? "Move right to the gutter lever →" : "← Move left to the gutter lever";
    if (!this.climb) return "Open gutter " + (this.deck + 1) + " · Tap Gutter or E";
    if (this.on) return this.gust ? "LIFT · Hold right + Jump" : "WAIT · Fan slowing";
    if (!this.boosted) return "Weak lift · Reset or return to the fan";
    if (Math.abs(this.x - this.target) <= 2.7) return "FOLD · Release Jump over the gold rim";
    return "Glide to rim " + (this.deck + 1) + " →";
  }
  update(dt, dir, holding) {
    if (this.failed) return;
    this.t += dt; this.clock += dt; this.pulseAge = Math.max(0, this.pulseAge - dt);
    const i = this.deck, x0 = rimX[i], floor = rimY[i];
    if (dir) this.face = dir;
    this.gliding = this.climb && !this.on && !!holding;
    this.vx = dir * (this.gliding ? 7.4 : 6);
    const right = i === 3 ? 61 : this.climb ? this.target + 3 : x0 + 2.8;
    this.x = clamp(this.x + this.vx * dt, x0 - 3.1, right);
    if (this.fight && this.spray === "burst" && Math.abs(this.x - this.valve) < 1.08 && this.y < floor + 1.12) {
      this.takeHit("Water burst! Approach during the gap."); return;
    }
    if (this.on && (i === 3 || this.x <= x0 + 3.2)) return;
    this.on = false;
    const oldY = this.y;
    if (this.gliding && this.boosted && this.x < x0 + 7.8) {
      this.vy = clamp((floor + 5.95 - this.y) * 4, -1, 10);
    } else {
      this.vy -= 22 * dt;
      if (this.boosted && this.gliding) this.vy = Math.max(-.8, this.vy);
    }
    this.y += this.vy * dt;
    if (this.vy <= 0 && this.x <= (i === 3 ? 61 : x0 + 3.2) && this.y <= floor && oldY >= floor - .01) {
      this.y = floor; this.vy = 0; this.on = true; this.boosted = this.gliding = false;
    } else if (this.climb && this.boosted && !holding && Math.abs(this.x - this.target) <= 3.05 &&
        this.vy <= 0 && oldY >= rimY[i+1] - .01 && this.y <= rimY[i+1]) {
      this.y = rimY[i+1]; this.on = true; this.vy = 0; this.boosted = this.gliding = false;
      if (Math.abs(this.x - this.target) <= .85) { this.a.rims |= 1 << i; this.p.ridge.rims |= this.a.rims; }
      this.say("Ridge landing saved"); this.advance();
    } else if (this.y < floor - 3) this.takeHit("Missed the rim · Launch on LIFT");
  }
}
