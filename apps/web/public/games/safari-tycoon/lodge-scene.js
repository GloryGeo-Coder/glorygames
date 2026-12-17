'use strict';
// Draw the distant terrace once at double resolution. Only fabric, water
// and window light are repainted each frame behind the articulated herds.
function lodgeTerrace(bg){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=420;
 const c=canvas.getContext('2d');c.scale(2,2);
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const grad=(y,h,...colors)=>{
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
 };
 function poly(color,...points){
   c.fillStyle=color;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
 }
 function hut(x,y,r){
   c.save();c.translate(x,y);c.scale(r,r);
   c.fillStyle='#57291691';c.beginPath();c.ellipse(8,1,111,11,0,0,Math.PI*2);c.fill();
   rect(-76,-71,152,68,grad(-70,70,'#321f23','#a15730','#f0b064'));
   rect(-85,-13,170,13,'#653b29');rect(-88,-16,176,5,'#e9a64d');
   for(let i=-2;i<=2;i++){
     const xx=i*29;
     rect(xx-12,-57,24,41,'#341e20');rect(xx-10,-54,20,29,grad(-54,29,'#193037','#447775','#b47c45'));
     rect(xx-1,-54,2,31,'#513225');rect(xx-11,-42,22,2,'#3b2721');
   }
   for(let i=-3;i<=3;i++){
     rect(i*26-3,-72,6,60,'#492721');rect(i*26+1,-69,2,55,'#f4b450');
   }
   for(let i=-10;i<=10;i++)rect(i*8-1,-32,2,17,'#653725');
   rect(-86,-33,172,4,'#462421');rect(-86,-34,172,2,'#ffcc6e');
   for(let n=0;n<3;n++)rect(-19-3*n,-11+5*n,38+6*n,4,'#bc7440');
   poly('#491f18',[-102,-66],[0,-132],[102,-66],[84,-59],[-84,-59]);
   poly(grad(-131,68,'#74301d','#dd9541','#85432a'),[-104,-68],[-27,-129],[27,-129],[104,-68],[0,-63]);
   for(let i=0;i<445;i++){
     const x=Math.sin(98.41*i),p=(i*0.618)%1;
     const edge=f=>[x*(26+76*f),-129+f*(65-4*Math.abs(x))];
     const [a,b]=edge(p),[d,e]=edge(Math.min(1.04,p+.08+.09*Math.cos(i)*Math.cos(i)));
     c.strokeStyle=['#ffdf7990','#5a261590','#f5ac5380'][i%3];c.lineWidth=.65;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();
   }
   poly('#673321',[-104,-68],[-26,-129],[-18,-129],[-47,-65]);
   rect(-29,-132,58,6,'#532a1d');rect(-28,-132,56,2,'#ffda76');
   c.restore();
 }
 hut(115,162,.68);hut(386,165,.75);hut(245,180,1.02);
 for(let i=0;i<720;i++){
   const x=30+(i*37.85)%451,y=174+9*Math.sin(x*.041)+7*Math.cos(i*57);
   poly(['#695827','#bc8a27','#f3b23c','#ffd261'][i%4],[x,y],[x+2,y],[x+6*Math.sin(i),y-6-8*Math.cos(i*8)]);
 }
 return (w,t)=>{
   bg.save();bg.translate(550,128);bg.drawImage(canvas,0,0,512,210);
   const pole=245;
   bg.fillStyle='#553023';bg.fillRect(pole-1,9,3,40);
   for(let i=0;i<50;i++){
     const y=10+4*Math.sin(t*3-i*.15)*i/50;
     bg.fillStyle=i<16?'#ffdb69':'#187e68';bg.fillRect(pole+i,y,1.4,20-i*.25);
   }
   if(w.service>=0){
     for(let n=0;n<=w.service;n++){
       const x=245+29*(n-1);
       const g=bg.createRadialGradient(x,138,1,x,138,20);
       g.addColorStop(0,'#fff9a5');g.addColorStop(1,'#ffac3400');
       bg.fillStyle=g;bg.fillRect(x-20,118,40,40);
     }
   }
   if(w.service>0){
     bg.fillStyle='#592d1d';bg.fillRect(369,135,98,2);
     for(let f=0;f<2+w.service;f++)for(let k=0;k<18;k++){
       bg.fillStyle=k%7<2?'#c1b7a0':'#fff4cb';
       bg.fillRect(373+f*23+k,137,1.2,16+3*Math.sin(t*3.1-k*.27+f));
     }
   }
   bg.restore();
   if(w.installed){
     bg.save();bg.translate(570,619);
     const tint=bg.createLinearGradient(-18,0,18,0);
     ['#1d3436','#5fc8b4','#136460','#1a3436'].forEach((a,i)=>tint.addColorStop(i/3,a));
     bg.fillStyle=tint;bg.fillRect(-18,-44,36,49);
     for(const y of [-45,-36,-7,2]){bg.fillStyle='#e5bc74';bg.fillRect(-19,y,38,3)}
     bg.fillStyle='#fff4bc';bg.font='bold 22px sans-serif';bg.fillText('↻',-10,-13);bg.restore();
   }
 };
}
