'use strict';
function trapWildlife(group,place,shadow,bg,fx,glow,scene){
 const {sin,PI}=Math,rigs=[];
 const {build,pose}=predatorRigs(group,place,shadow,scene);
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 function camera(x,y,t){
   shadow(x,y,51,10);bg.save();bg.translate(x,y);
   bg.fillStyle='#563d2b';bg.fillRect(-9,-101,18,102);
   bg.fillStyle='#b59264';bg.fillRect(-8,-100,3,100);
   bg.fillStyle='#182619';bg.fillRect(-21,-92,42,53);
   bg.fillStyle='#657653';bg.fillRect(-18,-90,36,47);
   bg.fillStyle='#121824';bg.fillRect(-15,-85,30,17);
   for(let i=0;i<10;i++){
     bg.fillStyle='#b6cab8';bg.fillRect(-12+i%5*5.3,-82+6*Math.floor(i/5),3,3);
   }
   for(const [r,c] of [[10,'#24302c'],[7,'#08162c'],[4,'#497381']]){
     bg.beginPath();bg.arc(0,-56,r,0,2*PI);bg.fillStyle=c;bg.fill();
   }
   bg.restore();glow(x+13,y-49,7,sin(t*4)>0?'#fc8132ff':'#fd7b3244',bg);
 }
 return (w,t)=>{
   rigs.forEach((r,i)=>{if(!w?.watch||(i!==w.j&&!(w.dawn&&w.j===2&&i>2)))r.root.setEnabled(false)});
   if(!w)return;
   const {site,j,u}=w;
   if(w.dawn&&w.watch){dawnWalk(w,t,rigs,build,pose);return}
   if(j===2&&!w.dawn){
     const dawn=fx.createLinearGradient(0,0,0,900);
     dawn.addColorStop(0,'#f9989855');dawn.addColorStop(.42,'#ffb7662a');dawn.addColorStop(1,'#ffad780a');
     fx.save();fx.globalAlpha=.22+.78*u;fx.fillStyle=dawn;fx.fillRect(0,0,1600,900);fx.restore();
   }
   if(!w.watch){
     camera(site,757,t);
     for(let k=0;k<10;k++){
       const x=site-101+22*k,y=790-14*sin(k*.57)+6*(k%2);
       bg.fillStyle='#101b24';bg.beginPath();bg.ellipse(x,y,6,5,0,0,PI*2);bg.fill();
       for(let i=-1;i<=2;i++){bg.beginPath();bg.arc(x+8-Math.abs(i-.5)*2,y+4*i-2,1.9,0,PI*2);bg.fill()}
     }
     return;
   }
   const r=rigs[j]??=build(j);r.root.setEnabled(true);
   const path=(smooth(u/.425)+smooth((u-.69)/.31))*.5;
   const attention=smooth((u-.36)/.12)*(1-smooth((u-.65)/.12));
   const speed=smooth(Math.abs(sin(path*2*PI))*2.5);
   const k=[1.51,1.66,1.76][j];
   pose(r,{x:site+268*(path-.5),y:772+4*sin(path*PI*2),k,turn:-.26+.09*sin(path*6),z:885,t,
     distance:268*path/k,speed,attention,crouch:j===2?attention:0,sniff:j===1?attention:0,day:.18});
 };
}
