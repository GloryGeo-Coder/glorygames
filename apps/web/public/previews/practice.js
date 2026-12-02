// Loaded only in the guest practice window. Escape also works with focus inside the game.
(() => {
  const home = new URL(document.baseURI).origin;
  window.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      parent.postMessage("wga:close-preview", home);
    }
  }, true);
  document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = "#btnOverlay, #btnSound, #fullscreenBtn, #nextWorldBtn, #continueCampaignBtn, .backLink { display:none!important }";
    document.head.append(style);
  });
})();
