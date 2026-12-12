// The practice file has its own key and an earned-pass fixture. Never seed the campaign.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const dir = process.argv[2];
if (!dir) throw Error("Supply the offline campaign directory");
const src = fs.readFileSync(
  path.join(dir, "Kasi-Quest-2-Orlando-East.html"),
  "utf8",
);
const eightLive=process.argv.includes("--eight-live");
const rehearsal=eightLive||process.argv.includes("--rehearsal");
const courtyard=rehearsal||process.argv.includes("--courtyard");
const passLead=courtyard||process.argv.includes("--pass-lead");
const soundcheck=passLead||process.argv.includes("--soundcheck");
const choir=soundcheck||process.argv.includes("--choir");
const clouds=choir||process.argv.includes("--clouds");
const workshop=clouds||process.argv.includes("--workshop");
const crosswind=workshop||process.argv.includes("--crosswind");
const roofs=crosswind||process.argv.includes("--roofs");
const metronome=roofs||process.argv.includes("--metronome");
const echoBells=metronome||process.argv.includes("--echo-bells");
const rounds=echoBells||process.argv.includes("--rounds");
const rebound=rounds||process.argv.includes("--rebound");
const club=rebound||process.argv.includes("--club");
const wind=club||process.argv.includes("--wind");
const ridge=wind||process.argv.includes("--ridge");
const delivery=ridge||process.argv.includes("--delivery");
const valley=delivery||process.argv.includes("--valley");
const shower=valley||process.argv.includes("--shower");
const mirror=shower||process.argv.includes("--mirror");const backstage=mirror||process.argv.includes("--backstage");const spin=backstage||process.argv.includes("--spin");const hold=spin||process.argv.includes("--hold");const circle=hold||process.argv.includes("--circle");const finale=circle||process.argv.includes("--finale");const extra=finale||process.argv.includes("--extra");const relay=extra||process.argv.includes("--relay");
const stands = relay || process.argv.includes("--stands");
const kickoff = stands || process.argv.includes("--kickoff");
const voices = kickoff || process.argv.includes("--voices");
const quiet = voices || process.argv.includes("--quiet");
const paint = quiet || process.argv.includes("--paint");
const alley = paint || process.argv.includes("--alley");
const key = "wga.kasi2.orlando-east.v1",
  practice = eightLive?"practice.kasi2.eight-stages.85.v1":rehearsal?"practice.kasi2.last-rehearsal.84.v1":courtyard?"practice.kasi2.light-courtyard.83.v1":passLead?"practice.kasi2.pass-lead.82.v1":soundcheck?"practice.kasi2.soundcheck.81.v1":choir?"practice.kasi2.kite-choir.75.v1":clouds?"practice.kasi2.signal-clouds.74.v1":workshop?"practice.kasi2.tailwind-workshop.73.v1":crosswind?"practice.kasi2.crosswind.72.v1":roofs?"practice.kasi2.above-roofs.71.v1":metronome?"practice.kasi2.metronome.65.v1":echoBells?"practice.kasi2.echo-bells.64.v1":rounds?"practice.kasi2.rounds.63.v1":rebound?"practice.kasi2.rebound.62.v1":club?"practice.kasi2.club.61.v1":wind?"practice.kasi2.wind.55.v1":ridge?"practice.kasi2.ridge.54.v1":delivery?"practice.kasi2.delivery.53.v1":valley?"practice.kasi2.valley.52.v1":shower?"practice.kasi2.shower.51.v1":mirror?"practice.kasi2.mirror.45.v1":backstage?"practice.kasi2.backstage.44.v1":spin?"practice.kasi2.spin.43.v1":hold?"practice.kasi2.hold.42.v1":circle?"practice.kasi2.circle.41.v1":finale?"practice.kasi2.finale.35.v1":extra?"practice.kasi2.extra.34.v1":relay ? "practice.kasi2.relay.33.v1" : stands
    ? "practice.kasi2.stands.32.v1"
    : kickoff
      ? "practice.kasi2.kickoff.31.v1"
      : voices
        ? "practice.kasi2.voices.25.v1"
        : quiet
          ? "practice.kasi2.quiet.24.v1"
          : paint
            ? "practice.kasi2.paint.23.v1"
            : alley
              ? "practice.kasi2.alley.22.v1"
              : "practice.kasi2.alex.21.v1";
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
  roof: {
    left: 3,
    right: 2,
    linked: true,
    hinted: false,
    star: false,
    tuned: 6,
    live: true,
    active: false,
  },
  alex: {
    active: true,
    answered: 0,
    heard: 0,
    bots: 0,
    round: 0,
    notes: 0,
    live: false,
  },
};
if (alley)
  Object.assign(seed.alex, {
    answered: 3,
    heard: 7,
    bots: 7,
    round: 2,
    live: true,
    alley: {
      active: true,
      vents: 0,
      round: 0,
      notes: 0,
      shortcut: false,
      kicks: 0,
      star: false,
    },
  });
if (paint) {
  Object.assign(seed.alex.alley, {
    active: false,
    vents: 3,
    round: 3,
    kicks: 3,
  });
  seed.alex.paint = {
    active: true,
    tins: 0,
    raised: 0,
    locked: 0,
    notes: 0,
    hinted: false,
    patch: false,
    star: false,
  };
}
if (quiet) {
  Object.assign(seed.alex.paint, {
    active: false,
    tins: 3,
    raised: 3,
    locked: 3,
    patch: true,
  });
  seed.alex.quiet = {
    active: true,
    heard: 0,
    selected: false,
    round: 0,
    notes: 0,
    miss: false,
    solo: false,
    star: false,
  };
}
if (voices) {
  Object.assign(seed.alex.quiet, {
    active: false,
    heard: 3,
    selected: true,
    round: 2,
    solo: true,
  });
  seed.alex.voices = {
    active: true,
    masts: 0,
    round: 0,
    notes: 0,
    miss: false,
    live: false,
    star: false,
  };
}
if (kickoff) {
  seed.alex.active = false;
  Object.assign(seed.alex.voices, { masts: 3, round: 3, live: true });
  seed.mamelodi = {
    active: true,
    order: "",
    round: 0,
    notes: 0,
    miss: false,
    desk: false,
    star: false,
  };
}
if (stands) {
  Object.assign(seed.mamelodi, {
    active: false,
    order: "GBP",
    round: 2,
    desk: true,
  });
  seed.stands = { active: true, step: 0, notes: 0, miss: false, star: false };
}
if(relay){Object.assign(seed.stands,{active:false,step:8});seed.relay={active:!extra,step:extra?6:0,notes:0,miss:false,star:false}}
if(extra)seed.extra={active:!finale,step:finale?6:0,notes:0,miss:false,star:false}
if(finale)seed.finale={active:true,step:0,notes:0,miss:false,star:false}
if(circle){Object.assign(seed.finale,{active:false,step:6});seed.circle={active:true,step:0,arrived:false,cursor:0,notes:0,miss:false,star:false}}
if(hold){Object.assign(seed.circle,{active:false,step:4,arrived:true});seed.hold={active:true,step:0,notes:0,miss:false,star:false}}
if(spin){Object.assign(seed.hold,{active:false,step:5});seed.spin={active:true,moves:[],notes:0,miss:false,star:false}}
if(backstage){
 Object.assign(seed.spin,{active:false,moves:[0,2,1,2,0,1,2,0,1,2,0,1,0,0,1]});
 seed.backstage={active:true,step:0,notes:0,miss:false,star:false};
}
if(mirror){
 Object.assign(seed.backstage,{active:false,step:14});
 seed.mirror={active:true,step:0,notes:0,miss:false,star:false};
}
if(shower){
 Object.assign(seed.mirror,{active:false,step:36,notes:0x555555});
 seed.shower={active:true,step:0,suns:0,miss:false,star:false};
}
if(valley){
 Object.assign(seed.shower,{active:false,step:10});
 seed.valley={active:true,step:0,notes:0,centres:0,miss:false,star:false};
}
if(delivery){
 Object.assign(seed.valley,{active:false,step:5});
 seed.delivery={active:true,step:0,missed:false,star:false};
}
if(ridge){
 Object.assign(seed.delivery,{active:false,step:4});
 seed.ridge={active:true,step:0,rims:0};
}
if(wind){
 Object.assign(seed.ridge,{active:false,step:9});
 seed.wind={active:true,reached:0,tuned:0,anchor:-1};
}
if(club){
 Object.assign(seed.wind,{active:false,reached:7,tuned:7,anchor:2});
 seed.club={active:true,step:0};
}
if(rebound){seed.club={active:false,step:11};seed.rebound={active:true,step:0,upper:0,terrace:false}}
if(rounds){Object.assign(seed.rebound,{active:false,step:5});seed.rounds={active:true,step:0,miss:false,clean:false}}
if(echoBells){Object.assign(seed.rounds,{active:false,step:11});seed.echoBells={active:true,step:0,hinted:false,star:false}}
if(metronome){Object.assign(seed.echoBells,{active:false,step:6});seed.metronome={active:true,step:0,miss:false,clean:false}}
if(roofs){Object.assign(seed.metronome,{active:false,step:10});seed.roofs={active:true,step:0,miss:false,clean:false}}
if(crosswind){Object.assign(seed.roofs,{active:false,step:6});seed.crosswind={active:true,step:0,miss:false,clean:false}}
if(workshop){Object.assign(seed.crosswind,{active:false,step:6});seed.workshop={active:true,step:0,tail:1,stitch:0,miss:false,clean:false}}
if(clouds){Object.assign(seed.workshop,{active:false,step:10});seed.signalClouds={active:true,step:0,marks:0,turns:0,star:false}}
if(choir){Object.assign(seed.signalClouds,{active:false,step:10});seed.kiteChoir={active:true,step:0,dial:0,miss:false,star:false}}
if(soundcheck){Object.assign(seed.kiteChoir,{active:false,step:12});seed.soundcheck={active:true,step:0,dial:0,miss:false,star:false}}
if(passLead){Object.assign(seed.soundcheck,{active:false,step:13});seed.passLead={active:true,step:0,held:false,displaced:false,level:0,opening:0,miss:false,star:false}}
if(courtyard){Object.assign(seed.passLead,{active:false,step:10});seed.lightCourt={active:true,step:0,poses:[0,0,0],moves:0,star:false}}
if(rehearsal){Object.assign(seed.lightCourt,{active:false,step:7,poses:[1,3,1],moves:3});seed.rehearsal={active:true,step:0,misses:0,star:false}}
if(eightLive){Object.assign(seed.rehearsal,{active:false,step:10});seed.eightLive={active:true,step:0,lead:0}}
const town = soundcheck?"Langa":roofs?"Khayelitsha":club?"Mdantsane":shower?"Umlazi":circle?"Thembisa":kickoff ? "Mamelodi" : "Alexandra";
assert.equal(src.split(key).length, 2);
const html = src
  .replaceAll(key, practice)
  .replace("<title>", "<title>" + town + " practice · ")
  .replace(
    "<body>",
    () =>
      `<body><script>try{const k=${JSON.stringify(practice)};if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(${JSON.stringify(seed)}))}catch{}</script><small style="position:fixed;bottom:0;left:4px;z-index:4;pointer-events:none;font-size:9px">${town} practice · Separate save</small>`,
  );
assert(!html.includes(key));
fs.writeFileSync(
  path.join(
    dir,
    eightLive?"Kasi-Quest-2-Eight-Stages-Live-Practice.html":rehearsal?"Kasi-Quest-2-The-Last-Rehearsal-Practice.html":courtyard?"Kasi-Quest-2-Light-the-Courtyard-Practice.html":passLead?"Kasi-Quest-2-Pass-the-Lead-Practice.html":soundcheck?"Kasi-Quest-2-Soundcheck-Together-Practice.html":choir?"Kasi-Quest-2-Kite-Choir-Practice.html":clouds?"Kasi-Quest-2-Signal-in-the-Clouds-Practice.html":workshop?"Kasi-Quest-2-Tailwind-Workshop-Practice.html":crosswind?"Kasi-Quest-2-Crosswind-Practice.html":roofs?"Kasi-Quest-2-Above-the-Roofs-Practice.html":metronome?"Kasi-Quest-2-The-Metronome-Practice.html":echoBells?"Kasi-Quest-2-Train-the-Echo-Practice.html":rounds?"Kasi-Quest-2-Three-Rounds-Practice.html":rebound?"Kasi-Quest-2-Rebound-Practice.html":club?"Kasi-Quest-2-Footwork-Practice.html":wind?"Kasi-Quest-2-Wind-Practice.html":ridge?"Kasi-Quest-2-Ridge-Practice.html":delivery?"Kasi-Quest-2-Delivery-Practice.html":valley?"Kasi-Quest-2-Valley-Practice.html":shower?"Kasi-Quest-2-Shower-Practice.html":mirror?"Kasi-Quest-2-Mirror-Practice.html":backstage?"Kasi-Quest-2-Backstage-Practice.html":spin?"Kasi-Quest-2-Spin-Practice.html":hold?"Kasi-Quest-2-Hold-Practice.html":circle?"Kasi-Quest-2-Circle-Practice.html":finale?"Kasi-Quest-2-Finale-Practice.html":extra?"Kasi-Quest-2-Extra-Practice.html":relay ? "Kasi-Quest-2-Relay-Practice.html" : stands
      ? "Kasi-Quest-2-Stands-Practice.html"
      : kickoff
        ? "Kasi-Quest-2-Kickoff-Practice.html"
        : voices
          ? "Kasi-Quest-2-Voices-Practice.html"
          : quiet
            ? "Kasi-Quest-2-Quiet-Practice.html"
            : paint
              ? "Kasi-Quest-2-Paint-Practice.html"
              : alley
                ? "Kasi-Quest-2-Alley-Practice.html"
                : "Kasi-Quest-2-Alexandra-Practice.html",
  ),
  html,
);
