'use strict';
// Articulated night visitors in the same camera space as the patrol.
function listeningWildlife(group,oval,place,shadow,bg,glow){
 const {sin,cos,PI}=Math,rigs=[],ink='211e2b',buff='ead4a1',snow='fff0cf';
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 function build(j){
   const root=group(null),body=group(root),owl=j===0,fox=j===2;
   const fur=['786352','907667','bc652e'][j],shade=['41393c','503d3e','603829'][j];
   const h=fox?40:owl?24:17,torso=group(body,0,h);
   const head=group(torso,fox?37:owl?0:10,fox?18:owl?22:16);
   const ears=[],eyes=[],legs=[],wings=[],tail=[];
   oval(torso,0,2,0,fox?36:17,owl?24:fox?14:19,14,fur,fox?0:-.15);
   oval(torso,fox?5:0,fox?-6:-2,fox?0:6,fox?27:13,owl?18:9,10,buff);
   if(fox){
     oval(torso,25,9,0,12,19,11,fur,-.56);
     oval(torso,-4,10,0,31,9,14,ink,.04);
     for(let m=0;m<34;m++)oval(torso,23-m*1.46,9+3*sin(m*12),13.8-5*((m-17)/17)**2,3,.75,1,m%3?'a49c8d':'f6debb',.42);
   }else if(owl){
     for(let k=0;k<5;k++)for(let i=-2;i<=2;i++)
       oval(torso,i*4+(k%2),10-k*5,15-2*(i/2)**2-2*((k-2)/2)**2,1.7,.98,1.4,shade,.2*i);
     for(let i=-2;i<=2;i++)oval(torso,i*2,-13,-9,3,14,4,shade,i*.15);
   }
   oval(head,0,1,0,fox?13:owl?21:17,fox?12:16,fox?11:15,fur,0,'ListenerHead'+j);
   if(fox){
     oval(head,12,-2,0,13,5,7,buff,-.17);
     oval(head,14,0,0,10,4,6,fur,-.24);
     oval(head,23,-2,0,3,2.6,4,ink);
   }else{
     oval(head,0,-6,14,owl?3:6,owl?6:4,5,owl?ink:buff);
     if(!owl)oval(head,0,-4,18,3,2,2,ink);
   }
   for(const side of [-1,1]){
     const ear=group(head,fox?-3:side*(owl?14:15),owl?10:9,fox?side*7:0);ears.push(ear);
     oval(ear,0,5,0,owl?4:6,owl?9:11,4,shade);
     oval(ear,1,6,fox?side*2:2,owl?1.5:4,8,2,owl?buff:'cf8970');
     const eye=group(head,fox?8:side*(owl?9:7),3,fox?side*8:11);
     eyes.push(eye);
     if(!fox){
       oval(eye,0,-1,0,owl?10:8,owl?11:9,4,owl?buff:shade);
       oval(eye,0,0,2,owl?7:6.4,7,3,ink);
       oval(eye,0,0,4,5,5.4,2,owl?'ffb532':'bd7528');
       oval(eye,0,0,5,owl?3.2:4.3,owl?3.2:4.6,2,ink);
       oval(eye,-1.4,1.8,7,1.1,1.1,.65,snow);
       oval(eye,0,7,4,9,1.8,2,snow,side*.32);
     }else{
       oval(eye,1,0,0,3,2.2,2,ink,.34);
       oval(eye,2,.4,1.6*side,1,1,1,'f9c25e');
       oval(eye,-2,-4,1.2*side,6,1,1.5,buff,.26);
     }
     if(owl){
       const wing=group(torso,side*12,11,-1);wings.push(wing);
       oval(wing,side*13,0,0,19,8,8,shade);
       for(let k=0;k<9;k++){
         const q=group(wing,side*(6+k*2),2-k*.55,1);
         q.rotation.z=side*(-.65+k*.095);
         oval(q,side*14,0,k*.3,17,3,2,k%2?fur:shade);
         oval(q,side*24,0,1+k*.3,2,2.5,2,buff);
         oval(q,side*16,0,2+k*.3,2,2,1.8,'ac9675');
       }
       for(let i=0;i<3;i++)oval(torso,side*(7+i*1.8),-21,5,1.5,4,3,'c48838',side*.18);
     }else for(const f of [-1,1]){
       const leg=group(torso,(fox?22:9)*f,0,side*(fox?8:7)),shin=group(leg,-f*3,-h*.49);
       legs.push({leg,shin,side,f});
       oval(leg,-1.5*f,-h*.22,0,f===-1?8:5,h*.38,5,fur,-.13*f);
       oval(shin,f*1.5,-h*.22,0,3,h*.31,3,fox?'cf8243':shade,.16*f);
       oval(shin,3*f,-h*.435,0,3.3,4,3.2,fox?ink:buff);
       oval(shin,3*f+2.6,-h*.46,0,6,3,4,fox?ink:buff);
     }
   }
   if(!owl)for(let i=0;i<10;i++){
     const part=group(tail.at(-1)||torso,i?-5:fox?-29:-12,i?0:6);
     const size=(fox?5:4)+sin(i*.34)*3;
     oval(part,-2.5,0,0,6,size,size,fox?(i<4?shade:ink):i<7?fur:shade);
     tail.push(part);
   }
   return {root,body,head,ears,eyes,legs,wings,tail};
 }
 function perch(x,y,k,t){
   shadow(x-36*k,y+87*k,55*k,10*k,.86);
   bg.save();bg.translate(x,y);bg.scale(k,k);
   for(let i=0;i<29;i++){
     const a=i*5.34;
     bg.fillStyle=['#223d40','#608251','#40614a'][i%3];bg.beginPath();
     bg.ellipse(-36+18*cos(a),83+2*sin(i),2.2,6+i%10,.84*cos(a)+.1*sin(t+i),0,2*PI);bg.fill();
   }
   bg.lineCap='round';
   for(const [width,c] of [[16,'#211d28'],[10,'#654637'],[3,'#937359']]){
     bg.lineWidth=width;bg.strokeStyle=c;bg.beginPath();
     bg.moveTo(-36,87);bg.bezierCurveTo(-26,53,-43,46,-30,27);bg.lineTo(-53,5);
     bg.moveTo(-30,27);bg.lineTo(-14,5);bg.lineTo(28,4);bg.stroke();
   }
   for(let i=0;i<28;i++){
     const a=i*2.43+.08*sin(t*2+i);
     bg.fillStyle=['#285747','#638254','#3a7452'][i%3];bg.beginPath();
     bg.ellipse((i<15?-56:32)+cos(a)*(10+4*cos(i)),5+sin(a)*(8+4*sin(i)),11,4,a,0,2*PI);bg.fill();
   }
   bg.restore();
 }
 return (w,t)=>{
   rigs.forEach((r,i)=>{if(!w?.watch||w.j!==i)r.root.setEnabled(false)});
   if(!w)return;
   const {j,u,site}=w;
   if(!w.watch){
     for(let i=0;i<3;i++){
       const x=site+(i-1)*119,y=714+17*cos(i*3),c=i===w.sample?'#ffd373':'#77ffdc';
       shadow(x,y+53,40,8);
       bg.save();bg.translate(x,y);
       for(const d of [-1,0,1]){
         bg.strokeStyle='#172032';bg.lineWidth=5;bg.beginPath();bg.moveTo(0,9);bg.lineTo(d*17,53);bg.stroke();
       }
       bg.fillStyle='#0e2131';bg.fillRect(-14,-9,28,26);bg.fillStyle=c;bg.fillRect(-10,-5,20,4);
       for(let n=0;n<5;n++)bg.fillRect(-10+n*4,12,2,-4-4*sin(t*6+n+i));
       const phase=(t*.64+i/3)%1;
       bg.strokeStyle=c;bg.globalAlpha=1-phase;bg.lineWidth=2;bg.beginPath();bg.arc(0,-1,16+29*phase,PI*1.21,PI*1.79);bg.stroke();
       bg.restore();glow(x,y,24,c+'88',bg);
     }
     return;
   }
   const r=rigs[j]??=build(j);r.root.setEnabled(true);
   const owl=j===0,fox=j===2;
   if(owl)perch(site+58,704,1.18,t);
   if(j===1)for(let n=-1;n<2;n++)perch(site+n*104,720-18*cos(n*PI),.84,t+n);
   const flight=1-smooth((u-.45)/.2),stride=owl?smooth(u/.62):fox?Math.min(.5,u*1.25)+Math.max(0,u-.6)*1.25:
     (smooth((u-.11)/.24)+smooth((u-.56)/.24))*.5;
   const x=site+(owl?-139+197*stride:208*(stride-.5));
   const leap=sin(2*PI*stride)**2,phase=stride*PI*7;
   const y=owl?704-98*(1-stride)-flight*5*cos(12*PI*u):fox?768+sin(phase)**2*3:720+18*cos(2*PI*stride)-76*leap;
   const walking=fox&&(u<.4||u>.6&&u<1);
   place(r.root,x,y,owl?1.68:fox?1.62:1.74,owl?.38*flight:fox?-.32:.48+.52*leap,.08,875);
   shadow(x,fox?y+1:799,fox?111:63,14,fox?.88:.54);
   r.body.position.y=.65*sin(2.6*t)+(walking?1.5*sin(phase*2):0);
   r.body.rotation.z=owl?.08*sin(12*PI*u)*flight:fox?0:.18-.55*leap;
   r.head.rotation.y=fox?-.28+.19*cos(t*1.6):-.3+.65*sin(t*1.25);
   r.head.rotation.z=fox?(walking?-.08+.09*sin(phase):.34+.14*sin(3*t)):.13*cos(t*1.45);
   r.eyes.forEach(e=>e.scaling.y=1-.92*Math.max(0,sin(t*1.8))**100);
   r.ears.forEach((e,i)=>e.rotation.z=(i?-.51:.51)+.24*Math.max(0,cos(4*t+i))**8);
   r.wings.forEach((a,i)=>a.rotation.z=(i?1:-1)*(-1.35*(1-flight)+flight*.87*sin(12*PI*u)));
   r.tail.forEach((a,i)=>a.rotation.z=(i===0?(fox?.51:.26):i<6?-.105:0)+.088*sin(t*2.3-i*.39));
   r.legs.forEach(({leg,shin,side,f})=>{
     const q=phase+(side*f<0?PI:0);
     leg.rotation.z=fox?(walking?.51*sin(q):side*.12):leap*.8*f;
     shin.rotation.z=fox?(walking?-.7*Math.max(0,cos(q)):0):-.48*leap;
   });
 };
}
