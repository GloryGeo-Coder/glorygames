// Crew advice is derived from the current world, never stored as player progress.
export function advice(kind, data, mode, driver) {
  const count = data.pieces?.length || 0;
  const routes = {
    free: [
      count ? 'Select a brick to move it. Stack a second colour on top to make a window sill.' : 'Pick a colour and a brick. Tap the grid, then choose Place brick. Start with a long brick for a wall.',
      count ? 'Switch to Play and walk around your build. Can you jump onto your lowest step?' : 'Build me a bus stop. Stand two pillars apart and span them with a bright roof so I can spot it from the road.'
    ],
    bridge: [
      'Build in from the banks along the marked lane. Overlap the joins with a second layer.',
      'Choose Test buggy and watch both tyres. If one drops, widen that side of the crossing.'
    ],
    canal: [
      'Check which bank the hinge is attached to before extending the deck.',
      'The boat needs room below the deck. Raise the crossing for water traffic, then lower it for the road.'
    ],
    upstairs: [
      'Build steps up to the landing. Leave a clear space at the top for the handover.',
      'Check the parcel instructions before leaving the counter. Try the route in Play before carrying anything.'
    ],
    district: [
      'Follow the marker to the next delivery stop. Check the height of the entrance from the side.',
      'A short route is only useful if the parcel fits. Keep the landing and the path to it clear.'
    ],
    city: [
      'Open the city map to find the neighbourhood you want to work on. Look for an entrance before adding a path.',
      'Follow a resident on a trip. Check whether the pavement reaches their destination.'
    ],
    garage: [
      'Leave room for a driver. Rotate the seat to face the way you want to travel.',
      'Start with a short drive. Turn gently and check the wheels before adding more weight.'
    ]
  };
  const line = routes[kind][driver ? 1 : 0];
  if (kind === 'free' && mode === 'play')
    return driver ? 'Walk towards the road to see my yellow shuttle. Turn back to find your build.' :
      'On a keyboard, use W, A, S and D to move and Space to jump. On touchscreens, use the stick and Jump.';
  return line;
}

export function crewRadio(read, clear) {
  const id = key => document.getElementById(key);
  const radio = id('crewRadio');
  function speak(driver) {
    const {kind,data,mode} = read();
    id('crewLine').textContent = advice(kind,data,mode,driver);
    id('crewJob').textContent = id('worldName').textContent;
    id('askZola').setAttribute('aria-pressed', String(!driver));
    id('askSipho').setAttribute('aria-pressed', String(driver));
    radio.classList.toggle('driver',driver);
    const tool = id('crewTool');
    const tray = id('tray');
    tool.hidden = kind !== 'free' || mode !== 'build' || tray.hidden;
    if (!tool.hidden) {
      const part = tray.querySelector(driver ? '[data-type="pillar"]' : '[data-type="beam"]');
      tool.textContent = driver ? 'Pick a pillar' : 'Pick a long brick';
      tool.onclick = () => {
        radio.close();
        part.click();
        part.scrollIntoView({block:'nearest',inline:'nearest'});
      };
    }
  }
  id('callCrew').onclick = () => {
    clear();
    speak(false);
    radio.showModal();
    radio.scrollTop=0;
  };
  id('askZola').onclick = () => speak(false);
  id('askSipho').onclick = () => speak(true);
  id('crewBack').onclick = () => radio.close();
  radio.addEventListener('close',clear);
}
