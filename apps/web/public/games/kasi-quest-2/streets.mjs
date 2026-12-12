// Three neighbourhood runs lead into each existing story encounter.
// Only earned, monotonic progress is banked. Enemies return on a voluntary replay.
export const routes = [
  [
    "Jacaranda Run",
    "Find the dancers",
    "Bounce across the gardens",
    "Bring the DJ home",
    "Courtyard",
  ],
  [
    "West Express",
    "Clear the workshop lane",
    "Ride the rail decks",
    "Race the last shuttle",
    "Workshop",
  ],
  [
    "Spaza Shuffle",
    "Read the beat lights",
    "Cross the echo steps",
    "Free the keyboard crew",
    "Concert",
  ],
  [
    "Market Rush",
    "Cross the fruit yards",
    "Time the moving stalls",
    "Rescue the market band",
    "Market",
  ],
  [
    "Skyline Relay",
    "Ride the updrafts",
    "Cross the high wires",
    "Reach the radio crew",
    "Broadcast",
  ],
];
export const areas = ["east", "shop", "encore", "market", "roof"];
export const unlocked = (p, i) =>
  [
    true,
    p.round === 3,
    p.west?.stage === 4,
    !!p.encore?.pin,
    p.market?.locks === 3,
  ][i];
export function initRuns() {
  return {
    active: -1,
    replay: false,
    entries: routes.map(() => ({
      done: 0,
      coins: [0, 0, 0],
      bots: [0, 0, 0],
      clean: 0,
      tune: [0, 0, 0],
      best: [0, 0, 0],
    })),
  };
}
export const bits = (n) => {
  let b = 0;
  while (n) {
    n &= n - 1;
    b++;
  }
  return b;
};
export function total(p) {
  return (
    p.runs?.entries.reduce(
      (s, e) => s + e.coins.reduce((v, n) => v + bits(n), 0),
      0,
    ) ?? 0
  );
}
const int = (n, m) => Number.isInteger(n) && n >= 0 && n <= m;
const triple = (a, m) =>
  Array.isArray(a) && a.length === 3 && Array.from(a).every((n) => int(n, m));
export function validRuns(p) {
  const r = p.runs;
  return (
    !!r &&
    Object.keys(r).length === 3 + Number(Object.hasOwn(r, "leg")) &&
    (!Object.hasOwn(r, "leg") || int(r.leg, 2)) &&
    Number.isInteger(r.active) &&
    r.active >= -1 &&
    r.active < 5 &&
    typeof r.replay === "boolean" &&
    Array.isArray(r.entries) &&
    r.entries.length === 5 &&
    Array.from(r.entries).every(
      (e, i) =>
        !!e &&
        Object.keys(e).length === 6 &&
        triple(e.tune, 3) &&
        int(e.done, 3) &&
        triple(e.coins, 1023) &&
        triple(e.bots, 7) &&
        triple(e.best, 86400000) &&
        int(e.clean, (1 << e.done) - 1) &&
        [0, 1, 2].every(
          (j) =>
            (!e.tune[j] || e.bots[j] === 7) &&
            (j < e.done
              ? e.bots[j] === 7 && e.tune[j] === 3
              : !e.best[j] && (j === e.done || (!e.coins[j] && !e.bots[j]))),
        ) &&
        (unlocked(p, i) ||
          (!e.done && !e.coins[0] && !e.bots[0] && r.active !== i)),
    ) &&
    (!r.replay || (r.active >= 0 && r.entries[r.active].done === 3))
  );
}
export function mergeRuns(a, b) {
  if (!a || !b) return b ?? a;
  return {
    ...b,
    entries: b.entries.map((e, i) => {
      const f = a.entries[i],
        or = (k) => e[k].map((n, j) => n | f[k][j]);
      return {
        done: Math.max(e.done, f.done),
        coins: or("coins"),
        bots: or("bots"),
        tune: e.tune.map((n, j) => Math.max(n, f.tune[j])),
        clean: e.clean | f.clean,
        best: e.best.map((n, j) =>
          n && f.best[j] ? Math.min(n, f.best[j]) : n || f.best[j],
        ),
      };
    }),
  };
}
export function runDetail(p) {
  const r = p.runs,
    e = r.entries[r.active];
  return (
    (r.replay ? "Replay" : "Street " + Math.min(3, e.done + 1) + " of 3") +
    " · " +
    total(p) +
    "/150 music coins"
  );
}
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
const near = (a, b, w) => Math.abs(a - b) <= w;
export function course(i, j) {
  // All landings have a low route. The upper line rewards a second jump.
  const gap = [2.45, 3.35, 3.1, 3.65, 4.15][i] + 0.26 * j;
  const bend = [0, 2, -1, 3, 1][i] + j,
    mid = 17 + bend,
    far = mid + 18 + j * 2,
    lane = far + 16 + i,
    end = lane + 19 + 2 * j;
  const shapes = [
    [0, 10, 0, "road"],
    [10 + gap, mid + 6, 0, "road"],
    [mid + 9, far - 3, 0, "road"],
    [far + gap - 2, lane + 2, 0, "road"],
    [lane + 2, end + 2, 0, "stage"],
    [5, 8, 1.65, "ledge"],
    [mid - 1, mid + 2, 1.7, "ledge"],
    [mid + 5, mid + 9, 2.8, "lift"],
    [far - 5.6, far - 3.2, 1.38, "ledge"],
    [far - 2.65, far + gap - 2.35, 0.4, "ferry"],
    [lane - 7, lane - 4, 1.85, "ledge"],
    [mid + 9.7, mid + 12.5, 2.25, "ledge"],
    ...[0, 1, 2].map((n) => {
      let x = lane + 4 + n * (4 + j * 0.5);
      return [x - 1.2, x + 1.2, 1.1 + ((n + i + j) % 3) * 0.64, "key" + n];
    }),
  ];
  const foes = [
    { x: 7, kind: j === 2 ? "hopper" : "roller" },
    {
      x: mid + 3,
      kind: i === 0 && !j ? "roller" : i === 2 || j === 2 ? "armour" : "hopper",
    },
    { x: lane - 6, kind: i >= 3 && j > 0 ? "armour" : "kite" },
  ];
  const coins = [
    [3, 1],
    [6, 2.6],
    [9.6, 1.15],
    [11 + gap / 2, 2.23],
    [mid, 2.7],
    [mid + 6, 4.3],
    [mid + 11.1, 3.2],
    [far - 4, 2.6],
    [far + 0.1, 2.35],
    [lane - 5, 3.2],
  ];
  return {
    mid,
    far,
    lane,
    end,
    gap,
    shapes,
    foes,
    coins,
    order: [
      [0, 1, 2],
      [1, 0, 2],
      [2, 0, 1],
      [0, 2, 1],
      [1, 2, 0],
    ][(i + j) % 5],
    hazards: [mid + 11.3, lane - 10, ...(i + j > 1 ? [lane + 2.17] : [])],
    pickup: [mid - 2, 1],
    power: ["Shield", "Magnet", "Slow beat"][(i + j) % 3],
  };
}
export class StreetRun {
  constructor(p, emit, i, leg) {
    if (!unlocked(p, i)) throw Error("Street locked");
    this.p = p;
    this.emit = emit;
    this.run = true;
    this.i = i;
    this.canDash = false;
    this.assist = false;
    const r = (p.runs ??= initRuns());
    this.e = r.entries[i];
    r.active = i;
    r.replay = this.e.done === 3;
    this.j = leg ?? (r.replay ? (r.leg ?? 0) : this.e.done);
    r.leg = this.j;
    this.replay = r.replay;
    this.t = 0;
    this.clock = 0;
    this.until = 0;
    this.msg = "";
    this.map = course(i, this.j);
    this.mask = this.replay ? 0 : this.e.bots[this.j];
    this.partial = !!this.mask;
    this.clean = !this.partial;
    this.keys = this.replay ? 0 : this.e.tune[this.j];
    this.used = false;
    this.shield = 0;
    this.magnet = this.slow = 0;
    this.spawn();
  }
  get won() {
    return false;
  }
  get fight() {
    return false;
  }
  get round() {
    return this.j;
  }
  get name() {
    return routes[this.i][this.j + 1];
  }
  get count() {
    return bits(this.e.coins[this.j]);
  }
  get radius() {
    return total(this.p) >= 30 ? 4.6 : 3.35;
  }
  get charge() {
    return total(this.p) >= 75 ? 1.15 : 1.75;
  }
  get ready() {
    return this.mask === 7;
  }
  say(m, d = 1.55) {
    this.msg = m;
    this.until = this.t + d;
  }
  spawn() {
    this.hp = total(this.p) >= 120 ? 4 : 3;
    this.failed = false;
    this.reset();
  }
  reset() {
    this.x = this.ready
      ? this.map.lane
      : this.mask & 2
        ? this.map.mid - 2
        : 1.5;
    this.y =
      this.vx =
      this.vy =
      this.buffer =
      this.dashing =
      this.stun =
      this.cool =
      this.pulseAge =
        0;
    this.on = true;
    this.coyote = 0.1;
    this.face = 1;
    this.extra = true;
    this.floor = 0;
    this.safe = 0;
    this.lastCoin = -1;
    this.burst = -1;
  }
  coin(n) {
    // The seventh note rides the high shortcut. Its hit area and its artwork
    // must follow the same platform even while an awning retracts.
    if (n !== 6) return this.map.coins[n];
    const { l, r, y } = this.surface(11);
    return [(l + r) / 2, y + 0.95];
  }
  surface(n) {
    let [l, r, y, type] = this.map.shapes[n],
      t = this.clock;
    if (type.startsWith("key") && this.i + this.j >= 2)
      y += 0.38 * Math.sin(2 * t + n);
    if (type === "lift") y += 0.62 * Math.sin(t * 2);
    // The upper shortcut changes between neighbourhoods, while the low route stays accessible.
    if (type === "ledge" && n === 11) {
      if (this.i === 1) {
        const d = 1.15 * Math.sin(t * 1.6);
        l += d;
        r += d;
      }
      if (this.i === 2) y += 0.53 * Math.cos(t * 2 * Math.PI);
      if (this.i === 3) {
        const width = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.9));
        r = l + (r - l) * width;
      }
      if (this.i === 4) y += 1.04 * Math.sin(t * 1.55);
    }
    if (type === "ferry") {
      let d =
        Math.sin(t * (1.35 + 0.13 * this.j)) *
        (this.i === 1 || this.i === 3 ? 1.65 : 0.55);
      l += d;
      r += d;
      y += 0.45 + 0.38 * Math.sin(t * 1.7);
    }
    return { l, r, y, type };
  }
  danger(n) {
    const beat = (this.clock * (1 + 0.09 * this.j) + n * 1.6) % 3.6;
    return {
      x:
        this.map.hazards[n] +
        (this.i === 3 || n === 2
          ? (n === 2 ? 0.14 : 1.2) * Math.sin(this.clock * 2)
          : 0),
      up: this.i !== 2 || beat > 1.45,
      warn: this.i === 2 && beat > 1 && beat <= 1.45,
      h: this.i === 2 ? 2.4 : 0.77 + 0.13 * this.j,
    };
  }
  bot(n) {
    const { kind, x } = this.map.foes[n],
      a = this.clock * (1.53 + this.i * 0.13 + this.j * 0.17) + n * 1.8;
    return {
      kind,
      x: x + Math.sin(a) * 1.38,
      y:
        kind === "kite"
          ? 1.36 + 0.78 * Math.sin(a * 1.46)
          : kind === "hopper"
            ? 0.5 + 1.07 * Math.max(0, Math.sin(a * 1.58))
            : 0.49,
      closed: kind === "armour" && Math.cos(a) > -0.18,
    };
  }
  jump() {
    if (this.failed) return;
    if (this.on || this.coyote > 0) {
      this.buffer = 0.16;
      return;
    }
    if (this.extra) {
      this.extra = false;
      this.vy = 9.6;
      this.buffer = 0;
      this.emit("spring");
    } else this.buffer = 0.13;
  }
  pulse() {
    if (this.cool > 0 || this.failed) return;
    this.cool = this.charge;
    this.pulseAge = 0.34;
    this.emit("pulse");
    for (let n = 0; n < 3; n++) {
      if (this.mask & (1 << n)) continue;
      const b = this.bot(n);
      if (Math.hypot(b.x - this.x, b.y - this.y - 0.85) > this.radius) continue;
      if (b.closed) {
        this.say("Blue shell! Wait for it to open.");
        continue;
      }
      this.clear(n, b);
    }
  }
  clear(n, b) {
    this.mask |= 1 << n;
    this.e.bots[this.j] |= 1 << n;
    this.burst = this.t;
    this.bx = b.x;
    this.by = b.y;
    this.emit("catch" + (n + 1));
    this.emit("save");
    this.say(
      this.ready
        ? "Crew ready! Follow the gold pads →"
        : bits(this.mask) + " of 3 bots cleared",
      0.87,
    );
  }
  hurt(fall = false) {
    if (!fall && this.safe > 0) return;
    this.clean = false;
    if (!fall && this.shield) {
      this.shield = 0;
      this.safe = 1.55;
      this.say("Shield absorbed the hit");
      this.emit("key1");
      return;
    }
    if (this.failed) return;
    this.hp--;
    this.emit("hit");
    if (!this.hp) {
      this.failed = true;
      this.emit("retry");
      return;
    }
    if (fall) {
      this.reset();
      this.say("Jump again in midair. Your coins are safe.");
      return;
    }
    this.safe = 1.45;
    this.stun = this.t + 0.24;
    this.vy = 6;
    this.on = false;
    this.vx = -this.face * 5;
  }
  context() {
    return this.cool > 0 ? this.cool.toFixed(1) + " s" : "Pulse";
  }
  use() {
    this.pulse();
  }
  objective() {
    if (this.t < this.until) return this.msg;
    const m = this.map;
    if (this.ready) {
      if (this.keys === 3) return "Flag open! Run right →";
      const k = m.order[this.keys],
        s = this.surface(m.shapes.length - 3 + k);
      return (
        (this.x > (s.l + s.r) / 2 ? "← " : "→ ") +
        "Land on gold pad " +
        (k + 1) +
        " · Melody " +
        this.keys +
        "/3"
      );
    }
    if (this.i === 0 && !this.j && this.x < 4)
      return "Run right · E or Pulse clears nearby bots";
    if (this.x < 10 && this.x > 7) return "Jump right · Jump again in midair";
    for (let n = 0; n < 3; n++) {
      if (this.mask & (1 << n)) continue;
      const b = this.bot(n);
      if (near(this.x, b.x, 4.7))
        return b.closed
          ? "Blue shell · Wait for pink"
          : "Pulse nearby or land on top!";
    }
    if (this.i === 2 && m.hazards.some((x) => near(x, this.x, 4)))
      return "Cross when the pink beat gate falls";
    if (this.i === 4 && near(this.x, m.far, 5))
      return "Ride the updraft across the gap";
    if (near(this.x, m.mid + 6, 3)) return "Double jump to the high coins";

    const next = m.foes.find((_, n) => !(this.mask & (1 << n)));
    return (next.x < this.x ? "← " : "→ ") + this.name + " · Find the next bot";
  }
  finish() {
    const e = this.e,
      j = this.j,
      ms = clamp(Math.ceil(this.t * 1000), 1, 86400000);
    this.p.runs.leg = Math.min(2, j + 1);
    e.done = Math.max(e.done, j + 1);
    if (this.clean) e.clean |= 1 << j;
    if (!this.partial) e.best[j] = Math.min(ms, e.best[j] || ms);
    this.finished = true;
    this.emit("streetWin");
  }
  update(dt, dir) {
    if (this.failed || this.finished) return;
    const m = this.map,
      old = this.floor >= 0 ? this.surface(this.floor) : null;
    this.t += dt;
    this.clock += dt * (this.assist ? 0.72 : 1) * (this.slow > 0 ? 0.46 : 1);
    for (const k of ["safe", "cool", "pulseAge", "magnet", "slow"])
      this[k] = Math.max(0, this[k] - dt);
    if (old) {
      const now = this.surface(this.floor);
      this.x += now.l - old.l;
      this.y = now.y;
    }
    if (dir) this.face = dir;
    this.coyote = this.on ? 0.11 : this.coyote - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = 10;
      this.buffer = this.coyote = 0;
      this.on = false;
      this.emit("jump");
    }
    this.buffer -= dt;
    this.vx += clamp(dir * 6 - this.vx, -47 * dt, 47 * dt);
    this.x = clamp(this.x + this.vx * dt, 0.35, m.end + 0.38);
    const prev = this.y;
    this.vy -= 23 * dt;
    if (this.i === 4 && near(this.x, m.far, 1.65) && !this.on && this.y < 3.6)
      this.vy = Math.max(this.vy, 4.7);
    this.y += this.vy * dt;
    this.on = false;
    this.floor = -1;
    for (let n = 0; n < m.shapes.length; n++) {
      const { l, r, y } = this.surface(n);
      if (
        this.x < l - 0.15 ||
        this.x > r + 0.15 ||
        prev < y - 0.055 ||
        this.y > y ||
        this.vy > 0
      )
        continue;
      if (this.floor < 0 || y > this.surface(this.floor).y) this.floor = n;
    }
    if (this.floor >= 0) {
      this.y = this.surface(this.floor).y;
      this.on = this.extra = true;
      this.vy = 0;
      if (this.i === 0 && this.floor === 7) {
        this.vy = 11;
        this.on = false;
        this.floor = -1;
        this.emit("spring");
      }
    }
    if (this.y < -2.75) {
      this.hurt(true);
      return;
    }
    for (let n = 0; n < 10; n++) {
      if (this.e.coins[this.j] & (1 << n)) continue;
      const [x, y] = this.coin(n);
      if (
        Math.hypot(this.x - x, this.y + 0.85 - y) < (this.magnet ? 3.7 : 0.95)
      ) {
        this.e.coins[this.j] |= 1 << n;
        this.lastCoin = this.t;
        this.emit("coin");
        this.emit("save");
        const reward = {
          30: "Wider Pulse unlocked",
          75: "Faster Pulse unlocked",
          120: "Extra heart on your next run",
          150: "All 150 music coins!",
        }[total(this.p)];
        if (reward) this.say(reward, 2);
        else if (this.count === 10)
          this.say("Gold trail earned! All ten notes found.", 2);
      }
    }
    if (this.failed) return;
    if (
      !this.used &&
      Math.hypot(this.x - m.pickup[0], this.y + 0.85 - m.pickup[1]) < 1.18
    ) {
      this.used = true;
      if (m.power === "Shield") this.shield = 1;
      else if (m.power === "Magnet") this.magnet = 12;
      else this.slow = 10;
      this.emit("phrase");
      this.say(m.power + " active");
    }
    for (let n = 0; n < m.hazards.length; n++) {
      const h = this.danger(n);
      if (
        !(this.on && m.shapes[this.floor][3].startsWith("key")) &&
        h.up &&
        near(this.x, h.x, 0.69) &&
        this.y < h.h - 0.04
      )
        this.hurt();
    }
    for (let n = 0; n < 3 && !this.failed; n++) {
      if (this.mask & (1 << n)) continue;
      const b = this.bot(n);
      if (
        !near(this.x, b.x, 0.69) ||
        this.y > b.y + 0.54 ||
        this.y + 1.64 < b.y - 0.49
      )
        continue;
      if (!b.closed && this.vy <= 0 && prev >= b.y + 0.36) {
        this.clear(n, b);
        this.vy = 8.3;
        this.on = false;
        this.floor = -1;
        this.extra = true;
      } else this.hurt();
    }
    if (!this.failed && this.ready && this.on) {
      if (
        this.keys < 3 &&
        m.shapes[this.floor][3] === "key" + m.order[this.keys]
      ) {
        this.emit("pad" + m.order[this.keys]);
        this.keys++;
        if (!this.replay) {
          this.e.tune[this.j] = this.keys;
          this.emit("save");
        }
        this.say(
          this.keys === 3
            ? "Melody complete! Flag open →"
            : "Listen! " + this.keys + " / 3",
          0.42,
        );
        if (this.keys === 3) this.emit("phrase");
      }
      if (this.keys === 3 && this.x >= m.end) this.finish();
    }
  }
}
