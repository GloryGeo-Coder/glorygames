'use strict';
function drySeason(B,scene,place,bg,fx){
 const {sin,cos,PI}=Math;
 const reflection=new Image();
 reflection.src=window.springPlate||'spring.webp';
 let birds,terrace;
 function hornbills(first=0){
   const plumage=['#312637','#fff0cb','#fa9e35','#746053'].map(hex=>{
     const m=new B.StandardMaterial(hex,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.setAll(.07);return m;
   });
   return [first,first+1,first+2].map(i=>{
     const root=new B.TransformNode('HornbillRig'+i,scene);
     function oval(parent,x,y,z,w,h,d,shade,r=0,name='Feather'){
       const m=B.MeshBuilder.CreateSphere(name,{segments:5,diameter:1},scene);
       m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.z=r;
       m.parent=parent;m.material=plumage[shade];return m;
     }
     oval(root,0,0,0,.86,.35,.29,3,.05);
     oval(root,.03,-.056,0,.75,.29,.28,1);
     oval(root,.33,.14,0,.36,.32,.29,0);
     oval(root,.65,.113,0,.54,.152,.13,2,-.21);
     oval(root,.84,.046,0,.19,.078,.081,2,-.58);
     oval(root,-.62,-.04,0,.83,.09,.23,0,.08);
     oval(root,-.96,-.07,0,.18,.083,.19,1);
     const wings=[-1,1].map(d=>{
       const wing=new B.TransformNode('Carpal',scene);wing.parent=root;
       oval(wing,0,.05,d*.39,.53,.12,.92,0);
       for(let n=0;n<5;n++){
         const feather=oval(wing,.12-.1*n,.067,d*(.68-.042*n),.12,.066,1.06-.06*n,n===3?1:0,0,'Flight'+i);
         feather.rotation.y=d*(-.14-.095*n);
       }
       return wing;
     });
     const legs=i<6?[]:[-1,1].map(d=>oval(root,0,-.23,d*.09,.044,.28,.04,0,-.16));
     return {root,wings,legs};
   });
 }
 function sky(w,t){
   if(w?.dry)birds??=hornbills();
   if(w?.sharing){
     if(birds.length===3)birds.push(...hornbills(3));
     if(w.season&&birds.length===6)birds.push(...hornbills(6));
     terrace??=lodgeTerrace(bg);terrace(w,t);
   }
   birds?.forEach(({root,wings,legs},i)=>{
     root.setEnabled(!!w?.dry&&i<=w.shift+(w.sharing?3:0)+(w.season?3:0));if(!root.isEnabled())return;
     if(i>=6){
       const a=i-6,f=t*(.36-.052*a)+a*1.9,b=t*(14+a)+a;
       const u=w.birdBath?Math.min(1,Math.max(0,(w.elapsed-.11*a)*1.52)):0;
       const land=u*u*(3-2*u),dip=.5+.5*sin(t*(4+a*.33)+3*a);
       const x=(815+353*sin(f))*(1-land)+(737+40*a)*land;
       const y=(118+42*a+47*cos(f))*(1-land)+(a===1?462+dip:472+dip)*land;
       const yaw=Math.atan2(.46*sin(f)*(1-land),cos(f)*(1-land)+(1-a*.85)*land);
       place(root,x,y,14+land*7,yaw,.23,36);
       root.rotationQuaternion=root.rotationQuaternion.multiply(B.Quaternion.RotationAxis(B.Axis.Z,-.52*dip*land));
       legs.forEach(leg=>leg.setEnabled(land>.83));
       wings.forEach((wing,j)=>{
         wing.position.z=(j?1:-1)*(.39-.26*land);
         wing.scaling.z=1-.87*land;
         wing.rotation.x=(j?1:-1)*((.31+.8*sin(b))*(1-land)+.26*land);
       });
       return;
     }
     const phase=t*(.39-.043*i)+i*2.41,beat=t*(11+i)+i;
     const x=i<3?955+388*sin(phase)+i*30:390+310*sin(phase)+55*(i-3);
     const y=i<3?126+44*cos(phase)+i*38:100+37*cos(phase)+(i-3)*34;
     const flap=.5+.5*sin(2.5*phase);
     place(root,x,y+flap*2*sin(beat),14+5*cos(phase),Math.atan2(sin(phase)*.48,cos(phase)),.23,16);
     wings.forEach((wing,j)=>wing.rotation.x=(j?1:-1)*(.19+.82*flap*sin(beat))+.38*sin(phase));
   });
 }
 function basin(w,t){
   const u=Math.min(1,w.progress*3),fill=u*u*(3-2*u);
   const r=w.gate?92+Math.min(1,(w.shift+fill)/3)*224+34*w.growth:70+fill*(236+22*w.shift);
   bg.save();bg.translate(859+r*.76,617);
   bg.beginPath();
   for(let i=0;i<=96;i++){
     const a=i*PI/48,k=r*(1+.028*sin(5*a)+.017*sin(13*a+t*.56)+.009*sin(21*a));
     bg.lineTo(k*cos(a),k*.224*sin(a));
   }
   bg.closePath();bg.lineJoin='round';
   for(const [color,l] of [['#87442090',26],['#855031',13],['#ffe09d',4]]){
     bg.strokeStyle=color;bg.lineWidth=l;bg.stroke();
   }
   bg.clip();
   const g=bg.createLinearGradient(0,-r*.23,0,r*.23);
   for(const [p,c] of [[0,'#514936'],[.18,'#377370'],[.54,'#269896'],[.8,'#69c5b3'],[1,'#efbd78']])g.addColorStop(p,c);
   bg.fillStyle=g;bg.fillRect(-450,-110,900,220);
   // Sample only the water in the wet-season plate. The moving shoreline
   // clips reflected vegetation, and offsets vary with ripple depth.
   if(reflection.naturalWidth){
     const sx=reflection.naturalWidth/1600,sy=reflection.naturalHeight/900;
     bg.globalAlpha=.82;
     for(let y=-86;y<=86;y+=2){
       const v=y/(r*.23);
       if(Math.abs(v)>1.06)continue;
       const dx=2*sin(.47*y+1.74*t)+1.4*sin(3.2*t+.61*y);
       bg.drawImage(reflection,920*sx,(620+v*66)*sy,520*sx,2.5*sy,dx-r*1.1,y,2.2*r,2.2);
     }
   }
   for(let i=0;i<450;i++){
     const x=r*sin(81.47*i)+5*sin(t*1.4+i),y=.23*r*cos(i*61.732)+1.6*sin(3*t+i);
     bg.fillStyle=i%4===0?'#20484053':i%3?'#fff4bf70':'#cbf5fd88';
     bg.globalAlpha=.4+.35*sin(t*2+i);bg.fillRect(x,y,6+6*cos(t+i),1+i%3*.3);
   }
   bg.restore();
 }
 function hardware(w,t){
   const joints=[[475,610,.12],[609,630,.13],[720,611,-.2]];
   joints.forEach(([x,y,a],i)=>{
     const fixed=[1,0,2].indexOf(i)<w.fixed;
     bg.save();bg.translate(x,y);bg.rotate(a);
     const steel=bg.createLinearGradient(0,-15,0,14);
     ['#42332b','#f4ddb3',fixed?'#1b9278':'#b96826','#41261e'].forEach((c,n)=>steel.addColorStop(n/3,c));
     bg.fillStyle=steel;bg.fillRect(-18,-14,36,28);
     for(const s of [-1,1]){bg.fillStyle='#3f3832';bg.fillRect(s*11-3,-15,6,30);bg.fillStyle='#f8e6be';bg.fillRect(s*11-3,-11,6,5)}
     bg.restore();
   });
   if(!w.spray)return;
   const [x,y]=joints[w.fault];
   bg.save();
   for(let i=0;i<74;i++){
     const q=(t*1.5+i*.137)%1;
     const dx=(78+23*sin(i*3.2))*q,dy=-(221+sin(i)*51)*q+274*q*q;
     bg.fillStyle=i%3?'#66faffdd':'#fffee0';
     bg.beginPath();bg.ellipse(x+dx,y+dy,2,3+q,-.48,0,2*PI);bg.fill();
   }
   bg.restore();
   fx.strokeStyle='#ffec92';fx.lineWidth=3;fx.beginPath();fx.arc(x,y,26+3*sin(4*t),0,2*PI);fx.stroke();
 }
 return {sky,basin,hardware};
}
