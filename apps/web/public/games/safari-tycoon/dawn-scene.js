'use strict';
// The sky and water warm gradually across the three crossings.
function dawnScene(w,t,bg,fx,glow){
 const {sin,cos,PI}=Math,{site:x,sun:s}=w;
 fx.save();
 const sky=fx.createLinearGradient(0,0,0,520);
 sky.addColorStop(0,'#67548599');sky.addColorStop(.23,'#ff916b92');sky.addColorStop(.34,'#ffe3986a');sky.addColorStop(1,'#ffc38500');
 fx.fillStyle=sky;fx.fillRect(0,0,1600,520);
 // Haze thins from the water upwards as dawn advances.
 const mist=fx.createLinearGradient(0,218,0,628);
 mist.addColorStop(0,'#fdb97c00');mist.addColorStop(.47,'#ffcd9347');mist.addColorStop(1,'#ffd49400');
 fx.globalAlpha=.74-.44*s;fx.fillStyle=mist;fx.fillRect(0,218,1600,410);
 const y=143-83*s;
 fx.globalAlpha=.4+s*.6;
 glow(1020,y,230,'#ffb547cc');glow(1020,y,73,'#ffe79bff');
 fx.fillStyle='#fff9c8';fx.beginPath();fx.arc(1020,y,23,0,2*PI);fx.fill();
 for(let i=0;i<20;i++){
   fx.fillStyle='#ffe38c78';fx.fillRect(888+sin(i*13)*38+sin(t*2+i)*4,570+i*3,10+8*cos(t*2+i),1.6);
 }
 for(let i=0;i<9;i++){
   const bx=1620-(t*27+453+34*i)%1740,by=88+8*sin(i+1.4*t)+i*6;
   const dy=7*cos(t*(4+i*.12)+i*1.9);
   fx.strokeStyle='#352740';fx.lineWidth=2;fx.beginPath();fx.moveTo(bx-10,by+dy);
   fx.quadraticCurveTo(bx-3,by-3,bx,by+2);fx.quadraticCurveTo(bx+3,by-3,bx+11,by+dy);fx.stroke();
 }
 fx.restore();
 if(!w.watch)return;
 bg.save();
 // Packed earth narrows toward the gate. The shoulders feather into the reserve.
 bg.translate(x,0);
 for(const [width,fill] of [[1.3,'#75442e40'],[1.17,'#edbb793d'],[1,'#deae71a8']]){
   bg.beginPath();bg.moveTo(-44*width,699);bg.lineTo(44*width,699);
   bg.quadraticCurveTo(35*width,790,-39+86*width,900);
   bg.lineTo(-39-86*width,900);bg.quadraticCurveTo(-64*width,790,-44*width,699);
   bg.fillStyle=fill;bg.fill();
 }
 for(const d of [-1,1]){
   for(let i=-2;i<=2;i++){
     bg.strokeStyle=i===0?'#78442847':'#70412840';bg.lineWidth=i===0?7:1;
     bg.beginPath();bg.moveTo(d*22+i*2,699);bg.quadraticCurveTo(d*36-18+i*2,812,d*43-39+i*4,900);bg.stroke();
   }
   for(let i=0;i<140;i++){
     const f=i/140,px=d*(38+f*37)*(.28+.84*sin(i*77)**2)-32*f;
     bg.fillStyle=i%3?'#593b293d':'#ffeea265';bg.fillRect(px,700+f*200,1+i%4,1.3);
   }
 }
 for(let i=0;i<21;i++){
   const a=-121+sin(i*52)*35,b=799+sin(i*13)*13;
   bg.strokeStyle=['#966234','#ba873e','#e4bc6c'][i%3];bg.lineWidth=2;
   bg.beginPath();bg.moveTo(a,b);bg.quadraticCurveTo(a,b-12,a+9*sin(i*77)+3*cos(t*2+i),b-19-7*cos(i*66));bg.stroke();
 }
 bg.translate(-x,0);
 // Striped boom behind the crossing, with a visible interlock until the last tail passes.
 const safe=w.report||w.u>=DawnRules.legs[w.j].clear.at(-1);
 bg.translate(x,692);bg.fillStyle='#392f2b88';bg.beginPath();bg.ellipse(0,7,83,5,0,0,PI*2);bg.fill();
 for(const sign of [-1,1]){
   const dx=sign*45;
   bg.fillStyle='#302d32';bg.fillRect(dx-5,-42,10,49);
   for(let i=0;i<4;i++){bg.fillStyle='#f6c46a';bg.fillRect(dx-5,-34+10*i,10,4)}
   const color=safe?'#5effbd':'#ff5c36';
   bg.fillStyle=color;bg.beginPath();bg.arc(dx,-46,4,0,2*PI);bg.fill();
   glow(dx,-46,13+3*sin(5*t),color+'ae',bg);
 }
 bg.translate(-45,-37);bg.rotate(w.report?-1.35:0);
 bg.fillStyle='#fff1c2';bg.fillRect(0,-3,90,6);
 bg.fillStyle='#b84328';for(let i=0;i<5;i++)bg.fillRect(7+i*18,-3,9,6);
 bg.restore();
 fx.save();fx.globalCompositeOperation='lighter';
 for(let i=0;i<27;i++){
   const px=x+185*sin(i*325.2)+21*sin(t*.36+i),py=714+71*cos(i*1.76+t*.51);
   glow(px,py,2+sin(i+t),'#ffd67c9a');
 }
 fx.restore();
}

// Distance drives footfall phases, so pausing to scent the air also stops the stride.
function dawnFamilyScale(){
 // The portrait camera must fit a family spanning about 500 plate pixels.
 return Math.min(1,900*innerWidth/innerHeight/526);
}
function dawnWalk(w,t,rigs,build,pose){
 const {sin,cos,PI}=Math,{u,j,site}=w;
 const ease=a=>a<=0?0:a>=1?1:a*a*(3-2*a);
 for(let i=0;i<(j===2?3:1);i++){
   const cub=i>0,slot=cub?2+i:j;
   const r=rigs[slot]??=build(j,i);r.root.setEnabled(true);
   const [begin,halt,resume,finish]=j!==2?[0,.32,.48,.89]:[[0,.17,.25,.57],[.12,.39,.46,.76],[.28,.5,.75,.985]][i];
   const first=i===2?.34:cub?.4:.48;
   const path=a=>first*ease((a-begin)/(halt-begin))+(1-first)*ease((a-resume)/(finish-resume));
   const d=path(u),speed=Math.min(1,(path(u+.002)-path(u-.002))*185);
   const attention=ease((u-halt+.045)/.075)*(1-ease((u-resume+.02)/.066));
   const time=t*(1+i*.069)+i*3.16;
   const dx=j===2?[193,146,97][i]:166,from=-164-i*19;
   const fit=j===2?dawnFamilyScale():1;
   const x=site+(from+(dx-from)*d)*fit,y=742+29*i+sin(d*PI*2+i)*6;
   const k=(cub?(i===1?.88:.77):[1.5,1.55,1.46][j])*fit;
   const look=j===2&&!cub?ease((u-.49)/.14)*(1-ease((u-.88)/.11)):0;
   pose(r,{x,y,k,turn:-.24+.12*sin(6*d+i),z:886+55*i,t:time,
     distance:d*(dx-from)*fit/k,speed:ease(speed),attention,look,
     sniff:attention*(j===1?1:i===2?.86:.14),day:.3+.7*w.sun});
 }
}
