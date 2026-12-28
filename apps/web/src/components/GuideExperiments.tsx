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
