'use strict';
const ValleyScene=(()=>{
 const {sin,cos,PI}=Math,clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 // Two continuous legs with a full stop for the calf. Integrate a trapezoid
 // velocity curve so normal stride speed is maintained between turns.
 function travel(u,i){
   const cut=ValleyRules.stop,second=u>=cut;
   const f=second?(u-cut)/(1-cut):u/cut;
   const lag=[.065,0,.032][i],r=clamp((f-lag)/(1-lag)),a=.16;
   const speed=Math.min(1,r/a,(1-r)/a);
   const d=(r<a?r*r/(2*a):r>1-a?1-a-(1-r)**2/(2*a):r-a/2)/(1-a);
   return {q:second?cut+(1-cut)*d:cut*d,speed};
 }
 const level=n=>633+(n-1)*23;
 function bed(w,x){
   const a=level(w.west),b=level(w.east);
   return 633+(a-633)*ease((x-432)/218)+(b-a)*ease((x-650)/300)+(633-b)*ease((x-950)/218);
 }
 const starts=[122,473,309];
 const position=(u,i)=>starts[i]+976*travel(u,i).q;
 function pose(w,i){
   const {q,speed}=travel(w.u,i),start=starts[i],x=start+976*q,k=[50,48,31][i];
   const y=v=>bed(w,v)+[4,-6,10][i]+6*sin((v-start)*.008+i);
   const angle=v=>-Math.atan2(y(v+1)-y(v-1),2*sin(.24));
   let distance=0;
   for(let j=0;j<36;j++){
     const a=start+(x-start)*j/36,b=start+(x-start)*(j+1)/36;
     distance+=Math.hypot(b-a,(y(b)-y(a))/sin(.24));
   }
   return {x,y:y(x),k,turn:angle(x),walk:speed,distance,lead:angle(x+22)-angle(x)};
 }
 const mid=y=>800+128*sin((y-178)*.022)*(1-ease((y-210)/310))+48*sin((y-578)*.014)*ease((y-650)/215);
 const width=y=>Math.max(0,(y-178)*.255+10*sin(.041*y)*ease((y-200)/178));
 // A stable noise field keeps the same strata, gravel and grass after reload.
 const noise=i=>{const v=sin(i*17.13+3.12)*8935.1;return v-Math.floor(v)};
 function paint(c,w,t){
   c.save();
   function line(points,ink,weight){
     c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
     c.lineWidth=weight;c.strokeStyle=ink;c.stroke();
   }
   function dot(x,y,a,b,col){
     c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill();
   }
   function gradient(a,b,...stops){
     const g=c.createLinearGradient(0,a,0,b);
     stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
   }
   const edge=(s,y)=>mid(y)+s*width(y);
   c.beginPath();
   for(const s of [-1,1])for(let j=0;j<=365;j++){
     const y=s<0?178+j*2:908-j*2;c.lineTo(edge(s,y),y);
   }
   c.closePath();c.lineJoin='round';
   for(const [ink,size] of [['#a7593075',25],['#ffd17a',13],['#7b4825',8]]){
     c.strokeStyle=ink;c.lineWidth=size;c.stroke();
   }
   c.fillStyle=gradient(178,900,'#ffca83','#89c4ae','#238988','#114c59','#36a4a1','#12637d');c.fill();
   c.save();c.clip();
   for(let i=0;i<465;i++){
     const y=181+(noise(i)*724+t*(4+noise(i+53)*20))%724;
     const x=mid(y)+(noise(i+99)*2-1)*width(y)+4*sin(t*2+i);
     dot(x,y,(2+noise(i+61)*21)*y/820,.32+y/1320,
       i%5===0?'#ffefa5c4':i%3?'#daffff59':'#0b425958');
   }
   for(const s of [-1,1])for(let j=0;j<7;j++){
     const pts=[];
     for(let y=185;y<910;y+=6)pts.push([edge(s,y)-s*(j*3+3*sin(y*.08+t*2+j)),y]);
     line(pts,j<3?'#19312444':'#d3fbcd44',2);
   }
   // Trace the bank shadows and golden sky reflections with the current.
   for(let i=0;i<850;i++){
     const y=223+noise(1647+i)*680,s=i%2?1:-1;
     const r=noise(i+827)*width(y),x=edge(s,y)-s*r+sin(t*1.3+i)*3;
     dot(x,y,2+noise(i)*12,.4+noise(i+155),r<34?'#17302746':i%4?'#cbe5d729':'#ffcf7a59');
   }
   c.restore();
   const route=Array.from({length:162},(_,i)=>[i*10,bed(w,i*10)]);
   c.save();
   c.lineCap='round';
   for(const points of [route.slice(0,66),route.slice(95)]){
     if(!w.built){points.splice(points[0][0]?0:points.length-5,5)}
     for(const [ink,size] of [['#72361e52',94],['#ffe5a552',86],['#f1b3679a',72]])line(points,ink,size);
     for(const d of [-20,22])line(points.map(([x,y])=>[x,y+d]),'#9c552b3b',6);
   }
   for(let i=0;i<630;i++){
     const x=noise(i)*1600;
     if(Math.abs(x-800)>150)dot(x,bed(w,x)+88*(noise(i+82)-.5),1+noise(i+30)*4,.3+noise(i),i%2?'#79391e59':'#ffe1999a');
   }
   c.restore();
   for(const side of [-1,1])for(let j=0;j<250;j++){
     const x=800+side*(172+noise(j)*630),y=bed(w,x)+(j%2?-1:1)*(37+noise(j+719)*15);
     dot(x,y,1+noise(j+34)*7,1+noise(j+264)*2,j%3?'#8c481e5e':'#ffd792a8');
   }
   // Layered rock banks and waving reed tufts frame the causeway.
   for(const s of [-1,1])for(let j=0;j<147;j++){
     const y=213+j*4.7;
     if(Math.abs(y-bed(w,edge(s,y)))<52)continue;
     const x=edge(s,y)+s*noise(j+19*s)*y*.14,r=(.25+noise(j+37*s))*y/41;
     dot(x,y,r*1.34,r*.34,'#48251e81');
     if(j%3){
       dot(x,y-r*.23,r,r*.51,gradient(y-r*.78,y,'#ffcd89','#a45a3a','#572f29'));
       dot(x-r*.21,y-r*.58,r*.58,r*.12,'#ffd28b9e');
     }else for(let k=0;k<13;k++){
       const h=r*(1+noise(j+k*184)*2.8),d=(k-6)*r*.23;
       c.beginPath();c.moveTo(x+d*.34,y);
       c.quadraticCurveTo(x+d*.44,y-h*.78,x+d+sin(t*1.65+j+k*.16)*h*.12,y-h);
       c.strokeStyle=['#54401b','#6c7126','#afb137','#f3d36e'][k%4];c.lineWidth=1+r*.095;c.stroke();
     }
   }
   if(w.built){
     const stone=w.bridge.name==='Stone',n=stone?15:30,dx=300/n;
     for(const x of [678,800,922]){
       const y=bed(w,x);
       dot(x,y+70,35,7,'#132b29aa');dot(x,y+72,32,3,'#8de1d1ab');
       c.fillStyle=gradient(y+39,y+72,'#2f1f22','#87563d');c.fillRect(x-18,y+37,36,34);
     }
     for(let i=0;i<n;i++){
       const x=650+i*dx,y=bed(w,x),y1=bed(w,x+dx);
       c.save();c.transform(1,(y1-y)/dx,0,1,x,y);
       c.fillStyle=stone?'#7c5041':'#4f291b';c.fillRect(-.5,-44,dx+1,101);
       c.fillStyle=gradient(40,57,'#d59253','#6a341e','#3c2423');c.fillRect(0,40,dx-.4,17);
       c.fillStyle=(stone?['#e9be89','#e0ae80','#db9c6c']:['#c78142','#d79752','#ebb36b'])[i%3];
       c.fillRect(0,-42,dx-.6,83);
       c.fillStyle='#fff1b558';c.fillRect(0,-41,1.4,82);
       for(let j=0;j<9;j++){
         c.fillStyle=j%2?'#65291949':'#ffe0ab80';
         c.fillRect(noise(i*30+j)*(dx-2),noise(j*24+i)*65-34,1,stone?2:9);
       }
       for(const d of [-38,37])dot(dx/2,d,1.5,1,'#462e26');
       c.restore();
     }
     for(const d of [-44,44]){
       const rail=route.slice(65,96).map(([x,y])=>[x,y+d]);
       line(rail,'#553522',7);line(rail.map(([x,y])=>[x,y-3]),'#ffcb7a',3);
       for(let i=0;i<=6;i++){
         const x=650+i*50,y=bed(w,x)+d;
         c.fillStyle='#4e2d22';c.fillRect(x-4,y-14,8,16);
         c.fillStyle='#ffeea0';c.fillRect(x-4,y-13,8,4);
       }
     }
   }
   for(const s of [-1,1]){
     const x=800+170*s,y=bed(w,x)-52;
     c.fillStyle='#533223';c.fillRect(x-4,y-62,8,66);
     c.fillStyle='#f9cb7d';c.fillRect(x-35,y-62,70,25);
     c.fillStyle='#173932';c.fillRect(x-34,y-60,68,22);
     c.font='bold 13px sans-serif';c.textAlign='center';c.fillStyle='#fff2c8';c.fillText(s<0?'WEST':'EAST',x,y-44);
   }
   c.restore();
 }
 return {paint,pose,position,bed};
})();
