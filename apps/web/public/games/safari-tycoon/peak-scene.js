'use strict';
const PeakScene=(()=>{
 const {sin,cos,PI}=Math;
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 function view(p,v){
   const a=p.stage==='report'?p.log[v.j]:p;
   const q=p.stage==='report'?v.rows[v.j]:v.plan;
   const bridge=ValleyRules.bridges[p.base.span],slot=v.slot;
   const wave={n:slot.n,dest:slot.j===1?0:1,stops:[0,slot.stop,1]};
   return {valley:true,relay:true,peak:true,dry:true,shift:2,u:p.u,built:true,west:bridge.from,east:bridge.to,bridge,
     wave,j:slot.j,stop:slot.stop,wait:p.stage==='gate',response:a.response,deck:a.venue===1,
     guests:p.stage==='book'?0:a.guests,guides:p.stage==='book'?0:q.guides};
 }
 function focus(w){
   return w.j===3?ValleyScene.position(w.u,2):RelayScene.follow(w);
 }
 function jeep(w){
   const approach=ease(w.u/w.stop),exit=w.response===1?ease((w.u-w.stop)/.32):0;
   const x=992+170*approach+600*exit;
   return {x,y:495+17*sin(approach*PI)-42*exit,k:33,yaw:-.32*cos(PI*approach),
     distance:x-992,stage:exit>0||approach<1?'approach':'parked'};
 }
 // Two raised platforms, removable woven screens and foreground safety rails.
 function stands(bg,fx,w,t){
   for(const side of [0,1]){
     const x=side?1150:450;
     for(const c of [bg,fx]){c.save();c.translate(x,758)}
     const rect=(c,x,y,width,height,col)=>{c.fillStyle=col;c.fillRect(x,y,width,height)};
     bg.fillStyle='#46221977';bg.beginPath();bg.ellipse(6,34,180,22,0,0,2*PI);bg.fill();
     for(let i=-3;i<=3;i++){
       rect(bg,50*i-5,-40,11,87,'#492617');
       rect(bg,50*i-5,-40,3,87,'#c88350');
     }
     for(let m=0;m<9;m++){
       rect(bg,-163,-28+m*6,326,6,'#613825');
       rect(bg,-163,-28+m*6,326,5,['#e7a65e','#ce8b4d','#d69652'][m%3]);
       for(let k=0;k<9;k++)rect(bg,-155+k*35,-27+m*6,2,2,'#693922');
     }
     if(!w.deck){
       for(let k=-1;k<=1;k++){
         rect(bg,k*151-4,-103,9,80,'#532a1c');
         rect(bg,k*151-4,-103,3,80,'#e5aa69');
       }
       bg.beginPath();bg.moveTo(-176,-86);bg.lineTo(-127,-111);bg.lineTo(131,-111);bg.lineTo(176,-86);
       bg.fillStyle='#79431f';bg.fill();
       for(let j=-166;j<167;j+=4){
         const h=23-13*Math.max(0,(Math.abs(j)-123)/44);
         rect(bg,j,-85-h,4,h+4+2*sin(j+t),['#b26a27','#dda650','#f3c36c','#bb8036'][Math.abs(j/2)%4]);
       }
       rect(bg,-170,-86,340,5,'#59311a');
     }
     for(let k=0;k<2;k++){
       const a=k?152:-152;
       rect(fx,a-3,-35,6,65,'#734025');rect(fx,a-4,-35,8,4,'#f8d397');
       if(!w.guests||w.deck){
         const y=-42+sin(t*2+side)*4;
         bg.beginPath();bg.moveTo(a,-32);bg.lineTo(a,-78);bg.lineTo(a-24,y-19);bg.closePath();
         bg.fillStyle=side?'#ffb733':'#138f83';bg.fill();
         rect(bg,a-1,-82,2,68,'#593b24');
       }
     }
     const rail=w.deck?'#167974':'#885027';
     rect(fx,-162,15,324,18,'#4b2d22');
     if(!w.deck)for(let j=-157;j<=157;j+=5){
       rect(fx,j,-10,5,28,j%2?'#ad6d33':'#82451c');
       rect(fx,j,-10,1,28,'#edbb66');
     }
     for(let k=0;k<=6;k++)rect(fx,-153+50*k,-16,7,40,'#643821');
     rect(fx,-162,-17,324,6,rail);rect(fx,-162,-18,324,2,'#ffe0a0');
     rect(fx,-76,5,152,26,'#ffc36a');rect(fx,-74,7,148,22,'#143933');
     fx.fillStyle='#fff2ce';fx.textAlign='center';fx.font='bold 13px sans-serif';
     fx.fillText(w.guests?(w.deck?'DECK':'HIDE')+'   ·   '+w.guests/2+' guests':(side?'EAST':'WEST')+'   ·   CHECK IN',0,23);
     bg.restore();fx.restore();
   }
 }
 // Share the original meshes, while keeping individual arm and head joints.
 function crowd(B,scene,walkers,place,shadow){
   const pool=[];
   function visitor(i,guide){
     const source=walkers[guide?0:1+((i*7+Math.floor(i/3))%2)];
     const root=new B.TransformNode('PeakVisitor'+i,scene),p={};
     const parents=new Map([[source.root,root]]);
     for(const [name,mesh] of Object.entries(source.p)){
       p[name]=mesh.clone('Peak'+i+name,null,true);
       parents.set(mesh,p[name]);
       p[name].rotation.setAll(0);
     }
     for(const [name,mesh] of Object.entries(source.p))p[name].parent=parents.get(mesh.parent);
     return {root,p};
   }
   return function animate(w,t){
     if(!w?.peak){for(const a of pool)if(a)a.root.setEnabled(false);return}
     for(let i=0;i<19;i++){
       const guide=i>=16,side=i%2;
       if(guide?i-16>=w.guides:i>=w.guests){pool[i]?.root.setEnabled(false);continue}
       const {root,p}=pool[i]??=visitor(i,guide);
       root.setEnabled(true);
       const j=Math.floor(i/2),phase=t*(1.12+.077*(i%7))+i*4.61;
       const offset=j*31-124;
       const x=guide?[326,1274,596][i-16]:(side?1150+offset:450-offset);
       const y=guide?760:751+5*sin(i*7.7),k=guide?42:31+5*cos(i*8.73);
       const glance=.5+.5*sin(phase*.65);
       place(root,x,y,k,(side?-2.6:-.6)+.25*sin(phase*.33),.17,710+y-740);
       shadow(x,y,k*.58,k*.12,.65);
       p.Head.rotation.y=.34*sin(phase*.75);
       p.Head.rotation.z=.08*cos(phase);
       p.body.rotation.x=.026*sin(phase*.94);
       p.body.scaling.y=1+.01*sin(phase*1.6);
       const lift=guide&&w.wait?1: ease((glance-.40)/.54);
       p['Arm-1'].rotation.z=lift*1.12+.11;
       p['Hand-1'].rotation.z=.22+lift*1.04;
       p['Arm1'].rotation.z=.18+lift*.67;
       p['Hand1'].rotation.z=.26+.55*lift;
     }
   };
 }
 return {view,focus,jeep,stands,crowd};
})();
