// Isolated H5 rehearsal. The public game does not import this module.
// Call only from a saved mission result when the player selects Next Mission.
module.exports = function missionBreak({ requestBreak, stopSoundAndInput, openNextMission, eligible, waitMs = 1500 }) {
  let requested = false;
  return function next() {
    if (requested) return;
    requested = true;
    let completed = false;
    let timer;
    function finish() {
      if (completed) return;
      completed = true;
      clearTimeout(timer);
      openNextMission();
    }
    if (!eligible || typeof requestBreak !== "function") return finish();
    timer = setTimeout(finish, waitMs);
    try {
      requestBreak({
        type: "next",
        name: "neon-grid-between-missions",
        beforeAd() {
          if (completed) return;
          clearTimeout(timer);
          stopSoundAndInput();
        },
        afterAd: finish,
        adBreakDone: finish,
      });
    } catch {
      finish();
    }
  };
};
