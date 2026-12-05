# High Speed Racer showroom

Run `./Build.ps1` on Windows with Python 3.10+ and the licensed Unity 6000.3.21f1 editor with Web support installed. The script prepares a fresh temporary project, converts the four existing game meshes, builds WebGL and stages the four player files under a content-specific directory. Only a successful build updates `garage-build.js`. Keep the generated editor cache and logs private.

The optional viewer receives the selected model, rotation, wheel toggle and three upgrade levels. It has no wallet, account, score submission or analytics integration. Closing the garage unloads the player. Racing and all saves remain in the browser game. With a null build ID the site hides the viewer and never downloads Unity.

Before shipping a generated build run the My Arcade browser checks against a local production build. Inspect the turntable on desktop and narrow touch screens, rotate the car, change selection, check wheel motion and the upgrade indicators, close the view and start a race. Verify the hosted loader, compression fallback and WebAssembly under real response headers. Revert the manifest to null to disable the viewer independently of guest progress.
