/* Four shared sheets; at most two painted habitat backgrounds. */
(function(root){'use strict';
 const bounds={"hero":[[0,44,384,451],[384,44,384,451],[768,44,384,451],[1152,44,384,451],[0,556,384,451],[384,556,384,451],[768,556,384,451],[1152,556,384,451]],"eco":[[30,27,217,229],[286,27,217,229],[542,27,217,229],[798,27,217,229],[16,256,227,248],[272,256,227,248],[528,256,227,248],[784,256,227,248],[47,526,166,230],[303,526,166,230],[559,526,166,230],[815,526,166,230],[37,781,173,227],[293,781,173,227],[549,781,173,227],[805,781,173,227],[25,1030,213,250],[281,1030,213,250],[537,1030,213,250],[793,1030,213,250],[20,1280,216,226],[276,1280,216,226],[532,1280,216,226],[788,1280,216,226]],"hazards":[[8,24,349,298],[370,24,349,298],[732,24,349,298],[1094,24,349,298],[11,366,340,358],[373,366,340,358],[735,366,340,358],[1097,366,340,358],[21,724,329,339],[383,724,329,339],[745,724,329,339],[1107,724,329,339]],"boss-power":[[0,65,384,447],[384,65,384,447],[768,65,384,447],[1152,65,384,447],[33,512,351,440],[417,512,339,438],[788,512,346,446],[1162,512,343,441]]},files={hero:'hero-sheet.png',eco:'eco-sheet.png',hazards:'hazards-sheet.png','boss-power':'boss-power-sheet.png'},rows={solar:0,tree:1,water:2,battery:3,recycle:4,wind_turbine:5,pollution_cloud:0,factory:1,wildfire:2},powers={shield:4,magnet:5,freeze:6,life:7};
 const frame=(t,count=4,reduced=false)=>reduced?0:Math.floor(t*8)%count;
 function cover(iw,ih,w,h){const scale=Math.max(w/iw,h/ih);return {x:(w-iw*scale)/2,y:(h-ih*scale)/2,w:iw*scale,h:ih*scale};}
 function create(ctx,engine,{ImageClass=root.Image,reducedMotion=false}={}){
  const habitat=root.ClimateHabitat.create(ctx,engine,reducedMotion);
  const sheets={},scenes=new Map();let selected='';
  function load(src,done){if(!ImageClass)return;const image=new ImageClass();image.onload=()=>done(image.naturalWidth>0?image:null);image.onerror=()=>done(null);image.src=src;}
  for(const[k,f]of Object.entries(files))load('./assets/animated/'+f,image=>sheets[k]=image);
  function select(level){selected=level.background;if(scenes.has(selected))return;const entry={image:null};scenes.set(selected,entry);
   const key=selected;
   function ready(image){if(scenes.get(key)===entry)entry.image=image;}
   if(level.bg===0)load('./assets/backgrounds/solstice.webp',image=>{if(!image&&scenes.get(key)===entry)load(key,ready);else ready(image);});
   else load(key,ready);
   while(scenes.size>2)scenes.delete(scenes.keys().next().value);}
  function sprite(sheet,cell,o,flip=false){const image=sheets[sheet],b=bounds[sheet]?.[cell];if(!image||!b)return false;const scale=Math.min(o.w/b[2],o.h/b[3]),dw=b[2]*scale,dh=b[3]*scale;ctx.save();ctx.translate(o.x+o.w/2,o.y+o.h/2);if(flip)ctx.scale(-1,1);ctx.drawImage(image,...b,-dw/2,-dh/2,dw,dh);ctx.restore();return true;}
  function draw(){const s=engine.state,p=engine.player,w=engine.W,h=engine.H,t=s.time,bg=scenes.get(selected)?.image;ctx.clearRect(0,0,w,h);habitat.world(bg);
   if(s.boss&&!s.boss.defeated){const size=Math.min(w*.32,h*.32,145),o={x:s.boss.x-size/2,y:6,w:size,h:size};ctx.save();ctx.globalAlpha=.88;sprite('boss-power',frame(s.boss.age,4,reducedMotion),o);ctx.restore();const bw=Math.min(w*.4,180);ctx.fillStyle='#19362b';ctx.fillRect((w-bw)/2,size+8,bw,5);ctx.fillStyle='#f2c967';ctx.fillRect((w-bw)/2,size+8,bw*s.boss.health/s.boss.maxHealth,5);}
   for(const it of s.items){if(it.warning>0){ctx.save();ctx.globalAlpha=.7;ctx.fillStyle='#ffbb71';ctx.beginPath();ctx.moveTo(it.x+it.w/2,8);ctx.lineTo(it.x+it.w/2-7,1);ctx.lineTo(it.x+it.w/2+7,1);ctx.closePath();ctx.fill();ctx.strokeStyle='#ff845c';ctx.setLineDash([4,6]);ctx.strokeRect(it.x,12,it.w,Math.min(h*.18,55));ctx.restore();continue;}
    const pulse=reducedMotion?0:Math.sin(it.age*4)*1.5,o={x:it.x,y:it.y+pulse,w:it.w,h:it.h};habitat.marker(it,o,s);let drawn=false;if(it.power)drawn=sprite('boss-power',powers[it.kind],o);else drawn=sprite(it.good?'eco':'hazards',rows[it.kind]*4+frame(it.age,4,reducedMotion),o);if(!drawn){ctx.fillStyle=it.good?'#a3ef7c':'#f28c6c';ctx.beginPath();ctx.arc(it.x+it.w/2,it.y+it.h/2,it.w*.35,0,Math.PI*2);ctx.fill();}}
   // Advance on distance so the hero plants his feet at rest and at the walls.
   const running=Math.abs(p.vx)>1&&p.x>4&&p.x<w-p.w-4,cycle=p.stride/3.6;
   const phase=cycle*Math.PI*4,step=reducedMotion?0:running?Math.sin(phase):0;
   const bounce=reducedMotion?0:running?Math.abs(step)*.059:0;
   const catchLift=reducedMotion?0:Math.sin(Math.PI*Math.min(1,(t-p.caughtAt)/.3));
   const breath=reducedMotion||running?0:Math.sin(t*3.3)*.016;
   const f=running?frame(cycle,8,reducedMotion):0;
   ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h);
   ctx.fillStyle='#10282188';ctx.beginPath();ctx.ellipse(0,0,p.w*(.4-bounce),p.h*.062,0,0,Math.PI*2);ctx.fill();
   ctx.translate(0,-p.h*(bounce+catchLift*.08));
   ctx.rotate(p.facing*((running?.025:-.1)+step*.045-catchLift*.085));
   ctx.scale(1-breath,1+breath);
   if(s.invuln>0&&s.hits&&!reducedMotion&&Math.sin(t*24)>0)ctx.globalAlpha=.65;
   if(!sprite('hero',f,{x:-p.w*.62,y:-p.h*1.24,w:p.w*1.24,h:p.h*1.25},p.facing<0)){
    ctx.fillStyle='#7edc86';ctx.beginPath();ctx.arc(0,-p.h/2,p.w*.32,0,Math.PI*2);ctx.fill();
   }
   ctx.restore();
   if(s.shieldTimer>0){ctx.strokeStyle='#b1ffc6';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x+p.w/2,p.y+p.h/2,p.w*.55,p.h*.55,0,0,Math.PI*2);ctx.stroke();}
   if(s.magnetTimer>0){ctx.strokeStyle='#7eebee';ctx.setLineDash([4,5]);ctx.beginPath();ctx.ellipse(p.x+p.w/2,p.y+p.h/2,p.w*.9,p.h*.7,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
   if(s.freezeTimer>0){ctx.fillStyle='rgba(90,220,255,.08)';ctx.fillRect(0,0,w,h);}
   for(const q of s.particles){if(reducedMotion)break;ctx.save();ctx.globalAlpha=1-q.age/q.life;ctx.fillStyle=q.color;ctx.fillRect(q.x,q.y,3,3);ctx.restore();}
   for(const f of s.floats){ctx.save();ctx.globalAlpha=1-f.age/f.life;ctx.font='800 '+Math.max(11,Math.min(17,w*.04))+'px system-ui';ctx.textAlign='center';ctx.strokeStyle='#183329';ctx.lineWidth=3;ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);ctx.restore();}
  }
  return {draw,select,get sceneCount(){return scenes.size;},get sheetCount(){return Object.values(sheets).filter(Boolean).length;}};
 }
 const api={create,cover,frame,bounds,files};if(typeof module==='object'&&module.exports)module.exports=api;else root.ClimateRenderer=api;
})(typeof window!=='undefined'?window:globalThis);
