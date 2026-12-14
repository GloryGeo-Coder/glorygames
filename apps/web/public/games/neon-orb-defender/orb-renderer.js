/* Animated transparent sheets and stationary cover scenes; no full-campaign image preload. */
(function(root){
 'use strict';
 const files={rogue:'rogue-walk-sheet.png',drone:'drone-flight-sheet.png',boss:'omega-core-sheet.png',robots:'../../reinforcements/robots-atlas.png',drones:'../../reinforcements/drones-atlas.png',bosses:'../../reinforcements/bosses-atlas.png',items:'../../reinforcements/items-atlas.png',effects:'../../reinforcements/effects-atlas.png',ally:'../../reinforcements/ally-atlas.png'};
 const atlasBounds={"robots":[[36,53,256,245],[355,42,257,258],[672,50,246,251],[982,50,241,251],[24,334,282,269],[337,333,283,272],[648,334,288,272],[959,326,278,279],[59,641,219,299],[371,636,239,304],[670,640,249,300],[994,640,225,300],[24,940,286,275],[338,940,282,277],[643,940,286,276],[949,940,285,276]],"drones":[[38,45,253,228],[331,54,271,220],[632,120,299,153],[953,126,269,149],[21,406,291,161],[336,395,289,176],[629,420,311,143],[943,425,289,142],[51,680,234,208],[352,675,241,217],[664,677,246,217],[960,686,284,198],[11,1011,303,154],[314,1006,313,160],[627,1008,313,153],[940,1011,297,151]],"bosses":[[14,28,300,286],[314,27,312,287],[633,31,307,283],[940,19,288,295],[10,314,304,296],[314,314,313,296],[627,314,313,290],[940,314,306,301],[11,647,303,293],[341,643,286,297],[627,644,313,296],[940,649,303,291],[22,940,292,285],[314,940,300,287],[652,940,288,295],[940,940,300,281]],"items":[[27,87,287,204],[314,67,302,234],[711,55,166,256],[1011,56,159,254],[30,375,284,222],[314,345,303,261],[657,362,270,245],[970,357,250,256],[44,651,260,259],[351,651,276,289],[627,650,305,264],[968,657,255,246],[26,964,288,220],[314,940,281,282],[632,997,294,137],[943,997,290,137]],"effects":[[91,123,191,118],[357,91,244,182],[667,58,251,232],[980,92,205,182],[67,361,210,217],[339,333,261,264],[648,341,257,263],[967,356,250,220],[62,671,208,195],[353,651,240,289],[650,642,255,298],[985,669,207,199],[83,991,177,168],[335,940,292,254],[627,940,292,274],[961,964,246,220]],"ally":[[93,60,252,417],[462,60,253,417],[824,60,261,416],[1212,60,251,416],[78,560,266,415],[450,560,263,414],[832,560,253,415],[1217,557,254,418]]};
 const itemCells={life:0,health:1,shield:2,energy:3,weapon:4,emp:5,key:6,chip:7,repair:8,armor:9,orb:10,score:11,dash:12,jump:13,bolt:14,enemyBolt:15};
 const enemyRows={bladeBot:['robots',0],siegeWalker:['robots',1],rocketBot:['robots',2],phaseBot:['robots',3],swarmDrone:['drones',0],bomberDrone:['drones',1],arcDrone:['drones',2],interceptor:['drones',3]};
 function frame(time,moving=true,reduced=false){return reduced?0:moving?Math.floor(time*12)%8:Math.floor(time*1.5)%2;}
 function cover(iw,ih,w,h,cropTop=0){const sy=ih*cropTop,sh=ih-sy,r=Math.max(w/iw,h/sh);return {sx:0,sy,sw:iw,sh,x:(w-iw*r)/2,y:(h-sh*r)/2,w:iw*r,h:sh*r};}
 function create(ctx,engine,{ImageClass=root.Image,reducedMotion=false}={}){
  const sheets={},requested=new Set(),backgrounds=new Map();let selected='';
  function picture(src,done){if(!ImageClass)return null;const image=new ImageClass();image.onload=()=>done(image.naturalWidth>0?image:null);image.onerror=()=>done(null);image.src=src;return image;}
  function loadSheet(name){if(requested.has(name))return;requested.add(name);picture('./assets/sprites/animated/'+files[name],image=>sheets[name]=image);}
  for(const name of['rogue','drone','robots','drones','items'])loadSheet(name);
  function select(level){if(level.rescue)loadSheet('ally');selected=level.background;if(backgrounds.has(selected))return;const key=selected,entry={image:null};backgrounds.set(key,entry);picture(key,image=>{if(backgrounds.get(key)===entry)entry.image=image;});while(backgrounds.size>2)backgrounds.delete(backgrounds.keys().next().value);}
  const round=(x,y,w,h,r)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);};
  function sprite(name,o,t,flip=false,moving=true){const image=sheets[name];if(!image)return false;const f=frame(t,moving,reducedMotion),sw=image.naturalWidth/4,sh=image.naturalHeight/2,dh=o.h*1.2,dw=dh*.75;ctx.save();ctx.filter='brightness(1.25)';ctx.translate(o.x+o.w/2,o.y+o.h);if(flip)ctx.scale(-1,1);ctx.drawImage(image,(f%4)*sw,Math.floor(f/4)*sh,sw,sh,-dw/2,-dh*1.02,dw,dh);ctx.restore();return true;}
  function atlas(name,cell,x,y,w,h,flip=false,angle=0){
   const image=sheets[name],b=atlasBounds[name]?.[cell];if(!image||!b)return false;
   const scale=Math.min(w/b[2],h/b[3]),dw=b[2]*scale,dh=b[3]*scale;
   ctx.save();ctx.translate(x+w/2,y+h/2);if(angle)ctx.rotate(angle);if(flip)ctx.scale(-1,1);ctx.drawImage(image,...b,-dw/2,-dh/2,dw,dh);ctx.restore();return true;
  }
  function actor(name,row,o,t,flip=false){const f=reducedMotion?0:Math.floor(t*10)%4;return atlas(name,row*4+f,o.x-o.w*.08,o.y-o.h*.1,o.w*1.16,o.h*1.16,flip);}
  function icon(kind,o,angle=0){return atlas('items',itemCells[kind]??3,o.x,o.y,o.w,o.h,false,angle);}
  function robot(o,color,t,fly=false){const u=engine.U,cx=o.x+o.w/2,cy=o.y+o.h/2;ctx.fillStyle='#0d1d38';ctx.strokeStyle=color;ctx.lineWidth=1.5;round(o.x,o.y,o.w,o.h*.65,7*u);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.fillRect(o.x+o.w*.15,o.y+o.h*.2,o.w*.7,Math.max(2,o.h*.07));if(fly){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*o.w*.4,cy);ctx.lineTo(cx+s*o.w*.65,cy+(reducedMotion?0:Math.sin(t*9)*5*u));ctx.stroke();}}else{for(const s of[-1,1]){const swing=reducedMotion?0:Math.sin(t*10+s)*o.w*.12;ctx.fillStyle='#102c46';ctx.fillRect(cx+s*o.w*.25-4*u+ swing,o.y+o.h*.62,8*u,o.h*.35);}}}
  function meter(o,hp,max,color){ctx.fillStyle='#030917';ctx.fillRect(o.x,o.y-6,o.w,3);ctx.fillStyle=color;ctx.fillRect(o.x,o.y-6,o.w*Math.max(0,hp/max),3);}
  function warning(o){if(!(o.warning>0)||!o.aim)return;ctx.save();ctx.strokeStyle='#ffd76d';ctx.lineWidth=1;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(o.x+o.w/2,o.y+o.h/2);ctx.lineTo(o.aim.x,o.aim.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffd76d';ctx.beginPath();ctx.arc(o.x+o.w/2,o.y+o.h/2,Math.max(3,5*engine.U),0,Math.PI*2);ctx.fill();atlas('effects',8+(reducedMotion?0:Math.floor(engine.state.time*8)%4),o.x+o.w/2-11,o.y-25,22,22);ctx.restore();}
  const tau=Math.PI*2;
  function beam(x,y,r,color){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function polygon(color,...pts){
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
   for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
   ctx.closePath();ctx.fill();
  }
  function arc(x,y,r,a,b,weight,color){
   ctx.strokeStyle=color;ctx.lineWidth=weight;
   ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke();
  }
  // Far relay, patrols and nearer buttresses move at different depths.
  // Only the small green-ringed objective on the deck can take damage.
  function district(s,w,h,gy,u,track,t){
   ctx.save();
   const r=Math.min(w*.157,h*.167),cx=w*.5-track*2,cy=gy*.49;
   const base=gy*.79;
   const hue=['#20dfff','#86eaff','#a894ff'][s.wave-1];
   beam(cx,cy,r*2.4,'#0e66f3b0');
   beam(w*.95,h*.54,w*.42,'#ff008147');
   beam(w*.12,h*.55,w*.36,'#8220ff45');
   polygon('#12152d',cx-r*.66,base,cx-r*.42,cy+r*.8,cx+r*.42,cy+r*.8,cx+r*.66,base);
   for(let i=-1;i<=1;i++){
    ctx.fillStyle=i?'#1279ce':'#5affff';ctx.fillRect(cx+i*r*.26-1,cy+r*.6,2,base-cy-r*.6);
   }
   for(let i=0;i<4;i++){
    const a=r*(.66+.22*i),y=base+i*r*.052;
    polygon('#101533',cx-a,y,cx+a,y,cx+a+r*.13,y+r*.07,cx-a-r*.13,y+r*.07);
    ctx.fillStyle=i===2?'#ed49ef':'#3888be';ctx.fillRect(cx-a,y,a*2,1.4);
   }
   beam(cx,base,r*.77,'#009dff87');
   for(let i=0;i<16;i++){
    ctx.fillStyle='#16bcff50';ctx.fillRect(cx-r*.32+Math.sin(i+t)*4,base+r*.25+i*r*.036,r*.67,1);
   }
   ctx.save();ctx.translate(cx,cy);
   arc(0,0,r,0,tau,r*.18,'#090f2e');
   arc(0,0,r*.87,0,tau,1.4,hue);
   for(let i=0;i<24;i++){
    const a=i*tau/24;
    arc(0,0,r,a,a+.22,r*.13,i%3?'#344882':'#6381bb');
    arc(0,0,r*1.12,a,a+.165,r*.035,i%4?'#4e8cff':'#ff55c4');
    if(i%3===0)arc(0,0,r*.76,a+t*.33,a+.38+t*.33,r*.032,'#bcffff');
   }
   const glass=ctx.createRadialGradient(0,0,0,0,0,r*.87);
   glass.addColorStop(0,'#18aaff');glass.addColorStop(.6,'#081458ec');glass.addColorStop(1,'#1768f9bf');
   ctx.fillStyle=glass;ctx.beginPath();ctx.arc(0,0,r*.856,0,tau);ctx.fill();
   beam(0,0,r*.72,'#00efffbe');
   const bob=Math.sin(t*2)*r*.045;
   ctx.translate(0,bob);
   for(let i=0;i<6;i++){
    const a=i*tau/6+t*.72,b=a+tau/6;
    if(Math.sin(a+.52)<0)continue;
    const x=r*.37*Math.cos(a),z=r*.37*Math.cos(b);
    polygon(['#4acfff','#1265ec','#07fffd','#097fee','#baefff','#30a8ff'][i],0,-r*.57,x,0,z,0);
    polygon(['#0665b6','#29ffff','#1788ff'][i%3],0,r*.57,x,0,z,0);
   }
   polygon('#e2ffff',0,-r*.52,-r*.046,0,0,r*.46,r*.046,0);
   ctx.restore();
   ctx.save();ctx.globalCompositeOperation='lighter';
   beam(cx,cy,r*.65,'#19bfff77');
   for(let i=0;i<8;i++){
    const a=i*tau/8+t*.14,x=cx+r*.85*Math.cos(a),y=cy+r*.85*Math.sin(a);
    beam(x,y,r*.27,'#009dffff');
    ctx.strokeStyle='#b1ffff';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r*.08*Math.cos(a+.6),y+r*.08*Math.sin(a+.6));
    ctx.lineTo(cx+1.14*r*Math.cos(a),cy+1.14*r*Math.sin(a));ctx.stroke();
   }
   ctx.restore();
   // Small silhouettes on the high rail are a flypast, behind the live wave.
   const dir=s.wave===2?-1:1,flight=((t/10+.36)%1)*1.5-.25;
   for(let i=-2;i<=2;i++){
    const x=w*(dir===1?flight:1-flight)-Math.abs(i)*dir*r*.51-track*3;
    const y=h*.16+i*r*.27+Math.sin(t*2+i*.32)*r*.052;
    ctx.save();ctx.translate(x,y);ctx.scale(u*dir,u);ctx.globalAlpha=.72;
    polygon('#0a0d25',-17,-6,-2,-2,4,-6,16,1,3,4,-12,2);
    polygon('#bf86fb',-17,-6,-3,-2,11,-2,-2,0);
    ctx.fillStyle='#ff56bb';ctx.fillRect(-10,0,5,2);
    ctx.fillStyle='#ff48c872';ctx.fillRect(-34,0,23,1);ctx.restore();
   }
   for(const side of [-1,1]){
    ctx.save();ctx.translate(side<0?0:w,gy);ctx.scale(-side,1);
    ctx.globalAlpha=.74;
    const width=Math.min(w*.22,162*u)+side*track*2.4;
    polygon('#080b20',0,0,0,-h*.45,width,-h*.21,width*.91,0);
    polygon('#3b3970',0,-h*.45,0,-h*.42,width,-h*.19,width,-h*.21);
    for(let i=0;i<7;i++){
     const x=width*i/7,y=-h*(.39-i*.03);
     polygon('#d48846',x,y,x+width*.065,y+h*.014,x+width*.024,y+h*.05,x-width*.04,y+h*.037);
     const metal=ctx.createLinearGradient(x,0,x+width*.11,0);
     metal.addColorStop(0,'#614779');metal.addColorStop(.13,'#24183a');metal.addColorStop(1,'#080a1d');
     ctx.fillStyle=metal;ctx.fillRect(x,y+h*.074,width*.105,-y-h*.078);
     ctx.fillStyle='#fc3aa8';ctx.fillRect(x,y+h*.09,width*.07,2);
    }
    beam(width*.24,-h*.05,r*1.1,'#ff580576');ctx.restore();
   }
   ctx.restore();
  }
  function spotlight(b,w,h,t){
   const x=b.x+b.w/2,y=b.y+b.h/2,r=b.w*.64;
   const color=b.open>0?'#41ffff':['','#e18aff','#ffcb54','#ff3c80'][b.phase];
   ctx.save();
   if(b.age<1.7){
    const reveal=reducedMotion?1:Math.min(1,b.age*3,(1.7-b.age)*3);
    ctx.fillStyle='rgba(2,3,22,'+.38*reveal+')';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fb258f';ctx.fillRect(0,0,w,.008*h*reveal);ctx.fillRect(0,h-.008*h*reveal,w,.008*h*reveal);
    if(!reducedMotion)arc(x,y,r*(1+1.8*Math.exp(-b.age*3)),0,tau,2,color);
   }
   if(b.age<1.7){
    const width=Math.min(w*.84,425),y=h*.23;
    const banner=ctx.createLinearGradient(w/2-width/2,0,w/2+width/2,0);
    banner.addColorStop(0,'#08051c00');banner.addColorStop(.25,'#090722ee');banner.addColorStop(.75,'#090722ee');banner.addColorStop(1,'#08051c00');
    ctx.fillStyle=banner;ctx.fillRect((w-width)/2,y-19,width,38);
    ctx.fillStyle=color;ctx.textAlign='center';ctx.font='900 '+Math.max(12,Math.min(22,w*.04,h*.07))+'px system-ui';
    ctx.fillText('WAVE 3   /   '+engine.level().boss.toUpperCase(),w/2,y+5,width*.89);
   }
   beam(x,y,r*1.6,color+'87');
   const blades={core:3,weaver:8,crown:5,manta:2,goliath:4}[b.family]||4;
   for(let i=0;i<blades;i++){
    const a=t*(.28+b.phase*.15)+i*tau/blades;
    arc(x,y,r*.89,a,a+tau/blades*.72,3,color);
    arc(x,y,r*.94,a,a+.12,2,'#f9ecff');
   }
   if(b.warning>0){
    const charge=Math.min(1,1-b.warning/.9);
    arc(x,y,r*(1.21-.2*charge),-Math.PI/2,tau*charge-Math.PI/2,4,'#ffce55');
   }
   ctx.restore();
  }
  function draw(){
   const s=engine.state,l=engine.level(),w=engine.W,h=engine.H,u=engine.U,t=s.time,p=s.player;if(t>4)loadSheet('effects');if(t>10||s.boss)loadSheet(l.bossFamily==='core'?'boss':'bosses');
   ctx.clearRect(0,0,w,h);const bg=backgrounds.get(selected)?.image;
   const track=reducedMotion?0:((p.x+p.w/2)/w-.5)*Math.min(w*.063,45);
   if(bg){const margin=Math.min(w*.034,24),r=cover(bg.naturalWidth,bg.naturalHeight,w+2*margin,h,l.cropTop);r.x-=margin+track;ctx.drawImage(bg,r.sx,r.sy,r.sw,r.sh,r.x,r.y,r.w,r.h);}else{const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#142443');g.addColorStop(1,'#070d22');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.strokeStyle='#214768';for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(i*w/7,0);ctx.lineTo(i*w/7,h);ctx.stroke();}}
   ctx.fillStyle='rgba(2,7,21,.43)';ctx.fillRect(0,0,w,h);
   // Power travels along fixed ceiling conduits, above the defenders' lanes.
   if(!reducedMotion){
    ctx.save();
    for(let row=0;row<2;row++){
     const y=h*(.095+row*.045),span=w*(.48+row*.12),pulse=w*.1;
     const start=row?w-span:0;
     ctx.fillStyle='rgba(84,181,211,.16)';ctx.fillRect(start,y,span,2);
     ctx.beginPath();ctx.rect(start,y-1,span,4);ctx.save();ctx.clip();
     const phase=(t/(8+row*3)+row*.4)%1;
     const x=start+(row?1-phase:phase)*(span+pulse)-pulse;
     const light=ctx.createLinearGradient(x,0,x+pulse,0);
     light.addColorStop(0,'transparent');light.addColorStop(.5,'rgba(114,225,247,.55)');light.addColorStop(1,'transparent');
     ctx.fillStyle=light;ctx.fillRect(x,y,pulse,2);ctx.restore();
    }
    ctx.restore();
   }
   const gy=engine.groundY(),floor=ctx.createLinearGradient(0,gy,0,h);floor.addColorStop(0,'#09182be8');floor.addColorStop(1,'#030918');ctx.fillStyle=floor;ctx.fillRect(0,gy,w,h-gy);ctx.strokeStyle='#45dcff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(w,gy);ctx.stroke();ctx.strokeStyle='#17344b';for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(0,gy+(h-gy)*i/6);ctx.lineTo(w,gy+(h-gy)*i/6);ctx.stroke();}
   const clock=reducedMotion?0:t;
   district(s,w,h,gy,u,track,clock);
   // Perspective deck, moving power strips and contact shadows anchor the actors.
   ctx.save();
   ctx.strokeStyle='#1b537a';ctx.lineWidth=1;
   for(let x=-w;x<2*w;x+=Math.max(36,75*u)){
    ctx.beginPath();ctx.moveTo(w/2+(x-w/2)*.54-track*1.4,gy);ctx.lineTo(x,h);ctx.stroke();
   }
   const accent=['#47edff','#fe83d6','#ffc556'][s.wave-1];
   for(let i=0;i<12;i++){
    ctx.fillStyle=accent;ctx.globalAlpha=reducedMotion?.65:.35+.55*Math.pow(Math.cos(t*1.6-i*.38),6);
    ctx.fillRect((i+.14)*w/12,gy+4,w*.056,2);
   }
   ctx.globalAlpha=1;
   // Layered rim and broken reflections on the wet near edge.
   for(let i=0;i<30;i++){
    const q=i/30,x=w*.5-track*2+Math.sin(i*73+clock*2)*w*.027;
    ctx.fillStyle=i%2?'#55e7ff44':'#786bff39';ctx.fillRect(x-w*.065,gy+q*(h-gy),w*(.055+.064*q),1);
   }
   ctx.fillStyle='#070a1c';ctx.fillRect(0,h-11*u,w,11*u);
   for(let i=-1;i<10;i++){
    const x=i*w/9-track*2;
    polygon('#273552',x,h,x+6*u,h-10*u,x+w/9,h-10*u,x+w/9-6*u,h);
    ctx.fillStyle=accent;ctx.fillRect(x+w/36,h-8*u,w/21,2*u);
   }
   for(const a of [p,...s.enemies,...s.npcs]){
    const x=a.x+a.w/2,fade=Math.max(.25,1-(gy-a.y-a.h)/h);
    ctx.fillStyle=a===p?'#1ee5ff44':'#020819aa';ctx.beginPath();ctx.ellipse(x,gy+2,a.w*.62*fade,5*u,0,0,Math.PI*2);ctx.fill();
   }
   if(!reducedMotion)for(let i=0;i<22;i++){
    ctx.fillStyle=i%3?'#78eeff77':'#ffa7ce88';
    ctx.fillRect((i*97+Math.sin(t+i)*9+w)%w,gy-((i*47+t*(7+i%6))%gy),2,2);
   }
   ctx.restore();
   if(l.orb){
    const o=s.orb;
    ctx.save();ctx.strokeStyle=o.health<35?'#ff637a':'#65ffdc';ctx.lineWidth=2;
    for(let i=0;i<3;i++){
     const a=i*Math.PI*2/3+(reducedMotion?0:t);
     ctx.beginPath();ctx.arc(o.x+o.w/2,o.y+o.h/2,o.w*.54,a,a+1.4);ctx.stroke();
    }
    ctx.restore();
   }
   if(l.orb){const o=s.orb;icon('orb',o);meter(o,o.health,o.maxHealth,'#74ffc1');}
   for(const n of s.npcs){if(!atlas('ally',frame(n.age,true,reducedMotion),n.x,n.y,n.w,n.h))robot(n,'#74ffc1',n.age);ctx.strokeStyle='#74ffc1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(n.x+n.w/2,n.y-6,4,0,Math.PI*2);ctx.stroke();}
   for(const it of s.items){const o={...it,y:it.y+(reducedMotion?0:Math.sin(it.age*4)*3*u)};if((l.collect?.[it.kind]||0)>(s.mission.collected[it.kind]||0)){
     const x=o.x+o.w/2,y=o.y-9*u;
     ctx.save();ctx.strokeStyle='#ffdd63';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,o.y+o.h/2,o.w*.72,0,Math.PI*2);ctx.stroke();
     ctx.beginPath();ctx.moveTo(x-6,y-9);ctx.lineTo(x,y-4);ctx.lineTo(x+6,y-9);ctx.stroke();ctx.restore();
    }
    if(!icon(it.kind,o)){ctx.fillStyle='#ffd76d';ctx.fillRect(o.x,o.y,o.w,o.h);}}
   for(const e of s.enemies){ctx.save();ctx.globalAlpha=e.stun>0?.55:1;const right=p.x>e.x;
    if(e.fly&&!e.stun){
     const length=(reducedMotion?8:9+4*Math.sin(e.age*35))*u;
     ctx.fillStyle=e.warning>0?'#ffc447':'#fa75db';
     for(const k of [.32,.68]){
      const x=e.x+k*e.w,y=e.y+e.h*.78;
      ctx.beginPath();ctx.moveTo(x-3*u,y);ctx.lineTo(x,y+length+e.h*.15);ctx.lineTo(x+3*u,y);ctx.fill();
     }
    }
    ctx.save();
    if(!reducedMotion){const x=e.x+e.w*.5,y=e.y+e.h*.5;ctx.translate(x,y);ctx.rotate(e.fly?Math.cos(e.age*2.4)*.14*e.side:e.rush>0?-.18*e.side:0);ctx.translate(-x,-y);}
    const design=enemyRows[e.type],drawn=design?actor(design[0],design[1],e,e.age,right):sprite(e.fly?'drone':'rogue',e,e.age,right,!e.static);ctx.restore();if(!drawn)robot(e,e.repair?'#74ffc1':'#ff5b7c',e.age,e.fly);
    if(e.shield){ctx.strokeStyle='#54cbff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x+e.w/2,e.y+e.h/2,e.w*.55,e.h*.55,0,0,Math.PI*2);ctx.stroke();}
    if(e.repair){ctx.fillStyle='#74ffc1';ctx.fillRect(e.x+e.w/2-1,e.y+e.h/2-5,2,10);ctx.fillRect(e.x+e.w/2-5,e.y+e.h/2-1,10,2);}
    if(e.static){ctx.fillStyle='#335374';round(e.x-3*u,e.y+e.h*.8,e.w+6*u,e.h*.2,3);ctx.fill();}
    if(e.laser){ctx.strokeStyle='#bf8aff';ctx.strokeRect(e.x,e.y,e.w,e.h);}
    meter(e,e.hp,e.maxHp,e.stun>0?'#74ffc1':'#ff5b7c');warning(e);ctx.restore();
   }
   if(s.boss){const b=s.boss;spotlight(b,w,h,clock);const row={goliath:0,manta:1,weaver:2,crown:3}[b.family],drawn=row===undefined?sprite('boss',b,b.age,false,true):actor('bosses',row,b,b.age,false);if(!drawn)robot(b,'#ff4dbd',b.age,true);warning(b);ctx.save();const bw=Math.min(w*.7,420),bx=(w-bw)/2;ctx.fillStyle='#071123';ctx.fillRect(bx,25,bw,6);ctx.fillStyle='#ff5b7c';ctx.fillRect(bx,25,bw*b.health/b.maxHealth,6);ctx.fillStyle='#ffe9f1';ctx.textAlign='center';ctx.font='800 11px system-ui';ctx.fillText(`${l.boss} · PHASE ${b.phase}`,w/2,17);ctx.restore();}
   for(const b of [...s.bullets,...s.enemyBullets]){const hostile=s.enemyBullets.includes(b),size=b.mortar?20*u:Math.max(12,22*u);if(!reducedMotion){
     const k=Math.min(.04,26*u/Math.max(1,Math.hypot(b.vx,b.vy)));
     ctx.save();ctx.strokeStyle=hostile?'#ff526ccc':b.color;ctx.lineWidth=Math.max(1,3*u);
     ctx.beginPath();ctx.moveTo(b.x-b.vx*k,b.y-b.vy*k);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();
    }
    if(icon(hostile?'enemyBolt':'bolt',{x:b.x-size/2,y:b.y-size/2,w:size,h:size},Math.atan2(b.vy,b.vx)))continue;ctx.save();ctx.fillStyle=b.color;ctx.shadowColor=b.color;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.restore();}
   ctx.save();if(p.invuln>0&&!reducedMotion&&Math.sin(t*28)>0)ctx.globalAlpha=.8;
   root.OrbHero.draw(ctx,p,reducedMotion);
   ctx.restore();
   if(p.shield>0){ctx.strokeStyle='#90f4ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x+p.w/2,p.y+p.h/2,p.w*.7,p.h*.6,0,0,Math.PI*2);ctx.stroke();}
   for(const fx of s.effects){if(fx.kind==="collapse")continue;const row=fx.kind==='emp'?3:1,cell=row*4+(reducedMotion?0:Math.min(3,Math.floor(fx.age/fx.life*4)));atlas('effects',cell,fx.x-fx.size/2,fx.y-fx.size/2,fx.size,fx.size);}
   for(const q of s.particles){if(reducedMotion&&q.r<2*u)continue;ctx.save();ctx.globalAlpha=1-q.age/q.life;ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill();ctx.restore();}
   for(const f of s.floaters){ctx.save();ctx.globalAlpha=1-f.age/f.life;ctx.font=`900 ${Math.max(10,18*u)}px system-ui`;ctx.textAlign='center';ctx.strokeStyle='#030817';ctx.lineWidth=3;ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);ctx.restore();}
   for(const fx of s.effects)if(fx.kind==='collapse'){
    const k=fx.age/fx.life;
    ctx.save();ctx.globalAlpha=1-k;
    beam(fx.x,fx.y,fx.size*.7,'#ff55cdbe');
    if(!reducedMotion)for(let i=0;i<3;i++)arc(fx.x,fx.y,fx.size*(.15+k*(.53+i*.19)),0,tau,3,i?'#ff56b7':'#dfffff');
    ctx.restore();
   }
   if(s.paused){ctx.fillStyle='#03091955';ctx.fillRect(0,0,w,h);}
  }
  return {select,draw,get backgroundCacheSize(){return backgrounds.size;},get sheetCount(){return Object.values(sheets).filter(Boolean).length;}};
 }
 const api={create,cover,frame,files,atlasBounds,itemCells,enemyRows};if(typeof module==='object'&&module.exports)module.exports=api;else root.OrbRenderer=api;
})(typeof window!=='undefined'?window:globalThis);
