const fs = require("fs"),
  path = require("path"),
  p = (n) => path.join(process.argv[2], n);
if (!process.argv[2])
  throw Error(
    "Supply the offline review directory containing Kasi-Quest-2-Orlando-East.html",
  );
const source = fs.readFileSync(p("Kasi-Quest-2-Orlando-East.html"), "utf8");
const key = "wga.kasi2.orlando-east.v1",
  practice = "practice.kasi2.street-sampler.v1";
const seed = {
  v: 1,
  met: true,
  pads: 3,
  arena: true,
  round: 3,
  shade: false,
  poster: false,
  clean: false,
  west: { bits: 3, stage: 4, poster: false, area: "west" },
  encore: { keys: 3, pin: true, active: false },
  market: { parked: 3, locks: 3, clean: false, active: false },
};
const copy = source
  .replaceAll(key, practice)
  .replace("<title>", "<title>Street sampler · ")
  .replace(
    "<body>",
    () =>
      `<body><small style="position:fixed;bottom:1px;left:3px;pointer-events:none;z-index:3;font-size:9px">Practice · Separate save</small><script>try{const k=${JSON.stringify(practice)};if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(${JSON.stringify(seed)}))}catch{};addEventListener("load",()=>{const pick=document.createElement("button");pick.textContent="Choose another practice route";pick.onclick=()=>{const k="practice.kasi2.street-sampler.v1",p=JSON.parse(localStorage.getItem(k));if(p?.runs){p.runs.active=-1;p.runs.replay=false;delete p.runs.leg;localStorage.setItem(k,JSON.stringify(p))}location.reload()};document.querySelector(".actions").append(pick);const list=document.querySelector("#streets");if(!list.hidden){document.querySelector("#title").textContent="Choose an Orlando street";document.querySelector("#description").textContent="Practice only. Scroll down to choose any of the five routes. The story buttons revisit earlier missions.";list.open=true;list.parentElement.insertBefore(list,document.querySelector("#options"));}})</script>`,
  );
if (copy.includes(key) || !copy.includes("Practice · Separate save"))
  throw Error("Check sampler isolation");
fs.writeFileSync(p("Kasi-Quest-2-Street-Sampler.html"), copy);
