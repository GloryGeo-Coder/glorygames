import { studio } from "./models.mjs";
import { street } from "./street.mjs";
const B = globalThis.BABYLON,
  V = B.Vector3;
export function festivalStage(
  canvas,
  existing,
  promenade = false,
  panorama = "orlando-vista.webp",
) {
  const engine =
      existing ??
      new B.Engine(canvas, true, {
        preserveDrawingBuffer: true,
        stencil: false,
      }),
    scene = new B.Scene(engine);
  const sky = new B.Layer("Sunset", panorama, scene, true);
  sky.texture.wrapU = sky.texture.wrapV = B.Texture.CLAMP_ADDRESSMODE;
  sky.texture.uScale = 0.76;
  sky.texture.vScale = 1;
  sky.texture.vOffset = 0;
  scene.fogMode = B.Scene.FOGMODE_LINEAR;
  scene.fogStart = 17;
  scene.fogEnd = 96;
  scene.fogColor = new B.Color3(1, 0.64, 0.62);
  const cam = new B.FreeCamera("Festival", new V(0, 3.6, -12), scene);
  cam.minZ = 0.1;
  cam.maxZ = 180;
  cam.fovMode = B.Camera.FOVMODE_HORIZONTAL_FIXED;
  const fill = new B.HemisphericLight("Indigo", new V(0.1, 1, -0.4), scene);
  fill.diffuse = new B.Color3(0.84, 0.8, 1);
  fill.groundColor = new B.Color3(0.48, 0.32, 0.6);
  fill.intensity = 0.89;
  const sun = new B.DirectionalLight(
    "Apricot",
    new V(0.69, -0.71, 0.22),
    scene,
  );
  sun.diffuse = new B.Color3(1, 0.78, 0.54);
  sun.intensity = 1.28;
  const rim = new B.DirectionalLight(
    "Festival",
    new V(-0.48, -0.22, -0.9),
    scene,
  );
  rim.diffuse = new B.Color3(0.95, 0.44, 0.75);
  rim.intensity = 1.37;
  const s = studio(scene),
    { joint: J } = s;
  const animate = promenade ? () => {} : street(s),
    back = J(null, -15, -1.35, 10);
  for (const n of scene.transformNodes)
    if (n !== back && !n.parent) n.parent = back;
  function sign(o, txt, x, y, z, w, h, color = "#ffe283") {
    const tex = new B.DynamicTexture(
        txt,
        { width: 512, height: 128 },
        scene,
        true,
      ),
      c = tex.getContext();
    c.fillStyle = "#201535";
    c.fillRect(0, 0, 512, 128);
    c.strokeStyle = color;
    c.lineWidth = 7;
    c.strokeRect(6, 6, 500, 116);
    c.fillStyle = color;
    c.font = "900 84px system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (txt.length === 1) c.font = "900 105px system-ui";
    if (txt.length === 1) c.scale(2.45, 1);
    c.fillText(txt, txt.length === 1 ? 256 / 2.45 : 256, 57, 466);
    tex.update();
    const m = B.MeshBuilder.CreatePlane(txt, { width: w, height: h }, scene);
    m.parent = o;
    m.position.set(x, y, z);
    m.material = new B.StandardMaterial(txt, scene);
    m.material.disableLighting = true;
    m.material.emissiveTexture = tex;
  }
  return {
    engine,
    scene,
    sky,
    cam,
    s,
    animate,
    sign,
    root: J(null),
    hero: s.hero(),
  };
}
