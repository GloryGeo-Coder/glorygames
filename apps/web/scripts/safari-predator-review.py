"""Build a self-contained model viewer from the in-game predator rigs."""
from pathlib import Path
import base64
import sys

game = Path(__file__).resolve().parents[1] / 'public/games/safari-tycoon'
vendor = game.parent / 'space-dodger/vendor'
template = r'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Sunbird Reserve · Wildlife study</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#071c1d;color:#fffbec;font:16px/1.45 system-ui}main{margin:auto;max-width:1100px;padding:clamp(12px,3vw,36px)}header{display:flex;align-items:center;justify-content:space-between;gap:10px}small{letter-spacing:.17em;color:#f5c885;font-size:12px;font-weight:700}h1{margin:4px 0 16px;font:clamp(28px,4vw,48px) Georgia}button,select{font:inherit;font-weight:600;color:inherit;background:#153338;border:1px solid #517778;border-radius:22px;padding:10px 16px;cursor:pointer}button[aria-pressed=true]{background:#f3ce83;color:#1d291d}button:hover,select:hover{border-color:#ffdd94}nav,.rail,label{display:flex;gap:8px;flex-wrap:wrap;align-items:center}nav{margin-bottom:16px}.rail{margin:16px 0;justify-content:space-between}input{accent-color:#fad189;width:150px}.stage{position:relative;overflow:hidden;border-radius:26px;border:1px solid #936d45;background:#523d2b;isolation:isolate}.stage:before{content:'';position:absolute;inset:-25px;background:linear-gradient(#3a30233b,#af66214f),url(PLATE) 25% 92% / 205% auto;filter:blur(9px) brightness(.73);z-index:-2}.stage.cool:before{filter:blur(9px) brightness(.42) saturate(.4) hue-rotate(170deg)}.stage #floor{position:absolute;inset:0;pointer-events:none;z-index:-1}.stage:after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#27170477,transparent 30%);z-index:-1}canvas{width:100%;display:block;aspect-ratio:2/1;touch-action:pan-y;cursor:ew-resize}p{color:#b9cfca;margin:8px 0}#tag{position:absolute;bottom:4%;left:4%;font:italic clamp(15px,2.4vw,25px) Georgia;color:#fff0cc}a{color:#ffdc91}button:focus-visible,select:focus-visible{outline:3px solid #ffe3a5}@media(max-width:640px){canvas{aspect-ratio:1.35}nav{gap:5px}button,select{font-size:13px;padding:10px 11px}small{font-size:10px}label,p{font-size:13px}.rail{gap:12px}input{width:119px}}
</style></head><body>
<main><header><div><small>SAFARI TYCOON　/　AFTER SUNSET</small><h1>Wildlife up close</h1></div><button id="light">Moonlight</button></header>
<nav aria-label="Choose an animal"></nav>
<div class="stage"><canvas id="floor" aria-hidden="true"></canvas><canvas id="view" aria-label="Animated 3D wildlife"></canvas><div id="tag"></div></div>
<div class="rail"><button id="motion">Pause</button>
<label>Movement <select id="pace"><option value="1">Walk</option><option value=".35">Slow motion</option><option value="0">Stand</option></select></label>
<label>Turn <input aria-label="Turn" id="angle" type="range" min="-180" max="180" value="-18"></label>
<label>Zoom <input aria-label="Zoom" id="zoom" type="range" min="75" max="210" value="100"></label></div>
<p id="tip"></p><p>Drag to rotate each model. Use slow motion to study the gait. This viewer leaves mission saves untouched.</p>
</main><script>ENGINE_SOURCE</script><script>RIG_SOURCE</script><script>
const el=id=>document.getElementById(id),canvas=el('view'),B=BABYLON;
const engine=new B.Engine(canvas,true,{alpha:true}),scene=new B.Scene(engine);
scene.useRightHandedSystem=true;scene.clearColor=new B.Color4(0,0,0,0);
const camera=new B.FreeCamera('Portrait',new B.Vector3(0,0,350),scene);
camera.setTarget(B.Vector3.Zero());camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
function size(){
 const w=canvas.clientWidth,h=canvas.clientHeight,f=Math.min(devicePixelRatio,2);
 engine.setSize(Math.round(w*f),Math.round(h*f));
 el('floor').width=canvas.width;el('floor').height=canvas.height;
 const half=Math.max(62,101*h/w)*100/+el('zoom').value;
 Object.assign(camera,{orthoTop:half,orthoBottom:-half,orthoLeft:-half*w/h,orthoRight:half*w/h});
}
size();window.onresize=size;el('zoom').oninput=size;
function group(parent,x=0,y=0,z=0){const n=new B.TransformNode('joint',scene);n.parent=parent;n.position.set(x,y,z);return n}
function place(root,x,y,k,turn,pitch){
 root.position.set(16*Math.cos(turn),-38,0);
 root.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.X,pitch).multiply(B.Quaternion.RotationAxis(B.Axis.Y,turn));
}
const floor=el('floor'),shade=floor.getContext('2d');
function shadow(x,y,w,h,alpha){
 const px=floor.width/(camera.orthoRight-camera.orthoLeft);
 shade.save();shade.translate(floor.width*.5+(x+16*Math.cos(+el('angle').value*Math.PI/180))*px,
   floor.height*.5+(y+38)*px);
 shade.scale(w*px,h*px);
 const g=shade.createRadialGradient(0,0,.05,0,0,1);
 g.addColorStop(0,'rgba(17,9,3,'+alpha+')');g.addColorStop(1,'rgba(18,9,3,0)');
 shade.fillStyle=g;shade.fillRect(-1,-1,2,2);shade.restore();
}
const {build,pose}=predatorRigs(group,place,shadow,scene);
const names=['Caracal','Spotted hyena','Leopard','Older cub','Younger cub'];
const tips=['Look for black ear tufts and a twitch as the caracal listens.','Watch the shoulders and neck as the hyena lowers its muzzle.','Watch the mother look back and follow the curl of her tail.','Compare the shorter stride and rounder face with the adult.','Watch the younger cub stop to sniff and then catch up.'];
const rigs=[];let current=0,t=0,distance=0,paused=false,cool=false;
names.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;b.onclick=()=>select(i);document.querySelector('nav').append(b)});
function select(i){
 rigs[current]?.root.setEnabled(false);current=i;
 rigs[i]??=build(Math.min(i,2),Math.max(0,i-2));
 el('tag').textContent=names[i];el('tip').textContent=tips[i];
 document.querySelectorAll('nav button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
}
select(2);
el('motion').onclick=()=>{paused=!paused;el('motion').textContent=paused?'Resume':'Pause'};
el('light').onclick=()=>{cool=!cool;el('light').textContent=cool?'Sunrise':'Moonlight';document.querySelector('.stage').classList.toggle('cool',cool)};
let start;
canvas.onpointerdown=e=>{start=[e.clientX,+el('angle').value];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(start)el('angle').value=start[1]+(e.clientX-start[0])*330/canvas.clientWidth};
canvas.onlostpointercapture=()=>start=null;
engine.runRenderLoop(()=>{
 if(document.hidden)return;
 const rate=+el('pace').value,dt=paused?0:Math.min(.08,engine.getDeltaTime()*.001)*(rate||1);
 t+=dt;
 const pause=Math.min(1,Math.max(0,(Math.sin(t*.96)-.51)*3.4)),look=pause*pause*(3-2*pause);
 const speed=rate?1-look:0;
 distance+=dt*speed*(current>2?43:31);
 shade.clearRect(0,0,floor.width,floor.height);
 pose(rigs[current],{x:0,y:0,k:1,turn:+el('angle').value*Math.PI/180,z:0,t,distance,speed,
    attention:look,sniff:current===1||current===4?look:0,look:current===2?look:0,day:cool?.04:1});
 scene.render();
});
</script></body></html>'''
plate = 'data:image/webp;base64,' + base64.b64encode((game / 'dry.webp').read_bytes()).decode()
engine = (vendor / 'babylon-9.31.0.js').read_text(encoding='utf8')
rigs = (game / 'predators.js').read_text(encoding='utf8')
license_text = (vendor / 'BABYLON-LICENSE.md').read_text(encoding='utf8').replace('--', '- -')
page = template.replace('PLATE', plate).replace('RIG_SOURCE', rigs)
page = page.replace('ENGINE_SOURCE', engine.replace('</script', r'<\/script'))
Path(sys.argv[1]).write_text(page + '<!--' + license_text + '-->', encoding='utf8')
