# Kasi Quest 2 · Orlando East 1.1

This is a single-level review build. Serve the web public directory and open `/games/kasi-quest-2/index.html`. It has no catalogue entry yet. The original Kasi Quest, its saves and the public Passport remain independent.

## Play

Talk to Lebo. Follow three gold pads. At the fruit stall, raise the awning and jump to the optional poster. Reach the second pad, start the lift and jump right near its highest point. At the flag, enter the arena. Clear the ripples before standing on each marked pad. The last round has two waves.

Use A/D or left/right, Space or up, E to interact and Escape to pause. On touch, hold a direction and tap jump with another finger. Landscape gives more room. Pause offers slower waves, reduced scenery motion and separate music and effect levels.

After the win, walk right to the workshop, play notes on the pads or return left for the poster and a rematch. The next chapter is unavailable. Story completion, the poster and the clean crossing are local stars. There is no purchase, leaderboard submission or platform XP award in this preview.

## Runtime

The scene uses the existing locally hosted Babylon 9.31.0 bundle and its licence in the Space Dodger vendor directory. Keep that asset available when changing either game. Geometry is built locally and batched by moving joint. The hero, performers, street, lift and boss are modelled geometry. The mural and cover are original generated concept artwork. The soundtrack is the Orlando sketch with generated cues and additional musical parts during play.

The versioned guest slot is shared with My Arcade and the encrypted transfer validator on the same hosted origin. Save milestones include completed checks, cleared rounds, victory and collectibles. Reload places the player at a safe checkpoint. A replay never erases victory. Browser storage can be unavailable, especially for local files or private tabs. Keep the same browser and file path for local review. The offline copy has no site navigation or automatic sync.

## Reproduction

From apps/web run `node --test scripts/orlando-east.test.mjs scripts/guest-transfer.test.mjs`. Use `node scripts/package-orlando.cjs PATH-TO-OUTPUT.html` to make a single offline file with the engine licence. The packager needs esbuild from the existing development install.

The CommonJS export in `scripts/orlando-east-browser.cjs` takes a Playwright Chromium browser, one of desktop/mobile/portrait and a screenshot directory. Use a WebGL-capable browser. It serves local assets through route interception, advances animation frames deterministically and observes level state without injecting progress. Input uses keyboard or Chromium touch events. This does not measure real device performance.

Before public release, inspect physical phone controls, heat, memory, loading and frame pacing. Review character fidelity, neighbourhood details and dialogue. Verify hosted Continue and transfer through their actual pages. Retain the next-level boundary until the first level is accepted.
