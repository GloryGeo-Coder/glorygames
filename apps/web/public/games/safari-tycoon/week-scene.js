'use strict';
// Weather lives in river coordinates, so it follows panning and portrait crops.
function weekWeather(bg,c,w,t){
 const {sin,cos,PI}=Math;
 const id=w.weather;
 c.save();
 if(id===0||id===1||id===4){
   for(let i=0;i<12;i++){
     const x=(i*281+t*(id===4?93:13+i))%2240-320,y=324+21*i+20*sin(.36*t+i);
     c.save();c.translate(x,y);c.scale(1,.18);
     const g=c.createRadialGradient(0,0,0,0,0,342);
     g.addColorStop(0,id===0?'#fffbe946':'#f6b25635');g.addColorStop(1,'#ffedca00');
     c.fillStyle=g;c.fillRect(-342,-342,684,684);c.restore();
   }
 }
 if(id===2){
   c.strokeStyle='#d6f8ff80';c.lineWidth=1.5;c.beginPath();
   for(let i=0;i<275;i++){
     const y=(i*131+t*(420+i%7*37))%925,x=(i*683-y*.19+180)%1600;
     c.moveTo(x,y);c.lineTo(x-3,y+15);
   }
   c.stroke();
   for(let i=0;i<26;i++){
     const r=(i*.29+t*1.6)%1;
     c.beginPath();c.globalAlpha=.65*(1-r);
     c.ellipse(719+i*79%161,685+i*47%212,19*r,5*r,0,0,2*PI);c.stroke();
   }
   c.globalAlpha=1;
 }
 if(id===3||id>=5){
   const g=c.createLinearGradient(360,0,1090,800);
   g.addColorStop(0,'#fff3ad73');g.addColorStop(.56,'#ffb9510c');g.addColorStop(1,'#a53a3b30');
   c.fillStyle=g;c.fillRect(0,0,1600,900);
 }
 for(let i=0;i<42;i++){
   const x=(i*319+t*(id===4?130:16+i*.6))%1600;
   const y=175+(i*197)%657+sin(t+i)*29;
   if(id===4){
     c.beginPath();c.ellipse(x,y,6,2,t*3+i,0,PI*2);c.fillStyle=i%2?'#a07620':'#6f8828';c.fill();
   }else if(id>=5){
     c.globalAlpha=.56+.4*sin(i+t*3);c.fillStyle='#fff9b1';c.shadowBlur=7;c.shadowColor='#ffb837';
     c.beginPath();c.arc(x,y,2.3,0,PI*2);c.fill();
   }
 }
 c.restore();
 // A staffed outpost, tree canopy and raised lookout appear after investment.
 for(const [i,x] of [300,1290,520].entries()){
   if(!(w.projects&(1<<i)))continue;
   bg.save();bg.translate(x,470);
   bg.fillStyle='#5a351c';bg.fillRect(-8,-93,16,93);
   if(!i){
     for(let j=0;j<17;j++){
       bg.fillStyle=['#374c27','#687228','#a69835'][j%3];
       bg.beginPath();bg.ellipse(51*cos(j*5)+3*sin(t*.8+j),-81-3*j,42,17,.11*sin(j+t),0,2*PI);bg.fill();
     }
   }else{
     bg.fillRect(-35,-98,7,98);bg.fillRect(28,-98,7,98);
     bg.fillStyle=i===1?'#945322':'#1e6451';bg.fillRect(-45,-96,90,i===1?37:87);
     bg.fillStyle='#ffda81';bg.fillRect(-34,-86,68,17);
     bg.fillStyle='#62391f';bg.beginPath();bg.moveTo(-56,-96);bg.lineTo(0,-126);bg.lineTo(56,-96);bg.fill();
   }
   bg.restore();
 }
}
