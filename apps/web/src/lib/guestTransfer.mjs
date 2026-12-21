import { journal } from "./transferState.mjs";
import planet from "../../public/games/planet-builders/campaign.js";
import book from "../../public/games/_shared/arcade-passport.js";
import { owner, validateGame, validateSafariChain, recordMode, valid } from "./transferGames.mjs";
const P = book.prefix,
  first = book.firstMonday,
  slugs = book.stamps.map((s) => s.slug);
const committed = journal + ".done";
const dayNow = () => Math.floor(Date.now() / 86400000);
const num = (s) => /^(0|[1-9]\d{0,6})$/.test(s);
const object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const monday = (d) => first + 7 * Math.floor((d - first) / 7);
export const limit = 6 * 1024 * 1024;
const enc = new TextEncoder();
const version = "WGA guest progress 1";
const header = enc.encode(version + "\n");
export function storageView(values) {
  const keys = Object.keys(values);
  return {
    length: keys.length,
    key: (i) => keys[i] ?? null,
    getItem: (k) => (Object.hasOwn(values, k) ? values[k] : null),
  };
}
function passportKey(k) {
  if (k === planet.proofKey) return true;
  if (!k.startsWith(P)) return false;
  const [kind, a, b, ...extra] = k.slice(P.length).split(":");
  if (extra.length) return false;
  if (a === undefined)
    return slugs.includes(kind) || ["avatar", "profile"].includes(kind);
  if (b !== undefined) return kind === "season" && num(a) && slugs.includes(b);
  return kind === "original-rank"
    ? slugs.includes(a)
    : ["week", "cup"].includes(kind) && num(a);
}
function evidence(k, v, day) {
  valid(passportKey(k) && typeof v === "string");
  const [type, a, slug] = k.slice(P.length).split(":");
  if (k === planet.proofKey) return valid(planet.matches(v) && planet.depth(planet.parse(v)) > 0);
  if (type === "avatar")
    valid(/^(pixel|ember|atlas|zip|nova|sol|dash|violet|blaze)$/.test(v));
  else if (type === "profile") {
    const p = JSON.parse(v);
    valid(
      object(p) &&
        Object.keys(p).every((x) => ["frame", "title", "pins"].includes(x)) &&
        Array.isArray(p.pins) &&
        p.pins.length <= 3 &&
        [p.frame, p.title, ...p.pins].every(
          (x) => typeof x === "string" && /^[a-z0-9/-]{0,100}$/i.test(x),
        ),
    );
  } else if (type === "season") {
    const plan = book.seasonPlan(+a);
    valid(
      +a >= first &&
        plan.start === +a &&
        num(v) &&
        +v <= day &&
        book.qualifies(plan, slug, +v),
    );
  } else if (type === "cup" || type === "week")
    valid(
      v === "1" &&
        +a > 0 &&
        +a <= day &&
        monday(+a) === +a &&
        (type !== "cup" || +a >= first),
    );
  else if (type === "original-rank") valid(v === "1");
  else valid(num(v) && +v <= day);
}
function keys(s) {
  const result = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k && (owner(k) || passportKey(k))) result.push(k);
  }
  return result.sort();
}
function read(s) {
  return Object.fromEntries(keys(s).map((k) => [k, s.getItem(k)]));
}
export function groups(values) {
  const result = new Map();
  for (const [k, v] of Object.entries(values)) {
    const g = owner(k) || "passport";
    if (!result.has(g)) result.set(g, {});
    result.get(g)[k] = v;
  }
  return result;
}
export function capture(s, day = dayNow()) {
  const raw = read(s),
    values = {},
    skipped = [];
  for (const [g, items] of groups(raw)) {
    if (g === "passport") {
      for (let [k, v] of Object.entries(items)) {
        try {
          if (k === P + "profile") {
            const { frame = "", title = "", pins = [] } = JSON.parse(v);
            v = JSON.stringify({ frame, title, pins });
          }
          evidence(k, v, day);
          values[k] = v;
        } catch {
          skipped.push("An incompatible Passport record");
        }
      }
    } else {
      try {
        for (const [k, v] of Object.entries(items)) validateGame(k, v);
        if (g === "safari-tycoon") validateSafariChain(items);
        Object.assign(values, items);
      } catch {
        skipped.push(g === "safari-tycoon" ? "Safari Tycoon" : g === "kasi-quest-2" ? "Kasi Quest 2" : book.stamps.find((s) => s.slug === g).game);
      }
    }
  }
  const original = storageView(raw);
  for (const slug of slugs)
    if (book.readStamp(slug, false, original) === 0) values[P + slug] = "0";
  return { raw, values, skipped };
}
export function select(values, chosen) {
  return Object.fromEntries(
    Object.entries(values).filter(([k]) =>
      chosen.includes(owner(k) || "passport"),
    ),
  );
}
function validate(values, day) {
  valid(
    object(values) &&
      Object.keys(values).length > 0 &&
      Object.keys(values).length <= 5000,
  );
  for (const [k, v] of Object.entries(values)) {
    if (owner(k)) validateGame(k, v);
    else evidence(k, v, day);
  }
  validateSafariChain(values);
  return values;
}
// A stamp records only its latest date. Preserve the older week, season and
// grandfathered cosmetic eligibility before choosing the newer date.
function materialize(values, day) {
  const out = { ...values };
  const edition = book.edition(day);
  if (
    edition.start >= first &&
    edition.games.every(
      ({ slug }) => +out[P + slug] >= edition.start && +out[P + slug] <= day,
    )
  )
    out[P + "cup:" + edition.start] = "1";
  for (const slug of slugs) {
    const value = out[P + slug],
      d = Number(value);
    if (!num(value) || d > day) continue;
    if (d <= book.originalRankEnd) out[P + "original-rank:" + slug] = "1";
    if (monday(d) > 0) out[P + "week:" + monday(d)] = "1";
    if (d >= first) {
      const plan = book.seasonPlan(d),
        key = P + "season:" + plan.start + ":" + slug;
      if (book.qualifies(plan, slug, d))
        out[key] = String(Math.min(d, Number(out[key] ?? d)));
    }
  }
  return out;
}
function combinePassport(old, incoming, day) {
  const out = materialize(old, day);
  for (const [k, v] of Object.entries(materialize(incoming, day))) {
    if (!(k in out)) out[k] = v;
    else if (k === planet.proofKey) {
      if (planet.depth(planet.parse(v)) > planet.depth(planet.parse(out[k]))) out[k] = v;
    }
    else if (slugs.includes(k.slice(P.length)))
      out[k] = String(Math.max(+out[k], +v));
    else if (k.startsWith(P + "season:"))
      out[k] = String(Math.min(+out[k], +v));
    else if (k === P + "profile") {
      const a = JSON.parse(out[k]),
        b = JSON.parse(v);
      out[k] = JSON.stringify({
        ...a,
        pins: [...new Set([...a.pins, ...b.pins])].slice(0, 3),
      });
    }
  }
  return materialize(out, day);
}
function best(k, a, b) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  switch (recordMode(k)) {
    case "aggregate": {
      const x = JSON.parse(a),
        y = JSON.parse(b);
      return JSON.stringify({
        score: Math.max(x.score, y.score),
        since: Math.min(x.since, y.since),
      });
    }
    case "min":
      return +a < +b ? a : b;
    case "max":
      return +a > +b ? a : b;
    default:
      return b;
  }
}
// A file containing just independent scores or medals must never clear a campaign.
export function containsSave(items) {
  return !!items && Object.keys(items).some((k) => !recordMode(k));
}
export function plan(raw, incoming, chosen, day = dayNow()) {
  validate(incoming, day);
  const current = groups(raw),
    source = groups(incoming),
    next = { ...raw };
  for (const g of chosen) {
    valid(source.has(g));
    const a = current.get(g) || {},
      b = source.get(g);
    if (g === "passport") {
      const merged = combinePassport(a, b, day);
      Object.assign(next, merged);
    } else {
      const replace = containsSave(b);
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (!replace && !recordMode(k)) continue;
        const v = recordMode(k) ? best(k, a[k], b[k]) : b[k];
        if (v === undefined) delete next[k];
        else next[k] = v;
      }
    }
  }
  // Include first-time legacy milestones in the same undo transaction.
  const prior = storageView(raw),
    after = storageView(next);
  for (const slug of chosen)
    if (
      slugs.includes(slug) &&
      !(P + slug in next) &&
      (book.readStamp(slug, false, prior) === 0 ||
        book.readStamp(slug, false, after) === 0)
    )
      next[P + slug] = "0";
  if (chosen.includes("passport"))
    Object.assign(next, materialize(groups(next).get("passport") || {}, day));
  return [...new Set([...Object.keys(raw), ...Object.keys(next)])]
    .filter((k) => raw[k] !== next[k])
    .map((k) => [k, raw[k] ?? null, next[k] ?? null]);
}
export function projected(raw, changes) {
  const result = { ...raw };
  for (const [k, , v] of changes)
    if (v === null) delete result[k];
    else result[k] = v;
  return result;
}

export function history(s) {
  const data = s.getItem(journal);
  if (!data) return null;
  const rows = JSON.parse(data);
  valid(
    Array.isArray(rows) &&
      rows.length &&
      rows.every(
        (r) =>
          Array.isArray(r) &&
          r.length === 3 &&
          (owner(r[0]) || passportKey(r[0])) &&
          r.slice(1).every((v) => v === null || typeof v === "string"),
      ),
  );
  return { rows, done: s.getItem(committed) === "1" };
}
function write(s, k, v) {
  if (v === null) s.removeItem(k);
  else s.setItem(k, v);
  valid(s.getItem(k) === v, "Browser storage did not retain a change.");
}
export function forget(s) {
  s.removeItem(journal);
  s.removeItem(committed);
}
export function undo(s) {
  const h = history(s);
  valid(h);
  valid(
    h.rows.every(([k, a, b]) => [a, b].includes(s.getItem(k))),
    "Play has changed since the copy. Undo would overwrite newer progress. Keep the current saves instead.",
  );
  s.removeItem(committed);
  for (const [k, a, b] of [...h.rows].reverse())
    if (s.getItem(k) === b) write(s, k, a);
  forget(s);
}
export function apply(s, preview, incoming, chosen, day = dayNow()) {
  valid(!history(s), "Finish the previous transfer first.");
  valid(
    JSON.stringify(read(s)) === JSON.stringify(preview),
    "Progress changed after the preview. Open the file again.",
  );
  // Release space first. Undo runs in reverse so both directions can fit.
  const delta = ([k, a, b]) =>
    (b === null ? 0 : k.length + b.length) -
    (a === null ? 0 : k.length + a.length);
  const rows = plan(preview, incoming, chosen, day).sort(
    (a, b) => delta(a) - delta(b),
  );
  valid(rows.length, "These choices are already on this device.");
  s.removeItem(committed);
  try {
    write(s, journal, JSON.stringify(rows));
    for (const [k, a, b] of rows) {
      valid(s.getItem(k) === a);
      write(s, k, b);
    }
    write(s, committed, "1");
  } catch {
    try {
      if (history(s)) undo(s);
    } catch {
      throw Error(
        "Transfer interrupted. Return to Transfer progress to restore your previous saves.",
      );
    }
    throw Error(
      "Could not save the transfer. Your previous progress is intact. Check available space or try fewer games.",
    );
  }
  return rows.length;
}
// A random 128-bit key is displayed only on the sending device. It is never
// persisted in the file, URL, analytics or localStorage.
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function encode(bytes) {
  let bits = 0,
    n = 0,
    out = "";
  for (const byte of bytes) {
    n = n * 256 + byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += alphabet[(n >>> bits) & 31];
    }
    n &= (1 << bits) - 1;
  }
  return out + (bits ? alphabet[n << (5 - bits)] : "");
}
function decode(code) {
  const clean = code
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  valid(clean.length === 26);
  let bits = 0,
    n = 0,
    bytes = [];
  for (const ch of clean) {
    const i = alphabet.indexOf(ch);
    valid(i >= 0);
    n = n * 32 + i;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push(n >>> bits);
      n &= (1 << bits) - 1;
    }
  }
  valid(n === 0);
  return new Uint8Array(bytes);
}
const keyFor = (bytes, usage) =>
  crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [usage]);
export async function seal(values, day = dayNow()) {
  const plain = enc.encode(
    JSON.stringify({ version: 1, day, values: validate(values, day) }),
  );
  valid(
    plain.length + header.length + 28 <= limit,
    "This transfer is too large. Choose fewer games.",
  );
  const secret = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const body = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: header },
    await keyFor(secret, "encrypt"),
    plain,
  );
  return {
    file: new Blob([header, iv, body], { type: "application/octet-stream" }),
    code: encode(secret)
      .match(/^.{6}|.{5}/g)
      .join("-"),
  };
}
export async function openFile(file, code, day = dayNow()) {
  try {
    valid(file.size <= limit);
    const bytes = new Uint8Array(await file.arrayBuffer()),
      offset = header.length;
    valid(header.every((v, i) => bytes[i] === v));
    const plain = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: bytes.slice(offset, offset + 12),
        additionalData: header,
      },
      await keyFor(decode(code), "decrypt"),
      bytes.slice(offset + 12),
    );
    const data = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(plain),
    );
    valid(
      data.version === 1 &&
        Number.isSafeInteger(data.day) &&
        data.day >= 0 &&
        data.day <= day,
    );
    return validate(data.values, data.day);
  } catch {
    throw Error(
      "Cannot open this transfer. Check the file, code and device date. Nothing was imported.",
    );
  }
}
