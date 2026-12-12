# Kasi Quest 2 · Orlando 1.1–1.5

This is a five-mission review build. Serve the web public directory and open `/games/kasi-quest-2/index.html`. It has no catalogue entry yet. The original Kasi Quest, its saves and the public Passport remain independent.

## Play

Talk to Lebo with E or the turquoise button. Step on the first gold pad. The fruit stall awning and poster are optional. Jump onto the second pad, start the lift and jump right near its highest point to reach the third. Run through the cyan flag to enter and save automatically. You can also use Enter stage beside the flag. Wait for “Jump now”, then press Space or tap ↑. Stand on the lit pad after the ripple passes. The last round has two waves. After victory, walking past the flag is safe. Use Replay boss to start a rematch.

Use A/D or left/right, Space or up, E to interact and Escape to pause. On touch, hold a direction and tap jump with another finger. Landscape gives more room. Pause offers slower waves, reduced scenery motion and separate music and effect levels.

After the win, walk right to the workshop, play notes on the pads or return left for the poster and a rematch. Story completion, the poster and the clean crossing are local stars. There is no purchase, leaderboard submission or platform XP award in this preview.

## The Missing Downbeat

Enter the workshop after clearing Bass Bouncer. Fit both switches. Jump and press X, tap Dash or jump again to dash once before landing. Dash left from the workbench for the optional poster. Cross the gap to the right to reach the West stage.

Watch Rail Rumbler's arrows. Dash through the centre while the bridge is open and use the right brake. Reverse for the left brake. Pause offers longer openings. The restored trolley becomes a lift. Ride it up and jump right to open a permanent return route to Lebo. These festival sets are fictional.

The optional west field extends existing victorious 1.1 saves. It retains switches, the balcony poster, crossing, each brake, the shortcut and the last visited area. Reloading resets temporary motion and hearts. The level uses Across the Courtyard at 111 BPM with a restored bass accent. Plan original House-inspired tracks alongside amapiano in later missions.

## Spaza Guard’s Encore

Open the West shortcut to unlock 1.3. Choose it from the start, victory or pause panel, or walk to the far right of the rooftop. Cue the conductor on the lit pad. Jump two approaching rings, then run, jump and Air Dash through the gold centre. Pulse the opposite pad. Repeat in alternating directions as the timing gets tighter. Pause offers longer openings. The visual cues work with muted audio.

Each key is a checkpoint. Collect the relay pin after the third key. Replay preserves the pin. Returning to West suspends the saved Encore mission. The optional encore object stores the key count, pin and active area flag. Old saves need no conversion. Temporary motion, hearts and partial replay rounds reset on reopening. The relay pin belongs to Orlando and does not unlock another township.

Keys for Orlando is an original 32-bar soulful House loop in D minor at 120 BPM. The renderer synthesizes every instrument, including electric piano, organ, pads and percussion. It wraps release tails and stereo delays. Gameplay layers restored keys over the music and plays a phrase at victory. From apps/web, reproduce the MP3 with `node scripts/orlando-house.cjs PATH-TO-FFMPEG public/games/kasi-quest-2/encore.mp3`.

## Market on the Move

Collect the relay pin in 1.3. Select Enter 1.4 in the panel or interact at the centre of the completed concert stage. Roll the numbered fruit carts into shade from street level. Each cart raises a roller. Call Canopy Crab by the last cart or from the far left. Wait for the first striped awning to open, jump right, then release the catch at its centre. Use Air Dash for the longer jumps. The claw closes and the gold strip shrinks before the fabric rolls up. Slower timing is available in Pause.

Each secured awning stays open. Securing the third opens the alley shortcut and adds citrus trim to the runner across all missions. Return to stall one for a fresh climb. The optional clean climb requires all three catches in a single ascent without falling or reopening between catches. Replay cannot remove an earned reward.

The optional market save extends a completed Encore slot. It records committed cart moves, secured catches, the clean climb and the active mission. A move saves when accepted so reopening during the animation finishes parking the cart. Reopening restores a safe position and resets temporary timing, hearts and unfinished replay attempts. An older save without the market field remains valid.

Orange Awning is the original synthesized 111 BPM market theme from the campaign score. Cart motion, claw warnings, keyboard responses and catch chimes add gameplay cues. The shrinking landing surface and visible cloth share one simulation. The shared festival scene setup supplies the original lighting, street animation and runner.

## The Rooftop Broadcast

Secure all three market catches. Select Enter 1.5 on the victory, start or pause screen. Older market saves work directly. Follow the radio host and turn each aerial with E or the turquoise action until both beams meet the gold diamond. Link them at the centre mic. Pause offers an optional turn count. Using it costs the Aerial star for this attempt only.

Stand on the striped cover panel with both feet down as Dial Storm scans across you. When Tune appears, cross to the opposite radio. Tune once, twice and three times over successive rounds. The next shelter is on the side you just tuned. Pause offers longer windows. Running out of time repeats the window. Losing all hearts restarts the current round with completed turns intact.

Return to the mic and choose Go live. Orlando lights up and the save records the Alexandra pass. Alexandra itself is still in development. At the left radio, enter rehearsal and mix bass at centre and keys on the right over Aerial Swing, an original 114 BPM loop. Exit on the left. Replay from the right radio outside rehearsal. A replay can earn a missing star and never replaces the original campaign victory.

The optional roof record requires all three market catches. It saves dish turns, hint use, alignment, six tuning steps, the star, the broadcast and the active area. Travel eligibility follows the saved broadcast victory. Sweep position, hearts, studio switches and replay attempts are temporary. Reopening during a sweep puts the runner on the correct panel. Use ORLANDO_ROOF_ONLY=1 for a shorter browser check starting with a completed legacy market fixture. The default browser run starts fresh.

## Runtime

The scene uses the existing locally hosted Babylon 9.31.0 bundle and its licence in the Space Dodger vendor directory. Keep that asset available when changing either game. Geometry is built locally and batched by moving joint. The hero, performers, street, lift and boss are modelled geometry. The mural and cover are original generated concept artwork. The soundtrack is the Orlando sketch with generated cues and additional musical parts during play.

The versioned guest slot is shared with My Arcade and the encrypted transfer validator on the same hosted origin. Save milestones include completed checks, cleared rounds, victory and collectibles. Reload places the player at a safe checkpoint. A replay never erases victory. Browser storage can be unavailable, especially for local files or private tabs. Keep the same browser and file path for local review. The offline copy has no site navigation or automatic sync.

## Reproduction

From apps/web run `node --test scripts/orlando-east.test.mjs scripts/guest-transfer.test.mjs`. Use `node scripts/package-orlando.cjs PATH-TO-OUTPUT.html` to make a single offline file with the engine licence. The packager needs esbuild from the existing development install.

The CommonJS export in `scripts/orlando-east-browser.cjs` takes a Playwright Chromium browser, one of desktop/mobile/portrait and a screenshot directory. Use a WebGL-capable browser. It serves local assets through route interception, advances animation frames deterministically and observes level state without injecting progress. Input uses keyboard or Chromium touch events. Set ORLANDO_SAMPLE_DRAW=1 on slow software renderers to draw every eighteenth frame plus each screenshot while retaining all simulation steps. The default draws every frame. Neither mode measures physical phone performance.

Before public release, inspect physical phone controls, heat, memory, audio balance, loading and frame pacing. Review character fidelity, neighbourhood details and dialogue. Verify hosted Continue and transfer through their actual pages. Review all five Orlando missions before starting Alexandra.
