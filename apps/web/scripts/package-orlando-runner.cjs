// Local inspection stage. Render the actual game rig and animation, including
// the back of the cassette deck, without changing game state or guest storage.
const fs = require("node:fs"),
  path = require("node:path"),
  esbuild = require("esbuild");
const dir = path.resolve(__dirname, "../public/games/kasi-quest-2");
if (!process.argv[2]) throw Error("Supply the review HTML destination");
const code = esbuild
  .buildSync({
    stdin: {
      resolveDir: dir,
      contents: `
import {studio} from './models.mjs';
const B=BABYLON,V=B.Vector3,engine=new B.Engine(document.querySelector('canvas'),true,{preserveDrawingBuffer:true}),scene=new B.Scene(engine);
scene.clearColor=new B.Color4(.105,.065,.16,1);
const cam=new B.FreeCamera('camera',new V(0,1.26,-5),scene);
cam.setTarget(new V(0,1.13,0));cam.fov=.53;
const sky=new B.HemisphericLight('fill',new V(0,1,-.3),scene);sky.intensity=.78;sky.groundColor=new B.Color3(.48,.38,.55);
const sun=new B.DirectionalLight('sun',new V(.82,-.62,.24),scene);sun.intensity=1.24;sun.diffuse=new B.Color3(1,.86,.68);
const rim=new B.DirectionalLight('rim',new V(-.56,-.33,-.91),scene);rim.intensity=1.36;rim.diffuse=new B.Color3(1,.69,.42);
const s=studio(scene),hero=s.hero();s.flush();s.shadow(null,0,0,0,1.2,.79);
const angle=document.querySelector('input'),pause=document.querySelector('#pause');
let slow=false;document.querySelector("#slow").onclick=e=>{slow=!slow;e.currentTarget.setAttribute("aria-pressed",String(slow))};let t=0,mode='idle',playing=true;
document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>angle.value=b.dataset.angle);
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
pause.onclick=()=>{playing=!playing;pause.textContent=playing?'Pause':'Animate'};
function resize(){engine.setHardwareScalingLevel(1/Math.min(1.6,devicePixelRatio));engine.resize();cam.fov=Math.max(.55,.46/engine.getAspectRatio(cam))}
addEventListener('resize',resize);resize();
engine.runRenderLoop(()=>{
 if(playing)t+=Math.min(.08,engine.getDeltaTime()/1000)*(slow?.32:1);
 const u=t%1.8,air=mode==='jump'&&u<.86;
 const y=air?Math.max(0,9.45*u-11*u*u):0;
 cam.position.y=1.26+y*.94;
 hero.animate({x:0,y,on:!air,face:1,vx:mode==='idle'?0:5,vy:air?9.45-22*u:0,stun:0},t);
 hero.root.rotation.y=Number(angle.value)*Math.PI/180;scene.render()
});
`,
    },
    bundle: true,
    write: false,
  })
  .outputFiles[0].text.replaceAll(
    "mural.webp",
    "data:image/webp;base64," +
      fs.readFileSync(path.join(dir, "mural.webp")).toString("base64"),
  );
const vendor = path.join(dir, "../space-dodger/vendor"),
  engine = fs.readFileSync(path.join(vendor, "babylon-9.31.0.js"), "utf8"),
  license = fs.readFileSync(path.join(vendor, "BABYLON-LICENSE.md"), "utf8");
fs.writeFileSync(
  process.argv[2],
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Signal runner | Orlando East</title>
<style>body{background:#1b1129;color:#fff1cc;margin:0;text-align:center;font:16px system-ui}h1{font-size:clamp(22px,4vw,36px);margin:.5em}small{display:block;color:#ffbf40;letter-spacing:.16em;padding-top:16px}canvas{display:block;width:100%;height:clamp(280px,57vh,700px)}button{background:#392746;color:white;font:bold 15px system-ui;border:1px solid #88649d;padding:11px 16px;margin:3px;border-radius:20px;cursor:pointer}button:hover,button[aria-pressed=true]{color:#211535;background:#4af5eb}input{width:min(78vw,420px);accent-color:#ffbf40;vertical-align:middle;height:40px}</style>
<small>KASI QUEST 2 &nbsp; / &nbsp; ORLANDO EAST</small><h1>Signal runner</h1><canvas aria-label="Rotating three-dimensional runner"></canvas>
<div><button data-mode="idle" aria-pressed="true">Idle</button><button data-mode="run">Run</button><button data-mode="jump">Jump</button><button id="pause">Pause</button><button id="slow" aria-pressed="false">Slow motion</button></div>
<label>Turn <input type="range" min="-180" max="180" value="36"></label>
<div><button data-angle="90">Front</button><button data-angle="0">Side</button><button data-angle="-90">Back</button></div>
<template>${license.replaceAll("<", "&lt;")}</template><script>${engine.replaceAll("</script", "<\\/script")}</script><script>${code}</script>`,
);
