const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export function moveRunner(dt, dir, base, maxX, drift = 0) {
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
  this.x = clamp(this.x + dt * (this.vx + drift), base + 0.3, maxX);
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
  return this.y >= -2.6;
}
