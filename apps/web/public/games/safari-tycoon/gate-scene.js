'use strict';
// Reeds grow along the two margins as water is diverted. Their stems
// follow the changing shoreline and bend independently in the wind.
function gateBanks(bg,w,t){
 const {sin,cos,PI}=Math;
 const u=Math.min(1,3*w.progress);
 const r=92+(w.shift+u*u*(3-2*u))*224/3+34*w.growth;
 const cx=859+r*.76;
 bg.save();
 for(let i=0;i<84;i++){
   const growth=clamp(w.growth*1.45-(i*37%83)/104,0,1);
   if(!growth)continue;
   const a=(i%2?-.18:-1.05)+.51*sin(i*81);
   const x=cx+(r+8+9*sin(i*31))*cos(a),y=617+(.23*r+4)*sin(a)+4*cos(i*23);
   const h=(18+22*(1+sin(i*46)))*growth;
   const breeze=h*(.09*sin(2.7*t+x*.016)+.04*sin(4*t+i));
   bg.fillStyle='#2c412847';bg.beginPath();bg.ellipse(x,y,11*growth,3,0,0,2*PI);bg.fill();
   for(let b=-2;b<=2;b++){
     const k=h*(1-.21*Math.abs(b)),lean=b*h*.21+breeze;
     bg.beginPath();bg.moveTo(x,y);bg.quadraticCurveTo(x+b*2,y-.69*k,x+lean,y-k);
     bg.quadraticCurveTo(x+b*2+4*growth,y-.55*k,x+1,y);
     bg.fillStyle=['#436226','#799634','#436f36','#97b847','#b5ce51'][(i+b+2)%5];bg.fill();
   }
   if(i%4===0){
     bg.lineCap='round';bg.beginPath();bg.moveTo(x,y);bg.lineTo(x+breeze,y-h*1.22);
     bg.strokeStyle='#65722a';bg.lineWidth=1.6;bg.stroke();
     bg.beginPath();bg.moveTo(x+breeze,y-h*1.01);bg.lineTo(x+breeze*1.17,y-h*1.24);
     bg.strokeStyle='#823c18';bg.lineWidth=4*growth;bg.stroke();
   }
 }
 // Floating pads break up the reflected light in the shallow channel.
 for(let i=0;i<24;i++){
   const k=Math.min(1,Math.max(0,w.growth*2-i/24)),a=.66*sin(i*27);
   if(!k)continue;
   const x=cx+r*(.73+.12*cos(i*31))*cos(a)+2*sin(t+i),y=617+.19*r*sin(a)+sin(t*2+i);
   bg.save();bg.translate(x,y);bg.scale(k,.42*k);bg.rotate(t*.09+i);
   bg.fillStyle='#296445';bg.strokeStyle='#b9dd7b';bg.lineWidth=1.1;
   bg.beginPath();bg.moveTo(0,0);bg.arc(0,0,7+3*cos(i),.48,6.28);bg.closePath();bg.fill();bg.stroke();bg.restore();
   if(i%5===2){
     bg.fillStyle='#ffece4';
     for(let n=-2;n<=2;n++){bg.beginPath();bg.ellipse(x+n*1.6,y-4*k,2*k,6*k,.42*n,0,PI*2);bg.fill()}
     bg.fillStyle='#ffba40';bg.fillRect(x-2,y-3,4,3);
   }
 }
 bg.restore();
}
function gateSky(bg,fx,w,t){
 const {sin,cos,PI}=Math;
 const sun=w.shift===2?clamp((w.progress-.39)*2.4,0,1):0;
 const rain=w.weather.rain*(1-sun);
 seasonWeather(bg,fx,{...w,weather:{...w.weather,rain,heat:!rain&&w.shift===1}},t);
 if(sun<=0)return;
 fx.save();
 // A double bow catches the last spray. The arc fades into the horizon.
 const arc=fx.createRadialGradient(936,467,0,936,467,453);
 const hues=['#8d7cff','#6dbdff','#8affca','#fff488','#ffb773','#ff8e72'];
 for(let i=0;i<hues.length;i++)arc.addColorStop((392+i*6)/453,hues[i]);
 fx.strokeStyle=arc;fx.lineWidth=30;fx.globalAlpha=.31*sun;
 fx.beginPath();fx.arc(936,467,407,PI*1.14,PI*1.86);fx.stroke();
 fx.globalAlpha=.1*sun;fx.lineWidth=9;fx.strokeStyle='#ffebb0';
 fx.beginPath();fx.arc(936,467,441,PI*1.16,PI*1.84);fx.stroke();
 const light=fx.createRadialGradient(660,4,8,660,4,650);
 light.addColorStop(0,'#ffecadad');light.addColorStop(1,'#ffc35c00');
 fx.globalAlpha=sun;fx.fillStyle=light;fx.fillRect(0,0,1600,700);
 fx.restore();
 // Staggered butterflies drift towards the new flowers as the storm lifts.
 for(let i=0;i<Math.round(w.growth*13);i++){
   const f=t*(.83+.21*sin(47*i))+i*6.9;
   const x=760+53*i+70*sin(f),y=475+53*sin(1.81*f+i)+24*cos(i*47)+7*sin(f*4);
   fx.save();fx.translate(x,y);fx.rotate(.43*cos(f));fx.scale(sun,sun);
   const wing=1.1+5*Math.abs(sin(16*t+i));
   for(const s of [-1,1]){
     fx.fillStyle=i%3?'#ffcd35':'#9bf7ff';fx.strokeStyle='#462313';fx.lineWidth=1.2;
     fx.beginPath();fx.ellipse(s*wing,-2,wing,5,.46*s,0,PI*2);fx.fill();fx.stroke();
   }
   fx.fillStyle='#402419';fx.fillRect(-1,-5,2,9);fx.restore();
 }
}
