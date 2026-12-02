// The game and the site use the same decision when older stars are the only unlock record.
(() => {
  function read(campaign, stars, savedRun, levelCount = 20) {
    let unlocked = Number.isInteger(campaign?.unlocked) ? Math.max(1, Math.min(levelCount, campaign.unlocked)) : 1;
    for (let n = 1; n <= levelCount; n++) {
      if (Number.isInteger(stars?.[n]) && stars[n] >= 1 && stars[n] <= 3) unlocked = Math.max(unlocked, Math.min(levelCount, n + 1));
    }
    const valid = savedRun?.version === 1 && Number.isInteger(savedRun.level) && savedRun.level >= 1 && savedRun.level <= unlocked &&
      Number.isFinite(savedRun.score) && savedRun.score >= 0 &&
      (savedRun.freshStage === true || (Number.isInteger(savedRun.lives) && savedRun.lives > 0));
    const finished = Number.isInteger(stars?.[levelCount]) && stars[levelCount] >= 1 && stars[levelCount] <= 3;
    return { unlocked, run: valid ? savedRun : null, canContinue: valid || (unlocked > 1 && !finished) };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { read };
  else window.KasiCampaignProgress = { read };
})();
