"use client";

import { useState } from "react";

// Adventure chapter 1, cart stations in physics-force-lab/adventure-data.js.
const bays = [
  { name: "Medical supplies", start: 4.5, end: 5.5, resistance: 1 },
  { name: "Lift parts", start: 6.5, end: 7.5, resistance: 1.2 },
  { name: "Professor’s toolkit", start: 10, end: 11, resistance: 1.3 },
];

export function TrolleyTrial() {
  const [station, choose] = useState(0);
  const [push, adjust] = useState(2);
  const bay = bays[station];
  const distance = push * 2 - bay.resistance;
  const result = distance < bay.start ? "Short of the bay" : distance > bay.end ? "Past the bay" : "In the bay";
  return <fieldset className="guideTrial">
    <legend>Try a delivery</legend>
    <label>Load
      <select value={station} onChange={e => choose(Number(e.target.value))}>
        {bays.map((b, i) => <option key={b.name} value={i}>{b.name}</option>)}
      </select>
    </label>
    <label>Push setting · {push}
      <input type="range" min="1" max="6" value={push} onChange={e => adjust(Number(e.target.value))} />
    </label>
    <div className="guideTrack" aria-hidden="true">
      <span style={{left: bay.start / 12 * 100 + "%", width: (bay.end - bay.start) / 12 * 100 + "%"}} />
      <b style={{left: distance / 12 * 100 + "%"}} />
    </div>
    <output>{result} · Stop {distance.toFixed(1)} m · Target {bay.start}–{bay.end} m</output>
    <p>The dot marks the stop. The striped band is the bay. Practise here, then apply the repairs in Adventure to save them.</p>
  </fieldset>;
}

export function TiltTrial() {
  const [angle, tilt] = useState(40);
  const watts = Math.round(84 * Math.cos((60 - angle) * Math.PI / 180));
  return <fieldset className="guideTrial">
    <legend>Can you start the pump?</legend>
    <label>Panel tilt · {angle}°
      <input type="range" min="0" max="80" step="20" value={angle} onChange={e => tilt(Number(e.target.value))} />
    </label>
    <output>{watts} W generated · {watts >= 80 ? (watts - 80) + " W spare" : (80 - watts) + " W short"}</output>
    <p>First Light’s sun sits 30° above the horizon. Try 40° and 80°. Both miss direct light by 20°, so both produce 79 W. Split the difference to clear the pump’s 80 W threshold.</p>
  </fieldset>;
}

export function RepairBudget() {
  const [detour, setDetour] = useState(true);
  const [quiet, setQuiet] = useState(true);
  const opening = detour ? 100 : 1000;
  const tickets = (quiet ? 16 : 20) * 20;
  const extra = detour ? 280 : 0;
  const remaining = opening + tickets + extra - 360 - 380;
  return <fieldset className="guideTrial">
    <legend>Reed point · Two-day budget</legend>
    <label>Crossing
      <select value={Number(detour)} onChange={e => setDetour(e.target.value === "1")}>
        <option value="0">Close at dawn</option><option value="1">Detour</option>
      </select>
    </label>
    <label>First day
      <select value={Number(quiet)} onChange={e => setQuiet(e.target.value === "1")}>
        <option value="1">Quiet watch</option><option value="0">Guided walk</option>
      </select>
    </label>
    <p>Day two stays a Guided walk. Allow 360 coins for two days of staff and upkeep, then 380 for the leak.</p>
    <output>{opening} after construction + {tickets} from tickets + {extra} from dawn drives − 740 costs.
      {" "}{Math.abs(remaining)} coins {remaining < 0 ? "short of the repair" : "left after repair"}.</output>
  </fieldset>;
}

function BubbleWave() {
  const [pops, setPops] = useState(19);
  const [seconds, setSeconds] = useState(24);
  const wave = Math.floor(Math.max(pops / 20, seconds / 25));
  const scene = ["Coral Kingdom", "Moonlit Lagoon", "Cosmic Drift", "Jellylight Grotto"][wave];
  return <fieldset className="guideTrial">
    <legend>When does the lagoon appear?</legend>
    <p>Try one more pop, then advance the clock by one second. Do you change arenas twice?</p>
    <label>Safe pops · {pops}
      <input type="range" min="0" max="60" value={pops} onChange={e => setPops(Number(e.target.value))} />
    </label>
    <label>Seconds played · {seconds}
      <input type="range" min="0" max="44" value={seconds} onChange={e => setSeconds(Number(e.target.value))} />
    </label>
    <output aria-live="polite">Wave {wave + 1} · {scene}. Next change at {(wave + 1) * 20} pops or {(wave + 1) * 25} seconds, whichever comes first.</output>
  </fieldset>;
}

function SliceTiming() {
  const [gap, setGap] = useState(95);
  const [endless, setEndless] = useState(false);
  return <fieldset className="guideTrial">
    <legend>Will the third cut count?</legend>
    <p>You sliced two apples half a second apart. Change the wait before the third cut, then switch modes to compare.</p>
    <label>Mode
      <select value={endless ? "endless" : "campaign"} onChange={e => setEndless(e.target.value === "endless")}>
        <option value="campaign">Campaign</option><option value="endless">Endless</option>
      </select>
    </label>
    <label>Wait after cut two · {(gap / 100).toFixed(2)} s
      <input type="range" min="50" max="125" step="5" value={gap} aria-valuetext={gap / 100 + " seconds"} onChange={e => setGap(Number(e.target.value))} />
    </label>
    <output aria-live="polite">{gap <= (endless ? 90 : 100)
      ? "Three in a row. Add 6 combo points before frenzy."
      : "New chain. Cut within " + (endless ? "0.9 seconds" : "1 second") + " to keep all three."}</output>
  </fieldset>;
}

function LaunchCorridor() {
  const [seconds, setSeconds] = useState(45);
  const [cores, setCores] = useState(6);
  const [ships, setShips] = useState(3);
  const missingCores = Math.max(0, (seconds >= 65 ? 6 : 8) - cores);
  const missingShips = Math.max(0, (seconds >= 65 ? 3 : 4) - ships);
  const tasks = [
    seconds < 45 && "fly until 45 seconds",
    missingCores > 0 && "collect " + missingCores + (missingCores === 1 ? " core" : " cores"),
    missingShips > 0 && "destroy " + missingShips + (missingShips === 1 ? " ship" : " ships"),
  ].filter(Boolean);
  return <fieldset className="guideTrial">
    <legend>Can you leave Earth Orbit?</legend>
    <p>Try clearing the sector early. Then see what changes when the countdown reaches zero.</p>
    <label>Seconds flown · {seconds} ({65 - seconds} left)
      <input type="range" min="0" max="65" value={seconds} onChange={e => setSeconds(Number(e.target.value))} />
    </label>
    <label>Cores collected · {cores}
      <input type="range" min="0" max="8" value={cores} onChange={e => setCores(Number(e.target.value))} />
    </label>
    <label>Enemy ships destroyed · {ships}
      <input type="range" min="0" max="4" value={ships} onChange={e => setShips(Number(e.target.value))} />
    </label>
    <output aria-live="polite">{tasks.length ? "To clear at this target, " + tasks.join(" and ") + "." : "Sector clear. Both counters qualify."}</output>
  </fieldset>;
}

export function ArcadePractice({ slug }: { slug: string }) {
  if (slug === "bubble-pop-arena") return <BubbleWave />;
  if (slug === "fruit-slice") return <SliceTiming />;
  if (slug === "space-dodger") return <LaunchCorridor />;
  return null;
}
