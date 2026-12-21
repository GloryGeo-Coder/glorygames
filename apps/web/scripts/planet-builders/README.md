# Planet Builders · First Light

Build from `apps/web`. The art scripts use Blender's bundled Python and NumPy. The package step uses standard Python 3. Pass an existing output directory and keep review files outside the public tree.

```powershell
blender -b --factory-startup --python-exit-code 1 --python scripts/planet-builders/biome.py
blender -b --factory-startup --python-exit-code 1 --python scripts/planet-builders/build.py -- "$env:SHOTS/First-Light.blend"
python scripts/planet-builders/package.py "$env:SHOTS"
node scripts/test-planet-first-light.cjs
```

Set `SHOTS` to an absolute review directory, `CHROME_BIN` to a Chromium executable and `PLAYWRIGHT_PATH` to a Playwright package. Set `LAND=1` for 844×390 or both `LAND=1` and `SMALL=1` for 320×568. The default checks desktop and portrait touch. To test the separate assets, set `PLANET_URL` to a local server's game index.

## Art and gameplay

The Blender scripts export the meshes at their local pivots, then arrange the editable diorama. The packed textures are the sky panorama and a seamless terrain detail map. The game uses the shared Babylon.js runtime. It expands the gzip-compressed GLB in `valley.bin`, adds materials, lighting, water, shadows, hoses and animates the parts. The Blender solid viewport shows the models with their vertex colours. Use the game for final lighting and animation.

Drag to orbit, pinch or scroll to zoom. Use markers or the mission buttons to choose a mineral or site. The question mark above Pip opens the current hint. Pause includes controller setup. Site previews remain provisional until confirmed. A 30° sun elevation makes a 60° panel tilt optimal in the simplified fixed-azimuth model. The array peaks at 84 W and the pump needs 80 W.

The mission saves completed steps to `wga_planet_builders_first_light_v1` in this browser. Reopen the same file at the same path for offline progress. Hosted and offline saves are independent. This prototype has no account, currency, tracking, advertising or network service dependency.

## Expanding Helios Valley

After the first crop grows, use Expand or the district buttons. Recover three kits per district. Wind Ridge and South Basin share their six plots, kits and spare power. A turbine adds 12 W, a four-person habitat uses 4 W, and a relay uses 8 W. To bring the settlement online, fill the six plots and include at least one habitat and one relay. Replacing a building reuses its kit and must leave a nonnegative power balance. Previewing or cancelling does not change the saved buildings.

The valley map pans with a drag or the arrow keys. Select a district to travel. The moon button changes the lighting for viewing purposes. Switching to twilight leaves the mission's fixed solar calculation intact.

The expanded save adds `zone`, `salvage`, `lots` and `dusk`. The browser test removes those keys from a finished garden and checks the migration, builds in both districts, rejects an underpowered replacement, and reopens the resulting settlement.

## Mission 1.2 · Night Shift

Bring all six buildings online, including a turbine, a habitat and a relay. Choose **Night Shift** from Landing, either district or the map. Pick Wind Ridge for an early gust or South Basin for a late one. The two sites have independent records. Each uses a test circuit powered by one turbine, so extra buildings stay intact and cannot bypass the puzzle.

The battery begins full at 16 Wh. In every one-hour turn the wind contributes the amount shown, the habitat uses 4 Wh and sending a packet costs an additional 8 Wh. The relay must cool for one turn before sending again. Only the energy left after these loads is capped at 16 Wh. Keep the habitat warm through all four turns and send two packets. Use **Undo** to correct an order, **Sites** to change forecasts or **Exit** to return to construction. A completed site keeps its tower.

The original storage key and standalone filename are unchanged. Night Shift stores only the selected site, whether the mission is active and one short order log per site. The simulation replays those orders to derive charge, completed transmissions and rewards. Invalid night orders reset only the night challenge. Switching the simulated time of day does not overwrite the player's lighting preference.

Run `node --test scripts/test-planet-night.cjs` for both sets of 16 schedules and save validation. The normal browser test now continues through both sites. Set `NIGHT_ONLY=1` to begin from a pre-mission settlement fixture in a fresh test context and test the upgrade directly.

## Mission 1.3 · Waterworks

Complete either Night Shift forecast to open the pier. Both forecasts remain available. The intake branches from your existing pump. Fit the sediment screen before the membrane, install two 14 L tanks and turn the numbered pipe sections to connect the purifier to the tanks. The overhead view shows physical port alignment. Each fitted section also has a check mark in the controls. Prime the system with 4 L.

The starting crew equals four people per habitat when the mission opens. The manifest stays fixed during construction visits. Two new crew join each shift after the first. Each person draws one game litre per shift. The Eco batch supplies the starting crew count plus 2 L. Boost supplies that count plus 14 L, costs one of two boost charges and needs a cooling shift. Deliveries draw from current production before storage. The fourth shift runs on stored water alone. Keep at least 4 L after the fifth shift. Undo reverses a single order and Rewind shifts resets the schedule while keeping all construction.

The `water` save holds the starting crew, stage, pipe positions, orders and active flag. Water levels and completion are recalculated on load. An invalid water record cannot overwrite the earlier settlement. Close and reopen the same file in the same browser profile to continue.

Run `node --test scripts/test-planet-night.cjs scripts/test-planet-water.cjs` to check the schedules, crew sizes, pipe orientations and save validation. For a fresh campaign use the original browser test command with all shortcut flags unset. For a focused Waterworks upgrade test set `WATER_ONLY=1` to seed an old settlement with one night completed. The test uses a fresh browser context and closes and reopens the game tab at three checkpoints. The default and LAND / SMALL viewports remain available.

## Mission 1.4 · Homecoming

Complete Waterworks, choose **Homecoming** and build a floating spaceport south of the pier. A courier brings the valley's first starseed. Its six-turn approach uses a guidance circuit with 8 Wh from the night battery and 4 L from the final water reserve. The pier retains its historical end-of-shift totals. The 3D tank levels outside Waterworks reflect the 4 L allocation once the approach begins.

Wind and steering add together. An arrow moves the ship one lane and a dot means calm. Left and Right each cost 4 Wh. Coast adds 4 Wh up to 12 Wh. Stay within two lanes of the middle and cross the centre on turns three and six. Each successful gate automatically uses 2 L of coolant. Undo reverses one command, including its coolant and battery effects. Retry flight keeps the port. After the second gate, touch down and plant the starseed. The tree and ship remain in the valley.

The existing save adds `flight` with an active flag, construction stage and up to six commands. On load, replay derives the lane, power, coolant, gate results and flight clearance. A malformed flight falls back to port planning without affecting earlier missions. An existing 1.3 save needs no conversion.

Run `node --test scripts/test-planet-night.cjs scripts/test-planet-water.cjs scripts/test-planet-homecoming.cjs` for deterministic checks. The Playwright campaign now closes and reopens at the first gate, landing clearance and chapter completion. Set `FLIGHT_ONLY=1` to start from a completed 1.3 save with one night cleared. Leave the three shortcut flags unset for a complete campaign.

## Chapter 2 · Living Shores

### Mission 2.1 · First Bloom

Plant the starseed at the end of Homecoming to unlock **First Bloom**. Build three terraces on the basalt shelf south of the spaceport. Root a sunbell on the dry ridge, the star tree cutting in the sheltered grove and a tide lily by the shore.

A rain shower deposits six game litres on the ridge. Use the two pour markers or the corresponding controls to transfer one litre downhill at a time. Leave one litre at the top, two in the middle and three on the lowest bed. Each blue tray segment represents one litre. Undo reverses one transfer. If too much water travels downhill, refill the ridge to restart irrigation with all three plants intact.

Listen to the four notes, or watch the lit rings and the text cue with sound off. Repeat the flower sequence to attract the seven sunwings. Replay repeats the whole call and an incorrect note preserves the correct prefix. Pip can show the sequence. Explore the island at twilight to see the wing markings glow.

The original storage key gains a `bloom` record containing a stage, active flag, pour history and matching notes. Validation reconstructs the volumes and rejects invalid histories independently of earlier chapter progress. The original terrestrial plots and the star tree remain available.

Run `node --test scripts/test-planet-bloom.cjs scripts/test-planet-night.cjs scripts/test-planet-water.cjs scripts/test-planet-homecoming.cjs`. Set `BLOOM_ONLY=1` for an isolated browser run from an older Homecoming save. The browser test closes and reopens during planting, watering, the call and after completion. It checks positions and wing rotations in motion and verifies that starting over removes the island's highlights. For a complete campaign leave all mission shortcut flags unset.

### Mission 2.2 · The Living Reef

After the sunwings arrive, choose **The Living Reef** on the First Bloom completion panel or at Landing. **Surface** returns to the garden. The twilight button changes the light without affecting the current. The creatures and habitat rules belong to the fictional valley.

* Survey the three nurseries. Each pulse lifts up to two units of silt. One lifted unit drifts downstream, even when only one was present. If there is no downstream bed, it leaves the reef. The arrow reverses after every pulse. Clear all three beds within seven pulses. Undo restores a pulse and Recharge starts a new survey when the battery runs out.
* Inspect each bed and choose a fragment suited to its conditions. Each restored colony grows in place. A new fish group appears after the first and second colonies, then the sky ray returns.
* Select each journal subject to follow it. Log the three sightings, including the sky ray, to complete restoration. Reopening a completed entry is read-only. Explore hides the mission panel until the crosshair is pressed.
* **Reef visitors** unlocks after the third sighting. Sun butterflies, pennants, jewel wrasses and moon puffers join the original residents. Their entries are optional. All existing completed saves get the new visitors immediately, with no extra journal bits.

The existing browser save adds a `reef` record. Replaying the pulse history derives current direction, remaining power and sediment. Bit masks track installed fragments and logged species. A damaged reef record cannot grant completion or erase the earlier garden. Unconfirmed choices, camera angles and the currently followed animal are transient.

`reef.py` adds the submerged canyon, organisms and fish to the Blender export. `reef-view.js` renders the dive beyond the surface camera range. Each swimmer sets its own stroke phase, amplitude and turn bend when its mesh binds the shared shader. Neighbours adjust depth as they pass. Layered light shafts drift independently. Reduced motion keeps the scene still. The journal ring and text work with audio off.

Run `node --test scripts/test-planet-reef.cjs` to enumerate the pulse routes and check save validation. The normal browser test includes this dive. Set `REEF_ONLY=1` to start from a completed pre-reef garden or `BLOOM_ONLY=1` to play through both Living Shores missions. The tests exercise a failed survey, undo and recharge, incorrect fragments, all three sightings, surfacing, reset and reopening at four checkpoints. The test also checks 16 swimmers before completion, 30 afterwards, independent motion, all four visitor entries and reduced motion in the compact run.

### Mission 2.3 · Turtle Passage

Log all three sightings in The Living Reef. **Turtle Passage** opens from the restored reef and Landing. Earlier reef saves unlock the same entry. Selecting **Reef** during construction or a crossing preserves the current turn.

1. Build a kelp shelter at Dune and Bend and a nursery gate at Cove. Each pump advances its own dial and the next dial to the right. Cove affects only itself. Each dial wraps from 3 to 0. Match the three targets within 12 turns. Undo reverses one tap and Reset pumps clears only this puzzle.
2. Lead the three hatchlings six steps before eight tides expire. The highlighted number shows the energy cost of swimming now. A rest spends one tide and restores up to three energy at a shelter or one in open water. The reserve holds four. If the tide window closes, undo a turn or retry without rebuilding.
3. After the reunion, **Explore nursery** hides the panel and **Follow turtle** follows the adult. Use the crosshair to return. The light switch lets you see the nursery at twilight.

The original save key gains a `passage` record. On load, `passage.js` replays the pump and crossing inputs and derives the gates, energy and completion. The handler rejects impossible histories without resetting the reef. The camera, stroke phases and visual transitions are temporary. `passage.py` exports shell plates, joint meshes, shelters and flow pumps. `passage-view.js` animates the turtles and nursery in the existing reef renderer.

Run `node --test scripts/test-planet-passage.cjs` for pump reachability, the three valid crossings and save validation. The browser test continues from 2.2 through a legacy save, exhaustion of both turn budgets, reopening each puzzle, the family reunion, independent flipper motion, following the adult, revisiting the reef and starting over.

### Mission 2.4 · Lantern Tide

Reunite the family in Turtle Passage. Choose **Lantern Tide** in the nursery or at Landing. A completed 2.3 save unlocks both entrances.

1. Lay one continuous cable from station 1 to 7. Step forward or back by one or two stations, visiting each exactly once. The 3–4 link is broken. Pip can spot a dead end before the last move.
2. Keep Garden, Reef and Cove lit for eight waves. Charge one habitat by three, capped at five, before the forecast losses hit all three. The last charge must cool for one wave. Undo a move or retry the storm with the cable still in place.
3. Repeat the sunwing call from First Bloom on the three lights. Each correct note attracts a jelly. The last note brings the whole group home and awards the Shore Compass. **Follow jelly** and **Explore** hide the medal. The crosshair brings it back.

The original local save now includes `lantern`. Its route, charges and notes are replayed on load to recover power levels, the current objective and the reward. Invalid combinations reset only the finale. The camera and movement phases stay transient. Blender exports the socket, pearl, compass and moon jelly from `lantern.py`. The reef shader animates the bell and tentacles while `lantern-view.js` varies each swimmer's course and timing.

Run `node --test scripts/test-planet-lantern.cjs` for all routes, storm solutions and save validation. With the offline package and browser environment set up as above, run `node scripts/test-planet-first-light.cjs` with `LANTERN_ONLY=1` for a completed 2.3 save or `REEF_ONLY=1` for the full 2.2–2.4 sequence. Add `LAND=1` for landscape touch or both `LAND=1` and `SMALL=1` for compact portrait and reduced motion.

## Chapter 3 · Sky Islands

### Mission 3.1 · Cloud Harbour

After earning the Shore Compass in Lantern Tide, select **Cloud Harbour** at the reef or Landing. A completed 2.4 save unlocks both entrances.

1. Board the Skylark. The bow has one unit of lift and the stern has three. Add cells worth two or three to bring each to exactly eight. Undo works across the tank change.
2. The airship has 12 charge and a hold of three. Pick up the frame at Pine (one space), the lens at Falls (two) and the crown at Ember (three). Each flight button shows its charge cost. Returning to Dock unloads all parts automatically. Take advantage of the tailwind from Pine to Falls and visit Ember separately. Undo or retry preserves the balanced ship.
3. Fit the frame, lens and crown to light the beacon. Follow the lead whale, or explore the archipelago in daylight and twilight. The crosshair returns to the harbour.

`harbour.js` replays lift cells and flights to reconstruct cargo, energy and available destinations. A flight saves its arrival immediately, so closing during the animation still preserves the move. Invalid routes cannot unlock the beacon. Earlier chapters keep the same storage key. The Blender module `harbour.py` exports the island, dock, ship, freight, beacon and sky whale parts. The browser adds a moving cloud deck, waterfalls, propeller motion and independent whale paths and swimming strokes.

Run `node --test scripts/test-planet-harbour.cjs` for the six tank solutions, both successful flight schedules, hints and save recovery. Run the browser harness above with `HARBOUR_ONLY=1` to start at a completed 2.4 save. Use `LANTERN_ONLY=1` instead to play through the preceding finale as well.

### Cloud Harbour materials and lighting

Rebuild the Blender scene with `build.py` when changing `harbour.py`. Keep the generated `harbour.png` with `valley.bin`. The texture stores cloud density in red, fractured stone in green and fine grain in blue. The offline packager embeds both files. The Blender file contains the source geometry and packed textures. Review the final materials in the browser, where `harbour-light.js` shades the cloth panels, ship fittings, whale skin, timber and rock.

The harbour uses its own sun projection and caster list while active. Check shadows on the deck, the ship passing over the islands, the rotating beacon at twilight and the return to Landing. Inspect the lead whale in motion to check that markings stay attached to its skin. The reduced-motion view should keep the beacon lit without requiring animation to read its state.

### 3.2 · Wind Nursery

Select **Wind Nursery** after fitting the beacon crown in Cloud Harbour. Select **Survey wind**, then fit a sail at Pine, Falls and Ember. In this puzzle the wind rating times the sail size must equal six at each tower.

Send each of six gusts to two nests. Both receive the full amount. Each pair needs one turn to cool. Fill the three nests to 6, 5 and 5 without exceeding their capacities. Pip can suggest a move or recommend Undo. Retry winds keeps the windmills. When the last two eggs hatch, select Jade, Amber or Iris to follow an individual ray. The crosshair returns to the mission.

`nursery.js` validates fitted sails and replays the saved pair choices, including recoverable dead ends. The 3.1 save remains intact. `nursery.py` builds the six new meshes through the existing Blender export. `harbour-view.js` handles shaft rotation, heat lamps, hatching and independent flight. Test with `node --test scripts/test-planet-nursery.cjs` and the browser harness with `HARBOUR_ONLY=1` to play both Sky Islands missions from a completed Lantern Tide save. The compact test switches to reduced motion before entering the nursery.

### 3.3 · Skyrail Crossing

After the three rays hatch in Wind Nursery, select **Skyrail Crossing**. Redistribute seven tower sections to heights 2, 3 and 2 in at most seven moves. Each arrow shifts one section. A cyan hub marks a tower at its target height.

Carry the seed tray east and return to West. Each leg starts at speed 2. Add the slope and wind to the speed, then choose Drive (+1), Coast (0) or Brake (−1). Each button previews the resulting speed. Stay between 1 and 3 and dock at 1. Unloading at East secures the sunflowers. Retry trip keeps the towers and the completed delivery. Pip suggests a shortest safe continuation or recommends Undo. After completing the round trip, choose Ride line to follow the shuttle or Explore for a wider view.

`skyrail.py` generates the terminals, trestles, cable supports, car, seedlings and sunflowers. `skyrail-view.js` uses the same height function for the cable and cabin. `skyrail.js` replays the saved tower and driving decisions after the preceding mission has been validated. An interrupted ride resumes at its selected stop.

Run `node --test scripts/test-planet-skyrail.cjs` for all reachable states. With the same offline package, browser and screenshot environment as the earlier missions, run `node scripts/test-planet-skyrail-browser.cjs` for desktop and touch portrait. Use `LAND=1` for touch landscape or both `LAND=1` and `SMALL=1` for reduced motion at 320×568. The test supplies a 3.2 save just before the final hatch and checks all four reopening points through a new page each time.

### 3.4 · Aurora Passage

After returning to West, choose **Aurora Passage** and **Align gates**. A, B and C are the arches from left to right. Each action rotates both named pointers clockwise by a quarter turn. Point all three north within six turns. The game lights each correctly aligned rim and swivels the arches into the flight path once all three are ready.

Guide the calf through gates at heights 4, 2 and 3. Each gate takes two turns. Start at height 2. Add Jade’s lift of 1, Amber’s 2 or Iris’s 3, then subtract the wind drop. Read **Now / next** to plan both turns. Stay between 1 and 5, rest each ray for one turn and reach the target exactly on the crossing. Use Undo to change a call or Retry flight after a missed approach to keep the compass work. Pip offers advice from the current position.

Completing the escort earns the North Star medallion. Choose **Follow calf** for a close view of the reunion or **Explore** for the chapter panorama. Try twilight for a stronger aurora. The crosshair restores the controls.

`aurora.py` generates the plinth, arch, dial, luminous trim and medallion. `aurora-view.js` animates the original hatchlings, parent and calf alongside the previous missions. `aurora.js` reconstructs progress from validated turn and escort logs after the rail journey. Run `node --test scripts/test-planet-aurora.cjs` and `node scripts/test-planet-aurora-browser.cjs` with the same environment and layout switches as 3.3.

## Chapter 4 · Frostline Basin

### 4.1 · First Thaw

Complete Aurora Passage to earn the North Star medallion. Choose **First Thaw** and **Lay pipes**. The hot spring feeds pad A2 on the west bank. Tap markers or use the direction buttons to visit the gold collectors at B1 and C3, then finish at D2. Row 1 is north on the initial view. A pad can only be used once. Undo a section or reroute a blocked line. Ask Pip for a hint based on the current layout.

The storm lasts six shifts. The lodge and pool start with four units of heat each. The forecast shows each reserve minus the current loss. Lodge or Pool adds three units to that site. Split adds one unit to each. Buttons preview the resulting lodge and pool reserves in that order. Keep both within 1–5 and finish with at least three each. Retry storm preserves the finished pipeline. Choose **Follow herd** or **Explore** after the thaw. The crosshair returns to the mission. **Sky Islands** returns to the medallion.

`frost.py` builds the snowfield, alpine ridges, fir groves, glacier spires, lodge, heat pump, spring, pipe kit and jointed star harts. `thaw-view.js` animates five harts, the storm, steam and melt. `thaw.js` reconstructs progress from the pipe directions and heat allocations after validating the Chapter 3 save.

Run `node --test scripts/test-planet-thaw.cjs` for the route and storm states. Run `node scripts/test-planet-thaw-browser.cjs` with the same environment as 3.3 to start at the last escort decision, exercise both inputs, check wildlife and reopen four checkpoints. Repeat with `LAND=1` for landscape and both `LAND=1` and `SMALL=1` for reduced motion.

## Frostline Basin · Lantern Bridge and Snowbreak Ridge

After First Thaw, build a bridge to the lodge, then get all four star harts across on one charge. An arch braces the adjacent spans. Each eastbound pair uses the slower traveller’s time. Send one hart back with the lantern between trips. After the last pair arrives, select **Snowbreak Ridge**.

Survey the storm and place a permanent windbreak on one road. Read each forecast from left to right. The windbreak takes one unit off each snowfall of two or more on its road. The shift panel already accounts for that reduction. Your snowcat starts in the centre and can stay put or move one road each shift. Snow falls first, then the blade clears up to three units on the selected road. Any road above four at the end of a shift closes the pass. Finish the seventh shift with at most two on every road.

Moves save as soon as you select a road. Closing during the animation or skipping it has the same result. Undo removes a shift or, before the first shift, removes the fence. Rebuild after failure to keep Lantern Bridge intact. Ask Pip for the next safe move and the remaining forecast. From a blocked route, undo until Pip can give a viable move.

Run `node --test scripts/test-planet-bridge.cjs scripts/test-planet-ridge.cjs` to enumerate crossings and plough schedules. Run `node scripts/test-planet-ridge-browser.cjs` with the environment above to finish the last crossing, resume at five points and return through earlier chapters. Repeat with `LAND=1` for landscape and both `LAND=1` and `SMALL=1` for reduced motion.

## Frostline Basin finale · Beacon Run

Clear Snowbreak Ridge, then select **Beacon Run** and **Load convoy**. Use every cell once. Ember needs a total of 6, Tide needs 7 and Sun needs 8. Each sled holds two cells. Its larger cell sets the starting heat. The coloured cases on the bridge reflect your choices. Undo changes the last choice. A mismatched pair offers Repack for a fresh start.

Move each vehicle three times across the lake. The active engine gains two heat up to a maximum of six. Other engines that have yet to arrive lose one heat normally and three on turns 3 and 7. Arrived snowcats are safe. If any waiting engine reaches zero, undo or restart the crossing with the same cargo. Pip can suggest a move that still leads to a complete delivery. Your move saves before the camera follows the snowcat. Closing the game, skipping the animation or using reduced motion gives the same outcome.

The third arrival earns Keeper of the North in this chapter. The completed save restores the lit beacon and stronger aurora. Choose Beacon view for a close look at the moving lens, Watch herd to follow the star harts or Explore to orbit the lake. Return with the crosshair.

Run `node --test scripts/test-planet-convoy.cjs` to check packing, dispatches, hints and save validation. Run `node scripts/test-planet-convoy-browser.cjs` with the environment above for the final move of 4.3 and a complete run of 4.4 on desktop and portrait touch. Use `LAND=1` for landscape and add `SMALL=1` for compact touch with reduced motion. The test uses separate browser contexts and checks five reopen points, chapter navigation, beam rotation and reset.

## Ember Isles · 5.1 Twin Springs

Deliver the last Beacon Run sled and select **Twin Springs**. Fit the 8, 5 and 3 litre tanks in any order. The 8 litre tank starts full. Pick a source, then a destination. The pump stops when the source empties or the destination fills. Leave four litres in each of the two larger tanks within ten pours. Seven pours earns a perfect split. Start both turbines to earn Steamwright.

Pip finds a shortest route from the current valve selection. Cancel a source without using a pour, undo the previous transfer or refill after exhausting the pump. A refill retains the layout. The save records tank positions and valve choices. Reloading replays those choices to recover the volumes, remaining charge and any pending source. Return to Beacon Run to revisit the lake. Use the crosshair to exit a turbine or skimmer close-up.

Run `node --test scripts/test-planet-springs.cjs` for tank layouts, conservation, charge, hints and save validation. Run `node scripts/test-planet-springs-browser.cjs` against the packaged game with the same browser environment and layout switches as Beacon Run. The fixture starts on the last dispatch of 4.4 without any Chapter 5 data.

## Ember Isles · 5.2 Steamworks

Start both turbines at Twin Springs and choose **Steamworks**. Two drums start at 4 each. Each turn brings four units of steam, distributed as shown on the west and east gauges. Read the next forecast before committing. Vent four units from one side or split the release evenly. A valve needs one turn to cool. Keep the resulting pressures between 1 and 7. Return both to 4 after eight surges to earn Steamkeeper. Stay between 3 and 5 throughout to also earn the Precision star.

Undo reverses one valve choice. At a safety cutoff or an uneven finish, retry starts a fresh shift without losing Twin Springs. Pip suggests a route with the smallest possible pressure deviation or recommends undoing a choice if the remaining forecast makes a balanced finish impossible. The save stores valve history and reconstructs the pressure, cooldowns, completion and rewards on load. The flywheel, drone and island views are available after completion. Use the crosshair to return.

Run `node --test scripts/test-planet-steamworks.cjs` for an exhaustive replay and save checks. Run `node scripts/test-planet-steamworks-browser.cjs` with the browser environment described above. The test starts with a 5.1 save before turbine startup. The default layouts use mouse and portrait touch. Use `LAND=1` for landscape or add `SMALL=1` for compact touch with reduced motion. `ONLY=desktop` or `ONLY=phone` selects one of the default layouts. `LEAN=1` takes fewer screenshots and retains the same checks.

## Ember Isles · 5.3 Foundry Line

Finish Steamworks at 4 on both gauges. Select **Foundry Line** and fire up the three presses. The figures above the buttons show the current heat and target for A, B and C. Each button previews all three readings after that stroke. The selected press gains two heat units, the next in the loop gains one and the third cools by one, stopping at zero. A reading above six trips the press.

Match the three targets simultaneously and forge each gear to start the next batch cold. Sun runs A → B → C → A. Reef reverses the loop. Flame starts forward and flips after every stroke. Earn Gearsmith by fitting all three gears. Earn the Efficiency star by finishing in 15 strokes across the three accepted batches. Undo stays within the current batch. After a shutdown, Retry gear retains every finished part. Pip can find the shortest route from the current readings or suggest undoing a stroke. Use Gear train to inspect the drive, then the crosshair to return.

The existing save key retains an ordered history of press choices and forge actions. The game replays that history to validate heat, direction, parts and rewards. Earlier Steamworks saves need no conversion. Run `node --test scripts/test-planet-foundry.cjs` to check every reachable batch state. Run `node scripts/test-planet-foundry-browser.cjs` using the Steamworks environment above for the last surge of 5.2, both failure states, travel between decks, completion, close and reopen, and full reset in an isolated browser profile. Landscape uses a 16-stroke solution.

## Ember Isles · 5.4 Summit Lift

Forge the last gear in Foundry Line and select **Summit Lift**. Load water and take the three shipments to heights 5, 12 and 22. Each gear needs one shift to cool. Sun rises one notch and adds two steam. Reef rises two and spends one. Flame rises three and spends two. Stay within 0–6 steam and arrive with at least one for braking, or two at the summit. Jump over the hot vents at 7, 16 and 19.

Unload at the exact height to secure a delivery, refill the tank and reset the drive. Undo reverses a shift. Retry leg returns to the most recent delivery after a trip. Ask Pip for the shortest route to the next dock. Deliver the beacon to earn Liftmaster, then try for a ten-shift star. Use the crosshair to leave a close-up. Replay lift retains the best completed run.

The existing browser save stores the shift and delivery sequence. Reopening replays it after validating the foundry. Run `node --test scripts/test-planet-summit.cjs` for the route search, fault and save checks. Run `node scripts/test-planet-summit-browser.cjs` with the Steamworks browser environment above. It starts one forge action before the lift unlocks and tests progression, reopening, recovery, animation, rewards and a full reset in a fresh browser profile. Landscape takes eleven shifts, the other layouts take ten.

## Release checks for the 20-mission campaign

Run these from `apps/web` with Node, a Chromium executable in `CHROME_BIN` and the Playwright module in `PLAYWRIGHT_PATH`. Use an empty directory outside the repository for `SHOTS`. Keep the database URL unset for local checks.

```powershell
node --import tsx --test scripts/planet-arcade.test.ts scripts/guest-transfer.test.mjs scripts/featured-shelf.test.ts scripts/my-arcade-xp-cases.ts scripts/game-content.test.tsx scripts/safari-arcade.test.mjs
node scripts/planet-campaign.cjs
node scripts/planet-checkpoints.cjs
node node_modules/next/dist/bin/next build --webpack
node scripts/my-arcade-planet.cjs
```

The campaign test starts with empty storage and follows visible controls on desktop and touch layouts. On a slow software renderer, set `ON_DEMAND=1` for that script to draw the 3D scene only at captures. This verifies play and storage but cannot measure frame rate. The checkpoint test reads the resulting 40 synthetic saves, encrypts each transfer, restores into fresh storage, checks the mission, stamp and chapter awards, then verifies undo.

The production-build test uses continuous rendering and a synthetic save one action before the summit beacon. It starts a loopback server, blocks external requests and stubs visitor APIs. It checks the guide, Continue card, last delivery, XP, Passport, trophy cabinet and a fresh page after victory. It does not cover a live deployment or physical hardware.

The First Light Passport stamp earns 100 XP. Each chapter finale earns 50 XP once. The 24-stamp collection bonus and 24-goal seasonal calendar stay unchanged. An earlier valid save on the same origin can provide lifetime credit. An offline HTML file and the hosted site have separate browser storage.
