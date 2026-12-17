'use strict';
const RelayScene=(()=>{
 const {sin,cos,PI}=Math;
 const clamp=x=>Math.max(0,Math.min(x,1));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 // Brake before each handover. Rebuild stagger and gait from distance so
 // resuming at a signal leaves every hoof at the same point on the trail.
 function path(w,i){
   const {u,wave}=w;
   const k=wave.stops.findIndex(q=>q>=u&&q>0),a=wave.stops[k-1],b=wave.stops[k];
   const lag=.014*i,d=clamp(((u-a)/(b-a)-lag)/(1-lag)),r=.16;
   const speed=Math.min(1,d/r,(1-d)/r);
   const f=(d<r?d*d/(2*r):d>1-r?1-r-(1-d)**2/(2*r):d-r/2)/(1-r);
   const q=a+(b-a)*f,sign=wave.dest?1:-1,span=[872,900,930][w.j];
   const start=[495,1100,510][w.j]-sign*i*[174,135,102][w.j];
   return {x:start+q*span*sign,speed,sign,start};
 }
 function pose(w,i){
   const {x,speed,sign,start}=path(w,i);
   const k=[48,46,34][w.j]*(1-.034*(i%3));
   const y=x=>ValleyScene.bed(w,x)+8*sin(i*4+x*.012)+5*cos(i*3);
   const slope=x=>Math.atan2(y(x+1)-y(x-1),2*sin(.234));
   let distance=0;
   for(let j=0;j<28;j++){
     const a=start+(x-start)*j/28,b=start+(x-start)*(j+1)/28;
     distance+=Math.hypot(b-a,(y(b)-y(a))/sin(.234));
   }
   const yaw=(sign<0?-PI:0)-slope(x),lead=slope(x)-slope(x+sign*16);
   const beat=distance*PI/(k*[1.12,.88,.96][w.j])+i*1.29;
   return {x,ground:y(x),distance,k,yaw,beat,step:speed,stepping:lead,lead,idle:1-speed,interest:.04,depth:595+i*14};
 }
 function follow(w){
   // Lead on the approach, slow drift to the last animal at the far bank.
   const f=ease((w.u-.34)/.39);
   return (1-f)*path(w,0).x+f*path(w,w.wave.n-1).x;
 }
 function posts(c,w,t){
   c.save();
   for(const side of [0,1]){
     const x=side?1100:500,y=771,hue=side?'#237d82':'#944427';
     const id=w.picks[side],label=id<0?'OPEN':RelayRules.teams[id].toUpperCase();
     c.save();c.translate(x,y);if(side)c.scale(-1,1);
     c.fillStyle='#572d1966';c.beginPath();c.ellipse(-27,0,113,13,0,0,PI*2);c.fill();
     // A boarded apron keeps the patrol route above the rocky verge.
     c.fillStyle='#53301c';c.fillRect(-108,-20,224,37);
     for(let m=0;m<5;m++){
       c.fillStyle=['#bc7949','#cf9458','#c88846'][m%3];c.fillRect(-108,-22+m*7,224,6);
       c.fillStyle='#f4c07d';c.fillRect(-108,-22+m*7,224,1);
       for(let k=0;k<5;k++){
         const u=-104+k*53;
         c.fillStyle='#5b3826';c.fillRect(u,-20+m*7,2,2);
         c.fillStyle='#97582f85';c.fillRect(u+5,-18+m*7,9+12*sin(m+k),.8);
       }
     }
     // Timber frame with a shallow canvas roof, shaded side and radio mast.
     for(const a of [-93,-16]){
       c.fillStyle='#533021';c.fillRect(a,-85,6,85);
       c.fillStyle='#b67547';c.fillRect(a,-85,2,84);
     }
     c.fillStyle='#704229';c.fillRect(-98,-26,91,24);
     for(let j=0;j<3;j++){c.fillStyle='#a66339';c.fillRect(-97,-25+j*8,89,6)}
     const pulse=w.wait?.55+.45*sin(t*6+side):0;
     if(pulse){
       const g=c.createRadialGradient(-85,-128,1,-85,-128,16);
       g.addColorStop(0,'#fff8ac');g.addColorStop(1,'#ffe08500');
       c.globalAlpha=pulse;c.fillStyle=g;c.fillRect(-103,-146,36,36);c.globalAlpha=1;
     }
     c.fillStyle='#edb263';c.fillRect(-100,-29,95,5);
     c.fillStyle='#4d3523';c.fillRect(-87,-128,4,80);
     const wave=3*sin(t*3+side*2);
     c.beginPath();c.moveTo(-87,-126);c.lineTo(-123,-119+wave);c.lineTo(-87,-109);
     c.fillStyle=w.wait?'#ffe689':hue;c.fill();
     c.beginPath();c.moveTo(-111,-78);c.lineTo(-55,-108);c.lineTo(6,-78);c.closePath();
     c.fillStyle=hue;c.fill();c.strokeStyle='#ffd68a';c.lineWidth=3;c.stroke();
     c.beginPath();c.moveTo(-55,-106);c.lineTo(1,-80);c.lineTo(-55,-80);
     c.fillStyle='#20173061';c.fill();
     for(let j=1;j<=5;j++){
       c.beginPath();c.moveTo(-55,-106);c.lineTo(-110+j*19,-79);
       c.strokeStyle='#ffd17a6b';c.lineWidth=1;c.stroke();
     }
     c.fillStyle='#183931';c.fillRect(-100,-78,94,39);
     c.translate(-53,-63);if(side)c.scale(-1,1);
     c.textAlign='center';c.fillStyle='#ffe593';c.font='bold 13px sans-serif';c.fillText(side?'EAST':'WEST',0,0);
     c.fillStyle='white';c.font='bold 12px sans-serif';c.fillText(label,0,16);
     c.restore();
   }
   if(w.wait){
     c.strokeStyle='#fff3a3';c.lineWidth=3;
     for(let j=0;j<3;j++){
       const phase=(t*.65+j/3)%1;
       c.globalAlpha=1-phase;
       c.beginPath();c.ellipse(follow(w),641,40+phase*65,11+phase*23,0,0,PI*2);c.stroke();
     }
   }
   c.restore();
 }
 return {path,pose,follow,posts};
})();
