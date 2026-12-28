export type OpeningWalkthrough = {
  heading: string;
  steps: [string, string, string];
  caption: string;
};

export const openingWalkthroughs: Record<string, OpeningWalkthrough> = {
  "brick-playground-3d": {
    heading: "Test a doorway in Free Build",
    steps: [
      "Lay a floor plate and decide which edge will face the street.",
      "Place a doorframe at that edge. Build the walls beside it and leave the opening clear.",
      "Switch to Play and walk in from the street. If the doorway catches your character, return to Build before putting the roof on.",
    ],
    caption: "The piece tray and placement preview help you check the footprint before placing the next brick.",
  },
  "bioquest-guardians-of-life": {
    heading: "Identify the flowering protea",
    steps: [
      "Choose Grade 4 in the field journal and open The Garden Awakens.",
      "Look for the flowering protea in the garden and scan it. Read Pip’s clue before assigning a group.",
      "Select the matching group and check the discovery review. An unfinished investigation reopens at its saved step.",
    ],
    caption: "The field scanner sits over the garden so you can examine a specimen in its habitat.",
  },
  "brick-blaster": {
    heading: "Break through the Neon Grid",
    steps: [
      "Choose Neon Grid Campaign, start Breach the Grid and launch the ball. Look for the two orange charges just above the gold stars.",
      "Catch the ball on the paddle’s centre diamond to send it straight up. Use the left or right stripes to angle it towards a charge and break several bricks at once.",
      "Catch the power-ups that fall from gold stars. Clear every brick to unlock Circuit Reroute. Leaving mid-mission resets the board.",
    ],
    caption: "Look for purple armour marked with a 2 or two dots. Once it cracks, one more hit will break it.",
  },
  "bubble-pop-arena": {
    heading: "Keep one bubble chain alive",
    steps: [
      "Look for neighbouring bubbles before starting a stroke. Start on the one nearest the edge of the cluster.",
      "Keep the pointer or finger down as you draw through the group. Lift before the path reaches a red bomb.",
      "When the timer runs out, compare the result with your personal best. A retry opens a fresh first wave.",
    ],
    caption: "The neon rails frame the Coral Kingdom arena. Plain coloured bubbles are safe to chain together.",
  },
  "city-quest-rise-of-the-guardian": {
    heading: "Clear the first gap on Rooftop Dawn",
    steps: [
      "Stop next to the mentor on the first roof. Press E or tap Talk. When the button reads Guide, your mission is underway.",
      "Aim for the coin above the gap and jump from the last lit tile. The striped stalls sit behind the route. Land on the bright edge of the next roof.",
      "Collect 39 keepsakes and pass the checkpoint flags. At the raised ledge about a third of the way across, land first and jump again from its far end. Walk into the glowing exit to unlock Main Street Dash.",
    ],
    caption: "The first jump takes you over the market stalls. The guard is standing on the higher roof where you need to land.",
  },
  "climate-rescue-quest": {
    heading: "Restore Urban Eco Start",
    steps: [
      "Move underneath falling eco-items and watch which catches increase the recycling count.",
      "Save Magnet for a cluster. Aim for eighteen catches, with at least three recyclables among them.",
      "Stay in play for forty seconds. Look for Region Restored and Solar Valley on the map before leaving.",
    ],
    caption: "Falling items cross the city skyline. Move below the item you want to catch.",
  },
  "cyber-shield-academy": {
    heading: "Read your first case brief",
    steps: [
      "Finish Orientation, then choose Recon Without Trespass and read its four objectives in Mission.",
      "Switch to Terminal. Use the case’s help and briefing controls to work through the simulated investigation.",
      "Check the objective list after each action. Reopen an unfinished case with Continue Investigation.",
    ],
    caption: "The on-screen terminal keeps its case controls beside the input area.",
  },
  "fruit-slice": {
    heading: "Clear First Slice with a combo",
    steps: [
      "Start First Slice and watch the apples rise. They slow down at the top of their arcs.",
      "Drag from one apple to the next as they slow down. If they’re too far apart, lift your finger or release the mouse and start a second cut within a second to keep the combo.",
      "Check both goals before the fifty seconds expire. Thirteen fruit and 270 points open the way to Orange Orbit.",
    ],
    caption: "The bright line marks your cut. Watch the combo counter below the apples to see whether the two cuts linked.",
  },
  "high-spead-racer": {
    heading: "First Green · pass Ivo",
    steps: [
      "Choose City of Legends, select First Green and accept the job. Check the position counter as the cars leave the grid.",
      "Follow Ivo until the draft meter fills. On the lane-change cue, steer into the clear lane and spend Nitro on the straight.",
      "Cross the 1,650-metre finish ahead of Ivo to win the job. Reopening an interrupted attempt puts the car back on the grid.",
    ],
    caption: "The chevrons and cyan road edges mark the bend under the highway.",
  },
  "kasi-quest": {
    heading: "Beat Spaza Guard at the rooftop gate",
    steps: [
      "Run past Lebo on Warm-Up Rooftops. Stay under the first ledge to grab the yellow T. It counts as a kasi item, while the gold coins have their own counter.",
      "Watch the warning triangle above the hovering taxi. Jump over it, land on the roof and jump again at the gap. Use the high ledge above the spikes to reach the first flag.",
      "Gather 18 coins and four kasi items, defeat five foes and beat Spaza Guard. Walk through the green gate to unlock the next route.",
    ],
    caption: "Two coins sit on the first ledge. The yellow T below it is the first supply pickup for Lebo.",
  },
  "lost-jungle-3d-temple-of-the-sun": {
    heading: "Collect the first Sun Relic",
    steps: [
      "Hold right as you jump the first gap. Look for the gold flag to turn green when you cross it.",
      "Jump again from the end of the short bank. Look for a gold sun with rays beside the snake. Run into it and check that Relics reads 1/6.",
      "Try closing the game after collecting the sun. Choose Continue Expedition to return at the flag. Your relic stays in the counter, and the bank stays clear of that pickup.",
    ],
    caption: "Ari crosses the first gap. The checkpoint flag sits on the middle bank, and the first Sun Relic glows beside the snake on the higher bank.",
  },
  "math-sprint-arena": {
    heading: "Build a number for Pi-Bot",
    steps: [
      "Open Place Value Power in the Grade 4 adventure and read the target above the columns.",
      "Start with the thousands, then move right. Change each digit using the buttons in its own column.",
      "Compare the displayed total with the target before choosing Check answer. Finish the five activities to open Number Line Bridge.",
    ],
    caption: "Each correct answer lights the next tile on the runner’s track. For the first tile, match the four place-value digits to the target and choose Check answer.",
  },
  "neon-hover-runner": {
    heading: "Follow the Skyline Warmup orb trail",
    steps: [
      "Start in the middle lane and look ahead for the first line of gold orbs.",
      "After two rows of orbs, shift one lane right for two more, then return to the centre. The flying cars above the arch stay off the track.",
      "Gather twelve before the district ends. Reach Metro Surge to put its entrance on your Continue Playing card.",
    ],
    caption: "The rider banks towards the middle trail between two mines on Skyline Warmup.",
  },
  "neon-orb-defender": {
    heading: "Hold Base Perimeter Breach",
    steps: [
      "Follow the gold markers to the five energy cells while defending the base.",
      "Clear at least 24 enemies. Dash through a hostile bolt for a brief shield when the approach gets crowded.",
      "The Gatekeeper Sentry arrives in wave three. Jump its low volleys and finish the defence to unlock Hangar Recovery.",
    ],
    caption: "The glowing cell stands out against the dark perimeter floor.",
  },
  "recycle-rush": {
    heading: "Sort the school courtyard",
    steps: [
      "Choose Story and enter Wake the Workshop. Read the item card before choosing a destination.",
      "Send dry newspaper to paper. When a banana peel appears, switch to compost even if the previous item looked similar.",
      "At the classroom steps, switch bins when you can. At the workshop door, clear the top item to reach the one below. Continue Story restores the area and completed tasks.",
    ],
    caption: "Choose the dry newspaper, then Paper & card. Each correct sort clears a little more of Grime’s purple haze.",
  },
  "sky-temple-3d-rise-of-the-relic-master": {
    heading: "Cross to the Dawn Relic",
    steps: [
      "Start in Sky Garden and line up with the bridge from the arrival island.",
      "Travel along the bridge and approach the Dawn Relic. Check the relic counter before setting off again.",
      "Cross to the middle island for Wisdom. Reopen at that checkpoint with both relics and 300 points if you took the direct route.",
    ],
    caption: "The first cyan relic floats above the bridge. The left arch leads to Wind Harp and the optional Zenith climb.",
  },
  "space-dodger": {
    heading: "Fly the Launch Corridor",
    steps: [
      "Launch the Sunskipper and watch for both cores and targets. The countdown starts at 65 seconds. You can clear the sector with 20 seconds still showing.",
      "Use Boost when a core passes near your flight path. Every third boosted core can replenish shield.",
      "Track the two counters separately. Eight cores and four targets are the opening goals. Pause to bank an unfinished flight.",
    ],
    caption: "The aiming view looks forward through the corridor, with flight controls below.",
  },
  "space-pilot-platformer": {
    heading: "Bring the first ORBIT link online",
    steps: [
        "Follow the little drone’s mint arrow across two gaps. Aim for the lower deck under the floating platform.",
      "Stand beside it and hold Fire or E. Keep holding until the interaction ring fills and the link registers.",
      "Check the link counter before leaving. The other two links and Meteor Driller come later in the same mission.",
    ],
      caption: "The first link sits on the third landing. Once all three are online, ORBIT points to any star cores you still need.",
  },
  "stack-tower": {
    heading: "Harbour Heights · land the first ten floors",
    steps: [
      "Start Skyline Adventure and watch the moving slab cross the one below. Release a drop when the gold pointers meet and turn mint.",
      "On an off-centre landing, only the overlap remains. Aim for the middle of the narrower roof on your next pass. Four perfect drops in this stage earn a repair.",
      "At ten floors the backdrop changes to Cloud Gardens. Pause keeps the tower in the open tab. Returning later starts a fresh tower with your best height recorded.",
    ],
    caption: "The bright edge of each jewel slab shows how much of the next floor will have support.",
  },
  "swipe-racer": {
    heading: "Take the boost gates in Harbour Duel",
    steps: [
      "Choose Harbour Duel to race Kai. Line up before the gold posts in Breakwater.",
      "Drive between both posts to charge Boost. Spend it once the lane ahead is clear and check your time as you enter Crane Row.",
      "Finish the course to record your sectors. On a replay, compare the split where you used Boost with your previous best.",
    ],
    caption: "The gold posts frame the boost gate ahead of the player car.",
  },
  "word-dash": {
    heading: "Salvage the beacon word",
    steps: [
      "Launch Letter Salvage in Amber Relay. Tap the single letter inside the orange markers or type it for your first salvage.",
      "Start a word on a violet comet. The crossed-out letters show what you’ve typed. Finish before it reaches the dashed shield line, or use Backspace to release the lock.",
      "After five targets, spell BRAIN on the gold beacon to reach Tideglass Belt. Your completed targets and shield points save in this browser. Unfinished words restart.",
    ],
    caption: "The orange markers surround a loose letter. The violet comet needs the whole word.",
  },
};
