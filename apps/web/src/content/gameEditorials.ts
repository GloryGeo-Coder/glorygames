// Game-specific, player-focused editorial content based on the shipped game manifests.
// Keep guides aligned with actual deployed gameplay. Do not invent undocumented controls.

export type GameEditorial = {
  category: string;
  sponsor?: string;
  summary: string;
  opening: { objective: string; tip: string; save: string };
  overview: string[];
  story: string[];
  howToPlay: string[];
  desktop: string[];
  mobile: string[];
  controller?: string;
  systems: { title: string; body: string }[];
  progression: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
  learning?: string[];
};

export const GAME_EDITORIALS: Record<string, GameEditorial> = {
  "brick-playground-3d": {
    "opening": {
      "objective": "Start in Free Build and make a house your character can walk into.",
      "tip": "Leave a gap for the doorway. Check the translucent brick preview before placing it, then switch to Play and try the entrance yourself.",
      "save": "Continue in My Arcade opens your last edited build on this browser. Use Worlds to switch builds. Bridge the Gap keeps its challenge progress separately."
    },
    "category": "Simulation",
    "summary": "Build a settlement across 64 city blocks. Lay streets, place homes and shops from blueprints, and move up to eight households into the streets you build. Follow residents to a spaza or community hall, then drive your own workshop buggy on delivery rounds with up to two drop-offs in any order. Supply a spaza, add a shopkeeper and reopen each settlement day as residents return for their shopping. Other worlds include bridge challenges and a working drawbridge.",
    "overview": [
        "Turn an open plot beside a neighbourhood park into a spaza shop, a house or a playground. All 21 pieces and eight colours are available when you arrive."
    ],
    "story": [
        "A delivery driver needs a way across the drainage channel. Build a crossing to the shop or stay in Free Build and make something of your own."
    ],
    "howToPlay": [
        "Choose a piece and colour, tap a stud, inspect the translucent preview and press Place brick. Tap Play to walk inside your build.",
        "In Select mode, tap a placed piece to move, rotate, paint, duplicate or remove it. Undo reverses the last edit. In the World menu, choose Vehicle Workshop to build on a four-by-four wheeled chassis."
    ],
    "desktop": [
        "Drag to orbit, scroll to zoom, or use the overhead view. Arrow keys aim the preview, R rotates, and Enter places from the canvas.",
        "Press B to switch modes. Walk or drive with WASD or arrow keys. Space jumps on foot and brakes while driving."
    ],
    "controller": "Move the preview with the left stick and use LB or RB to cycle shapes. X rotates the brick. Press A once to place it. In Play, tilt the stick farther to run.",
    "mobile": [
        "Tap to aim and use Place brick to confirm. Drag to orbit, pinch to zoom and slide two fingers to pan.",
        "Walk with the joystick and tap Jump. In the workshop or City Transport, push the joystick up to accelerate, down to reverse and sideways to steer. Hold Brake to stop."
    ],
    "systems": [
        {
            "title": "Fit and clearance",
            "body": "Studs line up across plates and bricks. A doorframe has open space you can walk through. Test the clearance by stepping inside."
        },
        {
            "title": "Vehicle Workshop",
            "body": "Fit a seat inside an open cab to put the builder behind the wheel. Add a cargo bed and choose Road, Grip or Sprint tyres. A heavier body accelerates more slowly. Follow the course map through Park, Market and Depot in order."
        },
        {
            "title": "Four-wheel bridge test",
            "body": "The buggy follows the marked lane. Each wheel needs a continuous surface with manageable steps. Retry leaves the crossing intact."
        }
    ],
    "progression": [
        "In Settlement Builder, choose Residents to set up Lebo and Naledi or select Move in a household to name up to six more residents. Each needs an unclaimed home entrance and can share another household’s destination. Assign a home and a destination to follow Lebo to the spaza or Naledi to the community hall. Residents walk at the same time on the streets that face their doorways. If the route stops, use Edit here to inspect the obstruction or reconnect a street on the map. Choose One trip now or set a daily departure at 08:00, 14:00 or 18:00. While a routine is active, settlement time advances in Build and Play. When everyone is home, Skip to next departure starts the next visit. Reloading restores the clock and all household trips. In Residents, open Community Market Day to run a spaza. Choose its entrance, call shoppers, then walk in from the shop pavement and serve two different households at the till.",
        "Open Settlement Builder for a 192-by-192-stud town. In City map, name a block, choose its land use and mark streets on its edges. Build here and Walk here apply your map changes. In Build mode, open Street Builder and tap two junctions to lay or remove several street sections at once. Choose the bend, check how household routes change, then stage the streets. Continue from the last junction or save with Build here. To name a built road, choose Name streets, select the ends of the stretch, enter its name and stage the change. The Street directory highlights the named sections and the ground-floor doors and arches facing them. Choose an entrance and Walk to pavement to explore from its curb. Choose Directions from here to walk to a listed entrance from your current position. Follow teal ground markers, open the destination label for guidance, and repair any blocked approach in Build. The destination survives reload and changes with the building when you move it. Stop directions from the destination panel. Blue street signs and your location label mark the named roads in Play. For Neighbourhood Post, place a Three-house street and name its frontage, or use your own buildings. In Play, step inside one named-street entrance and collect a postbag. Deliver letters to up to three nearby entrances in any order, then return to the starting doorway to finish. Open the post round list to see which letters remain. Use Household route to trace a resident’s street connection between the home and destination. Preview street connection stages the missing sections. Close the map to discard the preview, or choose Build here to keep it. Place Streetlamp pieces beside the road. In City map, choose Night preview to inspect your lighting or Settlement clock to follow the daily cycle. Select a household route and turn on Street lighting to find unlit sections. Build here with streetlamp aims a lamp beside the first gap. Choose Place brick to install it. The street map shows connectivity. Switch to Play to check doorway clearance. Choose City view to see the whole settlement in 3D, then tap a block to edit it. In Plans, place a house, a three-house street, a spaza, a community hall, an office block or a pocket park, or reuse one of your own designs. Open Neighbourhoods to name a group of adjoining blocks. Choose a block on the map and add it to the group. The map counts built blocks and households, and the name appears as you cross the boundary in Play. Choose a park block such as Pocket Gardens and select Walk here. Beside a Planter, choose Marigold or African daisy, plant seeds and water them. Pick a blooming bouquet and place it on a park Bench. Growth continues while the town is closed. In Residents, choose Move in a household and select Park bench as the visit. Give the household a home entrance and a ground-floor bench on a park block. Face both towards connected streets. Follow the resident to the bench and home, or give them a daily departure. Open Town trail on the map to name a walking tour and choose two to five doorway stops. Stage the trail and choose Start walk. Step onto each trail pad in order and stamp your passport in Play mode. A saved walk resumes from the pavement of your last stamped stop. Each block has a 20-by-20-stud building area. In Build mode, open Repeat a block on the city map to copy buildings and their adjoining streets into a row of empty blocks. Rotate the layout, stage the row, then choose Build here to save it.",
        "For City Transport, save a buggy with a clear driver’s seat and an open cargo bed in Vehicle Workshop. In Settlement Builder, open Transport, choose a pickup and one or two different drop-off streets, save the delivery and choose Drive workshop buggy. The stops are at the middle of each street. Park beside the pickup marker, line up with the street in either direction and hold Brake to collect your crates. A two-stop round loads two visible crates. Open Delivery round to choose which stop to visit first; changing the destination keeps your position and cargo. Park again to deliver one crate at each stop. The manifest records delivered stops and selects the remaining destination. Follow the panel’s approach, braking and alignment hints. Leave setbacks beside streets and space to turn at junctions. Last stop returns the buggy to its saved checkpoint with the remaining cargo. After the first drop-off, recovery and reload return you to that serviced stop. Build or Play lets you leave the buggy to repair or explore. Reloading preserves cargo and the route; open Transport to resume. Choosing walking directions while driving saves a destination for when you leave the buggy. Saving a new delivery starts another round with an empty buggy. For a stocked spaza, open Community Market Day in Residents and select Use delivered stock before opening the market. Plan stock delivery fills the shop’s frontage into Transport settings; save the route explicitly, collect a crate and park at that drop-off. Each successful crate delivery to the active stocked shop adds two household supplies. Walk inside and serve waiting shoppers; each purchase uses one supply. The storefront shows RESTOCK when empty. Remaining supplies, receipts and cargo survive reloads. Ending a market keeps unused stock with its doorway, and moving the same doorway keeps the stock. Copied shops begin empty. For a shopkeeper shift, also select Add a shopkeeper and give the worker a name before opening the stocked market. Call shoppers as usual. The shopkeeper stands beside the till and serves each household after a three-second handover, using one supply per purchase while you build, walk or drive. Leave standing room beside the till; if bricks block it, clear the space in Build. Pause or resume the worker in Community Market Day. Menus and hidden tabs pause shifts, and reloads preserve the worker, partial handover, stock and receipts without granting offline purchases. You can still serve customers yourself. End market removes the worker and keeps unused stock. To keep the shop trading, select Reopen every settlement day and choose 08:00, 12:00 or 16:00 before opening it. The first round starts now; later rounds open from tomorrow at the chosen time, once both purchases are complete and the customers have left the till. Resting shoppers are invited automatically and walk along your streets. Staff and unused stock stay in place, while the trading panel records total purchases and the five most recent completed rounds. Unfinished sales carry over; late reopening never creates sales for missed days. When all households are home, Skip to next opening advances settlement time. Pause daily reopening stops automatic invitations and new rounds while current customers can still be served. Reloads keep history, stock and the next opening without offline sales. End daily market clears that market and its trading history but retains unused supplies. The original Market Day remains available with Use delivered stock unchecked.",
        "For a family park outing, choose Move in a household in Residents, select Park bench and enable Family park visit. Name the adult and child, then assign the home and park bench. The child stays with the adult and shares the household journey; no extra shop purchase is created. Open Citizen journey beneath the resident status to inspect their destination, return home, pause or route obstruction. Adult residents have varied clothing and appearances, with walking, waiting and greeting poses. Existing households and daily schedules remain unchanged.",
        "In Free Build, Settlement Builder, Market District or Flat Above the Shop, open Plans to save a named blueprint on this device. Select a brick first to capture its connected structure, or choose a whole plot. Rotate the preview and use Ground or Stack before placing the copy. One Undo removes the entire copy.",
        "In Flat Above the Shop, collect a parcel at the downstairs counter and walk it up to Flat 1. The starter shop has a low middle flight and a gap beside the landing. Fit steps or a ramp, then bridge the balcony gap. The parcel stays with you when you edit or reload.",
        "For Market Freight, fit a clear seat and cargo bed in the Vehicle Workshop, or build the starter hauler on an empty chassis. Choose Dispatch to market, load two crates at Produce Depot, then park and brake at Market Hall and Corner Spaza to unload one at each stop. Resume freight returns you to the last serviced bay.",
        "In Market District, collect produce at the depot, weigh it at Market Hall and deliver it to Corner Spaza. Walk onto each raised deck and use its action button. Your world saves each stop, so you can return later with the crate.",
        "In Canal Crossing, attach bricks to either hinge or leave them fixed. Choose a 10°, 40° or 80° lift, send the ferry through the opening, then lower the bridge and send the buggy. Changes to the structure require a new ferry test.",
        "Free Build has unlimited pieces. The optional challenge records completion when the delivery buggy reaches the shop."
    ],
    "tips": [
        "Use the Plot selector to edit another Market District lot. The depot has a starter staircase. Give the market and spaza an approach of their own, since the produce round must be walked without jumping.",
        "Try a floor plate first, then a doorframe and three walls. Switch to Play before adding a roof.",
        "The teal west deck is already mounted in Canal Crossing. Place a gold three-by-two deck on the east bearing to close the gap. Retry returns stopped traffic to the dock or start without removing bricks.",
        "In Bridge the Gap, line up the edges of flat plates over the water. Follow the dashed lane on both banks."
    ],
    "faqs": [
        {
            "q": "Where are my worlds saved?",
            "a": "Each world autosaves separately in this browser on this device. Open the world menu to rename it or switch plots."
        },
        {
            "q": "Can I build without taking the challenge?",
            "a": "Yes. Free Build opens first, with every piece and colour available. No challenge is required."
        }
    ]
},
  "bioquest-guardians-of-life": {
    "opening": {
      "objective": "Open the Grade 4 field journal and help Pip scan the flowering protea in The Garden Awakens.",
      "tip": "Read the clue before sorting a specimen. You can tap its group name if dragging it into place feels awkward.",
      "save": "Continue in My Arcade returns to the saved investigation step, hint or discovery review. The journal keeps your field note, and finishing the garden unlocks The Plant Workshop."
    },
    category: "Educational",
    summary: "Join Nala and Pip in 35 untimed Grades 4–10 biology missions across the nature reserve and Living Archive. Survey illustrated locations, sort specimens and collect field notes as you investigate plants, ecosystems, cells and body systems.",
    overview: ["Explore the living world through 35 untimed missions and 105 investigations. Move Pip’s scanner through 35 illustrated locations, collect field notes and investigate close-ups of a pollinator, leaf cells and a fossil. Sort specimens and build sequences to restore the research centre.", "Seven independent learning paths explore selected Grades 4–10 biology topics from South Africa’s Natural Sciences and Technology, Natural Sciences and Life Sciences curricula."],
    story: ["The nature research centre needs new discoveries to bring its garden, greenhouse, nursery, wetland and wildlife lookout back to life. Join Nala, a young female explorer, and her drone Pip as she observes plants and animals, cares for seedlings and helps protect their habitats."],
    howToPlay: ["Choose Grade 4, 5, 6, 7, 8, 9 or 10, then choose an unlocked mission in the field journal and read Nala’s introduction.", "Choose Survey with Pip to find evidence in a location, then begin the investigation. Drag samples onto the matching group or tap its name. Use Pip’s guide for help aiming the scanner.", "Read the explanation after each investigation. Complete all three investigations to restore the location and unlock the next mission."],
    desktop: ["Point and click to aim the field scanner, or focus the scene, move with the arrow keys and press Enter to scan. Use Tab and Enter for the investigation controls."],
    "controller": "Tilt the stick gently to centre the lens on the flower. Press X to scan, then A to continue. In a question, highlight an answer with the D-pad and confirm with A.",
    mobile: ["Tap or drag to aim, then tap Scan here. Drag a sample onto a group or tap the group. Portrait, landscape and fullscreen are supported where available."],
    systems: [{title:"Observe and investigate",body:"Sort and match discoveries, explore skeletons, photosynthesis and nutrition, and investigate food chains, food webs, life cycles, classification, flowering-plant reproduction, cells, body systems, human reproduction, biomolecules, membrane transport, mitosis, plant transport and fossil evidence."},{title:"Hints and feedback",body:"Pip offers hints, and every completed investigation explains the scientific idea. There is no timer or penalty that stops play."},{title:"Sound and progress",body:"Switch music and effects on or off. Completed missions and the current investigation are saved on the same browser when storage is available."}],
    progression: ["Choose any available grade without completing the others. Each path has five missions that unlock in order; completed missions can be replayed. The current investigation is saved separately for each grade."],
    tips: ["Read the clue and consider what you already know before choosing.", "Use Pip’s hint if you are unsure; you can keep trying.", "In a fair comparison, change one condition while keeping the others similar."],
    faqs: [{q:"What clue should I use for the protea?",a:"Look for the flower before choosing a group. If an insect is visiting the bloom, ask which organism grew the flower and which one came for food. Classify the plant you scanned."},{q:"Is there a time limit?",a:"No. All 35 missions are untimed, and you can retry answers."},{q:"Is my progress saved?",a:"Completed missions and the current investigation are saved in your browser when local storage is available. Clearing browser data removes this progress."},{q:"Can I play on a phone?",a:"Yes. Tap the controls and use fullscreen where your browser supports it."}],
    learning: ["Selected Grades 4–10 CAPS biology topics: living things, plants, habitats, skeletons, photosynthesis, nutrients, ecosystems, food webs, life cycles, classification, flowering-plant reproduction, cells, body systems, human reproduction, biomolecules, membrane transport, mitosis, plant transport and fossil evidence."]
  },
  "brick-blaster": {
    "opening": {
      "objective": "Choose Neon Grid and clear the barrier in Breach the Grid to unlock Circuit Reroute.",
      "tip": "Aim at an orange charge when it has other bricks beside it. Its blast can clear several tiles in one hit.",
      "save": "Finished missions keep their best score and stars. Reopen Neon Grid for your newest unlocked mission. A half-cleared board starts over."
    },
    "category": "Arcade",
    "summary": "Restore Neon Grid through five missions with interactive bricks, rescue drones, enemies and the Grid Warden, or chase high scores in Classic Arcade.",
    "overview": [
      "In Classic Arcade you chase a score against changing brick formations. Neon Grid gives each board a different job, from opening a barrier to freeing repair drones.",
      "Try returning the ball from the middle of the paddle, then closer to an edge. Watch where it hits the wall. Use that change of angle to reach a brick behind the front row."
    ],
    "story": [
      "Neon Grid has fallen silent. Restore its five connected sites by breaching the outer barrier, rerouting power, evacuating repair drones and clearing the security dockyard. At the signal spire, disable the Grid Warden’s generators and watch for its eye to open.",
      "Classic Arcade keeps the pure paddle-and-ball score challenge available whenever you want a quick run. The campaign adds designed objectives, enemy warnings and a saved route through the city."
    ],
    "howToPlay": [
      "Choose Classic Arcade or an unlocked Neon Grid mission. Press Start or Start Mission, then Launch Ball. If the last ball passes your paddle, you lose one life. The bricks you cleared stay gone. Launch the replacement ball to keep playing.",
      "Steer with the dedicated control strip below the arena. Choose relative drag or direct positioning in Settings.",
      "Open a gap beside an orange charge. Send the ball up through the gap to hit the cluster from behind.",
      "After a sticky catch, line up the next target before launching again. If a power-up falls wide, cover the ball first."
    ],
    "desktop": [
      "Steer with the left and right arrow keys, A and D, or drag across the control strip. Press Space to launch and P to pause.",
      "Tap or click the launch control to release the ball and continue when prompted."
    ],
    "controller": "Tilt the stick slightly for a small correction or use the D-pad for full speed. Press A to launch. After a sticky catch, use X to launch left or B to launch right.",
    "mobile": [
      "Drag on the control strip beneath the arena to keep your finger clear of the ball. Tap Launch and Pause/Menu as needed.",
      "Rotate freely; the game pauses for a safe layout change. Continue when you are ready."
    ],
    "systems": [
      {
        "title": "Paddle and rebound control",
        "body": "The paddle is both your defence and your aiming tool. Follow the ball's downward path early so you can arrive at the interception point rather than chasing it."
      },
      {
        "title": "Brick clearing",
        "body": "Progress is visible in the bricks removed from the board. Look for openings that let the ball travel behind clusters instead of repeatedly striking the same protected region."
      },
      {
        "title": "Power-ups and score runs",
        "body": "Power-ups can change the rhythm of a round. Their exact effect is communicated by the game when collected; keep the ball safe while adapting to the change."
      },
      {
        "title": "Neon Grid objectives and scenes",
        "body": "Activate relays, free drones from rescue pods, stop shooting enemies and disable generators. Each of the five missions has its own illustrated scene; Settings also offers the neon-grid background."
      }
    ],
    "progression": [
      "Complete the five Neon Grid missions in order. Finish a mission to save its best score, stars and the next unlock in this browser. Reopen Neon Grid to start at the newest unlocked mission or choose an earlier one to replay. Leaving midway restarts that mission from the beginning. Lose fewer lives to earn more stars.",
      "In Classic Arcade, clearing a board earns a score bonus and restores one life up to the six-life limit. Choose Continue to start the next board. Closing the game ends that run. On reopening, Classic starts at level one with three lives and zero points. Your steering, sound and background settings carry over in the same browser."
    ],
    "tips": [
      "On Breach the Grid, aim for an orange charge while its neighbours are still intact. The same blast is worth fewer bricks once the row is nearly empty.",
      "If one corner brick survives, change where the ball meets the paddle. Repeating a centre hit can send it back along the same empty path.",
      "At the Grid Warden, clear the generators first. Aim for the eye when it opens."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "Neon Grid has five progressively unlocked missions: Breach the Grid, Circuit Reroute, Skybridge Evac, Sentinel Sweep and The Grid Warden. Classic Arcade is a separate score challenge with generated formations."
      },
      {
        "q": "How do I move the paddle?",
        "a": "Use the control strip below the arena. Settings offers relative movement and direct positioning; mouse and touch input are supported."
      },
      {
        "q": "What happens when I miss the ball?",
        "a": "Missing the ball costs a life. When no lives remain, the run ends; restart Classic Arcade or retry the campaign mission. Position the paddle early to protect each return."
      },
      {
        "q": "Will a partly cleared board still be there tomorrow?",
        "a": "No. If you have lives left, losing a ball keeps the holes in the wall for your next launch. Leaving the mission starts that board over. Finish it to keep the unlock, best score and stars."
      }
    ]
  },
  "bubble-pop-arena": {
    "opening": {
      "objective": "Start a timed round and chain your first group of bubbles before they disappear.",
      "tip": "Drag through a cluster in one stroke, but lift your finger before a red bomb. Hitting it breaks the combo and costs 30 points.",
      "save": "Closing the tab ends the round. Reopen at Wave 1 with your personal best and sound choice intact."
    },
    "category": "Casual",
    "summary": "Pop and drag through a continuous score attack across six changing arenas. Chain combos, collect time, freeze and bonus bubbles, and avoid bombs.",
    "overview": [
      "A red bomb splits a row of bubbles. Can you keep the chain without dragging across it? Pop the near group, lift, then tap on the far side within 1.2 seconds. The gap between pops matters even when you switch from dragging to tapping."
    ],
    "story": [
      "Start in Coral Kingdom. Moonlit Lagoon, Cosmic Drift, Jellylight Grotto, Aurora Garden and Solar Oasis follow in order. The scenery loops back to the reef if you reach wave seven."
    ],
    "howToPlay": [
      "Start the round and watch the bubbles appearing in the arena.",
      "Tap ordinary bubbles to pop them, or drag across a group to pop several in sequence.",
      "Look for opportunities to chain successful pops into combos.",
      "Recognise special time and freeze bubbles, and consider how they can help your remaining run.",
      "Avoid bomb bubbles while maintaining your streak, then check the final score and replay to improve."
    ],
    "desktop": [
      "Click bubbles with the mouse, or hold and drag the pointer across safe clusters.",
      "Use the arrows to select a bubble or N to cycle through targets. Enter pops the ringed bubble. Space pauses while the arena has focus. The buttons also let you restart or submit a score."
    ],
    "controller": "Move the sight with the stick and press A to pop a bubble. If a bomb sits between two targets, release A and move the sight past it before shooting again.",
    "mobile": [
      "Tap individual bubbles or drag a finger through groups of safe bubbles.",
      "Use the game's on-screen controls for pause, restarting and score submission."
    ],
    "systems": [
      {
        "title": "Timed rounds",
        "body": "Pause holds the timer and bubbles still. Choose Continue to resume the same round. If you close the game, the next round starts in Coral Kingdom with 45 seconds."
      },
      {
        "title": "Combos",
        "body": "The first three safe pops use the base multiplier. The fourth raises it to 1.25×, the eighth to 1.55× and the twelfth to 1.9×. Fever gives you 2.25× while it lasts."
      },
      {
        "title": "Special and hazardous bubbles",
        "body": "Plain sapphire, emerald and violet bubbles can share a chain. Look for symbols before crossing to the next group: the gold clock adds time, the snowflake slows the field and the red bomb costs 30 points."
      }
    ],
    "progression": [
      "The four goals are five safe pops, a chain of four, 25 safe pops and Wave 3. A chain you build before the fifth pop still counts.",
      "Every 20 safe pops or 25 seconds of play advances the wave, whichever gets there first. These counters run from the start. If you reach 20 pops at 22 seconds, the clock catching up at 25 seconds leaves you on wave two. Aim for 40 pops to reach wave three early.",
      "Your personal best and sound settings carry over in this browser. A new round starts with a fresh score."
    ],
    "tips": [
      "Clear the safe bubble nearest the top edge first. Letting it escape breaks the chain even if you are still popping others.",
      "Take a gold clock when time is tight. It adds 2.4 seconds. A snowflake slows movement to 48% speed for 3.5 seconds while the round clock keeps ticking.",
      "If a bomb blocks the next pop, let the streak go. Hitting the bomb breaks it anyway and costs up to 30 points."
    ],
    "faqs": [
      {
        "q": "Does this game have a fixed campaign?",
        "a": "There are six changing arenas within a continuous round. You start with 45 seconds and collect time bubbles to extend the run; there are no fixed campaign levels."
      },
      {
        "q": "Why did the bubbles start arriving in pairs?",
        "a": "Wave four starts at 60 safe pops or 75 seconds. Leave space between strokes to check both new bubbles for a bomb."
      },
      {
        "q": "Can I keep a chain with the keyboard?",
        "a": "Yes. Press Enter on the ringed bubble, then use an arrow to select a neighbour. Press N to cycle if the next target is across the arena."
      }
    ]
  },
  "city-quest-rise-of-the-guardian": {
    "opening": {
      "objective": "Talk to the mentor on Rooftop Dawn, gather 39 keepsakes and reach the glowing gate on the right.",
      "tip": "Watch the bright lip of each roof. Jump towards the row of tiles above the windows. The striped awnings are behind the route.",
      "save": "Continue Story restores your last checkpoint, remaining lives and keepsakes. Clear the exit to open Main Street Dash."
    },
    "category": "Adventure",
    "summary": "Leap across the rooftops above the taxi rank, collect keepsakes and help the Guardian find a path through 25 township stages.",
    "overview": [
      "On Rooftop Dawn, the pink diamond above the market is easy to spot. Look closer to your feet for the way across. The sunlit tiles mark where you can stand, and a trail of coins leads you over the first gap.",
      "The first guard fires across your landing. Hold Shoot as you approach, then use the jump to line up your energy shots with the higher roof. Watch the keepsake counter as you go. A single taxi token is worth just as much towards the gate as a badge or a coin."
    ],
    "story": [
      "The mentor waiting by the taxi rank gives the Guardian a job to do before the city wakes up. Gather the keepsakes scattered across the rooftops and bring them to the gate leading to Main Street Dash.",
      "The route winds through the market, past the rail yard and across the skyline bridge. Underground, the windows give way to pools of coloured light. Listen for the change in the Amapiano-inspired music each time you enter a new stage."
    ],
    "howToPlay": [
      "Stop beside the mentor and use Talk. Look for the button to change to Guide.",
      "Follow the coins across the first gap. Jump from the lit edge to give yourself enough distance.",
      "Run past a flag to activate a checkpoint. The flag changes from gold to turquoise.",
      "Check your keepsake total before you leave a section. On Rooftop Dawn you need 39.",
      "Walk into the lit exit. If a boss is guarding the gate, defeat it first."
    ],
    "desktop": [
      "Use Left and Right or A and D to move. Jump with Space, Up or W.",
      "Hold J or Ctrl to fire. Press E or Enter beside the mentor and M for the map."
    ],
    "controller": "Approach the mentor with the left stick and press B for Action. Use A to jump and hold X to fire when a drone crosses the roof.",
    "mobile": [
      "Hold a direction with your left thumb and tap Jump with your right as you reach the edge.",
      "Release the direction button beside the mentor and tap Talk. Hold Shoot to keep firing. Tap Map to see the stages."
    ],
    "systems": [
      {
        "title": "Reading a rooftop",
        "body": "The front edge of a roof is your landing line. The paving stretches back into the scene, but the Guardian runs along that front edge."
      },
      {
        "title": "Moving lifts",
        "body": "Look for a cyan edge and a dotted travel line. Wait for the lift to approach your side, ride it across and jump as it nears the other end."
      },
      {
        "title": "Shield and blaster",
        "body": "A glowing shield buys time against enemy hits. You can still fall through a gap. Use the blaster to clear a landing before stepping onto it."
      },
      {
        "title": "The mission counter",
        "body": "The percentage shows how far along the street you are. The fraction beside it counts keepsakes. Check both when deciding whether to double back."
      }
    ],
    "progression": [
      "The first flag is roughly a quarter of the way across Rooftop Dawn. Reopen the game and use Continue Story to pick up at the flag. If you spoke to the mentor, the mission panel shows how many keepsakes you still need.",
      "Finishing Rooftop Dawn opens Main Street Dash. Use Map to revisit unlocked stages across the 25-level campaign. Selecting a stage there starts a fresh attempt."
    ],
    "tips": [
      "If you miss the guide, turn back and stand close enough to talk. Collecting all 39 items alone will leave the gate locked.",
      "At the narrow raised platform, let the Guardian touch down before pressing Jump again. Holding Jump through the landing can cost you the next gap.",
      "When a drone crosses your path, wait on a broad roof and fire as it drops to your height."
    ],
    "faqs": [
      {
        "q": "Why did the button change from Talk to Guide?",
        "a": "The mentor has given you the mission. Follow the counter above the roofs to track the remaining keepsakes."
      },
      {
        "q": "Do I need to collect every coin on Rooftop Dawn?",
        "a": "Any mix of 39 coins, badges and taxi tokens counts. You can leave a difficult pickup behind once the counter reaches 39."
      },
      {
        "q": "Can I land on a striped awning?",
        "a": "The stalls are in the background. Look for the bright tiled edge on the building in front of them."
      },
      {
        "q": "What comes after the first gate?",
        "a": "Main Street Dash opens when you finish Rooftop Dawn. Press M or tap Map to see the route."
      }
    ]
  },
  "climate-rescue-quest": {
    "opening": {
      "objective": "In Urban Eco Start, catch 18 eco-items, including three recyclables, and survive for 40 seconds.",
      "tip": "Watch the recycling counter as well as the total. Use Magnet when several useful items are falling together.",
      "save": "Once Region Restored appears, your stars and Solar Valley unlock are saved. Reopening midway through a region starts a fresh run there."
    },
    "category": "Educational",
    "summary": "Restore the environment across 25 animated climate missions and five boss encounters, with nature-inspired level music, touch controls and saved progress.",
    "overview": [
      "A battery and a recycling pickup are falling on opposite sides of the street. You have 17 items but only two recyclables. Take the recycling pickup. It counts towards both targets, so you can finish with 18 instead of making another crossing.",
      "Check the timer before you celebrate. Even with both counters full, a smog cloud can still cost you a hit while you wait for the 40-second mark."
    ],
    "story": [
      "The city’s waste collection is your first assignment. Next, the route climbs into Solar Valley, where wind turbines replace recyclables on the priority list. The campaign takes you through waterways, forests and ocean habitats, with five smog-front encounters across 25 missions."
    ],
    "howToPlay": [
      "Choose Start Mission in Urban Eco Start. Catch 18 eco-items, including at least three recycling pickups, and stay in play for 40 seconds. The objective counter tracks all three goals.",
      "Move under falling recyclables, batteries and saplings. Leave a lane clear when a smog cloud or smoky factory is about to land there.",
      "Use Magnet to draw nearby eco-items towards you. Shield absorbs one hit and Freeze slows falling objects.",
      "When Region Restored appears, Solar Valley is unlocked. Choose Next Mission to carry your score into the valley."
    ],
    "desktop": [
      "Steer with A and D or the left and right arrows. Press P to pause or resume.",
      "S activates Shield, M activates Magnet and F activates Freeze."
    ],
    "controller": "Move under a recycling pickup with the stick. During a run, A activates Shield, X draws items in with Magnet and Y slows the fall with Freeze.",
    "mobile": [
      "Drag across the arena or hold a direction button. Lift your thumb to stop under the item you want.",
      "Tap Shield before a collision, Magnet for a cluster of pickups or Freeze to give yourself more time to cross."
    ],
    "systems": [
      {
        "title": "Two counters, one catch",
        "body": "A recyclable adds one to the city total and one to the recycling target. A sapling increases the total but leaves the recycling target unchanged."
      },
      {
        "title": "Choosing a power",
        "body": "Shield absorbs one hit. Freeze slows the falling objects, including the ones you want. Magnet brings nearby pickups to you so you can stay in a clear lane."
      }
    ],
    "progression": [
      "Region Restored saves your stars and unlocked regions in this browser. You can close the game on that screen. Reopen it from this guide and the Campaign map selects your furthest unlocked region.",
      "A return visit starts a fresh score run in the selected region. In Solar Valley, catch 19 eco-items, including three wind turbines, and survive 42 seconds."
    ],
    "tips": [
      "If you reach 18 items with only two recyclables, let the next battery pass. Watch for the recycling symbol.",
      "When a factory and a sapling fall together, step out of their path. Save Shield for a crossing you cannot avoid.",
      "In Solar Valley, look for three wind turbines among your 19 pickups. Keep moving until the timer reaches 42 seconds."
    ],
    "learning": [
      "Compare the two mission lists. Which items help manage waste and which generate electricity? A battery stores energy. A wind turbine converts wind into electricity.",
      "Try a second run and count how many extra items you collect before meeting the category target. Did choosing the rarer items first reduce that number?"
    ],
    "faqs": [
      {
        "q": "How many stages are in Climate Rescue Quest?",
        "a": "There are 25 missions, including five boss encounters, with an original nature-inspired musical arrangement for each level."
      },
      {
        "q": "What does the magnet power do?",
        "a": "Magnet helps draw collectable items toward the hero, making it useful when pickups would otherwise be difficult to reach."
      },
      {
        "q": "Is this a science course?",
        "a": "No. It is an educationally themed arcade game that can motivate further discussion about climate and environmental care."
      }
    ]
  },
  "cyber-shield-academy": {
    "opening": {
      "objective": "After Orientation, open the mission brief for Recon Without Trespass and complete its four terminal objectives.",
      "tip": "Switch between Mission and Terminal to check the next task. A mistyped command gives feedback and you can enter it again.",
      "save": "My Arcade shows the chapter and objectives for an unfinished case. Choose Continue Investigation to reopen it. Campaign and untimed practice save separately."
    },
    "category": "Educational",
    "summary": "Solve 16 fictional cybersecurity investigations with saved checkpoints, chapter retries, evidence-led choices, progressive hints and untimed practice.",
    "overview": [
      "Cyber Shield Academy: Terminal Ops is a learning-focused cybersecurity adventure built around a simulated command-line interface. Instead of clicking an attack button, players examine information, type commands and work through a fictional case using principles such as authorisation, careful evidence handling and system integrity.",
      "The environment is intentionally simulated. Its terminals, files, hosts and investigation tools are part of the game and do not grant access to external systems. That makes the experience a way to practise structured reasoning and safe defensive habits without handling a real network."
    ],
    "story": [
      "Your first eight missions investigate Case BIT and the disappearance of ShieldOS creator Bit. The next eight bring Bit back as your adviser while you protect the fictional Beacon community network.",
      "Beacon investigations cover suspicious email, MFA recovery, role permissions, backup restoration, update planning, network containment, privacy and a final incident response. Compare source files, use simulated review tools and choose actions that protect legitimate services."
    ],
    "howToPlay": [
      "After Orientation, open Mission to find the four objectives in Recon Without Trespass. Switch back to Terminal to enter a command. If you mistype it, read the feedback and try again. Completed objectives stay checked.",
      "Use the simulated terminal to examine the files, hosts and tools available in that mission.",
      "Explore carefully; use tab completion and command history to avoid repeating long entries.",
      "Compare clues, check integrity where requested and preserve evidence as part of the fictional case.",
      "Use the Mission panel to choose an evidence-led response. Hints reveal a principle, then the next objective, then a command. Retry Chapter restores its starting checkpoint while retaining earlier evidence."
    ],
    "desktop": [
      "Type commands using the keyboard inside the simulated terminal.",
      "Use Tab to complete available commands, filenames, hosts and tools; use Up and Down to revisit command history."
    ],
    "controller": "Press A to interact with the selected item and Y for a hint. Read the draft in the terminal before pressing X to run it. B takes you back.",
    "mobile": [
      "Switch between Terminal, Mission, Network, Files and Toolkit using the panel buttons. Tap files or tools to insert a command, then press run.",
      "Use Complete for autocomplete and Previous / Next for command history. The layout adjusts to portrait, landscape and the on-screen keyboard."
    ],
    "systems": [
      {
        "title": "Simulated terminal",
        "body": "Commands and files operate inside a self-contained game environment. Their purpose is learning, not accessing real systems."
      },
      {
        "title": "Evidence and integrity",
        "body": "Tasks introduce evidence preservation, integrity verification and careful reporting as parts of an investigation."
      },
      {
        "title": "Ethics and defensive scope",
        "body": "The curriculum explicitly includes authorisation, least privilege, log preservation, incident response and change management."
      }
    ],
    "progression": [
      "Sixteen missions unlock in order. Close Case BIT after mission eight, then build a Beacon response using evidence from the following investigations. Progress, evidence, command history and chapter checkpoints save on this browser when browser storage is available.",
      "Untimed practice revisits any unlocked chapter without a countdown or leaderboard submissions. Practice progress is saved separately; Return to Campaign restores your campaign investigation. The learning review records completed skills, hint use and choices to revisit."
    ],
    "tips": [
      "Read a task's allowed scope before exploring any part of the simulation.",
      "Use Tab completion when unsure of a filename rather than relying on memory.",
      "Check available evidence before forming an explanation of what happened.",
      "Avoid changing simulated evidence unless the mission explicitly asks you to.",
      "Use Learning Review after a chapter and untimed practice for skills you want to revisit. If a containment timer expires, retry that chapter instead of restarting the whole investigation."
    ],
    "learning": [
      "The game introduces the language of Unix-like terminals, digital evidence and incident response.",
      "It reinforces ethical and defensive concepts: permission, least privilege, integrity and responsible reporting."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "There are 16 missions: eight Case BIT investigations followed by eight Beacon network investigations. Saved checkpoints, chapter retries and untimed practice support revision."
      },
      {
        "q": "Does the game connect to real servers?",
        "a": "No. The terminal reads fictional case files inside the game. Use the evidence in the Mission and Files panels and keep real passwords and account details out of the terminal."
      },
      {
        "q": "Do I need coding experience?",
        "a": "No. Begin with the mission brief, practise the commands provided by the terminal, and use the available hints and feedback to build confidence."
      },
      {
        "q": "What is Case BIT?",
        "a": "Case BIT is the first eight-mission investigation. It leads into eight Beacon community-network investigations with Bit as your adviser."
      },
      {
        "q": "Will refreshing lose my progress?",
        "a": "Progress saves locally on this browser after you start and after commands. Continue Investigation restores your evidence, objectives and chapter state. If browser storage is unavailable, the game displays a notice and you can keep playing in the current tab."
      },
      {
        "q": "Does untimed practice affect my campaign or leaderboard?",
        "a": "No. Practice has a separate save and no leaderboard submissions. It is limited to unlocked chapters and pauses the containment countdown. Return to Campaign resumes your campaign save."
      }
    ]
  },
  "fruit-slice": {
    "opening": {
      "objective": "In First Slice, cut 13 fruit and score 270 points before the 50 seconds run out.",
      "tip": "Wait for two apples to cross, then cut through both in one swipe for a combo. The opening trial has no bombs.",
      "save": "After your first cut, My Arcade offers the trial again with a fresh timer. Finish it to save stars and unlock Orange Orbit."
    },
    "category": "Arcade",
    "summary": "Slice animated fruit through 25 sunset trials or Endless Arcade, build combos and frenzy, avoid bombs and enjoy original stage music.",
    "overview": [
      "First Slice is a good place to practise lifting the blade. Only apples fly in this trial and there are no bombs. Cut two that rise together, lift, then start a fresh stroke through the next apple. Watch the combo counter as the third cut lands."
    ],
    "story": [
      "The Sunset Dojo teaches five skills in order. First Slice asks for a harvest, Orange Orbit singles out one fruit and Melon Morning introduces bombs. Triple Cut tests your timing and Golden Crown asks you to pick out golden fruit."
    ],
    "howToPlay": [
      "Choose Campaign or Endless. In Campaign, reach every displayed target before the timer expires to unlock the next trial.",
      "Swipe through one fruit or several aligned pieces to slice them.",
      "Watch the cut count and the score separately. At 13 apples and 260 points, keep slicing for the last 10 points. The trial ends as soon as both goals are met.",
      "Avoid bomb objects even when they appear close to fruit you want to cut.",
      "Use frenzy for bonus scoring. Pause opens music and effects volumes, the level map, restart and score controls."
    ],
    "desktop": [
      "Click and drag the mouse through fruit to perform a slicing motion."
    ],
    "controller": "Aim with the stick, hold A through the fruit and release it before crossing a bomb. Hold X for finer movement when fruit and hazards are close together. B centres the blade.",
    "mobile": [
      "Swipe one or two fingers across the full-screen play area. The arena adapts to portrait and landscape; rotate safely and resume when ready.",
      "Try a controlled short swipe when hazards are near a group of targets."
    ],
    "systems": [
      {
        "title": "Swipe-based slicing",
        "body": "A swipe crosses the path of moving fruit. Choosing the start and end of the swipe matters more than frantically moving across the entire screen."
      },
      {
        "title": "Combos",
        "body": "Watch two apples as they rise. If they cross, swipe through both where their paths meet. Lift and turn towards the next fruit while the combo is still active."
      },
      {
        "title": "Bomb avoidance and frenzy",
        "body": "Fill the meter to trigger frenzy. A cut worth 20 points becomes 32 before any golden bonus. Watch the blade path during the rush because bombs can still end the run."
      }
    ],
    "progression": [
      "First Slice gives you 50 seconds to cut 13 fruit and earn 270 points. The first two trials are bomb-free. Swipe across pairs of apples in the opening trial to build your combo and reach the score target.",
      "Clearing First Slice unlocks Orange Orbit. On your next visit in the same browser, choose Play Level 2 to start it with a fresh score. Level Map shows your earned stars and lets you replay earlier trials. Closing a tab midway through a round means starting that trial again."
    ],
    "tips": [
      "On Orange Orbit, six of your 14 fruit must be oranges. If two fruit split apart and you still need oranges, follow the orange first. You also need 300 points.",
      "In Melon Morning, lift before crossing a bomb and start another cut beyond it. A missed fruit costs one life and breaks the combo. Slicing a bomb ends the run.",
      "For Triple Cut, try three short strokes. A chain of three adds 6 bonus points on the third fruit and a fourth adds another 8 before any frenzy multiplier."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "There are 25 campaign trials with progressive unlocks. Endless Arcade is a separate three-life score challenge."
      },
      {
        "q": "How do I slice fruit on a laptop?",
        "a": "Click and drag the pointer across fruit. A quick motion works like a swipe."
      },
      {
        "q": "Why does a familiar rhythm fail in Endless?",
        "a": "Campaign allows a full second between cuts. Endless allows 0.9 seconds. A gap of 0.95 seconds keeps the Campaign chain but resets the Endless counter to one."
      },
      {
        "q": "When should I cut golden fruit?",
        "a": "Take a safe golden fruit even when it sits outside a group. It adds 24 points after the frenzy calculation and fills 16% of the frenzy meter. An ordinary fruit fills 5.5%."
      }
    ]
  },
  "high-spead-racer": {
    "opening": {
      "objective": "Choose Career and beat your rival through the rain in First Green.",
      "tip": "Follow one car a few lengths back for one second. When CHANGE LANE appears, move into a clear lane for a slingshot and up to 14 Nitro. Hold Nitro on the open straight.",
      "save": "My Arcade opens your next briefing or restarts an accepted job from the grid. Coins, cars and upgrades stay in this browser. Garage-only saves reopen the workshop. Classic and World Tour each remember your podiums and best times here. Select the series to continue at the next unlocked street. An interrupted race restarts from the grid."
    },
    "category": "Racing",
    "summary": "Save the family garage in six story jobs or race for podiums across 12 Classic circuits and 20 World Tour stages. Read the bends, dodge barriers and save Nitro for police chases.",
    "overview": [
      "High Speed Racer: City of Legends combines a six-job career chapter with 32 streets. Choose your driver’s name, appearance and driving identity, race original 3D cars, improve the garage and compete with rivals that accelerate, defend space and recover from contact.",
      "Career jobs reward clean deliveries, engine tests, a timed downtown run and crew races. Arcade streets cover coastal, city, mountain, harbour, old-town, industrial, tunnel, airport and skyway settings. Garage upgrades, unlocked cars, driver identity and career reputation save on the same device."
    ],
    "story": [
      "You return to Veyra Bay with a worn Family Coupe and a garage facing closure. Your sibling’s championship crash still shadows the family name. Mechanic Mara guides your first rainy duel against Ivo beneath the highway.",
      "Six playable career jobs move from that first race to a careful customer-car delivery, an engine test, a downtown time challenge, a harbour race and the Precision crew’s mountain invitation. Photographs, parts and reputation mark the garage’s recovery as Lena and Sora begin to recognise your driving."
    ],
    "howToPlay": [
      "Choose City of Legends for the story, Classic for 12 three-lap streets, or World Tour for 20 point-to-point races. Each series starts on its first road. Finish first, second or third to unlock the next street. Replay any unlocked race for gold.",
      "Earn a podium at Cape Ribbon to open Pine Ridge Rally. Follow the chevrons and brake early on gravel. The car follows the curve automatically. Take the inside lane when clear, then hold Nitro on the exit. Three rivals share the road without civilian traffic.",
      "Build speed carefully and hold Nitro when a clear stretch makes a boost worthwhile.",
      "Contact costs speed and can push the car sideways. Correct your line and rebuild momentum; collisions do not automatically end an arcade race. Career delivery condition affects its objective and reward.",
      "In both series, level two adds striped barriers. From level three, follow the green opening at police roadblocks. From level five, save Nitro for patrol chases. Pull clear for a refill. Getting caught costs speed, and the race continues.",
      "Use earned coins and available upgrades between attempts to plan your next race."
    ],
    "desktop": [
      "Use Left/Right or A/D to change lanes, Down or S to brake, and hold Space or Shift for Nitro.",
      "Press P or Esc to pause and M to mute. In Audio mix, choose Midnight Pursuit, Race to the Summit or the automatic route soundtrack."
    ],
    "controller": "Flick the left stick once per lane. RT or A takes over acceleration. Release to coast, brake with LT or B and hold X for Nitro on a clear exit.",
    "mobile": [
      "Tap the left/right lane controls or swipe horizontally to change lanes.",
      "Hold the on-screen Nitro control to boost.",
      "Hold Brake to reduce speed and make space. Release it to accelerate again; separate music, engine and effects controls are available."
    ],
    "systems": [
      {
        "title": "Passing Ivo",
        "body": "Slipstream a car for one second. When CHANGE LANE appears, pull out into open road for a slingshot and up to 14 Nitro. If both lanes are occupied, wait for space."
      },
      {
        "title": "Garage or grid?",
        "body": "A workshop visit saves your car and upgrades. An accepted career job restarts at the grid. Check the briefing before tuning for speed because a delivery also rewards keeping the car intact."
      },
      {
        "title": "Laps, checkpoints and boosts",
        "body": "Crossing checkpoints and completing laps are part of the campaign. Nitro is a short-term advantage best used when the path ahead is open."
      },
      {
        "title": "Recoverable contact and car audio",
        "body": "Independent rival movement, traffic spacing, sideways impact response and temporary speed loss make contact recoverable. Engine and gear sounds, instrumental music and effects have separate volume controls."
      }
    ],
    "progression": [
      "Complete the six career jobs in order, earning reputation and visible garage improvements. Each job has a specific objective, such as delivery condition, Nitro test time, beating the clock or reaching a race position.",
      "Classic runs three laps per street. World Tour runs from Cape Ribbon to Crown City Finale. Select a stage again to see your best time. Try braking before the gravel bends on Pine Ridge Rally, then compare your time with a run that uses Nitro on every straight."
    ],
    "tips": [
      "In First Green, follow Ivo for a second with an empty lane beside you. Change lanes at the prompt and use the slingshot before spending Nitro.",
      "If a rival blocks your exit, brake just enough to tuck in behind. A clear exit matters more than holding the inside lane on gravel.",
      "In World Tour, third at Cape Ribbon opens Pine Ridge Rally. Come back for gold after you have tried the rally.",
      "At a police roadblock, line up with the green opening first. Accelerate after the barrier so you have room to correct a sideways knock."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "The opening career chapter contains six jobs, from First Green to The Precision Invitation. Classic has 12 three-lap streets. World Tour adds 20 point-to-point stages with separate best times. A podium opens the next street in that series. Career jobs have their own objectives."
      },
      {
        "q": "How do I use Nitro?",
        "a": "Hold Space or Shift on desktop, or press and hold the Nitro button on mobile."
      },
      {
        "q": "Can I choose different cars?",
        "a": "Yes. Visit the garage to choose among unlocked cars and review available upgrades. Each vehicle can offer a different driving feel."
      },
      {
        "q": "How do I improve my race position?",
        "a": "Anticipate traffic early, overtake rivals safely and use nitro on clear sections of the track while working toward each checkpoint and finish line."
      },
      {
        "q": "Does a collision immediately end the race?",
        "a": "No. A collision slows the car and can nudge it sideways. Recover your line and speed. In career deliveries, damage also affects condition and the job result."
      }
    ]
  },
  "planet-builders": {
    "category": "Simulation",
    "summary": "Build a solar-powered settlement, restore a reef and pilot a cargo ship through floating islands across 20 construction and science missions.",
    "opening": {
      "objective": "Send the rover for quartz and copper. Use them to build a solar array, draw lake water and grow your first greenhouse.",
      "tip": "The panel starts at 42 W. Turn it three times towards the sun until the meter reads 84 W, then connect the pump.",
      "save": "Each confirmed choice saves in this browser. Open My Arcade and select Continue Playing to return to your current mission."
    },
    "overview": [
      "The first greenhouse uses nearly all your power. A new habitat draws another 4 W, so build a turbine before spending your remaining capacity on a relay. Watch the balance change as you add buildings."
    ],
    "story": [
      "Pip and the rover land in Helios Valley with a dry garden and a lake full of water. Grow a star tree at the spaceport, take a cutting to the coast and help the crew link the islands above it."
    ],
    "howToPlay": [
      "Choose a mineral or select its pin to send the rover. Pick a site and check the outline before you confirm Build here. Use the crosshair to centre the camera or leave an inspection view."
    ],
    "desktop": [
      "Click a labelled action or a marker on the ground. Drag to orbit, scroll to zoom and press Home to reset the view. Open Pause to set up a controller."
    ],
    "controller": "Open Pause to set up the pad. Use the stick to highlight an action and A to select it. If a building hides a marker, choose the site from the action panel. B takes you back.",
    "mobile": [
      "Tap the action panel to reach a site even when a building hides its marker. Drag with one finger to turn the view and pinch to zoom. Tap the question mark for a hint."
    ],
    "systems": [
      {
        "title": "A reef with three currents",
        "body": "Each jet changes the water around more than one bed. Clear the sediment, match three coral types to their sites and log the visiting species."
      },
      {
        "title": "Freight above the clouds",
        "body": "Balance the bow and stern before departure. Flying from Pine to Falls costs one charge, but the return leg costs three. Plan the trip back before loading the ship."
      }
    ],
    "progression": [
      "Four missions make a chapter. Finish Helios Valley, Living Shores, Sky Islands, Frostline Basin and Ember Isles to light the summit beacon. First Light earns a 100 XP Passport stamp. Each chapter adds 50 earned XP once."
    ],
    "tips": [
      "In Night Shift, a transmission needs a cooling hour. Send early enough to leave a gap before the second signal.",
      "On the summit lift, jump over red vents and keep two steam for the last brake. Unload at each dock to protect that delivery before trying the next leg."
    ],
    "faqs": [
      {
        "q": "How do I start Night Shift?",
        "a": "Choose Expand after First Light. Recover the kits at Wind Ridge and South Basin. Fill all six plots, including at least one turbine, habitat and relay across the two sites."
      },
      {
        "q": "Can I continue on another device?",
        "a": "In My Arcade, create a progress transfer with Planet Builders and Arcade Passport selected. Import the file and code in the other browser. The two copies then progress independently."
      },
      {
        "q": "Will replaying the lift give me more XP?",
        "a": "No. Your best completed route stays on record. Try to deliver all three cargoes in ten shifts to earn the star."
      }
    ]
  },
  "safari-tycoon": {
    "category": "Simulation",
    "summary": "Guide an elephant family to water, schedule safari drives and lead the reserve through drought, night patrols and migration across 20 missions.",
    "opening": {
      "objective": "Meet Ranger Naledi at sunrise in Quiet Crossing. Stop traffic for the elephants, build a viewing hide and run three days of visits.",
      "tip": "Closing the road costs nothing. A detour costs 900 of your 2,200 coins. Set aside 1,200 for the hide before deciding how much to spend.",
      "save": "Return in this browser through Continue Playing in My Arcade. It remembers your campaign decisions, field reports and open-play week."
    },
    "overview": ["Watch the calf at the back of the herd. A road that looks empty after the first elephants cross can still be a barrier for the last one."],
    "story": ["First Water starts with a single crossing. By The Great Return, two ranger teams share responsibility for the valley and visitors want seats on both banks."],
    "howToPlay": ["Open the road decision and choose a closure or detour. Let the family cross, place the hide and choose the first visitor plan. Compare the cash and welfare figures in the report before taking the next group."],
    "desktop": ["Click the labelled actions beneath the reserve. Use Speed up to shorten a crossing, then read the next field report."],
    "controller": "Use the stick to highlight an action and A to choose it. If you need more time to place a marker, choose Assist before you start.",
    "mobile": ["Tap an action to see its options. Check the projected cost before confirming a route or dispatching a jeep."],
    "systems": [
      {"title": "The Long Dry", "body": "Repair the pipes before allocating water. Water the lodge uses today can leave the herd short tomorrow."},
      {"title": "After Sunset", "body": "Match the sound at a listening post to its reference and place infrared cameras along the predicted trail."}
    ],
    "progression": ["Complete four missions in each of five chapters. In Migration Week, respond to seven days of ranger calls and earn Reserve Steward to keep managing the valley."],
    "tips": [
      "Check the radio before committing the last ranger. A quieter visitor plan can leave a team free to escort a delayed herd.",
      "In The Broken Waterline, rotate the pipes until the blue route joins IN to OUT. Elephant Spring needs five units and the tank needs one overnight. With only five available, increase the supply before sending water."
    ],
    "faqs": [
      {"q": "Where do I find my reserve?", "a": "Choose a road plan to start your save. Open My Arcade in the same browser and choose Continue on Safari Tycoon. Clearing site data removes the local campaign."},
      {"q": "Can I move my reserve to my phone?", "a": "In My Arcade, create a progress transfer file with Safari Tycoon selected. Use the file and code on the other device, check the mission in the preview and confirm the copy. The two devices keep separate saves after the transfer."},
      {"q": "What happens after the finale?", "a": "Reserve Steward unlocks open play. Choose a reserve project and manage another migration week with the improvements you kept."}
    ]
  },
  "kasi-quest-2": {
    "category": "Adventure",
    "summary": "Wake the sound pads in Orlando East and carry a musical signal through eight South African townships. Jump, glide and leave echoes across 40 missions before conducting the encore in Langa.",
    "opening": {
      "objective": "Start on Jacaranda Run in Orlando East. Clear three bots and follow the glowing pads to open the first flag.",
      "tip": "Jump again while airborne to cross a gap. Stomp the rollers or use Pulse up close. After the third bot, land on the numbered gold pads in the order shown.",
      "save": "The street saves your music coins, cleared bots and correct pads. Reopen in the same browser or choose Continue Playing in My Arcade."
    },
    "overview": [
      "The side-on camera follows a signal runner through 3D streets, market stalls and courtyards. The instrument crew at each stop gives you something to do with the local stage."
    ],
    "story": [
      "Three streets lead to Lebo’s sound check in the Orlando East courtyard. Each township adds a voice until eight stages can answer one another in Langa. You choose who leads the final encore."
    ],
    "howToPlay": [
      "Follow the on-screen cue to the next person or instrument. Use the action near the target, then look for the saved checkpoint before leaving."
    ],
    "desktop": [
      "Move with A and D or the arrow keys. Space or Up jumps. E performs the action shown on screen. X operates the extra move once unlocked."
    ],
    "controller": "Tap A twice to cross a gap. X handles Pulse and interactions at the first flag. Later, hold A to Glide and use X for Echo Hold at a switch.",
    "mobile": [
      "Hold a direction with one thumb and tap Jump or the labelled action with the other. Pause to see the controls for the current mission."
    ],
    "systems": [
      {
        "title": "Echo Hold",
        "body": "Some switches need two performers. Leave an echo holding the first part, then cross the stage to answer the second."
      }
    ],
    "progression": [
      "Each of the eight townships has five missions. Later stages introduce Air Dash, Slide, Glide and Rebound. Completing the Solo Engine finale unlocks return visits to all eight township finales."
    ],
    "tips": [
      "If the first flag stays shut, count the bots before jumping back onto the pads. Clear all three first, then follow the displayed order, even if a different pad is closer.",
      "For a wide gap, walk to the edge and save the second jump until you are over the gap. Two quick taps at takeoff leave no correction in the air.",
      "At a paired switch, leave Echo Hold on the first part before moving to the second. In the finale, jump from the striped mat before opening the glider."
    ],
    "faqs": [
      {
        "q": "Can I play the sequel first?",
        "a": "Yes. A new guest starts on Jacaranda Run in Orlando East. Clear three streets to reach the courtyard sound check. The first Kasi Quest has its own campaign and save."
      },
      {
        "q": "How do I bring my progress to another device?",
        "a": "Use guest progress transfer in My Arcade to export the campaign, then import it in the other browser."
      }
    ]
  },
  "kasi-quest": {
    "opening": {
      "objective": "Meet Lebo on Warm-Up Rooftops. Gather 18 coins and four kasi items, defeat five foes, then take on Spaza Guard to open the gate.",
      "tip": "Touch the flag on the way so a missed jump costs a life without sending you back to Lebo.",
      "save": "Reopen the campaign in this browser to return to your checkpoint with your remaining lives. A gate you opened stays open."
    },
    "category": "Adventure",
    "summary": "Explore 20 longer township campaign levels with animated heroes and enemies, shooting drones, NPC missions, collectibles, upgrades, bosses and a daily challenge.",
    "overview": [
      "On the first roof you can jump for two gold coins or run underneath them to pick up a taxi token. Take the lower route first. You can double back for the coins before the moving taxi reaches you.",
      "Your scarfed robot has 20 routes to clear. A fast run to the exit can leave you staring at a locked gate. Check the mission strip before you leave a roof full of pickups."
    ],
    "story": [
      "Lebo needs help recovering supplies for the spaza auntie. Taxi tokens and lunch items are scattered along the rooftops, and Spaza Guard is waiting near the gate.",
      "Pass close to Lebo to read the request. Once the first flag turns green, you can pick up the search there if you miss a landing."
    ],
    "howToPlay": [
      "On Warm-Up Rooftops, pass Lebo to hear the mission. Collect 18 coins and four kasi items, defeat five foes, then beat Spaza Guard.",
      "Hold Shoot as you run towards the first patrol. Jump over the taxi with the warning triangle. Landing on it costs a life unless you are protected.",
      "Use a short tap to clear a low obstacle. For the gap beyond the spikes, hold Jump as you leave the high ledge.",
      "Watch the Boss counter during the fight with Spaza Guard. Keep moving when the guard jumps and fire when you are level with each other.",
      "When the mission counter says Gate open, walk through the exit. If you lose a life, your mission counts carry back to the last flag. Continue campaign on the same browser to pick up there after closing the game."
    ],
    "desktop": [
      "Move with A/D or the arrow keys. Hold Space, W or Up for a higher jump. Hold E, Enter or Shift to fire. Press P or Escape to pause."
    ],
    "controller": "Hold A for a higher jump to a rooftop pickup or tap B for a short hop. Hold X to fire and press Y to pause.",
    "mobile": [
      "Hold a direction with one thumb and use Jump or Shoot with the other. Holding Jump gives you more height.",
      "Tap Pause to read the mission, check your upgrades or resume the run."
    ],
    "systems": [
      {
        "title": "Quests and NPCs",
        "body": "Check Coins, Items, Foes and Boss separately. If you have 18 coins but only three items, look for a lettered tile before heading to the gate."
      },
      {
        "title": "Collectibles and upgrades",
        "body": "Supply pickups add to your wallet. Faster Shots costs eight for the first upgrade. Save up twelve for Air Control if the gaps give you more trouble."
      },
      {
        "title": "Boss and daily challenges",
        "body": "The daily route has its own targets and best score. Reopen the campaign to return to your saved flag."
      },
      {
        "title": "Reading the rooftop lights",
        "body": "A blue outline around the robot marks brief protection after a restart. Orange spikes still block the route ahead. Jump from the last high ledge while you have room to build speed."
      }
    ],
    "progression": [
      "Walking through the open gate unlocks the next campaign stage. Pick an unlocked stage to start a fresh attempt, or choose Continue campaign to keep your current mission counts.",
      "A flag marks your return point. Closing the game halfway across the next roof keeps the pickups you collected but brings you back to the flag."
    ],
    "tips": [
      "Look for the yellow T after the first flag. It is an easy pickup to miss if you jump straight onto the next ledge.",
      "Land on a patrol from above to clear it. Leave space for the bounce before you aim for a narrow platform.",
      "If a long jump falls short on a phone, hold the direction with one thumb and keep Jump pressed with the other."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "There are 20 campaign levels. Later routes unlock through completion; the daily challenge is available as a separate mode."
      },
      {
        "q": "Why is the first gate still closed after 18 coins?",
        "a": "Check the kasi item counter. The yellow T under the first ledge counts as one of four items, and coins cannot fill that slot. Defeat five foes and Spaza Guard, then walk through the green gate."
      },
      {
        "q": "Can I upgrade equipment or abilities?",
        "a": "Yes. The upgrade shop lets you turn collected rewards into improvements for later challenges."
      },
      {
        "q": "Can I get past the moving taxi by shooting it?",
        "a": "No. The taxi is a moving hazard. Wait for it to approach, jump over it and land before you jump the gap."
      }
    ]
  },
  "lost-jungle-3d-temple-of-the-sun": {
    "opening": {
      "objective": "Cross the first two gaps in Jungle Entrance. Look for the gold sun beside the snake on the higher bank.",
      "tip": "The first flag marks a safe return point. Keep moving right as you jump from that short bank and check for 1/6 under Relics when you land.",
      "save": "Continue Expedition restores your last flag, relics, keys, coins, score and remaining lives in this browser. Clear the portal to open River Crossing."
    },
    "category": "Adventure",
    "summary": "Guide Ari through 25 jungle stages in 2.5D. Follow the trail of a missing mentor across five story chapters and recover the five Sun Seals.",
    "overview": [
      "Ari starts below a rope bridge with a sun staff and a pack of supplies. Follow the pale stone rims above the water. The rope bridge sits behind the trail, and the large suns carved into the walls mark the ruins. The smaller suns floating just above the trail are yours to collect.",
      "Jungle Entrance has eight Sun Relics. You need six and one Temple Key to open the gate. If a jump carries you past a relic near the spikes, keep going. Check your total before you leave the last bank."
    ],
    "story": [
      "Ari, an apprentice cartographer, follows the trail of their missing mentor Mara. Relic hunter Voss has broken the Sun Lattice, and five chapters take Ari across the jungle to recover its Sun Seals and return daylight to the valley.",
      "At the end of Jungle Entrance, the Canopy Watcher stands between Ari and River Crossing. Free the guardian to wake the portal. Later chapters take the trail through the Mist Aqueduct, the Mossbound Archives and the Eclipse Stair."
    ],
    "howToPlay": [
      "Take a running jump to the first flag. Use the next jump to reach the raised bank and pick up your first Sun Relic.",
      "Watch the snake for an orange warning. Fire along the bank before it attacks, or dash through it.",
      "Just past the second relic, jump as you approach the spikes. Tap Dash near the top of your jump to clear the water beyond them.",
      "Look for the Temple Key beside a relic on the lower bank after the frog. Pass the next checkpoint flag to shorten your return trip.",
      "Take the last ammo pickup before the gate. Face the Canopy Watcher and keep firing as you dodge its attacks. Enter the glowing portal after it disappears."
    ],
    "desktop": [
      "Use A/Left Arrow to move left and D/Right Arrow to move right.",
      "Press Space/Up/W to jump, Shift or J for a dash attack, K/F to shoot, P/Escape to pause and M to open the expedition map."
    ],
    "controller": "Walk to the edge with the left stick or D-pad and press A to jump. Use Y to check the map between crossings and Start to pause.",
    "mobile": [
      "Hold either direction while tapping Jump or Dash. Hold Shoot for repeated relic bolts while ammunition lasts.",
      "Use your left thumb to hold right. Tap Jump with your right thumb, then move it to Dash while Ari is still airborne."
    ],
    "systems": [
      {
        "title": "Sun Relics and coins",
        "body": "Coins have a letter C in the middle. A Sun Relic has a face surrounded by rays. Only the suns advance your relic counter."
      },
      {
        "title": "Ledges and gaps",
        "body": "A cyan edge marks a moving ledge. Wait until it comes close and ride it across. The moss hanging down a wall cannot catch a fall."
      },
      {
        "title": "Guardians",
        "body": "Each stage ends with a guardian. Watch for the orange outline before an attack. Save some ammo for the final approach or use a dash at close range."
      }
    ],
    "progression": [
      "Cross the first five routes to finish the opening chapter. The expedition map records unlocked stages, from Jungle Entrance to the Temple of the Returning Sun.",
      "Close the game and choose Continue Expedition in the same browser to return to your last checkpoint flag, or the trailhead if you have yet to reach one. Your collected relics, keys, coins, score and remaining lives carry over."
    ],
    "tips": [
      "Watch where the shadow falls under Ari during a jump. When it reaches the next bank, you are above solid ground.",
      "If the gate stays closed, check the relic and key counts. On later routes you may also need to step on a glowing pressure plate.",
      "Read the Dash ready indicator before you attempt a long jump. A second tap during cooldown will leave you short."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "There are 25 stages across five story chapters. Each stage has its own guardian."
      },
      {
        "q": "Why is the sun on the wall still there?",
        "a": "The stone suns are part of the ruins. Collect the smaller glowing suns above the trail and watch the Relics counter."
      },
      {
        "q": "How do I open the map?",
        "a": "Press M on a keyboard or tap Map beside the movement controls."
      },
      {
        "q": "Are there boss fights?",
        "a": "Yes. Every one of the 25 levels ends with a guardian. The animated boss families include the Monkey King, Spider Queen and Sun Guardian."
      }
    ]
  },
  "map-master-africa": {
    "opening": {
      "objective": "Open The Missing Map Key in Grade 4 and identify the cross in square C2 of the town plan.",
      "tip": "Look up the open-book symbol in the key to find the school. Read the north arrow before following directions across the grid.",
      "save": "Continue in My Arcade returns to your campaign task or revision set. For regional challenges, reopen My geography pathway from the atlas menu. Completed stops, stamps and grade results stay in this browser."
    },
    "category": "Educational",
    "summary": "Practise Grades 4–10 geography through 84 missions and 504 campaign tasks, with 56 alternate revision activities, world and province atlases, and printable learning summaries.",
    "overview": [
      "Open My geography pathway for five African routes. Match the map letters to countries, follow borders and coastlines, and trace the Equator. Each correct stop saves. Four stops earn a regional stamp and printable certificate. Collect all five for Africa Atlas Explorer. Complete a whole campaign grade for its separate certificate. Leave the recipient name blank to fill it in by hand. Each certificate includes the WebGameArena founder’s printed signature.",
      "Seven playable learning paths provide topic practice for Grades 4–10. Grades 4, 6, 7, 8 and 9 each have 12 missions; Grade 5 has eight and Grade 10 has sixteen. Each mission has six tasks, a field note, explanations, hints and an earned badge. Grade 10 adds 16 missions across advanced skills, atmosphere, geomorphology, population and water resources.",
      "Grade 4 combines the original five Map Academy expeditions with settlements, provincial geography, food and farming, and water investigations. Grade 5 introduces African neighbours and directions, physical features, weather and climate evidence, vegetation, minerals and mining. Grade 6 adds world coordinates, word and line scales, trade, climate and vegetation comparisons, population and settlement investigations. Grade 7 adds a street-route planner, Earth structure, historical hazard cases, population graphs and conservation investigations. Grade 8 adds coordinates in degrees and minutes, ratio scale, world time, seasons, climate graphs, settlements and transport. Grade 9 adds contour interpretation, a metric distance tool, a historical USGS orthoimage, development indicators, erosion, food security and resource sustainability. Grade 10 adds exact seconds entry, compass bearings, GIS layer inspection, terrain profiles, age-sex diagrams, weather interpretation and water investigations. These are original practice activities, not a complete school course or an official assessment.",
      "The free atlases contain 242 mapped countries and territories, plus a separate geographic view of all nine South African provinces with capitals, map keys, search and close-ups. Natural Earth data keep outlines, map markers and selections aligned. Community scenarios use a fictional town; weather and other practice records are labelled, and the landform cross-section is schematic."
    ],
    "story": [
      "You join a young mapping team creating a useful community atlas. Restore its missing map key, guide a courier, record services and plan supply routes before connecting your atlas with the wider world.",
      "Each expedition begins with a field note. Apply the skill on the map, read feedback after each answer and collect a badge for your atlas journal."
    ],
    "howToPlay": [
      "Choose Grade 4, 5, 6, 7, 8, 9 or 10. The first mission in each grade is available immediately; later missions unlock through completion within that grade. Read each mission’s briefing and field note.",
      "Tap a town square, country outline, province outline or answer button when asked. Read evidence tables for investigation questions; their heading can collapse the table when you are ready to answer.",
      "For a route, tap neighbouring squares in order. Coordinate tasks use labelled latitude and longitude controls; a map tap previews a 30-degree intersection before Check point records your answer. The Grade 7 street planner accepts connected open routes within the stated distance limit. Add junctions, use Undo or Start again freely, then Check route. Grade 8 coordinates use degree, minute and hemisphere controls; numeric answers show their unit. Ratio-scale tasks supply paper measurements rather than screen centimetres. On the Grade 9 metric plan, select two endpoints and Check measurement; Reset edits the draft freely. The historical web image has no ground ruler. Grade 10 coordinate tasks include seconds. Compass, GIS and profile inspection are free; Check records the task answer. Dragging only pans the map.",
      "Use Map key freely. Hint provides guidance; Find opens a searchable country close-up and counts as a hint during a mission.",
      "Read the explanation, then choose Continue. Mistakes allow another attempt without losing the whole expedition.",
      "From the menu, choose focus-topic or mixed revision to revisit up to six tasks you have tried. Fifty-six alternate activities change selected values, evidence or map targets. Resume an unfinished set, and use Learning summary to review or print grade/topic progress. Revision records practice separately; replay campaign missions to improve Atlas XP and stars.",
      "Complete a mission to unlock the next within its grade. Open either free atlas at any time, and use the atlas selector to switch between world countries and South African provinces."
    ],
    "desktop": [
      "Click squares, country outlines and answer buttons. Drag to pan and use the zoom controls or mouse wheel.",
      "Tab to controls and activate them with Enter or Space. Within the town grid, arrow keys move between squares.",
      "On the world map, arrow keys pan; Enter selects the country at the centre. Find provides a searchable list."
    ],
    "controller": "Use the stick to move the gold cursor and RB to zoom in. X switches between map and answers. Move up or down to choose an answer and press A to confirm. Y opens the map key.",
    "mobile": [
      "Tap squares, outlines and answer buttons. Drag with one finger to pan; pinch or use + / − to zoom.",
      "The map and task share one viewport in portrait and landscape. Open the menu for your journal and sound settings.",
      "Rotation or interruptions pause the expedition. Resume explicitly when ready."
    ],
    "systems": [
      {
        "title": "Revision and learning summaries",
        "body": "Short focus sets prioritise recent mistakes, hints and supported answers; mixed sets revisit earlier tasks. Some use one of 56 authored alternatives. An independent revision answer clears its focus flag. Grade/topic summaries show tasks tried, best independent campaign answers and next practice, with a printable view. Revision resumes on the same browser and preserves the campaign cursor, XP, stars and unlocks."
      },
      {
        "title": "Grades 4–10 learning paths",
        "body": "Eighty-four missions contain 504 tasks. Each grade progresses independently, so learners can begin Grade 5, 6, 7, 8, 9 or 10 without clearing earlier grades."
      },
      {
        "title": "World atlas",
        "body": "Browse 242 mapped countries and territories across all continents, with region views and searchable close-ups. This is a cartographic feature count, not a count of sovereign states."
      },
      {
        "title": "South African provincial atlas",
        "body": "Explore all nine provinces with capitals, coastal or inland descriptions and geographic notes. Map key explains provincial abbreviations. Switch between mainland and Prince Edward Islands views; Lesotho remains a separate country."
      },
      {
        "title": "Evidence investigations",
        "body": "Compare labelled practice records for farming, water, weather, mining, trade and settlement. World layers compare January/July temperatures, annual rainfall and vegetation at seven fictional study points with matching text tables. Distance bars stay attached to the practice maps when zooming. Grade 7 adds line, bar and pie graphs with matching tables and source links for historical cases. Clearly labelled invented water data are separate from national statistics. Grade 8 adds degrees-and-minutes controls, numeric ratio-scale investigations, UTC and SAST calculations, a seasonal comparison model, twelve-month climate graphs, urbanisation and transport planning."
      },
      {
        "title": "Learning feedback",
        "body": "Answers receive explanations and learner-controlled continuation. Wrong answers remain recoverable; map-key reference is free, while hints provide supported practice."
      },
      {
        "title": "Saved mastery",
        "body": "Your browser records completed tasks, best results, stars and unlocked expeditions. Replaying improves results without awarding duplicate XP for the same task."
      }
    ],
    "progression": [
      "Complete missions in order within your chosen grade. Grades 4–10 have separate unlock paths, while free exploration remains open from the beginning. Original Map Academy progress, stars, hints, current task and previous best scores are retained.",
      "Independent answers earn 100 Atlas XP, hinted answers 70 and answers after mistakes 50. Only the best score per task contributes to your total. Stars reward clean runs; completed badges and better results are retained."
    ],
    "tips": [
      "Read the field note before beginning a new skill.",
      "Use the north arrow and map key rather than guessing from pictures.",
      "Read a grid column letter first, then its row number.",
      "For practice-town routes, count moves between square centres rather than counting visited squares.",
      "Zoom into small countries and islands. The world overview is not a surface for measuring ground distances.",
      "Read feedback and revisit tasks that needed help to improve your independent results."
    ],
    "learning": [
      "Practise the Grade 4 topic areas of settlements, map skills, food and farming, and water in South Africa.",
      "Practise Grade 5 Africa map skills, South African physical features, weather, climate, vegetation, minerals and mining.",
      "Practise Grade 10 exact coordinates, bearings, GIS, atmosphere, geomorphology, population structure/movement and water systems.",
      "Practise Grade 9 map and image interpretation, development comparisons, weathering, erosion, food systems and resource choices.",
      "Practise Grade 8 coordinates in degrees and minutes, ratio scale, world time, seasons, climate, settlements and transport.",
      "Practise Grade 6 latitude and longitude, word and line scales, imports and exports, climate profiles, population patterns and settlement factors.",
      "Practise Grade 7 local mapwork, route distances, Earth structure, earthquakes and floods, population change, resources and conservation.",
      "Interpret original evidence tables and a schematic cross-section, compare units and distinguish what evidence can support.",
      "Use provincial outlines, capitals, country boundaries, compass directions, symbols, grids and routes. All seven grade paths include original topic practice."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "There are 84 missions and 504 campaign tasks across Grades 4–10, plus 56 alternate revision activities. Grades 4, 6, 7, 8 and 9 have 12 missions each, Grade 5 has eight and Grade 10 has sixteen."
      },
      {
        "q": "How does revision affect my campaign progress?",
        "a": "Revision uses a separate local practice record. It can clear tasks from your focus list, while campaign XP, stars, unlocks and your saved campaign position remain intact. Replay a campaign mission to improve its best result. Existing saves seed focus from supported results and pending mistakes; detailed recent history begins with the learning tools."
      },
      {
        "q": "Which grades and missions can I play?",
        "a": "Grades 4, 6, 7, 8 and 9 each have 12 missions; Grade 5 has eight and Grade 10 has sixteen: 84 missions and 504 tasks in total. You can begin any of these grades. Each path unlocks its later missions through completion, and both atlases are available freely."
      },
      {
        "q": "Does a wrong answer end the game?",
        "a": "No. Read the clue and choose Try again. Your completed progress remains saved."
      },
      {
        "q": "What does Find do?",
        "a": "Find searches the current atlas: countries and territories in the world view, or all nine provinces in the South African view. It opens a close-up. During a mission it uses a hint, and location tasks can also be answered using its accessible list."
      },
      {
        "q": "Which curriculum and grades does Map Master cover?",
        "a": "The learning journey follows South African CAPS geography topics for Grades 4–10. All seven grade paths offer playable topic practice. The menu lists topics and availability for every grade. The activities support practice and are not a complete school course or an official assessment."
      },
      {
        "q": "Is my old score preserved?",
        "a": "The previous Explorer Missions best score is retained on the same browser. New learning progress uses its own saved record."
      },
      {
        "q": "Will my earlier Map Academy progress remain?",
        "a": "Yes. All earlier Grade 4–9 missions keep their results, stars, current position and hint history on the same browser. New missions begin without invented completion. Music settings and the previous Explorer Missions best score are retained."
      }
    ]
  },
  "math-sprint-arena": {
    "opening": {
      "objective": "Choose Grade 4 Adventure and help Pi-Bot build the target number in Place Value Power.",
      "tip": "Read the heading above each column before using its plus or minus button. Check answer when the digits match the target.",
      "save": "Continue in My Arcade reopens your grade, mode and puzzle with your unfinished answer and hint. Finish all five activities to unlock Number Line Bridge, earn Trail Starter and print your first certificate."
    },
    "category": "Educational",
    "summary": "Explore Grades 4–10 through seven independent maths paths: 140 untimed missions, 1 400 Adventure and practice activities, visual tools, saved checkpoints and focused revision, plus a 52-level Sprint.",
    "overview": [
      "Math Sprint Arena turns selected Grade 4–10 CAPS mathematics skills into seven journeys with Pi-Bot. Open My maths pathway in any grade. Earn badges after Adventure missions 1, 5, 10, 15 and 20. Each badge unlocks a printable practice certificate. Hints and retries count, and existing Adventure results carry over. Each grade can be started immediately and progresses independently.",
      "Each grade contains twenty missions, 100 Adventure activities and 100 alternate practice activities. Review with Pi-Bot revisits practised questions within the selected grade, prioritising completed activities that used hints or retries. The separate 52-level Sprint retains its timed arithmetic, fraction, multiplication, geometry and algebra challenges."
    ],
    "story": [
      "Number City has lost power, and Pi-Bot needs a resourceful partner to restore it. Rebuild the Number Gates, reconnect the workshop and station, and bring the market and fraction bridges back to life.",
      "The next district is preparing a city exhibition. Design shape signs, reflect illuminated patterns, measure strips and floors, label deliveries, read water levels and organise tram journeys. Finally, collect a shape survey and interpret travel data to prepare the City Showcase.",
      "In Grade 5, Discovery District is preparing a festival. Connect six-digit signal towers, estimate delivery routes, power the solar factory and plan the market. Fraction bridges, geometric designs, cargo cubes and transport surveys bring the final Discovery Festival to life.",
      "Innovation Harbour brings a new Grade 6 challenge. Balance large energy accounts, pack cargo, connect prime-number locks and calibrate decimal instruments. Transform designs, fold nets, measure gardens and storage boxes, plan overnight deliveries and interpret research evidence before the harbour launch.",
      "Grade 7 climbs to Research Ridge. Decode signed signals, calculate powers and roots, compare budgets, describe growing arrays, substitute into expressions and balance equations. Journey graphs, angle beacons, scale drawings, triangle terraces and research data help open the final observatory.",
      "In Grade 8, Pi-Bot connects Skyline Lab. Restart integer reactors, synchronise factor switches and decode algebraic signals. Guide coordinate couriers, align parallel beams, calculate Pythagorean spans and plan circle decks and prism cargo pods. A research-and-chance investigation completes the network.",
      "In Grade 9, Pi-Bot launches Horizon Station. Decode negative-exponent signals, plan compound-growth budgets, factorise airlock codes and repair algebraic fractions. Calibrate gradients, compare similar supports, build cylindrical tanks and investigate compound probability with trees and tables.",
      "Grade 10 opens Infinity Summit. Factorise cubic locks, connect simultaneous signals and set inequality boundaries. Coordinate surveys, parabolic reflectors, reciprocal crossings and exponential launches lead to trigonometric sighting tasks. Plan festival savings and solid cargo, then interpret quartiles, grouped data and Venn surveys before Pi-Bot opens the summit festival."
    ],
    "howToPlay": [
      "Choose Grade 4, 5, 6, 7, 8, 9 or 10, then start Adventure for that grade’s ordered twenty-mission route, Learn & Practise for any topic, or Review with Pi-Bot for saved revision. Play Sprint opens the separate timed challenge.",
      "Read each activity and its model. Use place-value columns, illustrated choices, mirror squares, floor tiles, tally counters, a labelled transformation grid, Cartesian point selector or the built-in number pad. Integer tasks include a − key to change the sign. Use / between a fraction’s numerator and denominator; an improper fraction is accepted for a mixed-number calculation.",
      "Tap a diagram to enlarge it when you need a closer look at a scale, graph or clock. Close the diagram to enter your answer.",
      "Select Check answer, read the feedback and request a hint when needed. Mistakes are recoverable and the explanations stay until you continue.",
      "Complete all five activities to finish an Adventure mission and unlock the next one. After a set, Try a fresh practice set switches to the alternate bank without changing Adventure results."
    ],
    "desktop": [
      "Use the pointer to operate visual tools and the keypad. For numerical entry tasks, type digits, a decimal point or comma, / for fraction calculations, − to change an integer’s sign, and Backspace to correct an entry.",
      "In Sprint, choose an answer tile or press 1–4. Arrow keys or A/D change lanes; Space pauses or resumes."
    ],
    "controller": "At home, LB and RB change grade. In Sprint they change lanes. Press A to choose an answer. In a lesson, move between tiles with the D-pad and use X to check your work.",
    "mobile": [
      "Tap the large on-screen tools and keypad. Cartesian point selections, transformation cells, reflection squares and tally counts retain their saved state when you refresh.",
      "Portrait and landscape layouts keep questions and response controls together. Tap a mathematical diagram to enlarge it; Menu & sound contains the current mission strategy, volumes and supported-browser fullscreen control."
    ],
    "systems": [
      {
        "title": "Seven independent learning paths",
        "body": "Grades 4–10 each contain twenty untimed missions with 100 Adventure activities and 100 alternate practice activities. Unlocks and Adventure, Learn and Review checkpoints are separate for every grade."
      },
      {
        "title": "Hands-on mathematical tools",
        "body": "Build place values, compare and calculate fractions, classify and measure angles, inspect solid objects and nets, transform grid markers, count square or cubic units and interpret charts. Grade 6 adds hundred-square models, mixed-fraction strips, labelled protractors, overnight timelines, pie charts and fair-spinner evidence. Grade 7 adds signed number lines, function diagrams, equation balances, distance–time graphs, reflex-angle arcs, circle parts, scale grids, triangular area and surface-area models. Grade 8 adds a saved Cartesian point selector, parallel-line angle evidence, triangle and Pythagoras models, exact-root choices, circle and composite-area plans, triangular prisms and stem-and-leaf data. Grade 9 adds border-cell patterns, binomial area models, coordinate-labelled line graphs, similar triangles, regular polygons, area-scale squares, closed cylinders, scatter plots, coin trees, two-way outcome tables and replacement-token models. Grade 10 adds interval number lines, simultaneous-equation cards, midpoint grids, correctly separated function branches, trigonometric waves, right-triangle surveys, cones, spheres, pyramids, combined solids, box plots, histograms and Venn evidence."
      },
      {
        "title": "Focused revision",
        "body": "Five-question Review sessions stay within the selected grade, prioritise previously completed activities that used support, then mix practised topics. Review has its own saved checkpoint and does not change Adventure results or Sprint scores."
      },
      {
        "title": "Progressive support and fresh practice",
        "body": "Each activity has three stages of help and a persistent worked explanation. Alternate practice sets change the questions while retaining the same topic and learning controls."
      },
      {
        "title": "Music for every mission",
        "body": "The 140 learning missions and 52 Sprint levels have distinct original musical arrangements, with a separate Review theme for each grade. Music and effects have separate controls."
      }
    ],
    "progression": [
      "Complete five activities to finish an Adventure mission and unlock the next mission within that grade. Grades 5–10 can begin before earlier grades are complete. Existing results, drafts and checkpoints remain intact. Independent and supported answers stay separate, and weaker replays do not erase better results.",
      "Adventure, Learn and Review checkpoints save separately for each grade on the same browser when storage is available. Switching grades preserves unfinished drafts and hints. Learn and Review do not unlock Adventure or submit learning results to the Sprint leaderboard."
    ],
    "tips": [
      "Identify what a question asks, then inspect the relevant labels, units and scale.",
      "For a ruler that starts above zero, subtract the start reading from the end reading.",
      "For reflections, match the row and distance from the dotted mirror line.",
      "Count area using equal squares, mass using grams or kilograms, and time using 60 minutes per hour.",
      "Use a fresh set to practise a method with different values. Review can help revisit activities previously completed with support.",
      "Read a pictograph key before counting learners. A star may represent two or five people. For common fractions with matching denominators, keep the part size and add or subtract numerators.",
      "For a mixed-number calculation, rename the number as an improper fraction, then use equal-sized parts.",
      "On the transformation grid, columns A–C go left to right and rows 1–3 go bottom to top. A clockwise quarter-turn uses B2 as its centre.",
      "Recorded spinner trials describe past results; they do not guarantee the next outcome."
    ],
    "learning": [
      "Grade 10 practises selected CAPS Mathematics skills using the DBE teaching plan retained for 2026: real numbers and accuracy, rational exponents, cubic products and factorisation, algebraic fractions, quadratic and simultaneous equations, inequalities and intervals, linear sequences, coordinate geometry, straight-line, quadratic, reciprocal, exponential and trigonometric functions, special angles, right-triangle applications, simple and compound growth, midpoint geometry, solids, quartiles, grouped data and Venn probability.",
      "Grade 9 practises selected CAPS skills informed by the DBE 2026 plan: real numbers, integer exponents, scientific notation, proportion, compound growth, patterns, binomial products, factorisation, algebraic fractions and restrictions, linear and zero-product equations, gradients and intercepts, similarity, polygons, Pythagoras, coordinate transformations, cylinder measurement, outliers, sampling and compound probability.",
      "Grade 8 practises selected CAPS skills informed by the DBE 2026 plan: signed multiplication and division, three-digit HCF and LCM, ratio changes, exponent laws and scientific notation, rational powers and roots, decimal calculations, finance, patterns, functions, like terms, distributive expressions, equations, Cartesian points and transformations, graph features, angle relationships, Pythagoras, circles, composite area, triangular prisms, data summaries and probability.",
      "Grade 7 introduces selected Senior Phase skills: integer addition and subtraction, exponents and roots, HCF and LCM, fraction operations, three-place decimals, percentages and simple interest, ratio and rate, geometric patterns, functions, variables and substitution, equations by inspection, global graphs, lines and angles, circle parts, enlargement, triangle area, surface area, volume, data summaries and fair samples.",
      "Practise selected Grade 4 CAPS skills: place value, calculations, patterns, money, common fractions, 2-D shape properties, line symmetry, length, area by counting squares, mass, liquid measures, time intervals, tallies and graph interpretation.",
      "Grade 5 adds six-digit place values, rounding, five-digit calculations, three-digit by two-digit multiplication and division, factors and multiples, number and dot patterns, equivalent fractions, fraction calculations and quantities, money and rates, angles, 3-D objects, symmetry, unit conversions, area, cubic units, time and scaled pictographs.",
      "Grade 6 adds nine-digit place value, larger whole-number calculations, prime factors, ratio and rate, unlike-denominator and mixed fractions, decimal place value and calculations, percentages, rules, protractor readings, transformations, nets, rectangular area and volume, unit conversions, overnight time, pie charts, frequency tables, mode and chance investigations.",
      "All seven paths practise selected CAPS skills. They are learning resources rather than complete grade courses or formal assessments. The selected grade and activity topic are visible during play."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "Grades 4–10 each have 20 missions, 100 Adventure activities and 100 alternate practice activities: 140 missions and 1 400 activities in total. The separate Sprint has 52 levels. These paths practise selected CAPS skills rather than complete school courses."
      },
      {
        "q": "Which grades and topics are included?",
        "a": "Grades 4–10 each have twenty missions and 200 Adventure and practice activities, covering selected CAPS number, pattern, geometry, measurement and data skills. Grades 6, 8 and 9 include chance investigations. These are practice resources rather than complete grade courses or formal assessments. Sprint is a separate mixed-topic timed game."
      },
      {
        "q": "Do I need to finish earlier grades before starting Grade 10?",
        "a": "No. Select Grade 4, 5, 6, 7, 8, 9 or 10 from Learning grade on the home screen. Each begins with its first Adventure mission available and unlocks later missions through its own progress. Switching grades preserves separate checkpoints."
      },
      {
        "q": "How do I enter a mixed-number answer?",
        "a": "Use an equivalent improper fraction, such as 7/4 for 1 3/4. The keypad includes / for fraction calculations, and equivalent fractions are accepted."
      },
      {
        "q": "What does Review with Pi-Bot do?",
        "a": "Review creates a saved five-activity revision session from practised topics within the selected grade, prioritising completed questions that used hints or retries. A new player starts with that grade’s first topic. Review does not change Adventure results or submit Sprint scores."
      },
      {
        "q": "How can I get different practice questions?",
        "a": "After completing a set, choose Try a fresh practice set. Every mission has a guided bank and an alternate bank of five activities. Practice keeps its own checkpoint and does not unlock Adventure."
      },
      {
        "q": "Will my original ten-mission progress remain?",
        "a": "Yes. Existing results, hints, drafts, checkpoints, settings and the earlier Sprint best-score record are retained. Players who completed the original ten missions can continue with Shape Workshop."
      },
      {
        "q": "Can I enlarge a graph or measuring diagram on my phone?",
        "a": "Yes. Tap the diagram or focus it with a keyboard and press Enter or Space. The enlarged view retains the same data and labels. Close it to answer the activity."
      },
      {
        "q": "Do mistakes end my learning session?",
        "a": "No. Adventure, Learn and Review are untimed and allow retries. Answers completed after a hint or mistake are recorded as supported. Sprint is the optional mode with a timer and lives."
      },
      {
        "q": "Will progress survive a refresh?",
        "a": "Yes, when browser storage is available. Each grade and learning mode retains its own checkpoint on the same browser and device. If storage is blocked, the game remains playable and shows that saving is unavailable."
      },
      {
        "q": "How do I answer algebra, interval or exact-root questions?",
        "a": "Choose one of the displayed options for symbolic expressions, intervals and exact roots. Use the number pad for numerical answers, including signed integers or fractions when their keys are provided. Coordinate questions use the labelled point selector."
      }
    ]
  },
  "neon-hover-runner": {
    "opening": {
      "objective": "Follow the gold trail through Skyline Warmup and collect 12 energy orbs before the distance bar fills.",
      "tip": "Begin in the middle lane. Follow the trail one lane at a time so a wide swipe does not carry you past the next orb.",
      "save": "Reach Metro Surge to unlock a Continue card in My Arcade. Resume at the district entrance with your score, lives, rewards and boost charge. Mid-district movement does not carry over."
    },
    "category": "Racing",
    "summary": "Carry the last backup signal through five neon districts, evade security drones and restore the city’s lights with help from engineer Aya.",
    "overview": [
      "Neon Hover Runner takes you through five zones: Skyline Warmup, Metro Surge, Data Tunnel, Reactor Bridge and Apex Night Run. Each has a distance goal and an objective involving energy, boosts, combos, survival or data shards. Finish the final zone to restore the core.",
      "The gameplay combines steering, jumping and occasional bursts of extra speed. Energy orbs, shields and magnets encourage you to make choices about which lanes are worth entering instead of simply steering away from everything you see."
    ],
    "story": [
      "A rolling blackout is swallowing the city district by district. With the power spine failing, a hoverboard courier carries the last backup signal across the skyline while grid engineer Aya guides him over a breaking radio link.",
      "The route runs through the metro, a corrupted data tunnel and the reactor bridge. Security drones and collapsing systems stand between the courier and the Apex uplink, where restoring the signal can bring the city’s lights back."
    ],
    "howToPlay": [
      "Follow the gold trail in Skyline Warmup. Aim for 12 orbs before the distance bar fills. Each orb helps charge Boost.",
      "When a barrier interrupts the trail, jump to stay in the same lane or steer around it if the next orb is already one lane over.",
      "At Metro Surge, choose Continue to keep riding or leave the game and choose Resume Metro Surge when you return."
    ],
    "desktop": [
      "Use the arrow keys or A and D to change lanes, Space or W to jump, and Shift or B to boost. Drag or click also works."
    ],
    "controller": "Flick the stick and return it to centre before changing lanes again. Press A to jump. Once the charge reaches 34%, X triggers Boost.",
    "mobile": [
      "Swipe or drag horizontally to steer and tap to jump.",
      "Swipe up to activate a boost when the charge is available."
    ],
    "systems": [
      {
        "title": "Distance or orbs?",
        "body": "Distance gets you to Metro Surge. The 12 orbs are a separate bonus. If you arrive with 11, you missed the bonus but still reached the checkpoint."
      },
      {
        "title": "Reading the boost meter",
        "body": "Boost needs at least 34% charge. At 33%, follow the next gold trail. Once charged, check where the trail turns before you spend it."
      }
    ],
    "progression": [
      "Advance through five zones by reaching each distance checkpoint. Pursue energy, boost, combo, survival and data-shard objectives for rewards, then complete Apex Night Run to restore the core.",
      "Each new district saves its entry score, lives, rewards and boost charge in this browser. Pause to keep your exact spot while the game stays open. Closing mid-district returns you to its entrance. Restart begins a new campaign."
    ],
    "tips": [
      "With only one orb left to collect, hold off on Boost until you have it. Extra speed leaves less time to line up the last pickup.",
      "If a swipe carries you two lanes past the trail, return to the middle and try a shorter movement on the next bend.",
      "For a cleaner start in Metro Surge, finish Skyline Warmup with charge in reserve. The checkpoint remembers it."
    ],
    "faqs": [
      {
        "q": "Why did I reach Metro Surge without the orb bonus?",
        "a": "The distance bar filled first. Collect the twelfth orb before the end of Skyline Warmup to earn the bonus."
      },
      {
        "q": "How do I jump without boosting on a phone?",
        "a": "Tap and release without swiping up. An upward swipe asks for Boost. On a keyboard, jump with Space or W."
      },
      {
        "q": "Why did my run restart at the district entrance?",
        "a": "The checkpoint stores your score, lives, rewards and charge as you enter a district. It does not store your position between obstacles."
      }
    ]
  },
  "neon-orb-defender": {
    "opening": {
      "objective": "Start Base Perimeter Breach, gather five energy cells, defeat at least 24 enemies and take down the Gatekeeper Sentry.",
      "tip": "Follow the gold markers to the cells. Dash through a hostile bolt for 75 points and two seconds of shield. When the Sentry arrives in wave three, jump its low volleys.",
      "save": "Continue Playing reopens the saved wave paused on this browser. Finish the defence to bank stars and open Hangar Recovery."
    },
    "category": "Defense",
    "summary": "Defend Fort Nova across 25 missions, with 15 robot and drone types, a boss in every mission, animated supplies, reserve lives and original level music.",
    "overview": [
      "The dash beside Orb in Base Perimeter Breach is intentional. Your first mission tracks energy cells, enemies and the Gatekeeper Sentry. Power Core Defence later adds a live Orb health meter.",
      "Check the counters before wave three. With five cells but only 22 enemies down, you still need two more defeats to meet the 24-enemy target. Keep firing even if the Sentry has already fallen."
    ],
    "story": [
      "Fort Nova runs on a single Neon Orb. Out on the perimeter you can leave your position to intercept a drifting cell. Inside the base, that same detour can give a drone a clear path to the power core."
    ],
    "howToPlay": [
      "Choose Start Defence to enter Base Perimeter Breach. The line below the arena counts the waves, time, kills and energy cells. The Orb meter shows a dash in this mission.",
      "Stay on the ground to catch energy cells as they drift in from the right. Collect five and defeat at least 24 enemies. Auto-fire tracks nearby targets while you move.",
      "The Gatekeeper Sentry arrives in wave three. Face it and hold Fire for stronger forward shots. Jump its low volley and use EMP to clear incoming projectiles.",
      "Survive 90 seconds and finish every objective. At Mission Complete, choose Next Mission to carry your score into Hangar Recovery."
    ],
    "desktop": [
      "Move with A/D or the arrow keys. Press Space to jump, F to fire forward, Q or R to fire upward, Shift to dash and E for EMP. P pauses and resumes."
    ],
    "controller": "Aim with the right stick and hold RT or X to fire. On a single-stick pad, hold LB to stop moving and aim with the left stick. Press Y for EMP.",
    "mobile": [
      "Hold the left or right arrow to move. Hold Fire for a forward shot or Up Fire to aim above you. Tap Jump again in the air for a double jump.",
      "Tap EMP when its meter reads READY. Use Pause / Menu when you need to take your hands off the controls."
    ],
    "systems": [
      {
        "title": "Ground and air",
        "body": "Cells drift in from the right at ground level. Use Up Fire to hit a drone overhead while you wait for a cell. A double jump can carry you over the pickup."
      },
      {
        "title": "Dash or EMP?",
        "body": "Dash through a single hostile bolt for 75 points and two seconds of shield. When several shots close off the landing area, a ready EMP clears the projectiles."
      },
      {
        "title": "Waves and bosses",
        "body": "The campaign has 25 missions with three waves each. The final wave brings a boss. Look back at the mission counters before moving on."
      }
    ],
    "progression": [
      "Complete 25 progressively unlocked defence missions, each with a boss, its own scene and its own musical arrangement. Fifteen enemy types and five boss families vary formation, attack timing and priority.",
      "The game saves every two seconds during play and when paused. Continue Playing restores your mission, score, health, supplies, enemies and boss progress. Tap Resume mission when ready. Finishing opens the next briefing. Starting a different mission replaces the current run and keeps your stars."
    ],
    "tips": [
      "At four cells, stay low and let the fifth drift towards you. Fire upwards if a drone is directly above it.",
      "Jump the Sentry’s low volley, then face it and hold Fire. Save your second jump for a shot that crosses your landing.",
      "In Power Core Defence, check which enemy is closest to the Orb before you chase a supply pickup."
    ],
    "faqs": [
      {
        "q": "How many levels or missions can I play?",
        "a": "There are 25 missions and 25 boss encounters, one per mission, with 15 enemy types and five boss families. Each mission has its own background and musical arrangement."
      },
      {
        "q": "What is the main objective?",
        "a": "The mission briefing sets the objective. Base Perimeter Breach asks for kills, energy cells and the Gatekeeper. Power Core Defence adds a live Orb health meter."
      },
      {
        "q": "Where do I go after the first boss?",
        "a": "Finish any remaining perimeter objectives to unlock Hangar Recovery. In the hangar, collect two weapon crates and take on the Hangar Juggernaut."
      },
      {
        "q": "Can I play on a phone?",
        "a": "Yes. The movement arrows, Jump, Fire, Up Fire, Dash and EMP sit below the arena. You can leave auto-fire enabled while learning to move and collect supplies."
      }
    ]
  },
  "physics-force-lab": {
    "opening": {
      "objective": "At the first repair bench, send the medical supplies trolley into the bay between 4.5 and 5.5 metres.",
      "tip": "Keep the trolley and track the same while changing the push. Compare the stopping distances before choosing your explanation.",
      "save": "Leave the bench open and use Continue in My Arcade to return to your trial and selected explanation. Apply the repair to make it count towards the district."
    },
    "category": "Educational",
    "summary": "Join Newtonia and Pip to restore Nova through 30 untimed missions and 90 investigations covering selected Grades 4–10 physics topics, with saved discoveries, 55 revision checks and 12 animated action labs.",
    "overview": [
      "Choose Adventure for 30 untimed missions with 90 repairs. The field notebook keeps your observations, and the Revision Workshop turns completed repairs into 55 concept checks. For a platform challenge, try the separate 12 original action labs.",
      "The investigations cover selected South African CAPS Grades 4–10 topics. Use them to practise explaining a result, alongside your schoolwork."
    ],
    "story": [
      "A blackout has stopped the supply lift at Nova Physics Institute. Professor Newtonia is trapped on the other side. Pip finds three trolleys, but each delivery needs a different push. Send the medical supplies first, then the lift parts and the professor’s toolkit.",
      "A successful delivery gets the equipment into place. To finish the repair, explain the energy transfer. Your muscles supplied the energy through the push. Friction slowed the trolley after you let go."
    ],
    "howToPlay": [
      "Choose Begin adventure or continue your saved checkpoint, then read the district briefing.",
      "Move along the route, jump over maintenance drones and collect optional data cells. Interact with each repair station when its prompt appears.",
      "Choose a prediction and adjust the equipment. From the recovery chapter onward, test two different settings before explaining a successful result.",
      "Read the diagram, measurements, trial history and feedback. Use the two-stage hints whenever you need help.",
      "Apply all three repairs, reach the district relay and complete the mission to unlock the next one.",
      "Open the field notebook from Pause or Settings to revisit recorded explanations and observations. Choose Revision from the opening menu, Pause or notebook to practise completed discoveries. Choose the 12 original labs from the opening menu for the separate action campaign."
    ],
    "desktop": [
      "Adventure: use A/D or Left/Right to move, Space, W or Up to jump, and E to interact. Use the mouse or keyboard for equipment, answers and supply-route ordering. P pauses.",
      "Original labs: use A/D or arrows to move, W/Up/Space to jump, F for the current physics tool and E for force blast. Use Pause, Sound and Restart on the HUD.",
      "Use the fullscreen control beside the play buttons, in Adventure Settings or in the original start/pause menu where supported. Alt+Enter also toggles fullscreen outside input fields. The game opens in its own browser tab."
    ],
    "controller": "At a bench, press X to inspect or run the test. Tap a direction for a small adjustment. In a quiz, highlight the explanation with the D-pad and select it with A.",
    "mobile": [
      "Use the dedicated movement, jump and interaction controls beneath the Adventure play area. Tap equipment choices, move sliders and use Earlier/Later buttons to order the electricity supply stages.",
      "The original labs have their own movement, jump, Tool and Blast buttons below the play area. Both modes provide a fullscreen control where supported. Questions and menus scroll on small screens. Portrait and landscape layouts keep controls reachable and preserve world positions during rotation; browsers without fullscreen retain the tab-filling view."
    ],
    "systems": [
      {
        "title": "An illustrated cast of explorers and machines",
        "body": "Travel with the young physicist, Professor Newtonia and Pip. Expressive movement, tool actions and repair celebrations bring the Adventure to life, while distinct robots, drones, magnetic bots and GlitchBot animate the original action labs."
      },
      {
        "title": "Thirty missions, six chapters",
        "body": "Restore the academy and recovery districts, investigate Grade 7 heat and energy, Grade 8 electricity and light, Grade 9 forces and power, and complete the Grade 10 Core restart."
      },
      {
        "title": "Evidence-led repair investigations",
        "body": "Predictions, controlled comparisons, diagrams, temperature and motion tables, progressive hints and explanations connect each successful repair to a physics idea."
      },
      {
        "title": "A saved field notebook",
        "body": "Adventure checkpoints, tested equipment settings, hints, completed missions and notebook findings save on this device. Findings remain available when a mission is retried."
      },
      {
        "title": "Twelve original action labs",
        "body": "Animated scientists, robots, drones and GlitchBot accompany moving platforms, hazards, collectible power-ups, physics tools, experiment terminals and level music. This mode uses health and a separate best-score record."
      },
      {
        "title": "The Revision Workshop",
        "body": "Completed repairs unlock 55 distinct concept checks across the full Adventure. Review up to six ideas in an untimed session, choose a grade or mix your discoveries, read scientific feedback and revisit your own experiment notes. Missed ideas receive another turn, and practice saves separately from campaign progress."
      }
    ],
    "progression": [
      "Complete missions in sequence to unlock the next district. Each mission has three required repairs and twelve optional data cells; any completed mission can be replayed. The notebook keeps your discoveries through retries.",
      "The first ten missions introduce selected Grades 4–6 topics and clearly marked enrichment. Grades 7, 8, 9 and 10 each add five missions. The Grade 10 route introduces signed motion and graphs, energy calculations, superposition, wave relationships, charge conservation and circuit measurements.",
      "Adventure saves use this browser’s local storage. Revision saves its selected questions, answer order, feedback and session position separately, and never unlocks missions or adds campaign score. The original labs retain a separate best score; their current action run is not a saved Adventure checkpoint. Clearing browser data removes locally saved records."
    ],
    "learning": [
      "Practise making predictions, changing one factor, comparing observations and explaining evidence.",
      "Keep related quantities distinct: mass and weight, heat and temperature, distance and displacement, current and charge, power and energy.",
      "Connect Grade 10 graphs and equations to the model readings, including position/velocity slopes, mechanical energy, wavelength and frequency, and energy transferred per charge.",
      "Use short revision sessions to recall ideas from completed repairs, compare the explanation with your saved observations and return to concepts that need another look."
    ],
    "faqs": [
      {
        "q": "How many missions and levels are included?",
        "a": "The main adventure contains 30 missions and 90 repair investigations. The separate original action campaign contains 12 labs. Each adventure mission also has 12 optional data cells."
      },
      {
        "q": "Which school grades does the game support?",
        "a": "The adventure covers selected physics topics associated with South African CAPS Grades 4–10. It is a practice resource, not the complete Natural Sciences or Physical Sciences syllabus or a formal assessment. The original action labs are a separate mixed-topic challenge."
      },
      {
        "q": "Does refreshing erase my investigation?",
        "a": "Adventure checkpoints, equipment choices, trial history, hints and notebook findings save on the current device when browser storage is available. Revision also saves the current question, answer order, feedback and session position. The original labs save a best score, rather than the current action run."
      },
      {
        "q": "Can I play without sound or a timer?",
        "a": "Adventure investigations are untimed and provide diagrams, written observations and feedback with sound off. Music and effects have separate volume controls, and reduced decorative motion is available. The original labs include a Sound toggle and reduced-motion setting."
      },
      {
        "q": "Can I play on a phone?",
        "a": "Yes. Both modes have touch controls and responsive portrait/landscape layouts. Menus and experiment questions scroll, and rotation preserves the world’s geometry. Fullscreen is available beside the play controls and in the menus where the browser supports it."
      },
      {
        "q": "Are the readings real laboratory measurements?",
        "a": "No. The repeatable teaching models illustrate relationships under stated assumptions. Read each experiment’s explanation and model notes before applying the idea to a real physical situation."
      },
      {
        "q": "How does the Revision Workshop work?",
        "a": "Complete Adventure repairs to unlock their ideas for revision. The 90 repairs provide 55 distinct concept checks. Choose a grade or mix your discoveries in sessions of up to six questions, with explanations and experiment notes. Practice progress saves separately and does not change mission unlocks or game scores."
      }
    ],
    "tips": [
      "Keep the comparison fair by changing only the factor identified in the investigation.",
      "Read units and reference directions before using a number.",
      "Compare recorded trials rather than judging a result only by its animation.",
      "A failed target is evidence: adjust the equipment, test again and use the next hint.",
      "After a repair, open Revision and recall the idea before checking the feedback. Use your experiment notes whenever a comparison would help.",
      "In the original labs, combine movement and jumping, collect the required rewards and solve terminals before entering the exit portal."
    ]
  },
  "recycle-rush": {
    "opening": {
      "objective": "Start Wake the Workshop in Story. Clear the school courtyard by sending each item to the right destination.",
      "tip": "Inspect the item card before picking a bin. The dry newspaper goes to paper and the banana peel goes to compost, even when they land side by side.",
      "save": "Continue the story mission to recover its area, task count and score. Visiting Arcade keeps that story checkpoint available."
    },
    "category": "Educational",
    "summary": "Restore Verdale with Circuit through 25 untimed story missions and 450 recovery tasks, plus 20 arcade missions with animated bosses, material cards and power-ups.",
    "overview": [
      "Bring colour back to Verdale in Recycle Rush: Restore Verdale, a recycling adventure. Join Circuit and Professor Loop as they help a community rebuild its collection points, share useful goods and connect everyday recovery choices to a cleaner town.",
      "Explore 25 story missions across the school, neighbourhood, market, recovery district, repair quarter and civic square. Inspect each object, prepare accepted packaging, share usable books and clothes, and refer electrical repairs to qualified experts. Solve community requests, complete saved community work orders and plan collection rounds, choosing pickups and accepted deliveries while managing the vehicle’s available load space.",
      "Choose community projects, build clean sorting streaks and use recovered energy to face Grime in five showdowns. Animated characters and original mission music accompany untimed story play, with clues, feedback and checkpoints saved on your device. For a faster challenge, enter the separate 20-mission Arcade Campaign with animated bosses, illustrated powers and clear material cards. Master its sorting waves, and complete it to unlock endless Loop Mode."
    ],
    "story": [
      "Circuit awakens beneath a dusty workbench in Verdale’s neglected school workshop. Outside, mixed rubbish has stalled the recovery station, and Grime is growing stronger with every misplaced item. Professor Loop gives Circuit a first task: clear the courtyard and get the school’s collection system working again.",
      "With Nandi, the school caretaker, Circuit learns why clean paper must stay away from food and wet waste. Sam, the repair technician, assesses broken devices while neighbours share readable books and wearable clothes at the exchange shelf. When Grime blocks the school gate, the community’s recovery work powers the first Loop Pulse showdown.",
      "News reaches the market, where organiser Asha needs help with delivery boxes, lunch waste and a busy swap day. Circuit works with the traders to protect clean materials, prepare packaging and reopen the community station. As the festival approaches, Grime returns to the square, and the market team must restore its lights together.",
      "The journey continues with Musa, the community collector, and Lebo, the recovery coordinator. Plan collection rounds, protect fibre from the rain, check accepted destinations and keep delivery records tied to completed visits. When Grime cuts off the recovery district, reconnect its network and reopen the collection gates.",
      "Sam then opens the repair quarter, where Circuit helps plan qualified assessments, checked exchanges and supervised specialist appointments. Complete the workshop’s work orders and restore its beacon before joining the city team at the civic square.",
      "The final chapter connects all five districts. Nandi protects the school link, Asha organises the market celebration, Musa and Lebo confirm deliveries, and Sam brings the repair team. As rain approaches and Grime makes a final stand, the community’s checked plans power The Loop. Verdale’s restored square celebrates what its neighbours can keep building together."
    ],
    "howToPlay": [
      "Choose Begin Story or continue a saved story mission. New missions unlock in order.",
      "Tap an object in the scene and read its condition on the item card.",
      "If an activity action appears, open it and use its touch buttons or swipe across the item to fold, empty, scrape, check or assess it before routing.",
      "Choose a destination by its label and icon. Use Other routes when a mission has more than four destinations.",
      "Use a clue or the Service Board to review the local rules. Mistakes can be corrected without restarting the story mission.",
      "Complete six tasks per area and answer any community request. Complete any work order by checking its conditions and service arrangements, getting the team’s approval and recording the outcome. On dispatch boards, visit the pickup and delivery stops, checking vehicle space and any separate-load rule. Then install a community project between areas. Each Grime showdown needs all recovery tasks and its district objectives before three charged Loop Pulses. Each action saves on this device when storage is available."
    ],
    "desktop": [
      "Use the pointer or keyboard Tab and Enter to collect items and choose story actions. Escape opens the mission menu.",
      "In Arcade Campaign, tap an item then its bin, or drag it there. A/D or arrow keys select bins; Enter routes the lowest item. Space activates a power-up. Tap Grime hazards to clear them."
    ],
    "controller": "In Story, use X to prepare the selected item and A to choose. In Arcade, steer along the bins and press A to sort the marked item. Use Y for a clue or power.",
    "mobile": [
      "Play in portrait or landscape with large item targets and labelled destination buttons.",
      "Tap to collect and tap to route, or drag an item to a destination. Hands-on activities also offer visible buttons, so gestures are optional. Story play has no countdown.",
      "Pause / Menu includes audio sliders, reduced motion and a retry for the current story area. Enter Fullscreen is available where the browser supports it."
    ],
    "systems": [
      {
        "title": "Community work orders",
        "body": "Complete two independent checks in either order, ask the team to approve the job, then record the outcome. Every action saves. Feedback explains unsafe shortcuts, and qualified experts perform specialist work."
      },
      {
        "title": "Collection dispatch",
        "body": "Plan each load’s pickup before its accepted delivery. Delivering frees vehicle space, while separate-load rounds keep the listed streams apart. Each visited stop saves; clues and retries support learning."
      },
      {
        "title": "Material and condition",
        "body": "The item card distinguishes a usable book, empty packaging, food scraps and materials that need preparation or specialist attention."
      },
      {
        "title": "Reuse, preparation and local routes",
        "body": "Empty or scrape accepted packaging, flatten boxes, share usable goods and ask qualified people to assess electrical repairs. Read the local service board for cartons, glass and batteries."
      },
      {
        "title": "Saved areas and recoverable mistakes",
        "body": "The story saves after decisions and supports area retries. Earlier areas and the existing arcade campaign save remain intact. Choose a community project between areas and watch it appear in the scene. Completing without corrections or clues earns three stars."
      }
    ],
    "progression": [
      "Twenty-five story missions contain 450 recovery tasks in total. Five chapters end in Grime showdowns, and the final mission celebrates all five restored districts. The 20-mission arcade campaign offers a separate, faster challenge across eight themed eco-hubs.",
      "All story missions are untimed. Arcade difficulty rises through more material categories, wind, power-ups, hazards and bosses. A boss mission requires both its sorting target and the boss defeat."
    ],
    "tips": [
      "Read the material and condition together; a usable book has a different first destination from unwanted paper.",
      "Prepare an item before routing when a preparation button is shown.",
      "Read the service board rather than treating bin colours as a universal code.",
      "On the dispatch board, deliver the load on board when another pickup will not fit. Check whether the round requires separate trips.",
      "Use clues to learn, then replay a mission to improve its star rating.",
      "Ask an adult or trained worker about batteries, electronics, chemicals or broken glass. Do not open or dismantle them."
    ],
    "learning": [
      "Practises separation at source, contamination prevention, preparation, reuse, repair and local acceptance rules.",
      "Shows the role of caretakers, repairers, community collectors and recovery facilities. Real-world services have different acceptance rules; check local guidance."
    ],
    "faqs": [
      {
        "q": "How many levels are in Recycle Rush?",
        "a": "There are 25 story missions, each with three areas and 18 recovery tasks, plus a separate 20-mission arcade campaign. Completing Arcade unlocks endless Loop Mode."
      },
      {
        "q": "Is the story timed?",
        "a": "No. Inspect items, read feedback and use clues at your own pace. Mistakes can be corrected. Progress saves on the same device when browser storage is available."
      },
      {
        "q": "Are my previous arcade saves kept?",
        "a": "Yes. The story uses a separate save. Arcade stars, badges, unlocked hubs and Loop Mode remain available."
      },
      {
        "q": "Does the game replace local recycling instructions?",
        "a": "No. The service board describes the fictional community in the game. Accepted materials and preparation rules differ between real collection services; follow your packaging label and local collector’s instructions."
      }
    ]
  },
  "science-lab-dash": {
    "opening": {
      "objective": "Inspect the shape scanner at the first investigation bench and test two different samples.",
      "tip": "Record a prediction first. Compare the two observations in the table, then choose the explanation your results support.",
      "save": "Use Continue in My Arcade to return to your laboratory. An open bench keeps your selected sample and recorded trials. Restore the archive relay after three investigations to earn Observer, print your first certificate and unlock The Cold-Room Trail."
    },
    "category": "Educational",
    "summary": "Restore Nova Science Academy through 35 untimed adventure missions and 105 investigations covering selected Grades 4–10 chemistry topics, with animated characters, saved evidence and an element guide, plus the original 20-mission science dash.",
    "overview": [
      "Science Lab Dash: The Element Core Mystery is a chemistry adventure through Nova Science Academy. Explore 35 story missions and complete 105 investigations across seven learning paths for Grades 4–10. Move between laboratory stations, make predictions, compare labelled settings and explain the evidence that restores each room. Open My science pathway to revisit earned certificates or try a practical activity in any grade. Predict, compare two readings and explain the evidence for a field pin. You can use your own observations or labelled example data. The 35 room badges recognise virtual investigations. The seven optional field pins are separate from story progress.",
      "Animated scientists, helpers and patrol scanners bring the academy to life. Each adventure mission has its own original music arrangement, with sound effects, separate music and effects volumes, reduced decorative motion and optional fullscreen. The original 20-mission science dash remains available from the game menu, with lane switching, science questions, hazards, power-ups and boss encounters."
    ],
    "story": [
      "The Glitch Experiment has scrambled Nova Science Academy’s records. Join Professor Nova as a young investigator and rebuild the Element Archive by testing which observations support each repair. A restored room becomes a route to the next part of the academy.",
      "The journey grows from material properties and makers’ workshops into the waterworks, Element Registry, Particle Observatory and Reaction District. In the final laboratories, isotope records, chemical structures and quantities unlock the Element Core. Each learning path adds five missions and fifteen recorded investigations.",
      "The finale reconnects the academy through the evidence you have gathered. Completing all seven paths resolves the Element Core mystery and awards the story title Element Core Investigator. Restored missions and their notebook records remain available to revisit."
    ],
    "howToPlay": [
      "Select Play Game to open the game in a new tab. Begin or continue the adventure; the Missions map shows restored and locked rooms.",
      "Move through the laboratory, collect optional fragments and use Jump to pass patrol scanners. Scanner contact briefly slows movement; you can recover and continue.",
      "Approach an investigation station and use Inspect. Record a prediction, choose a labelled sample or process setting and run a test.",
      "Compare at least two different settings, then run a setting that meets the investigation’s goal. Use the diagrams, observation table and progressive hints to explain your evidence.",
      "Choose the supported explanation and Apply the discovery. Complete all three investigations, then reach and activate the archive relay to restore the mission and unlock the next.",
      "Use Menu for the Field notebook, mission replay, audio settings and reduced motion. Choose Play the original dash for the separate 20-mission action game."
    ],
    "desktop": [
      "Adventure: A/D or Left/Right moves; Space, W or Up jumps; E inspects a nearby station or uses the archive relay; P opens the menu.",
      "Use the pointer or keyboard to operate investigation buttons, selectors, reference cards and menus. Alt+Enter or an Enter Fullscreen control toggles fullscreen where supported.",
      "Original dash: Up/W and Down/S change lanes; 1, 2 and 3 select lanes directly; Space fires a lab burst and Shift uses an available shield."
    ],
    "controller": "Walk to the bench and press X to inspect it. Use the D-pad and A to make a prediction, run the test and choose Next setting for a comparison.",
    "mobile": [
      "Adventure: hold the on-screen left/right buttons to move, tap Jump and use Inspect near a station or relay. Movement and jump can be used together.",
      "Tap investigation choices and Run test, then scroll within the laboratory panel to review observations, explanations and Apply the discovery. Portrait and landscape layouts are supported.",
      "Use the in-game fullscreen control where the browser supports it. Original dash uses swipe lane changes and on-screen lab-burst and Shield controls."
    ],
    "systems": [
      {
        "title": "Seven chemistry learning paths",
        "body": "Grades 4–10 each add five adventure missions and fifteen investigations. The path progresses from materials and mixtures to atoms, bonding, reactions and introductory chemical quantities."
      },
      {
        "title": "Predict, compare, explain and apply",
        "body": "Predictions guide exploration. Distinct recorded trials, a tested working setting and a supported explanation are required to apply a discovery. Some briefs have more than one working choice; a larger amount or higher reading can overshoot a target."
      },
      {
        "title": "Diagrams and an element reference",
        "body": "Labelled diagrams show particles, structures, indicator readings, inventories and calculations. The first-twenty element guide is available in designated Element Registry and later reference activities and their replays; selecting cards does not award score."
      },
      {
        "title": "Saved evidence and replay",
        "body": "The Field notebook retains applied discoveries and comparison records. Active investigations save choices, trial history, hints and answer order when device storage is available. Replaying a mission retains permanent discoveries and does not award the same discovery or completion score again."
      },
      {
        "title": "Original science dash",
        "body": "The original action mode has 20 missions across laboratory safety, scientific method, physics, chemistry, biology, Earth science, space, robotics and data science. Animated academy characters, slimes, robots, drones and Core guardians join illustrated evidence and power-ups. Every lab has its own original music, with independent music and effects volumes under Audio. It keeps its own progression, badges and Glitch Experiment encounters."
      }
    ],
    "progression": [
      "The adventure contains 35 missions and 105 investigation records. Complete missions in order to unlock the next; each completed grade opens the following grade. Earlier restored rooms can be replayed from the mission map.",
      "Adventure scoring awards 100 points for each first applied discovery, 300 for each first mission restoration and 5 per newly collected fragment. Reference-card taps and repeated completion do not duplicate those awards. Platform score displays remain available on the game information page.",
      "Progress is saved on the current device when browser storage is available. The chemistry adventure and original dash keep separate saves. Clearing browser data or using a different device can remove or separate local progress; signing into the platform does not turn these local checkpoints into cloud saves."
    ],
    "tips": [
      "Read the goal and fair-comparison note before changing equipment. Keep track of what changes and what stays the same.",
      "A failed comparison is useful evidence. Record it, try another setting and return to a working setting before explaining the result.",
      "Check the named substance, entity and units. Ionic formula ratios, molecules, atoms, mass and moles describe different things.",
      "Use the reference guide where available and the Field notebook to review earlier discoveries. Open a hint when you need a starting point.",
      "In quantity investigations, use the stated molar masses and final solution volume. A higher dose, pH or concentration is not automatically a better answer.",
      "Take your time in the adventure. Use the original dash when you want the separate lane-based action challenge."
    ],
    "learning": [
      "The adventure covers selected CAPS chemistry topics, not a complete annual Natural Sciences or Physical Sciences course, a formal assessment or a substitute for supervised practical work. Virtual records use stated assumptions, schematic diagrams and supplied or rounded quantities.",
      "Grade 4: material states and properties, water changes, suitable materials and strengthened structures.",
      "Grade 5: metal properties, rust prevention, processing materials and choosing products for a purpose.",
      "Grade 6: mixtures, solutions, separation, dissolving comparisons and water-treatment evidence.",
      "Grade 7: material properties, separation methods, acids and bases, paired indicators and the first twenty elements.",
      "Grade 8: atoms, compounds and mixtures, particle behaviour, density, expansion, pressure and chemical change.",
      "Grade 9: formulae and balanced records, metal and non-metal oxides, corrosion, pH, neutralisation and restoration decisions.",
      "Grade 10: isotopes and ions, electron arrangements, bonding and structures, system boundaries, moles, molar mass, concentration and basic reaction quantities."
    ],
    "faqs": [
      {
        "q": "How many missions are there?",
        "a": "The chemistry adventure has 35 missions and 105 investigations across Grades 4–10. The original science dash adds 20 separate action missions. These are two game modes, with 55 missions in total."
      },
      {
        "q": "Is the adventure timed?",
        "a": "No. Investigations, hints and retries are untimed. Patrol scanners can slow movement, but you can recover and continue. The original dash keeps its separate action format."
      },
      {
        "q": "Can I start at any grade?",
        "a": "The adventure follows a continuous learning path. Complete each mission to unlock the next, and complete a grade to open the following grade. Restored missions remain available to replay."
      },
      {
        "q": "Does refreshing lose my investigation?",
        "a": "The adventure saves active choices, trials, hints and progress on this device when browser storage is available. Refreshing can resume an unfinished investigation. Device changes, private browsing restrictions or cleared browser data can affect local saves."
      },
      {
        "q": "Does this cover the whole school curriculum?",
        "a": "It covers selected CAPS chemistry topics for Grades 4–10. It supports learning and revision alongside teaching and textbooks; it does not cover the complete annual science syllabus or replace formal assessments and supervised practicals."
      },
      {
        "q": "Can I use it on a phone?",
        "a": "Yes. The adventure has touch movement, jump and inspection controls, scrollable investigation panels and portrait/landscape layouts. It fills its dedicated browser tab, with optional fullscreen where supported."
      },
      {
        "q": "Can I control music and sound effects separately?",
        "a": "Yes. Open Menu in the adventure or Audio in the original dash to adjust independent music and sound-effect volumes. Each of the 35 adventure missions has its own original music arrangement. The original dash adds 20 distinct lab arrangements. Browser audio starts after player interaction, and settings are saved on the device when storage is available."
      },
      {
        "q": "Can I still play the original science dash?",
        "a": "Yes. Choose Play the original dash from the game menu. Its 20 action missions, science questions, power-ups, badges, bosses and separate local progression remain available, with animated characters, illustrated equipment and music for every lab."
      },
      {
        "q": "Do replays or element cards give extra discovery points?",
        "a": "Replays retain permanent discoveries and notebook records. Repeating the same discovery or mission completion does not duplicate its points, and reference-card taps award no score."
      }
    ]
  },
  "sky-temple-3d-rise-of-the-relic-master": {
    "opening": {
      "objective": "From the arrival island in Sky Garden, head for the Dawn Relic near the first bridge.",
      "tip": "Line up with the bridge before moving out. Once you reach the relic, check that it appears in your counter before exploring farther.",
      "save": "Continue in the same browser to return to your checkpoint with the Dawn Relic and its points still recorded."
    },
    "category": "Adventure",
    "summary": "Explore four 3D worlds, collect five relics in each and defeat their Guardians using jumps, gliding and relic blasts, with world music and saved checkpoints.",
    "overview": [
      "Sky Temple 3D: Rise of the Relic Master is a browser adventure across floating islands, crystal caverns, stormy citadels and a sunlit sanctuary. Recover ancient relics and face a Guardian in each world. For a second route, take the arch to the left of each arrival island. Cross the light-lined bridges to the Wind Harp, Echo Choir, Storm Conductor and Sun Dial. Jump through the raised rings, blast the resonators or stand on the charging seals as instructed. The world chooser records each of the twelve seals on this device.",
      "Select Play Game to open the campaign in a new tab with the whole window available. Each world includes exploration music, Guardian music, sound effects and saved checkpoints."
    ],
    "story": [
      "The journey leads through Sky Garden, Crystal Caverns, Storm Citadel and Solar Sanctuary. Each environment introduces new platforming and combat situations on the way to the Relic Master.",
      "Named guardians help distinguish the stages: Garden Sentinel, Crystal Warden, Thunder Golem and Relic Master. Relics and world exploration connect the fights into a larger fantasy quest."
    ],
    "howToPlay": [
      "Select Play Game, then start or continue your adventure from the world chooser.",
      "Move across islands and bridges, jumping over gaps and holding Glide to extend your descent.",
      "Use relic blasts to defeat drones and respond to Guardian attacks.",
      "Find five relics in each world and defeat its Guardian.",
      "Use the portals to travel through Sky Garden, Crystal Caverns and Storm Citadel, then complete the final challenge in Solar Sanctuary."
    ],
    "desktop": [
      "WASD or arrow keys move. Space jumps, Shift glides and E fires a relic blast.",
      "Drag on the game canvas to turn the camera. Use the pause menu for resume, fullscreen and separate music/effects volume controls."
    ],
    "controller": "Line up the landing with the right stick or LB and RB. Press A to jump, then hold X to glide. Y faces the camera forward and B fires a Relic Blast.",
    "mobile": [
      "Drag the movement pad, use Jump and Blast, and hold Glide.",
      "Drag the game canvas to turn the camera. Portrait and landscape play are supported."
    ],
    "systems": [
      {
        "title": "Four fantasy worlds",
        "body": "Sky Garden, Crystal Caverns, Storm Citadel and Solar Sanctuary each have distinct routes, hazards and a Guardian."
      },
      {
        "title": "Movement and combat",
        "body": "Jump, glide and aim relic blasts while responding to drones, projectiles and Guardian warnings."
      },
      {
        "title": "World music and checkpoints",
        "body": "Exploration and Guardian themes change with each encounter. Checkpoints, audio preferences and progress are saved on the device."
      }
    ],
    "progression": [
      "Recover the five relics in each world, defeat Garden Sentinel, Crystal Warden and Thunder Golem, and face the Relic Master in Solar Sanctuary.",
      "Progress and campaign scores stay on this device. Use the same browser profile to continue a saved adventure."
    ],
    "tips": [
      "At the first bridge, turn until the far end is in the middle of the screen. Walk across and check the Dawn Relic counter before trying a longer jump.",
      "For the Wind Harp route, return to the Sky Garden arrival island and take the arch on the left. Check the world chooser for seals after the challenge.",
      "Watch Guardian warnings and move clear before an attack lands.",
      "When gliding to a narrow island, aim for the centre of the landing. Glide slows your fall, so allow room to travel forward."
    ],
    "faqs": [
      {
        "q": "Does a seal count towards my five relics?",
        "a": "Seals and relics have separate records. The world chooser tracks twelve seals across the side routes. For the main route, collect five relics in each world and defeat its Guardian."
      },
      {
        "q": "Can the character fly?",
        "a": "Hold Glide to slow your descent and extend jumps. The campaign uses jumping and gliding rather than an unlockable flight power."
      },
      {
        "q": "What does my browser need?",
        "a": "A browser with working WebGL graphics. If 3D graphics cannot start, enable hardware acceleration or try another supported browser."
      },
      {
        "q": "Will my progress be saved?",
        "a": "Checkpoints, collected relics, scores and audio preferences are saved on the device when browser storage is available."
      }
    ]
  },
  "space-dodger": {
    "opening": {
      "objective": "Fly the Sunskipper through Launch Corridor. Collect eight cores and destroy four enemy ships for the earliest exit at 45 seconds.",
      "tip": "Tap Boost near a core to pull it in. Every third core collected under boost restores up to 15 shield points. Watch for pairs crossing your path.",
      "save": "Pause to bank your flight. Continue Playing restores mission progress in this browser, with two seconds of protection as hazards regroup. Clear a sector to unlock the next one."
    },
    "category": "Adventure",
    "summary": "Command the Sunskipper across 18 sectors. Read alien flight patterns, rescue stranded crews and escort the Dawn Ark home.",
    "overview": [
      "In Earth Orbit the score can climb while the target counter stays still. In the 3D view, blasting an asteroid earns 45 points and clears space to steer. Destroying an enemy ship advances the target counter. Check which one you need before you turn away from a core."
    ],
    "story": [
      "The Sunskipper starts in Earth Orbit with room to practise lining up a shot. Later the same manoeuvre has a different purpose. In Relay Breaker you aim at stationary relay cores. In Ark of the Dawn you intercept raiders before they reach the ship you are escorting."
    ],
    "howToPlay": [
      "The large segmented arches mark your route. You can fly through them freely. Watch the centre lane for incoming rocks and plasma gates. In 3D, the cyan brackets show where your ship is lined up.",
      "Line up behind an incoming drone and fire down its lane. Once the target counter moves, look for a core in the next clear lane.",
      "Check Tractor before boosting. At 2/3, a core collected during Boost triggers a shield top-up."
    ],
    "desktop": [
      "Use WASD or arrow keys to fly.",
      "Use Space or hold the mouse to shoot, Shift to boost, E for plasma, P/Escape to pause and M to mute."
    ],
    "controller": "Steer with the left stick and hold A to fire. Hold X to boost through a clear gap or press B for a plasma burst when the path closes.",
    "mobile": [
      "Drag to fly or use the on-screen thrusters. FIRE shoots, BOOST accelerates and PLASMA releases a stored charge. Automatic fire is available in the flight settings."
    ],
    "systems": [
      {
        "title": "Three-dimensional flight",
        "body": "The chase camera banks with the Sunskipper. Boost widens the view as you pass orbital arches and the outer asteroid belt. For a steadier view, select Reduced camera effects in Flight and audio settings."
      },
      {
        "title": "Enemy spacecraft and bosses",
        "body": "The original GLB spacecraft have distinct silhouettes. Use them to predict the next turn. Orchids weave across the lane and Crescents cross in pairs. Leave room to turn when they arrive."
      },
      {
        "title": "Tractor and shield",
        "body": "Every third boosted pickup restores 15 shield points up to 100. With 93 shield you gain seven. With 70 you gain all 15. A normal pickup still counts towards the sector goal."
      }
    ],
    "progression": [
      "Launch Corridor checks for eight cores and four defeated ships from 45 seconds onward. At 65 seconds the requirement falls to six cores and three ships. The countdown reaching zero does not end the flight. Keep collecting or firing until both counters qualify.",
      "Clear a sector to unlock the next of eighteen routes. You can replay for medals and personal records on this device. Pause before leaving an unfinished flight. Use Continue Playing in the same browser to return with two seconds of protection while hazards regroup."
    ],
    "tips": [
      "If you have eight cores but only two targets, stay in a clear firing lane. Another core will not cover the missing ships.",
      "When a pair of Crescents crosses your path, aim where the second ship will cross. Leave room to bank away before boosting.",
      "If banking makes the aiming brackets hard to follow, open Flight and audio settings and select Reduced camera effects."
    ],
    "faqs": [
      {
        "q": "Why did I clear the sector with fewer than eight cores?",
        "a": "The opening sector has a second way through. Six cores and three targets qualify once the timer reaches zero. Boss sectors still require the boss to fall."
      },
      {
        "q": "Can I concentrate on steering?",
        "a": "Turn on automatic fire in flight settings. Guide the ship behind an enemy so the shots cross its path, then steer towards a core when the lane clears."
      }
    ]
  },
  "space-pilot-platformer": {
    "opening": {
      "objective": "On Asterion, reach the first ORBIT link and restore it. There are three links to bring online before facing Meteor Driller.",
      "tip": "Stand beside the device and hold Fire or the E key until the interaction ring fills. A quick shot alone leaves the link offline.",
      "save": "Use Continue in My Arcade to reopen your checkpoint with restored links and collected cores. Press Resume when ready. Reaching the mission exit unlocks The Silent Shipyard."
    },
    "category": "Adventure",
    "summary": "Join Pilot Nova across 30 Starfall Rift missions in six worlds, rescue the expedition, restore the portal network and face the NOVA-X Commander, with saved checkpoints, original level music and the separate eight-mission route.",
    "overview": [
      "Space Pilot Platformer: The Starfall Rift is a 2D space adventure with 30 campaign missions across six worlds. Play as Nova, cross asteroid paths and alien landscapes, battle laser-firing sentries, rescue stranded allies and restore the gates leading home. Every mission has its own setting, briefing, objectives and original music arrangement.",
      "Five missions form each chapter. Repair ORBIT on Asterion, find Mira in the Vulcanis foundries, explore Luminara’s crystal ruins, thaw Cryon’s orbital station, help the pathfinders of Verdantis and enter the NOVA-X Rift Citadel. Each world ends with its own boss; the final mission continues into a staged Wayfarer escape after the Commander falls.",
      "The original eight missions remain available as a separate route, from Crash Landing to Final Gate, with a boss in every mission. Its progress is kept separately from the six story chapters."
    ],
    "story": [
      "Pilot Nova is escorting a research expedition through the Starfall Gate when a distress signal interrupts the journey.",
      "Something enormous moves inside the portal.",
      "The gate fractures. Nova’s ship, the Wayfarer, is thrown into an asteroid field, scattering the expedition across several planets and unstable dimensions. Nova survives, but the ship is crippled. Its navigation AI, ORBIT, can recover only fragments of the crew’s last transmissions.",
      "One message comes through clearly:",
      "“Nova… the gates aren’t collapsing. Someone is moving them.”",
      "Nova discovers that the NOVA-X Commander is extracting star cores from inhabited worlds to power a colossal Rift Engine. Each stolen core destabilises another planet. The shattered portal network has become a trap for stranded crews and entire colonies.",
      "Your initial goal is personal: repair the Wayfarer and find your missing engineer, Mira. Rescued survivors gradually become your crew, restoring the ship’s workshop, navigation room and defence systems. Alien communities reveal hidden routes and help you understand the gates.",
      "The final journey takes you inside the Rift Engine, where fragments of every world collide. Defeating the Commander opens the way to a final escape: rescue the expedition, stabilise the network and guide the Wayfarer home."
    ],
    "howToPlay": [
      "Select Play Game to open the adventure in a dedicated tab. Begin Asterion or continue a checkpoint saved on this browser. Later missions and chapters unlock through completion.",
      "Read ORBIT’s briefing, then launch the mission. Move, double jump and shield dash between stable platforms; optional upper routes offer spare cores and firing positions.",
      "Collect the mission’s required star cores. Hold Fire beside a marked device, shelter or rescue capsule until its interaction ring fills; E also interacts on a keyboard.",
      "Follow each mission’s order and timing rules. Clear nearby sentries before releasing guarded survivors, wait for blue machinery indicators and carry seeds or relay fuses to their matching numbered stations.",
      "In a chapter finale, complete the required devices and watch the boss’s attack warnings or exposed core. The NOVA-X Commander also requires three gate seals and the Wayfarer beacon after the fight.",
      "Enter the open portal after meeting every requirement. Finish all five missions in a world, then use Continue on the chapter report to enter the next world."
    ],
    "desktop": [
      "A/D or Left/Right arrows move. Space, W or Up arrow jumps; press again in the air for a double jump.",
      "Hold J to fire lasers. Hold J or E beside mission markers to interact. K or Shift activates a shield dash when its cooldown is ready.",
      "P or Escape pauses play. Use Menu to resume, return to a checkpoint, restart a mission, reread its briefing or adjust settings. Alt+Enter toggles fullscreen where supported."
    ],
    "controller": "Use X to fire on the way to the ORBIT link. Stand beside the link and hold X until the ring fills. B triggers a shield dash.",
    "mobile": [
      "Hold the on-screen arrows to move while pressing Jump, Fire or Dash with another finger. Tap Jump again in the air for a double jump; hold Fire beside mission markers to interact.",
      "Portrait and landscape layouts fit the available viewport. Menu offers larger touch buttons, swapped movement/action sides, optional aim assistance and reduced camera effects.",
      "Use the fullscreen control where the browser supports it. The game pauses when its tab loses focus; select Resume to continue."
    ],
    "systems": [
      {
        "title": "Six worlds, thirty missions",
        "body": "Asterion (1–5) restores the Wayfarer’s emergency systems. Vulcanis (6–10) brings pirate foundries and Mira’s rescue. Luminara (11–15) introduces crystal archives and phase routes. Cryon (16–20) adds icy momentum and thermal machinery. Verdantis (21–25) brings living roots and seed cargo. NOVA-X (26–30) closes the story with convoy evacuation, reactor relays and the Rift Engine."
      },
      {
        "title": "Animated worlds and laser combat",
        "body": "Nova, drone sentries, crawlers, turrets and the six campaign bosses animate during movement and attacks. Platform heights, moving lifts, optional phase ledges and telegraphed hazards create opportunities to change position instead of trading hits."
      },
      {
        "title": "Mission interactions",
        "body": "Devices respond to a sustained nearby hold rather than automatic collection. Some systems require earlier controls, cleared guards or a safe blue interval. Seed and fuse cargo, rescued allies and secured controls are reconstructed from saved mission progress."
      },
      {
        "title": "Six chapter finales",
        "body": "Face the Asteroid Warden, Rogue Captain, Prism Guardian, Frost Mothership, Brood Titan and NOVA-X Commander. Later bosses protect themselves until their support systems are disabled; cooling or post-volley windows reveal when to attack."
      },
      {
        "title": "Music, effects and accessibility",
        "body": "All 30 campaign missions have original music arrangements, alongside laser, jump, collection, impact and machinery effects. Music and effects volumes are independently adjustable. Aim assistance, reduced motion, larger touch buttons and swapped controls can be changed in Menu."
      }
    ],
    "progression": [
      "Complete five missions in each chapter to unlock the next world. Earlier unlocked missions can be replayed from that chapter’s Mission route. Each chapter stores its own score, settings and checkpoint; beginning a new expedition replaces that chapter’s run while retaining its best score and settings.",
      "Progress saves on this device when browser storage is available. Checkpoints retain collected cores, pickups, defeated enemies, boss damage and completed objectives. Refresh returns Nova to a stable checkpoint; it does not erase completed mission tasks. The original route uses its own save.",
      "Collect cores, secure objectives, defeat sentries and finish missions to earn points. Each mission begins with restored health; remaining lives carry through the chapter. Losing all three lives ends the attempt. Restarting a mission costs 300 points; voluntarily returning to a checkpoint costs 100 points, with scores clamped at zero.",
      "In The Last Gate, cut the three Aegis feeds, defeat the Commander during exposed core windows, seal the three gate controls and activate the Wayfarer beacon. The home portal opens only after the escape objectives, core quota and boss requirement are complete."
    ],
    "tips": [
      "Land on a stable lower platform before working on a device. Upper ledges and lifts are optional routes with spare cores.",
      "Read the mission hint when an interaction stops: it identifies missing cargo, nearby guards, the earlier control or the safe timing window.",
      "Use short jumps and changes of height to avoid laser volleys. Aim assistance helps with enemies ahead, but positioning still matters.",
      "On Cryon, release movement early to account for icy momentum. Watch amber warnings before entering hazardous cycles or disappearing ledges.",
      "During the Commander fight, the Aegis feeds and blue core windows matter more than firing constantly. After victory, finish the seals and beacon before heading for the home portal."
    ],
    "faqs": [
      {
        "q": "How many missions and worlds are included?",
        "a": "The Starfall Rift campaign has 30 missions across six worlds, with five missions and one finale boss in each. The original eight-mission route is also available separately, giving 38 playable missions across the two routes."
      },
      {
        "q": "What is the story about?",
        "a": "Pilot Nova searches for the scattered research expedition after the Starfall Gate fractures. With ORBIT, Mira and rescued allies, Nova follows the stolen star cores to the NOVA-X Commander’s Rift Engine and guides the Wayfarer home."
      },
      {
        "q": "How do I unlock the next world?",
        "a": "Complete all five missions in the current world on the same browser, then choose Continue on its chapter report. The next world also appears on the mission screen. Browser storage must be available to carry completion between chapters."
      },
      {
        "q": "Does the game save my progress?",
        "a": "Yes, when browser storage is available. Each chapter saves checkpoints, mission completion, scores and settings locally. Clearing site data, private-browsing restrictions or changing devices can remove access to those local saves; signing in does not make them cloud saves."
      },
      {
        "q": "How do I repair machinery or rescue allies?",
        "a": "Stand near the marked objective and hold Fire until its ring fills. E also interacts on a keyboard. Read the HUD if the action is blocked: you may need an earlier control, a matching seed or fuse, cleared guards or a blue timing interval."
      },
      {
        "q": "Can I play on a phone or in fullscreen?",
        "a": "Yes. Portrait and landscape layouts include simultaneous touch controls, adjustable button sizes and swapped sides. Fullscreen is available where the browser supports it; the dedicated game tab also uses the available viewport."
      },
      {
        "q": "Can I change the music or aiming settings?",
        "a": "Menu has separate music and effects volumes, optional aim assistance and reduced motion. New chapters inherit settings from the previous chapter before keeping their own saved preferences."
      },
      {
        "q": "Is this a 3D game?",
        "a": "The Starfall Rift is a 2D side-scrolling platform adventure with animated characters and layered space environments."
      },
      {
        "q": "Is the original game still available?",
        "a": "Yes. Choose Play the original eight missions from a chapter’s mission screen. Its progress is separate from the 30-mission story campaign."
      }
    ]
  },
  "stack-tower": {
    "opening": {
      "objective": "Build ten floors above Harbour Heights to reach Cloud Gardens.",
      "tip": "Match the two gold pointers. They turn mint when the moving floor is close enough for a perfect drop.",
      "save": "A new visit starts a fresh tower. This browser keeps your best height, perfect streak medals, unlocked styles and completed challenges when storage is available."
    },
    "category": "Puzzle",
    "summary": "Build through three skylines, take on daily and timed construction challenges, and unlock tower styles.",
    "overview": [
      "Build a glass tower above the harbour. Each overhang breaks away, leaving a smaller roof for the next floor. After a miss, compare the gold block with the teal roof and practise the same drop without changing your score.",
      "Perfect placements build combos and charge Focus Mode. Complete stage contracts, earn repairs and take on construction challenges to unlock new block and tower styles."
    ],
    "story": [
      "Your ambitious construction project begins at Harbour Heights. Keep building through the Cloud Gardens and onward to the Aurora Summit, with a new precision contract at every stage.",
      "The skyline changes as your tower rises, and the challenge continues beyond the summit for players chasing a higher score."
    ],
    "howToPlay": [
      "Start a round and tap, click or press Space when the moving block lines up with the top of the tower.",
      "Perfect placements build combos and automatically charge Focus Mode. Misaligned blocks lose the overhanging portion.",
      "Land three perfect drops within a stage to earn its contract bonus. Stages change every ten floors.",
      "Earn a repair after four perfect drops in a stage, then press Repair to widen a narrow tower. You can hold up to two repairs.",
      "Choose a daily challenge or timed objective from the start screen. Complete both the floor and perfect-drop targets to win.",
      "Continue building for as long as you can. The round ends if a block misses or the tower becomes too narrow."
    ],
    "desktop": ["Press Space, Enter or Down Arrow to drop; P pauses and R restarts. Use the on-screen controls to repair or submit a score."],
    "controller": "Hold X for the timing guide. When the two pointers line up, press A once to place the block. Release before the next floor arrives.",
    "mobile": ["Tap the game area or Drop button to place a block. Use Repair when it is available.", "Open the game in its dedicated tab and use Enter Fullscreen when your browser supports it."],
    "systems": [
      {"title":"Perfect combos and Focus Mode","body":"Accurate placements build a combo and automatically activate a short period of slower movement when Focus is full."},
      {"title":"Perfect streak medals","body":"Land 3 perfect drops in a row for Bronze, 6 for Silver, 10 for Gold and 20 for Skyline. A trimmed floor breaks the streak. Your longest streak counts across attempts, even if you miss the next floor."},
      {"title":"Stage contracts","body":"Land three perfect drops within a ten-floor stage for a 400-point bonus."},
      {"title":"Earned repairs","body":"Four perfect drops in a stage earn a repair. Use it to widen the top of the tower, up to the permitted width."},
      {"title":"Daily and timed challenges","body":"Express Foundation gives you 45 seconds to build eight floors and land two perfect drops. City Builder and Precision Architect give you 90 seconds. Daily objectives change at midnight UTC."},
      {"title":"Unlockable tower styles","body":"Reach height milestones and complete challenges to unlock new colour styles for your blocks and tower."}
    ],
    "progression": ["The endless challenge travels through Harbour Heights, Cloud Gardens and Aurora Summit at heights 0, 10 and 20. New contracts continue after the summit.", "Your best height, unlocked styles and challenge achievements are stored in the browser when local storage is available."],
    "tips": [
      "Try three perfect drops with a trimmed floor in between. They still count towards the stage contract, but the trim resets your medal streak.",
      "A fourth perfect drop in the same stage earns a repair. Use it on a narrow roof before the next block arrives.",
      "After a miss, compare the gold block with the teal roof. Practise the same drop and change only your release time."
    ],
    "faqs": [
      {"q":"How many environments are there?","a":"There are three: Harbour Heights, Cloud Gardens and Aurora Summit. The endless tower continues beyond the summit."},
      {"q":"How do repairs work?","a":"Earn a repair for every four perfect placements in a stage, up to two held at once. Press Repair to widen a narrow tower; a repair is not consumed when the tower is already at its maximum width."},
      {"q":"Can I play on mobile?","a":"Yes. Tap the game area or use the Drop button; the controls adapt to portrait and landscape screens."},
      {"q":"Can I turn off music or effects?","a":"Yes. Music and effects have separate on-screen controls."},
      {"q":"What is saved?","a":"Each new best height is saved as you place the floor. At floor 10 you earn the Sunset construction style. Pause to keep playing the same tower in the open tab. Closing the game starts the next tower at the harbour, with your best height, selected style and challenge achievements kept in this browser when local storage is available."}
    ]
  },
  "swipe-racer": {
    "opening": {
      "objective": "Pick Harbour Duel to race Kai through Breakwater and Crane Row, or choose Frostline Pass to chase Mara up the mountain.",
      "tip": "Drive between the two gold posts to earn Boost. On Frostline, coast over clean ice before spending the charge on a clear stretch.",
      "save": "Each course keeps your fastest finish, best sector times and medals in this browser. Reopen to start a fresh race. You can set a personal best even when your rival wins."
    },
    "category": "Racing",
    "summary": "Race Kai through Harbour Duel or chase Mara up Frostline Pass. Steer through gold gates, coast across ice to earn Boost, and beat your best time on each course.",
    "overview": [
      "Your yellow coupe starts alongside a rival. Both cars accelerate automatically. Read the gap in metres and look one lane beyond the next gate before you commit to an overtake.",
      "Both courses are open from the start. Harbour Duel runs for 1,440 metres through Breakwater and Crane Row. Frostline Pass climbs 1,590 metres from Pine Hollow to Summit Lodge."
    ],
    "story": [
      "Kai brings a red coupe to the harbour and challenges you to reach the ferry terminal first.",
      "Mara takes the purple car into the switchbacks. The blue strips on her road change where it pays to accelerate."
    ],
    "howToPlay": [
      "Choose your course and press Race Kai or Race Mara. After the countdown, swipe or use the arrow keys to pick a lane.",
      "Drive between the two gold posts to gain one Boost charge. You start with one and can hold three.",
      "Spend Boost on a clear stretch. A traffic hit slows the car and ends an active boost.",
      "Watch for your split at each overhead sign. At the finish, compare all three sectors with your previous bests. Try the suggested sector again or switch courses."
    ],
    "desktop": [
      "Press the left or right arrow to change lanes and Space to boost. You can also drag across the road.",
      "Press P or Escape to pause. Choose Resume to continue the same race."
    ],
    "controller": "Return the stick to centre after each lane change. Press A or X to boost. On Frostline Pass, Y tells you about the next gate or ice strip.",
    "mobile": [
      "Swipe across the road or tap the left and right buttons to change lanes. Tap Boost when you have a charge.",
      "Use the pause button to stop mid-race. The pause menu also lets you restart."
    ],
    "systems": [
      {
        "title": "Harbour Duel",
        "body": "The first gold gate is in the middle lane. A traffic car sits just beyond it. Take the charge, steer clear, then boost past Kai."
      },
      {
        "title": "Frostline Pass",
        "body": "Hold your lane and coast from the beginning of a blue ice strip to its end to earn a charge. Boosting on the ice causes a skid. There are six strips on the climb."
      },
      {
        "title": "Race results",
        "body": "Pace relative to your rival sets your base score. Each gold gate and clean ice strip adds 20 points. Winning adds 100."
      }
    ],
    "progression": [
      "Earn three medals per course across as many races as you like. Beat the rival, finish without a traffic hit or skid, and collect all eight harbour gates or coast across all six mountain ice strips in one race.",
      "Reopening the game brings back the last course you selected. A new race starts at the grid."
    ],
    "tips": [
      "On the harbour road, check for traffic behind the gate posts before spending your charge.",
      "On Frostline Pass, wait for the clean-ice message before pressing Boost. If a boost is still running as you enter the next strip, change to a dry lane."
    ],
    "faqs": [
      {
        "q": "Do I have to win at the harbour to race in the snow?",
        "a": "Both courses are available immediately. Select Frostline Pass on the opening screen, or switch after any finish."
      },
      {
        "q": "Why did my car skid on the blue strip?",
        "a": "Boost was active on the ice. Coast across the full strip in its lane to collect a charge, then accelerate on dry road."
      },
      {
        "q": "How do I keep my personal best?",
        "a": "Finish a race and return using the same browser profile. With local storage available, each course keeps its fastest complete run, three individual sector bests and earned medals. Sector bests can come from different runs."
      }
    ]
  },
  "word-dash": {
    "opening": {
      "objective": "Launch Letter Salvage and clear six targets in the opening sector, including its beacon word.",
      "tip": "Type or tap the first letter to lock onto a word comet, then finish its letters in order before it reaches your shield.",
      "save": "Continue flight restores your sector, salvaged target count, score and shield. Incoming targets are dealt afresh, so an unfinished spelling starts over. Reopen My literacy pathway in Word Dash to resume a lesson or reprint a certificate on this browser."
    },
    "category": "Word & Trivia",
    "summary": "Shoot loose letters and spell drifting word comets to power four orbital beacons. Each correct key fires a bolt. Salvage checkpoints let you return to the same sector.",
    "overview": [
      "For untimed practice, choose My literacy pathway before launching or pause a flight to find it. Pick the word that fits the sentence, then spell it from memory using the letter tiles or a keyboard. Each correct answer saves. Five words earn a sector badge and printable certificate. Collect all four badges for the Word Navigator certificate. Open your word collection to practise again or try a writing prompt with a family member or teacher.",
      "Your salvage ship guards a dashed shield line. Small amber targets carry one letter; larger comets carry words. Pick the target nearest the line or commit to a longer word for more points."
    ],
    "story": [
      "Four silent relays mark the route from Amber Relay through Tideglass Belt and Violet Drift to Last Light. Spelling each sector’s final beacon word brings it back online."
    ],
    "howToPlay": [
      "Launch a flight. Type a target’s first letter or tap that letter on the game keyboard. A loose letter breaks in one shot.",
      "For a word, keep typing the remaining letters in order. Each correct key fires immediately. Finish the word before it reaches your shield.",
      "Watch Salvaged for your sector goal. Finish the beacon word, then select Next sector for a fresh shield."
    ],
    "desktop": [
      "Use A–Z to aim and fire. A wrong key leaves your spelling intact. Backspace releases the lock and resets that word.",
      "Escape pauses or resumes. Sound off/on is available above the flight deck."
    ],
    "mobile": [
      "Tap the built-in QWERTY keys to shoot. You can also tap a loose letter to clear it directly or tap a word to select it before spelling.",
      "Tap ⌫ to drop a lock, or Pause to hold the field. The game keypad works without opening the phone’s system keyboard."
    ],
    "systems": [
      {
        "title": "Shield line",
        "body": "An escaped target costs one shield point. Three escapes end the sector attempt."
      },
      {
        "title": "Salvage score",
        "body": "Each recovered letter is worth 10 points in a completed target. A completed beacon adds a further 100. Partial words earn no points."
      }
    ],
    "progression": [
      "The four sectors require 6, 8, 10 and 12 targets including their beacons. Incoming targets get faster. Retry sector restarts that sector with three shield points and the score you had on arrival."
    ],
    "tips": [
      "Watch the lowest target first. Loose letters take one shot; start long words while there is still room.",
      "After a mistyped key, read the next letter under Lock. You can keep firing without retyping your correct letters.",
      "Try this on the on-screen keyboard. After the first correct letter of a word, tap a different letter from the one shown under Lock. Notice which letters stay lit, then finish the word without starting over."
    ],
    "learning": [
      "Practise letter recognition and spelling under time pressure. Watch for a short definition when you salvage a word."
    ],
    "faqs": [
      {
        "q": "Where does Continue flight take me?",
        "a": "In the same browser, it restores your sector, recovered target count, score and shield after the last completed target or shield hit. Incoming targets are dealt again; unfinished spellings start over. Pause and Resume keep the targets exactly where they are while the tab is open."
      },
      {
        "q": "What happened to my previous Word Dash best?",
        "a": "If this browser has a best from the original typing game, the flight menu lists it separately as Classic best."
      }
    ]
  }
};

export function getGameEditorial(slug: string): GameEditorial | undefined {
  return GAME_EDITORIALS[slug];
}
