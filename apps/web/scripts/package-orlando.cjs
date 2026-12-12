// Offline review copy. Keep file saves separate from the hosted site's storage.
const fs = require("node:fs");
const path = require("node:path");
const esbuild = require("esbuild");
const dir = path.resolve(__dirname, "../public/games/kasi-quest-2");
const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");
const asset = (name, mime) =>
  "data:" +
  mime +
  ";base64," +
  fs.readFileSync(path.join(dir, name)).toString("base64");
if (!process.argv[2])
  throw Error("Supply an output HTML path outside the public game folder.");
// Embed each material once, including foliage reused on many branches.
const textures = new Map();
const bundle = esbuild
  .buildSync({
    entryPoints: [path.join(dir, "main.mjs")],
    bundle: true,
    format: "iife",
    write: false,
  })
  .outputFiles[0].text.replace(/"([\w-]+\.webp)"/g, (_, name) => {
    if (!textures.has(name)) textures.set(name, asset(name, "image/webp"));
    return "orlandoArt[" + JSON.stringify(name) + "]";
  });
const game =
  "(()=>{const orlandoArt=" +
  JSON.stringify(Object.fromEntries(textures)) +
  ";" +
  bundle +
  "})();";
const engine = read("../space-dodger/vendor/babylon-9.31.0.js");
const license = read("../space-dodger/vendor/BABYLON-LICENSE.md");
const html = read("index.html")
  .replace(
    '<link rel="stylesheet" href="style.css">',
    () =>
      "<style>" +
      read("style.css").replaceAll("cover.webp", () =>
        asset("cover.webp", "image/webp"),
      ) +
      "</style>",
  )
  .replace("everybody-in.mp3",()=>asset("everybody-in.mp3","audio/mpeg"))
  .replace("hands-across-the-stage.mp3",()=>asset("hands-across-the-stage.mp3","audio/mpeg"))
  .replace("ceramic-glow.mp3",()=>asset("ceramic-glow.mp3","audio/mpeg"))
  .replace("no-solo.mp3",()=>asset("no-solo.mp3","audio/mpeg"))
  .replace("last-cable.mp3",()=>asset("last-cable.mp3","audio/mpeg"))
  .replace("sky-in-harmony.mp3",()=>asset("sky-in-harmony.mp3","audio/mpeg"))
  .replace("ribbon-route.mp3",()=>asset("ribbon-route.mp3","audio/mpeg"))
  .replace("patchwork-sky.mp3",()=>asset("patchwork-sky.mp3","audio/mpeg"))
  .replace("second-breath.mp3",()=>asset("second-breath.mp3","audio/mpeg"))
  .replace("long-horizon.mp3",()=>asset("long-horizon.mp3","audio/mpeg"))
  .replace("seconds-out.mp3",()=>asset("seconds-out.mp3","audio/mpeg"))
  .replace("corner-bell.mp3",()=>asset("corner-bell.mp3","audio/mpeg"))
  .replace("spring-step.wav",()=>asset("spring-step.wav","audio/wav"))
  .replace("footwork.mp3",()=>asset("footwork.mp3","audio/mpeg"))
  .replace("wind-organ.mp3",()=>asset("wind-organ.mp3","audio/mpeg"))
  .replace("ridge.mp3",()=>asset("ridge.mp3","audio/mpeg"))
  .replace("delivery.mp3",()=>asset("delivery.mp3","audio/mpeg"))
  .replace("valley.mp3",()=>asset("valley.mp3","audio/mpeg"))
  .replace("shower.mp3",()=>asset("shower.mp3","audio/mpeg"))
  .replace("mirror.mp3",()=>asset("mirror.mp3","audio/mpeg"))
  .replace("backstage.mp3",()=>asset("backstage.mp3","audio/mpeg"))
  .replace("spin.mp3",()=>asset("spin.mp3","audio/mpeg"))
  .replace("hold.mp3",()=>asset("hold.mp3","audio/mpeg"))
  .replace("circle.mp3",()=>asset("circle.mp3","audio/mpeg"))
  .replace("finale.mp3",()=>asset("finale.mp3","audio/mpeg"))
  .replace("extra.mp3",()=>asset("extra.mp3","audio/mpeg"))
  .replace("relay.mp3",()=>asset("relay.mp3","audio/mpeg"))
  .replace("stands.mp3",()=>asset("stands.mp3","audio/mpeg"))
.replace("kickoff.mp3",()=>asset("kickoff.mp3","audio/mpeg"))
.replace("voices.mp3", () => asset("voices.mp3", "audio/mpeg"))
  .replace("quiet.mp3", () => asset("quiet.mp3", "audio/mpeg"))
  .replace("paint.mp3", () => asset("paint.mp3", "audio/mpeg"))
  .replace("alley.mp3", () => asset("alley.mp3", "audio/mpeg"))
  .replace("alex.mp3", () => asset("alex.mp3", "audio/mpeg"))
  .replace("roof.mp3", () => asset("roof.mp3", "audio/mpeg"))
  .replace("market.mp3", () => asset("market.mp3", "audio/mpeg"))
  .replace("encore.mp3", () => asset("encore.mp3", "audio/mpeg"))
  .replace("crossing.mp3", () => asset("crossing.mp3", "audio/mpeg"))
  .replace("orlando.mp3", () => asset("orlando.mp3", "audio/mpeg"))
  .replace(
    /<script src=[\s\S]*?<\/script>\s*<script type="module" src="main.mjs"><\/script>/,
    () =>
      "<script>" +
      engine.replace(/<\/script/gi, "<\\/script") +
      "\n</script><script>" +
      game +
      "\n</script>",
  )
  .replace(
    "</body>",
    () =>
      '<template id="babylon-license">' +
      license.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
      "</template></body>",
  );
if (
  /<script src=|<link rel="stylesheet"|src="spring-step\.wav"|src="(?:everybody-in|hands-across-the-stage|ceramic-glow|no-solo|last-cable|sky-in-harmony|ribbon-route|patchwork-sky|second-breath|long-horizon|seconds-out|corner-bell|footwork|wind-organ|ridge|delivery|valley|shower|mirror|backstage|spin|hold|circle|finale|extra|relay|stands|kickoff|voices|quiet|paint|alley|alex|orlando|crossing|encore|market|roof).mp3"/.test(
    html,
  )
)
  throw Error("Review packaging after markup changes.");
fs.writeFileSync(process.argv[2], html);
