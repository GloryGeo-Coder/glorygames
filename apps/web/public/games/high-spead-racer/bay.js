(() => {
  const root = "./unity/" + window.garageBuild + "/Garage.";
  const canvas = document.querySelector("canvas");
  const send = (type) => parent.postMessage({ bay: type }, location.origin);
  let engine,
    ready = false;
  const announce = () => {
    if (engine && ready) send("ready");
  };
  window.garageReady = () => {
    ready = true;
    announce();
  };
  window.addEventListener("message", (event) => {
    if (event.source !== parent || event.origin !== location.origin || !engine)
      return;
    const v = event.data?.show;
    if (
      /^(coupe_blue|apex_red|muscle_gold|gt_silver)\|\d{1,3}\|[01]\|[0-5]\|[0-5]\|[0-5]$/.test(
        v,
      )
    )
      engine.SendMessage("Garage", "Show", v);
  });
  canvas.addEventListener("webglcontextlost", () => send("error"));
  const loader = document.createElement("script");
  loader.src = root + "loader.js";
  window.addEventListener("error", () => send("error"));
  loader.onerror = () => send("error");
  loader.onload = async () => {
    try {
      engine = await createUnityInstance(canvas, {
        dataUrl: root + "data.unityweb",
        frameworkUrl: root + "framework.js.unityweb",
        codeUrl: root + "wasm.unityweb",
        devicePixelRatio: 1,
        companyName: "WebGameArena",
        productName: "Veyra Bay",
        productVersion: "1",
        showBanner: (_, type) => {
          if (type === "error") send("error");
        },
      });
      announce();
    } catch {
      send("error");
    }
  };
  document.head.append(loader);
})();
