import { load, save } from "./progress.mjs";
import { Level } from "./level.mjs";
import { createScene } from "./scene.mjs";
const $ = (id) => document.getElementById(id),
  song = $("song"),
  overlay = $("overlay"),
  keys = new Set(),
  pointers = new Map();
let store;
try {
  store = localStorage;
} catch {}
const initial = load(store),
  g = new Level(initial.p, event);
let screen = "loading",
  view,
  ctx,
  muted = false,
  warning = initial.warning || "",
  savedUntil = 0,
  notes = 0,
  lastBeat = -1,
  last = 0,
  acc = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
$("reduce").checked = reduced;
function tone(f, d, type = "sine", end = f, volume = 0.14, delay = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(),
    a = ctx.createGain(),
    t = ctx.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(end, t + d);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(
    (volume * Number($("effects").value)) / 100,
    t + 0.012,
  );
  a.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(a).connect(ctx.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
function sound() {
  song.muted = muted;
  song.volume = (Number($("music").value) / 100) * (g.fight ? 0.62 : 0.82);
  if (screen === "play" && !muted) {
    if (!ctx && window.AudioContext) ctx = new AudioContext();
    ctx?.resume().catch(() => {});
    song
      .play()
      .catch(() => g.say("Music unavailable. Tap the music control to retry."));
  } else {
    song.pause();
    ctx?.suspend().catch(() => {});
  }
  $("mute").textContent = muted ? "×♫" : "♫";
  $("mute").setAttribute("aria-label", muted ? "Enable audio" : "Mute audio");
}
function bank() {
  warning = save(store, g.p)
    ? ""
    : "Could not save. Allow browser storage and retry before leaving.";
  savedUntil = g.t + 2;
}
function event(kind) {
  switch (kind) {
    case "save":
      bank();
      break;
    case "jump":
      tone(174, 0.18, "sine", 470, 0.085);
      break;
    case "land":
      tone(103, 0.08, "triangle", 47, 0.08);
      break;
    case "talk":
      tone(525, 0.16);
      break;
    case "note": {
      let f = [392, 466.16, 587.33, 698.46][notes++ % 4];
      tone(f, 0.42);
      tone(f * 2, 0.29, "sine", f * 2, 0.06, 0.08);
      break;
    }
    case "warn":
      tone(185, 0.21, "triangle", 247);
      break;
    case "wave":
      tone(115, 0.46, "triangle", 38, 0.32);
      break;
    case "hit":
      tone(190, 0.32, "sawtooth", 52, 0.065);
      break;
    case "retry":
      panel("retry");
      break;
    case "win":
      panel("win");
      break;
  }
}
function release() {
  keys.clear();
  pointers.clear();
  g.buffer = 0;
  document.querySelectorAll(".down").forEach((b) => b.classList.remove("down"));
}
function panel(which) {
  screen = which;
  release();
  const p = g.p;
  overlay.hidden = which === "play";
  $("hud").hidden = which !== "play";
  overlay.classList.toggle("intro", which === "intro");
  if (which === "play") {
    $("view").focus();
    sound();
    return;
  }
  song.pause();
  if (which !== "win") ctx?.suspend().catch(() => {});
  const config = {
    intro: [
      "Orlando East",
      "Meet Lebo, wake three sound pads and face Bass Bouncer. Move with ◀ ▶ or A / D. Jump with ↑ or Space. Use the turquoise button or E to interact.",
      initial.exists
        ? g.won
          ? "Revisit courtyard"
          : "Continue"
        : "Start level",
    ],
    pause: [
      "Take a breather",
      "Move with the arrows or A / D. Jump with Space or ↑. Press E or tap the turquoise prompt near people, the lift and the flag. Progress saves at objectives and boss rounds. Rotate your phone for a wider view.",
      "Resume",
    ],
    retry: [
      "Try the next wave",
      "Your sound checks and cleared rounds are safe. Watch the speaker crouch. Jump just before the ripple reaches your feet.",
      "Retry round",
    ],
    win: [
      "Orlando is back on air!",
      "Lebo hands you the recorder. The workshop is unlocked for the next chapter. Level 1.2 is still in development. Visit the courtyard, play the stage pads or return to the flag for an encore.",
      "Explore courtyard",
    ],
  }[which];
  $("title").textContent = config[0];
  $("description").textContent = config[1];
  $("primary").textContent = config[2];
  $("primary").hidden = false;
  $("eyebrow").textContent =
    which === "win"
      ? "LEVEL CLEARED   /   " +
        (1 + Number(p.poster) + Number(p.clean)) +
        " OF 3 STARS"
      : "KASI QUEST 2   /   SIGNAL RUN   /   1.1";
  $("options").hidden = which === "intro" || which === "win";
  $("secondary").hidden = !warning;
  $("secondary").textContent = "Retry save";
  $("full").hidden = !document.fullscreenEnabled || which === "win";
  $("full").textContent = document.fullscreenElement
    ? "Exit full screen"
    : "Full screen";
  $("notice").textContent =
    warning ||
    (which === "win"
      ? (p.poster
          ? "Poster collected. "
          : "Find the poster above the fruit stall. ") +
        (p.clean
          ? "Clean crossing earned."
          : "Retry the clean crossing from the raised second pad.")
      : initial.exists && which === "intro"
        ? g.won
          ? "Completed · Workshop access earned"
          : g.fight
            ? "Bass Bouncer · " + p.round + " of 3 channels restored"
            : "Sound checks · " + p.pads + " of 3"
        : "Guest progress stays in this browser.");
  $("primary").focus({ preventScroll: true });
}
$("primary").onclick = () => {
  let old = screen;
  if (old === "retry") g.spawn();
  panel("play");
  if (old === "win") {
    g.say("The courtyard remembers. Walk left to visit the neighbours.", 3);
    [294, 349, 440, 587].forEach((f, i) =>
      tone(f, 0.6, "sine", f, 0.18, i * 0.16),
    );
  }
};
$("secondary").onclick = () => {
  bank();
  panel(screen);
};
$("assist").onchange = (e) => (g.assist = e.target.checked);
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("game").requestFullscreen();
    panel(screen);
  } catch {
    $("notice").textContent = "Full screen is unavailable in this browser.";
  }
};
$("music").oninput = () =>
  (song.volume = (Number($("music").value) / 100) * 0.8);
$("pause").onclick = () => panel("pause");
$("mute").onclick = () => {
  muted = !muted;
  sound();
};
function press(k) {
  if (screen !== "play") return;
  if (k === "jump") g.buffer = 0.14;
  if (k === "use") g.use();
}
const bindings = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "jump",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyE: "use",
  Enter: "use",
};
addEventListener("keydown", (e) => {
  if (e.code === "Escape" || e.code === "KeyP") {
    if (!e.repeat) {
      if (screen === "play") panel("pause");
      else if (screen === "pause") panel("play");
    }
    return;
  }
  const k = bindings[e.code];
  if (!k || screen !== "play" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (
    e.target instanceof HTMLButtonElement &&
    ["Space", "Enter"].includes(e.code) &&
    e.target.matches(":focus-visible")
  )
    return;
  e.preventDefault();
  keys.add(e.code);
  if (!e.repeat) press(k);
});
addEventListener("keyup", (e) => keys.delete(e.code));
function held(k) {
  return (
    [...keys].some((code) => bindings[code] === k) ||
    [...pointers.values()].includes(k)
  );
}
document.querySelectorAll("[data-key]").forEach((b) => {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, b.dataset.key);
    b.classList.add("down");
    press(b.dataset.key);
  };
  b.onlostpointercapture =
    b.onpointercancel =
    b.onpointerup =
      (e) => {
        pointers.delete(e.pointerId);
        if (!held(b.dataset.key)) b.classList.remove("down");
      };
  b.onclick = (e) => {
    if (e.detail === 0) press(b.dataset.key);
  };
});
function suspend() {
  release();
  if (screen === "play") panel("pause");
}
addEventListener("blur", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
function label(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
function ui() {
  label("place", g.fight ? "BASS BOUNCER" : "ORLANDO EAST");
  label("hearts", "♥".repeat(g.hp) + "♡".repeat(3 - g.hp));
  label(
    "count",
    g.fight
      ? g.round + "/3 tuned"
      : g.won
        ? "Workshop earned"
        : g.p.pads + "/3 checks",
  );
  label("cue", g.objective());
  label("speech", g.t < g.until ? g.msg : "");
  label("saved", warning || (g.t < savedUntil ? "✓ Saved here" : ""));
  $("saved").classList.toggle("bad", !!warning);
  let action = g.context();
  label("use", action);
  $("use").classList.toggle("unavailable", !action);
}
function frame(ms) {
  let dt = Math.min(0.1, (ms - last) / 1000 || 0);
  last = ms;
  if (screen === "play") {
    acc += dt;
    let dir = Number(held("right")) - Number(held("left"));
    while (acc >= 1 / 120 && screen === "play") {
      g.update(1 / 120, dir);
      acc -= 1 / 120;
    }
    let beat = Math.floor((song.currentTime * 108) / 30);
    if (beat !== lastBeat) {
      lastBeat = beat;
      if (g.fight && beat % 2 === 0)
        tone(beat % 8 ? 92 : 138, 0.2, "sine", 46, 0.18);
      else if (g.won && beat % 4 === 0)
        tone([392, 466, 587, 698][(beat / 4) % 4], 0.3, "sine", 392, 0.055);
    }
    ui();
    view.render(g, dt, $("reduce").checked);
  }
  requestAnimationFrame(frame);
}
try {
  view = createScene($("view"));
  view.render(g, 1, true);
  panel("intro");
  requestAnimationFrame(frame);
} catch (err) {
  $("title").textContent = "The courtyard needs WebGL";
  $("description").textContent =
    "Enable hardware acceleration or try a current browser, then reload. Your previous save is untouched.";
  console.error(err);
}
