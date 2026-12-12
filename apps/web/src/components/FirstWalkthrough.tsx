import React from "react";

function Capture({file, alt, caption}: {file: string; alt: string; caption: string}) {
  return <figure><img src={"/images/editorial/" + file + ".webp"} alt={alt} loading="lazy" /><figcaption>{caption}</figcaption></figure>;
}

export default function FirstWalkthrough({slug}: {slug: string}) {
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
    <ol><li>Record your prediction. Select Water and choose Run test. Read the observation in the comparison table: the water takes the shape of each container.</li>
      <li>Keep the containers the same. Select Wood block and run the test again. The block keeps its shape in both containers.</li>
      <li>Choose the explanation that fits both trials: a solid keeps its own shape. Select Apply the discovery to enter the result in your notebook.</li></ol>
    <Capture file="science-shape-trials" alt="Shape scanner showing recorded observations for Water and Wood block below an Air preview" caption="Air is selected in the preview. The two rows below are the experiments already run. Changing the selector alone does not record a result." />
    <p>This is the first of three investigations in the room. The relay opens after all three. Closing an unfinished bench preserves your selected sample and recorded trials in this browser.</p>
    <p className="walkthrough-credit">WebGameArena · Playtested 12 December 2026</p>
  </article>;
  return null;
}
