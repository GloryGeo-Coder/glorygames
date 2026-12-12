(function(r,f){const data=typeof module==='object'&&module.exports?require('./chemistry-art-data.js'):r.ScienceChemistryArtData,api=f(r,data);if(typeof module==='object'&&module.exports)module.exports=api;else r.ScienceChemistryArt=api;})(typeof globalThis!=='undefined'?globalThis:this,function(r,data){'use strict';data||={src:'assets/chemistry/characters.png',bounds:{hero:[80,140],mentor:[80,140],helper:[115,90],patrol:[130,95]}};
const clips={hero:{idle:[0],run:[1,2,3,4],rise:[5],fall:[6],land:[7],inspect:[8,9],hurt:[10],cheer:[11]},mentor:{idle:[12],talk:[12,13,14],cheer:[15]},helper:{hover:[16,17],scan:[18,17],cheer:[19]},patrol:{hover:[20,21,22],bump:[23]}};
const cache=new Map();let atlas=null;
function image(src,fallback){if(cache.has(src))return cache.get(src);const e={image:null,ready:false,failed:false};cache.set(src,e);if(!r.Image)return e;const im=new r.Image();e.image=im;im.onload=()=>{e.ready=true;if(r.dispatchEvent&&r.Event)r.dispatchEvent(new r.Event('science-art-ready'));};im.onerror=()=>{if(fallback){const old=fallback;fallback=null;im.src=old;}else e.failed=true;};im.src=src;return e;}
function load(){if(!atlas)atlas=image('./'+data.src);return atlas;}
function frame(kind,state,time=0,reduced=false){const list=clips[kind]?.[state]||Object.values(clips[kind]||{})[0];if(!list)return null;const t=Number.isFinite(time)?Math.max(0,time):0,n=list[reduced?0:Math.floor(t*(state==='run'?10:4))%list.length];return {index:n,x:n%4*160,y:Math.floor(n/4)*192,w:160,h:192};}
function draw(ctx,kind,p){const f=frame(kind,p.state,p.time,p.reduced),a=load();if(!a.ready||!f||!data.bounds[kind])return false;const [bw,bh]=data.bounds[kind];ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h);ctx.scale((p.facing===-1?-1:1)*p.w/bw,p.h/bh);const bob=p.reduced?0:Math.sin((p.time||0)*(kind==='helper'||kind==='patrol'?4:2))*1.3;ctx.drawImage(a.image,f.x,f.y,160,192,-80,-166+bob,160,192);ctx.restore();return true;}
function background(ctx,index,w,h,location){const names=['storeroom','storeroom','workshop','workshop','archive'],old=['bg-lab-safety.png','bg-states-matter.png','bg-scientific-method.png','bg-energy-lab.png','bg-science-boss.png'],name=location||names[index]||names[0],src='./assets/chemistry/'+name+'.webp',e=image(src,'./assets/backgrounds/'+(old[index]||old[2]));
 // Reuse the three illustrated academy locations; request only the current location.
 ctx.fillStyle='#0d233b';ctx.fillRect(-1,-1,w+2,h+2);if(e.ready){const im=e.image,s=Math.max((w+2)/im.naturalWidth,(h+2)/im.naturalHeight);ctx.drawImage(im,(w-im.naturalWidth*s)/2,(h-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);}const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#06132b18');g.addColorStop(1,'#06132bb0');ctx.fillStyle=g;ctx.fillRect(-1,-1,w+2,h+2);}
// Draw the three investigation channels on the instrument itself. bench is null at the archive.
function coreInstrument(ctx, x, bench, solved, time, reduced) {
  const relay = bench === null;
  const restored = relay ? solved.length === 3 : solved.includes(bench);
  const accent = restored ? '#70ffca' : '#52dcff';
  const height = relay ? 150 : 103;
  const width = relay ? 138 : 122;
  const radius = relay ? 39 : 25;
  ctx.save();
  ctx.translate(x, 0);

  function panel(left, top, w, h, fill, rounding = 3) {
    ctx.beginPath();
    ctx.roundRect(left, top, w, h, rounding);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function face(points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  // A chamfered graphite cabinet, silver top and inset indicator glass.
  const half = width / 2;
  const metal = ctx.createLinearGradient(-half, 0, half, 0);
  metal.addColorStop(0, '#26314b');
  metal.addColorStop(.18, '#495672');
  metal.addColorStop(.24, '#252d48');
  metal.addColorStop(.84, '#142641');
  metal.addColorStop(1, '#394964');
  face([-half,-height+7,-half+9,-height,half-9,-height,half,-height+7,half-6,-3,half-14,0,-half+12,0,-half+4,-4],metal);
  panel(-half+7,-height+2,width-14,5,accent);
  panel(-half+10,-height+13,width-20,height-24,'#09172e',6);
  panel(-half+15,-17,width-30,3,'#7091b0');
  for (let i = 0; i < 3; i++) {
    const left = (i-1)*27-8, on = solved.includes(i);
    panel(left,-39,18,9,on ? '#84ffd5' : '#506181');
    if (on) panel(left+4,-37,10,2,'#eaffff',1);
  }
  for (const side of [-1, 1]) {
    const edge = side * (half - 8);
    panel(edge-2,-height+15,4,height-29,'#64899c',2);
    panel(edge-1,-height+17,2,9,'#b7d6db',1);
  }
  ctx.font = 'bold 18px system-ui';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3f5ff';
  ctx.fillText(relay ? 'ARCHIVE' : (restored ? '✓ ' : '') + (bench + 1),0,-52);

  // A floating double pyramid with bevels, an inner spine and a projector ring.
  const deck = -height-4;
  const centre = deck-radius*1.6-(reduced ? 0 : 2.5*Math.sin(time*1.6));
  const halo = ctx.createRadialGradient(0,centre,1,0,centre,radius*2);
  halo.addColorStop(0, restored ? '#66ffd982' : '#d274ff82');
  halo.addColorStop(.6, restored ? '#48c7ca35' : '#805eff40');
  halo.addColorStop(1,'#404ec400');
  ctx.fillStyle = halo;
  ctx.fillRect(-radius*2,centre-radius*2,radius*4,radius*4);
  ctx.beginPath();
  ctx.ellipse(0,deck,radius+9,5,0,0,Math.PI*2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  const beam = ctx.createLinearGradient(0,centre,0,deck);
  beam.addColorStop(0,'#927cff04');
  beam.addColorStop(1,restored?'#67ffcb45':'#58cfff48');
  face([-radius*.72,centre, radius*.72,centre,radius*.38,deck,-radius*.38,deck],beam);
  ctx.beginPath();
  ctx.ellipse(0,deck,radius*.5,2.4,0,0,Math.PI*2);
  ctx.fillStyle = '#e7faff';
  ctx.fill();
  ctx.translate(0,centre);
  ctx.scale(radius,radius);
  const seam = reduced ? .12 : .12+.13*Math.sin(time*.95);
  const tip = -1.55, base = 1.38;
  face([0,tip,-.86,-.12,seam,.08],restored?'#caffd8':'#e4c4ff');
  face([0,tip,seam,.08,.87,-.15],restored?'#63eec4':'#a078ff');
  face([0,tip,.87,-.15,.47,-.55],restored?'#2ab1ab':'#5149c5');
  face([-.86,-.12,0,base,seam,.08],restored?'#28b6b2':'#7641c1');
  face([seam,.08,0,base,.87,-.15],restored?'#47ffe1':'#54ceff');
  face([seam,.08,.27,.03,0,base],restored?'#e5ffed':'#dbc1ff');
  ctx.beginPath();
  ctx.moveTo(0,tip); ctx.lineTo(-.86,-.12); ctx.lineTo(0,base);
  ctx.moveTo(0,tip); ctx.lineTo(seam,.08); ctx.lineTo(.87,-.15);
  ctx.strokeStyle = restored ? '#dcfff1' : '#edd8ff';
  ctx.lineWidth = .042;
  ctx.stroke();
  face([-.56,-.25,-.14,-.96,-.25,-.24], '#ffffff80');
  face([seam,.08,.55,-.06,.12,.68], '#fff5ff57');
  ctx.restore();
}

return {load,draw,frame,background,coreInstrument,clips,data,status:()=>({ready:!!atlas?.ready,failed:!!atlas?.failed,backgrounds:[...cache].filter(([p])=>p.endsWith('.webp')).map(([src,e])=>({src,ready:e.ready,failed:e.failed}))})};});
