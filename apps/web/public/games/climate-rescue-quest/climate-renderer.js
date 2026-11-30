/* Four shared sheets; at most two stationary habitat backgrounds. */
(function(root){'use strict';
 const bounds={"hero":[[0,44,384,451],[384,44,384,451],[768,44,384,451],[1152,44,384,451],[0,556,384,451],[384,556,384,451],[768,556,384,451],[1152,556,384,451]],"eco":[[30,27,217,229],[286,27,217,229],[542,27,217,229],[798,27,217,229],[16,256,227,248],[272,256,227,248],[528,256,227,248],[784,256,227,248],[47,526,166,230],[303,526,166,230],[559,526,166,230],[815,526,166,230],[37,781,173,227],[293,781,173,227],[549,781,173,227],[805,781,173,227],[25,1030,213,250],[281,1030,213,250],[537,1030,213,250],[793,1030,213,250],[20,1280,216,226],[276,1280,216,226],[532,1280,216,226],[788,1280,216,226]],"hazards":[[8,24,349,298],[370,24,349,298],[732,24,349,298],[1094,24,349,298],[11,366,340,358],[373,366,340,358],[735,366,340,358],[1097,366,340,358],[21,724,329,339],[383,724,329,339],[745,724,329,339],[1107,724,329,339]],"boss-power":[[0,65,384,447],[384,65,384,447],[768,65,384,447],[1152,65,384,447],[33,512,351,440],[417,512,339,438],[788,512,346,446],[1162,512,343,441]]},files={hero:'hero-sheet.png',eco:'eco-sheet.png',hazards:'hazards-sheet.png','boss-power':'boss-power-sheet.png'},rows={solar:0,tree:1,water:2,battery:3,recycle:4,wind_turbine:5,pollution_cloud:0,factory:1,wildfire:2},powers={shield:4,magnet:5,freeze:6,life:7};
 const frame=(t,count=4,reduced=false)=>reduced?0:Math.floor(t*8)%count;
 function cover(iw,ih,w,h){const scale=Math.max(w/iw,h/ih);return {x:(w-iw*scale)/2,y:(h-ih*scale)/2,w:iw*scale,h:ih*scale};}
 function create(ctx,engine,{ImageClass=root.Image,reducedMotion=false}={}){
  const sheets={},scenes=new Map();let selected='';
  function load(src,done){if(!ImageClass)return;const image=new ImageClass();image.onload=()=>done(image.naturalWidth>0?image:null);image.onerror=()=>done(null);image.src=src;}
  for(const[k,f]of Object.entries(files))load('./assets/animated/'+f,image=>sheets[k]=image);
  function select(level){selected=level.background;if(scenes.has(selected))return;const entry={image:null};scenes.set(selected,entry);load(selected,image=>{if(scenes.get(selected)===entry)entry.image=image;});while(scenes.size>2)scenes.delete(scenes.keys().next().value);}
  function sprite(sheet,cell,o,flip=false){const image=sheets[sheet],b=bounds[sheet]?.[cell];if(!image||!b)return false;const scale=Math.min(o.w/b[2],o.h/b[3]),dw=b[2]*scale,dh=b[3]*scale;ctx.save();ctx.translate(o.x+o.w/2,o.y+o.h/2);if(flip)ctx.scale(-1,1);ctx.drawImage(image,...b,-dw/2,-dh/2,dw,dh);ctx.restore();return true;}
  function draw(){const s=engine.state,p=engine.player,w=engine.W,h=engine.H,t=s.time,bg=scenes.get(selected)?.image;ctx.clearRect(0,0,w,h);if(bg){const box=cover(bg.naturalWidth,bg.naturalHeight,w,h);ctx.drawImage(bg,box.x,box.y,box.w,box.h);}else{const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#225a43');g.addColorStop(1,'#0a292b');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
   ctx.fillStyle='rgba(5,26,20,.16)';ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(10,38,22,.4)';ctx.fillRect(0,h-12,w,12);
   if(!reducedMotion){
    // Short wind ribbons stay high in the habitat, apart from falling collectibles.
    ctx.save();ctx.lineWidth=1.5;ctx.lineCap='round';
    for(let i=0;i<3;i++){
     const length=w*(.09+i*.018),span=w+length;
     const x=((i+.5)*span/3+t*(9+3*i))%span-length;
     const y=h*(.12+i*.065)+Math.sin(t*.28+i)*3;
     ctx.strokeStyle='rgba(231,249,233,.23)';
     ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+length*.25,y-6,x+length*.65,y+5,x+length,y-2);ctx.stroke();
    }
    ctx.restore();
   }
   if(s.boss&&!s.boss.defeated){const size=Math.min(w*.32,h*.32,145),o={x:s.boss.x-size/2,y:6,w:size,h:size};ctx.save();ctx.globalAlpha=.88;sprite('boss-power',frame(s.boss.age,4,reducedMotion),o);ctx.restore();const bw=Math.min(w*.4,180);ctx.fillStyle='#19362b';ctx.fillRect((w-bw)/2,size+8,bw,5);ctx.fillStyle='#f2c967';ctx.fillRect((w-bw)/2,size+8,bw*s.boss.health/s.boss.maxHealth,5);}
   for(const it of s.items){if(it.warning>0){ctx.save();ctx.globalAlpha=.7;ctx.fillStyle='#ffbb71';ctx.beginPath();ctx.moveTo(it.x+it.w/2,8);ctx.lineTo(it.x+it.w/2-7,1);ctx.lineTo(it.x+it.w/2+7,1);ctx.closePath();ctx.fill();ctx.strokeStyle='#ff845c';ctx.setLineDash([4,6]);ctx.strokeRect(it.x,12,it.w,Math.min(h*.18,55));ctx.restore();continue;}
    const pulse=reducedMotion?0:Math.sin(it.age*4)*1.5,o={x:it.x,y:it.y+pulse,w:it.w,h:it.h};let drawn=false;if(it.power)drawn=sprite('boss-power',powers[it.kind],o);else drawn=sprite(it.good?'eco':'hazards',rows[it.kind]*4+frame(it.age,4,reducedMotion),o);if(!drawn){ctx.fillStyle=it.good?'#a3ef7c':'#f28c6c';ctx.beginPath();ctx.arc(it.x+it.w/2,it.y+it.h/2,it.w*.35,0,Math.PI*2);ctx.fill();}}
   ctx.save();ctx.filter='drop-shadow(0px 2px 1px #09281f)';if(s.invuln>0&&!reducedMotion&&Math.sin(t*24)>0)ctx.globalAlpha=.6;const f=frame(Math.abs(p.vx)>1?t:t*.15,8,reducedMotion);if(!sprite('hero',f,{x:p.x-p.w*.1,y:p.y-p.h*.14,w:p.w*1.2,h:p.h*1.2},p.facing<0)){ctx.fillStyle='#7edc86';ctx.beginPath();ctx.arc(p.x+p.w/2,p.y+p.h/2,p.w*.32,0,Math.PI*2);ctx.fill();}ctx.restore();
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
