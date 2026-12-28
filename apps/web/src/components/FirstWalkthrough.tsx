import { ArcadePractice, TiltTrial, RepairBudget, TrolleyTrial } from "./GuideExperiments";
import React from "react";
import { openingWalkthroughs } from "@/content/openingWalkthroughs";

function Capture({file, alt, caption}: {file: string; alt: string; caption: string}) {
  return <figure><img src={"/images/editorial/" + file + ".webp"} alt={alt} loading="lazy" /><figcaption>{caption}</figcaption></figure>;
}

export default function FirstWalkthrough({slug}: {slug: string}) {
  if (slug === "planet-builders") return <article className="game-walkthrough" id="walkthrough">
    <h2>First Light · Grow a garden on solar power</h2>
    <ol>
      <li>Mine quartz and copper. Choose North for the solar array and confirm Build here. At its starting angle the panel supplies just 42 W.</li>
      <li>Choose Tilt +20° three times. At 60° the array supplies 84 W, enough for the 80 W system. Select Connect power.</li>
      <li>Build the pump at Inlet and the greenhouse at Meadow. Select Run the pump to irrigate the garden and earn First Light.</li>
    </ol>
    <TiltTrial />
    <p>Try a second single-variable experiment in <a href="/play/physics-force-lab#walkthrough">Physics Force Lab</a>. This time keep the track fixed and vary the push.</p>
    <figure>
      <img src="/images/editorial/planet-first-light.jpg" alt="The completed greenhouse at Meadow beside the rover, pump and solar array in Helios Valley" loading="lazy" />
      <figcaption>With the pump running, the settlement has 4 W left. Choose Expand and recover three building kits at Wind Ridge. A turbine adds 12 W, enough to support a habitat and a relay.</figcaption>
    </figure>
  </article>;
  if (slug === "safari-tycoon") return <article className="game-walkthrough" id="walkthrough">
    <h2>Quiet Crossing · Get the calf to water</h2>
    <ol>
      <li>Choose Clear crossing, then Close at dawn. You’ll keep all 2,200 coins. Follow the herd until the last elephant reaches the shallows.</li>
      <li>Choose Place hide at the first site. The path comes with it. Your remaining 1,000 coins cover the first days of operation.</li>
      <li>Open Plan day and choose Guided walk for each of the three days. Check the ledger after each group. When the mission ends, choose 1.2 · Reed Bank to help repair the bank.</li>
    </ol>
    <h3>Can the detour pay for the leak?</h3>
    <p>Choose Reed point for the hide on both routes. Here a Guided walk brings ten guests. Lodge bend adds two extra bookings, so its totals differ. Each group pays 200 coins and the day costs 180 before repairs. The detour adds 140 to daily income, but it leaves only 100 after construction.</p>
    <ul>
      <li><strong>Close at dawn.</strong> Start with 1,000 after the hide. Two walks add 40. Repair the leak for 380 and finish day two with 660.</li>
      <li><strong>Detour.</strong> Start with 100 after the hide. Two walks add 320. The same repair leaves just 40.</li>
    </ul>
    <p>Now change day one to Quiet watch. Four fewer tickets cost you 80 coins. Check the forecast before you confirm, because the detour can no longer cover that repair with a Guided walk on day two.</p>
    <RepairBudget />
    <p>Prefer to plan with watts instead of coins? <a href="/play/planet-builders#walkthrough">Test the solar array in First Light</a>.</p>
    <figure>
      <img src="/images/editorial/safari-crossing.jpg" alt="The elephant family in the shallows, with the completed hide and path beside the lodge" loading="lazy" />
      <figcaption>Our three guided walks finished with 800 coins and 83% welfare. Try Quiet watch on day one and compare the balance and welfare in your ledger.</figcaption>
    </figure>
  </article>;
  if (slug === "kasi-quest-2") return <article className="game-walkthrough" id="walkthrough">
    <h2>Jacaranda Run · Open the first flag</h2>
    <h3>1. Clear the street</h3>
    <p>Head right from the purple awning. Get close to the first roller and press E or tap Pulse. Use a second jump in mid-air to cross the gaps. Watch the bot counter in the top left as you clear all three.</p>
    <Capture file="jacaranda-start" alt="The runner and first roller on the same platform beneath the striped awning" caption="The roller is on the lower path. The coins above it are optional for this flag." />
    <h3>2. Follow the sound check</h3>
    <p>At the Sound Check sign, read the prompt above the street. When it calls for pad 1, jump onto the gold platform marked 1. Read the next number after each landing. Three correct landings finish the melody.</p>
    <Capture file="jacaranda-pads" alt="The prompt reads Land on gold pad 1, with the numbered platform to the runner’s right" caption="The melody counter tracks correct landings. Walking underneath a pad does not play its note." />
    <h3>3. Reach the flag and return</h3>
    <p>Move right to the flag. The result names the leg you cleared, Find the dancers. Choose Next street to enter Bounce across the gardens. If you close the tab here, Continue in the same browser keeps the cleared leg and your collected music coins.</p>
    <Capture file="jacaranda-flag" alt="Find the dancers cleared, with four coins collected, three bots and the Next street button" caption="This run cleared the leg with four of ten coins. You can replay for the rest." />
    <p className="walkthrough-credit">WebGameArena · Playtested 12 December 2026</p>
  </article>;
  if (slug === "science-lab-dash") return <article className="game-walkthrough" id="walkthrough">
    <h2>The mixed-up storeroom · Read the shape scanner</h2>
    <p>In the Grade 4 adventure, walk up to the first bench and press E or tap Inspect. The scanner asks which sample keeps its shape when it moves between two containers.</p>
    <Capture file="science-core-bench" alt="The player beside the violet crystal at bench 1 with the Shape scanner prompt visible" caption="Stop at bench 1 when the Shape scanner prompt appears. Applying its discovery turns the crystal green and lights the first of the three indicators." />
    <ol><li>Record your prediction. Select Water and choose Run test. Read the observation in the comparison table: the water takes the shape of each container.</li>
      <li>Keep the containers the same. Select Wood block and run the test again. The block keeps its shape in both containers.</li>
      <li>Choose the explanation that fits both trials: a solid keeps its own shape. Select Apply the discovery to enter the result in your notebook.</li></ol>
    <Capture file="science-shape-trials" alt="Shape scanner showing recorded observations for Water and Wood block below an Air preview" caption="Air is selected in the preview. The two rows below are the experiments already run. Changing the selector alone does not record a result." />
    <p>This is the first of three investigations in the room. The relay opens after all three. Closing an unfinished bench preserves your selected sample and recorded trials in this browser.</p>
    <p className="walkthrough-credit">WebGameArena · Playtested 12 December 2026</p>
  </article>;
  if (slug === "map-master-africa") return <article className="game-walkthrough" id="walkthrough">
    <h2>The Missing Map Key · Find the school</h2>
    <p>Open the Grade 4 expedition. The first question asks what the cross in C2 represents. Open Map key, match the cross to the clinic and choose Clinic.</p>
    <p>The next question asks you to select the school on the map itself. Find the open book in the key, then look down column B to row 3 and select that square.</p>
    <figure><img src="/images/editorial/map-school.jpg" alt="Town plan with an open book in B3, a red cross in C2 and a north arrow pointing up" loading="lazy" /><figcaption>Read the letter across the top and the number down the left. The school and clinic occupy different squares.</figcaption></figure>
    <p>Finish the six tasks to unlock the next mission. When you return to an unfinished expedition in the same browser, the briefing shows the task you reached.</p>
    <p className="walkthrough-credit">WebGameArena · Playtested 12 December 2026</p>
  </article>;
  if (slug === "physics-force-lab") return <article className="game-walkthrough" id="walkthrough">
    <h2>Deliver the medical supplies · Stop the trolley in the bay</h2>
    <p>At the first repair bench, predict how a stronger push will change the stopping distance. The delivery bay spans 4.5 to 5.5 metres. Keep the trolley and track the same so the push is the only thing you change.</p>
    <TrolleyTrial />
    <h3>Why does the same push miss the next bay?</h3>
    <p>With medical supplies, setting 2 stops at 3 m and setting 4 reaches 7 m. Each step adds 2 m on this track. Choose setting 3 to stop at 5 m, right in the middle.</p>
    <p>Keep setting 3 and switch to Lift parts. The trolley now stops at 4.8 m. The game models more resistance on this delivery, and the bay starts at 6.5 m. Can you predict the next stop before moving the slider?</p>
    <details>
      <summary>Check the last two deliveries</summary>
      <p>Setting 4 takes Lift parts to 6.8 m. For the Professor’s toolkit, setting 5 reaches only 8.7 m. One more step lands at 10.7 m inside the 10–11 m bay. These distances belong to Nova’s track. A real trolley’s stopping distance also depends on its load, wheels and surface.</p>
    </details>
    <figure><img src="/images/editorial/trolley-trial.jpg" alt="Trial history shows push setting 3 and a travel distance of 5 m, with Apply the repair available below the explanation" loading="lazy" /><figcaption>The trolley reached the bay. To bank the repair, explain where its energy came from and select Apply the repair.</figcaption></figure>
    <p>If you leave before applying, reopen the bench in the same browser to see your trial and explanation. Changing the push requires a fresh experiment before you can apply the repair.</p>
    <p className="walkthrough-credit">WebGameArena · Playtested 12 December 2026</p>
  </article>;
  const opening = openingWalkthroughs[slug];
  if (!opening) return null;
  return <article className="game-walkthrough" id="walkthrough">
    <h2>{opening.heading}</h2>
    <ol>{opening.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <ArcadePractice key={slug} slug={slug} />
    <figure>
      <img src={`/images/editorial/first-session/${slug}.webp`} alt={opening.caption} loading="lazy" />
      <figcaption>{opening.caption}</figcaption>
    </figure>
  </article>;
}
