'use strict';
// Local joint space, metres replaced by plate pixels. One live rig per stop.
function nightWildlife(B,scene,place,shadow,fx,bg){
 const mats=new Map(),rigs=[],{sin,cos,PI}=Math;
 function group(parent,x=0,y=0,z=0){
   const n=new B.TransformNode('NightJoint',scene);n.parent=parent;n.position.set(x,y,z);return n;
 }
 function oval(parent,x,y,z,a,b,c,colour,rot=0,name='Pelage'){
   let m=mats.get(colour);
   if(!m){
     m=new B.StandardMaterial('Fur',scene);
     m.diffuseColor=B.Color3.FromHexString('#'+colour);m.specularColor=new B.Color3(.055,.06,.08);
     m.emissiveColor=m.diffuseColor.scale(.18);mats.set(colour,m);
   }
   const n=B.MeshBuilder.CreateSphere(name,{diameter:2,segments:8},scene);
   n.parent=parent;n.position.set(x,y,z);n.scaling.set(a,b,c);n.rotation.z=rot;n.material=m;return n;
 }
 function make(j){
   const root=group(null),body=group(root),pig=j===0,cat=j===2;
   const fur=['413338','a89880','d79842'][j],dark='231d27',cream='fff2cd',h=[25,21,50][j];
   const torso=group(body,0,h),head=group(torso,pig?34:40,pig?0:cat?23:8),feet=[],ears=[],tail=[];
   oval(torso,-1,2,0,39,pig?24:15,15,fur,-.04);
   oval(torso,3,-5,0,31,9,13,pig?dark:cream);
   oval(torso,30,cat?12:4,0,12,cat?22:12,12,fur,-.5);
   oval(head,2,3,0,14,13,12,fur,0,'NightHead'+j);
   oval(head,cat?10:13,-2,0,cat?7:10,6,8,pig?'655155':cream,-.3);
   oval(head,cat?16:21,-1,0,3,2.6,4,dark);
   for(const side of [-1,1]){
     const ear=group(head,-2,11,side*7);ears.push(ear);
     oval(ear,0,cat?8:3,0,pig?4:6,cat?13:pig?4:8,3,dark,.2);
     oval(ear,1,cat?8:3,2*side,pig?2:3,cat?8:3,1,cat?cream:'ce8e82',.2);
     oval(head,10,5,side*9,3.2,3.5,1.6,dark);
     oval(head,11,5.5,side*10,1.5,1.8,1,'fff495');
     if(!pig){
       oval(head,3,0,side*10,5,1.2,1.8,dark,-.5);
       oval(head,8,9,side*9,4,1.3,1.5,cream,-.18);
       for(let n=-1;n<=1;n++)oval(head,9,-3+n*1.3,side*9,8,.23,.3,cream,.18*n);
       for(let n=0;n<3;n++)oval(head,2+n*3,10-n,side*8,1.1,1.5,1.4,dark);
       for(let i=0;i<6;i++)oval(torso,20-i*8,12,side*9,2,5,2,dark,.3);
       for(let i=0;i<12;i++)oval(torso,(i%6)*10-27+(i>5?5:0),i>5?1:7,side*(15-((i%6)-2.5)**2*.58),2.7,2.4,1.2,dark,.4);
     }
     for(const f of [-1,1]){
       const leg=group(torso,24*f,0,side*8),shin=group(leg,-3*f,-h*.5);feet.push({leg,shin,f,side});
       oval(leg,-f*1.5,-h*.22,0,f<0?10:7,h*.4,6,fur,-f*.12);
       oval(shin,1.5*f,-h*.21,0,4,h*.29,4,pig?dark:fur,.14*f);
       oval(shin,5,-h*.46,0,7,3.7,5,pig?dark:cream);
       if(cat)for(let i=0;i<3;i++)oval(leg,-1,-5-i*6,5*side,2.5,1.8,1,dark);
     }
   }
   if(pig){
     for(let i=0;i<38;i++){
       const a=.24+i*.047,l=47+sin(i*37)*7,z=sin(i*4)*12;
       const q=group(torso,12-21*sin(a),8,z);q.rotation.z=a;
       oval(q,0,l*.53,0,2.2,l*.52,1.9,dark);
       oval(q,0,l*.75,.6,1.8,l*.12,1.8,cream);
       oval(q,0,l*.97,0,1.12,l*.12,1.25,cream);
     }
   }else{
     for(let i=0;i<(cat?7:14);i++){
       const part=group(tail.at(-1)||torso,i?-6:-32,i?0:3);
       oval(part,-3,0,0,5.3,5,5,i%2?dark:cat?fur:cream);tail.push(part);
     }
   }
   return {root,body,head,ears,feet,tail};
 }
 function glow(x,y,r,c,layer=fx){
   const g=layer.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');
   layer.fillStyle=g;layer.fillRect(x-r,y-r,2*r,2*r);
 }
 function dot(x,y,r,c){fx.fillStyle=c;fx.beginPath();fx.arc(x,y,r,0,2*PI);fx.fill()}
 let listeners,traps;
 return function(w,t){
   if(!w?.listen)listeners?.(null,t);
   if(!w?.trap)traps?.(null,t);
   rigs.forEach((r,i)=>{if(w?.trap||w?.listen||!w?.watch||w.j!==i)r.root.setEnabled(false)});
   if(!w)return;
   const {site,j,u}=w;
   fx.save();
   if(w.dawn)fx.globalAlpha=1-w.sun;
   fx.fillStyle='#0a184853';fx.fillRect(0,0,1600,900);
   const sky=fx.createLinearGradient(0,0,0,220);
   sky.addColorStop(0,'#08122b');sky.addColorStop(.36,'#233768bb');sky.addColorStop(1,'#5061bb00');
   fx.fillStyle=sky;fx.fillRect(0,0,1600,220);
   for(let i=0;i<190;i++)dot((i*437)%1600,((i*131)%119)*.88,.84+.45*sin(t*1.2+i),'#e1efffbe');
   if(!w.dawn){
   const moon=505+95*j;
   glow(moon,91,95,'#92ccffba');dot(moon,91,23,'#e3f6ff');dot(moon-6,85,6,'#ccdeef');dot(moon+8,98,8,'#dae8f7');}
   fx.globalCompositeOperation='lighter';
   for(let i=0;i<15;i++){
     const x=631+i*24;glow(x,265,31,'#ffab3845');fx.fillStyle='#ffbd6399';fx.fillRect(x,257,7,16);
   }
   for(let i=0;i<24;i++){
     const x=871+sin(i*41)*54+5*sin(t+i),y=577+i*2+2*cos(t+i);
     fx.fillStyle='#7cc5ff46';fx.fillRect(x,y,15+11*sin(i+t),1.5);
   }
   for(let i=0;i<50;i++){
     const x=(i*383)%1600+18*sin(t*.65+i),y=390+i*7+8*sin(i*7+t);
     fx.globalAlpha=(.5+.45*cos(1.7*t+i*9))*(w.dawn?1-w.sun:1);glow(x,y,8,'#bafe7d99');dot(x,y,1.6,'#ebff91');
   }
   fx.globalAlpha=1;fx.globalCompositeOperation='source-over';
   // Paint path lights behind the wildlife so a crossing occludes the posts.
   bg.save();
   w.lamps.forEach((m,i)=>{
     if(w.dawn&&i===1)return;
     const x=site+137*(i-1),y=645+9*cos(i*3);
     bg.fillStyle='#060e2499';bg.beginPath();bg.ellipse(x,y+62,15,4,0,0,PI*2);bg.fill();
     bg.fillStyle='#182735';bg.fillRect(x-4,y,8,62);bg.fillRect(x-10,y-6,20,16);
     const c=m===2?'#d9f6ff':m?'#ffbd52':'#537692';
     bg.fillStyle=c;bg.fillRect(x-7,y,14,6);
     if(m){
       const a=m===2&&!w.shade?76:38;
       glow(x,y+6,a,c+'ff',bg);
       bg.fillStyle=c+'32';bg.beginPath();bg.moveTo(x-6,y+6);bg.lineTo(x-a,y+72);bg.lineTo(x+a,y+72);bg.lineTo(x+6,y+6);bg.fill();
       glow(x,y+72,a,c+'ad',bg);
     }
   });
   bg.restore();
   if(!w.watch&&!w.listen&&!w.trap){
     const start=site+137*([0,2,1][j]-1);
     for(let i=0;i<7;i++){
       const x=start+(site-start)*i/7+7*cos(i*PI),y=713+i*13;
       fx.save();fx.translate(x,y);fx.rotate(.55*cos(j*2));
       fx.scale(j===1?.72:1,.72);
       dot(0,0,5,'#081634d4');
       for(let k=0;k<4;k++)dot(k*3.8-5.7,-6-2*sin(k),'#091429');
       fx.restore();
     }
   }
   fx.restore();
   if(w.dawn)dawnScene(w,t,bg,fx,glow);
   if(w.trap){(traps??=trapWildlife(group,place,shadow,bg,fx,glow,scene))(w,t);return}
   if(w.listen){(listeners??=listeningWildlife(group,oval,place,shadow,bg,glow))(w,t);return}
   if(!w.watch)return;
   const r=rigs[j]??=make(j);r.root.setEnabled(true);
   const walk=Math.min(.51,u*1.18)+Math.max(0,u-.585)*(.49/.415);
   const x=site+216*(walk-.5),y=766+sin(walk*4)*9;
   const moving=u<.432||u>.585&&u<1,phase=walk*PI*[13,9,6][j],k=[1.52,1.45,1.53][j];
   place(r.root,x,y,k,-.24-.13*cos(walk*4),.12,880);
   shadow(x,y,124,21,.92);
   r.body.position.y=.7*sin(2*t)+(moving?1.6*Math.abs(sin(phase)):0);
   r.head.rotation.set(.11*sin(2*t),-.28+.22*cos(t*1.7),moving?.09*sin(phase):-.31+.2*sin(t*3));
   r.ears.forEach((e,i)=>e.rotation.z=.22+.34*Math.pow(Math.max(0,sin(4*t+2*i)),9));
   r.tail.forEach((e,i)=>e.rotation.z=(i===0?.4:i<6?-.09:0)+.085*sin(t*2-i*.49));
   r.feet.forEach(({leg,shin,f,side})=>{
     const q=phase+(side*f<0?PI:0);
     leg.rotation.z=moving?.46*sin(q):.11*side;
     shin.rotation.z=moving?-.6*Math.max(0,cos(q)):0;
   });
 };
}
