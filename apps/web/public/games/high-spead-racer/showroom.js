(() => {
  if (!window.garageBuild) return;
  const el = (id) => document.getElementById(id);
  const toggle = el("bayToggle"),
    controls = el("bayControls"),
    status = el("bayStatus");
  const angle = el("bayAngle"),
    spin = el("baySpin");
  const models = {
    "veyra-starter": "coupe_blue",
    "mclaren-senna": "apex_red",
    "dodge-challenger": "muscle_gold",
    "porsche-911-gt2": "gt_silver",
    "audi-r8": "coupe_blue",
  };
  let frame, timer, profile;
  el("showroom").hidden = false;
  function draw() {
    if (!frame || !profile) return;
    const { speed, handling, nitro } = profile.upgrades;
    const show = [
      models[profile.selectedCar],
      angle.value,
      Number(spin.checked),
      speed,
      handling,
      nitro,
    ].join("|");
    frame.contentWindow.postMessage({ show }, location.origin);
  }
  window.RacerShowroom = {
    update(p) {
      profile = p;
      draw();
    },
  };
  function close(message = "") {
    clearTimeout(timer);
    frame?.remove();
    frame = null;
    controls.hidden = true;
    spin.checked = false;
    toggle.textContent = "Inspect in Unity 3D";
    toggle.setAttribute("aria-expanded", "false");
    status.textContent = message;
  }
  function fail() {
    close("The 3D view could not load. You can still use the garage and race.");
  }
  window.addEventListener("message", (e) => {
    if (
      !frame ||
      e.source !== frame.contentWindow ||
      e.origin !== location.origin
    )
      return;
    if (e.data?.bay === "error") fail();
    if (e.data?.bay === "ready" && frame) {
      clearTimeout(timer);
      controls.hidden = false;
      status.textContent = "";
      draw();
    }
  });
  toggle.onclick = () => {
    if (frame) return close();
    toggle.textContent = "Close 3D view";
    toggle.setAttribute("aria-expanded", "true");
    status.textContent = "Loading the optional Unity showroom…";
    frame = document.createElement("iframe");
    frame.title = "Veyra Bay car turntable";
    frame.tabIndex = -1;
    frame.src = "./bay.html?v=" + window.garageBuild;
    controls.before(frame);
    timer = setTimeout(fail, 90000);
  };
  angle.oninput = spin.onchange = draw;
  new MutationObserver(() => {
    if (el("garagePanel").classList.contains("hidden")) close();
  }).observe(el("garagePanel"), {
    attributes: true,
    attributeFilter: ["class"],
  });
})();
