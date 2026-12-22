// Dynamic pieces of the track share the road challenge mesh and its colour pass.
window.BayGrid=(()=>{
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=v=>clamp(v)**2*(3-2*clamp(v));
 function pose(g,name,transform){
   const [verts,faces]=BayKit[name],p=verts.map(transform);
   for(const [c,i,j,k,l] of faces)g.quad(p[i],p[j],p[k],p[l],c);
 }
 function crew(g,car,time){
   const p=car.getLocalPosition(),angle=car.getLocalEulerAngles().y*Math.PI/180;
   const cs=Math.cos(angle),sn=Math.sin(angle);
   const lift=window.BayStreet?.lift(time)||0;
   if(car.glbWheels&&window.BayStreet&&BayKit.Jack){
     const floor=(x,h,z)=>[p.x+cs*x+sn*z,.063+h,p.z+cs*z-sn*x];
     for(const side of [-1,1]){
       pose(g,'WheelCart',([a,b,c])=>floor(side*BayStreet.cart(time)+a,b,c));
     }
     const back=2.54+.56*(1-smooth((2.6-time)/.3)*smooth(time/.35));
     pose(g,'Jack',([a,b,c])=>floor(c,b,back+a));
     pose(g,'JackArm',([a,b,c])=>floor(c,.168+a*(.074+lift)+b,back+.16-a*.66));
     g.box(...floor(0,.27+lift,back-.50),.29,.069,.24,'222832');
     g.box(...floor(0,.17+lift*.35,back-.24),.108,.095+lift*.7,.109,'a7c6d4');
     const pump=.53+.24*Math.cos(37*time)*(lift<.164?1:0);
     pose(g,'JackArm',([a,b,c])=>floor(c*.31,.18+a*pump+b*.55,back+.32+a*.69));
     g.box(...floor(0,.18+pump,back+1.01),.39,.067,.076,'161f2b');
   }
   for(const side of [-1,1])for(const axle of [-1,1]){
     const t=2.6-time-(axle===1?.065:0);
     const reach=smooth(t/.52)*(1-smooth((t-1.94)/.47));
     const exchange=smooth((t-.68)/.31)*(1-smooth((t-1.39)/.33));
     const home=1.9-.30*reach+.23*exchange+(car.glbWheels?.53*smooth((t-.44)/.46)*(1-smooth((t-1.32)/.51)):0),y=.86-.43*reach+lift*.46;
     function world([x,h,z]){
       x*=side;z+=axle*(axle>0?1.54:1.52);
       return [p.x+cs*x+sn*z,.075+h,p.z+cs*z-sn*x];
     }
     function part(n,x,h,z){pose(g,n,([a,b,c])=>world([x+a,h+b,z+c]))}
     function link(n,[x,h,z],[X,H,Z]){
       const u=X-x,v=H-h,w=Z-z,m=Math.hypot(u,v)||1,l=Math.hypot(m,w);
       pose(g,n,([a,b,c])=>world([x+b*u+a*v/m-c*u*w/m/l,h+b*v-a*u/m-c*v*w/m/l,z+b*w+c*m/l]));
     }
     if(car.glbWheels&&t>.46&&t<1.88){
       // Expose the rotor, centre cap, studs and caliper behind the removed wheel.
       const circle=(x,r,j)=>world([x,.43+lift+r*Math.cos(j*Math.PI/12),r*Math.sin(j*Math.PI/12)]);
       for(let j=0;j<24;j++){
         g.quad(circle(1.174,.297,j),circle(1.174,.297,j+1),circle(1.174,.103,j+1),circle(1.174,.103,j),j%2?'727c8a':'84909b');
         g.quad(circle(1.18,.109,j),circle(1.18,.109,j+1),circle(1.18,0,j+1),circle(1.18,0,j),'202936');
         if(j%4===0)g.box(...circle(1.195,.076,j),.054,.029,.027,'e5c792');
       }
       g.box(...world([1.19,.407+lift,.21]),.078,.212,.119,'cc4336');
     }
     const pair=car.exchange?.parts.find(({base})=>Math.sign(base.x)===side&&Math.sign(base.z)===axle);
     const grip=pair?smooth((t-.39)/.16)*(1-smooth((t-1.72)/.19)):0;
     const transfer=smooth((t-.94)/.25);
     const rim=pair?.w.getLocalPosition(),replacement=pair?.spare.getLocalPosition();
     const follow=k=>rim[k]+(replacement[k]-rim[k])*transfer;
     const shoulder=home-.113*reach;
     link('Coveralls',[home,y,0],[home-.28*reach,y+.94,0]);
     part('Helmet',home-.21*reach,y+.64,0);
     for(const hand of [-1,1]){
       const knee=[home-.32*reach,y*.52,hand*.19];
       link('Leg',[home,y+.06,hand*.092],knee);
       link('Leg',knee,[home+.065,.088,hand*.20]);
       const boot=world([home,-.012,hand*.20]);g.box(...boot,.285,.136,.153,'141b24');
       const elbow=[shoulder-.18,y+.23,hand*(.286+.07*reach)];
       const wrist=[home-.34-.14*reach+.16*exchange,y+.014+.052*exchange,hand*(.09+.14*exchange)];
       if(grip){
         const target=[Math.abs(follow('x'))+.125,follow('y')+lift,follow('z')-pair.base.z+hand*.305];
         for(let k=0;k<3;k++){
           wrist[k]+=(target[k]-wrist[k])*grip;
           elbow[k]+=(wrist[k]-elbow[k])*grip*.38;
         }
       }
       link('Sleeve',[shoulder,y+.42,hand*.185],elbow);
       link('Sleeve',elbow,wrist);
       if(window.BayKit.Gauntlet)part('Gauntlet',...wrist);else g.box(...world(wrist),.138,.107,.113,'141c27');
     }
     if(exchange>.01&&!car.glbWheels){
       pose(g,'Exchange',([a,b,c])=>world([1.01+.28*exchange+b,.365+.066*exchange+a,c]));
     }else if(exchange<=.01)part('Socket',home-.34-.16*reach,y+.008*Math.sin(45*t),0);
   }
 }
 function equipment(g,s,playerCar,rivals,lane,driving){
   let visible=window.BayStreet?.walkers(g,s,lane,driving)||false;
   if(s.serviceTime>0){crew(g,playerCar,s.serviceTime);visible=true}
   for(const v of rivals)if(v.stop>0&&Math.abs(v.progress-s.levelDistance)<42){
     crew(g,v,v.stop);visible=true;
   }
   for(const o of s.crossings||[]){
     if(o.at<s.levelDistance-9||o.at>s.levelDistance+185)continue;
     visible=true;
     const z=driving.visibleZ(o.at-4,s.levelDistance);
     for(const side of [-1,1]){
       const x=lane(1,z)+side*6.64;
       CityRun.stamp(g,'Signal',x,z);
       const phase=o.phase||'amber',i=phase==='red'?0:phase==='amber'?1:2;
       g.box(x,3.74-i*.59,z+.234,.46,.44,.08,['ff293d','ffbd29','26ffac'][i]);
       for(let j=0;j<4;j++)g.box(x-side*(.83+j*.54),.069,z+.2,.36,.021,.18,['ff293d','ffbd29','26ffac'][i]);
     }
   }
   return visible;
 }
 function cinema(s,camera,playerCar,quality,road,meters){
   const show=s.mode==='countdown'&&!quality.reducedMotion&&s.countdown>.52;
   const body=document.body,card=document.getElementById('gridFilm');
   if(!card)return false;
   if(!show){
     if(!card.hidden){body.classList.remove('onGrid');card.hidden=true}
     return false;
   }
   if(card.hidden){
     card.hidden=false;body.classList.add('onGrid');
     card.querySelector('b').textContent=s.careerJob?.title||road?.title||'Veyra Bay';
     card.querySelector('small').textContent=(meters/1000).toFixed(2)+' KM    /    '+(s.rivalsTotal+1)+' DRIVERS    /    '+(s.compound||'medium').toUpperCase();
   }
   const t=3.4-s.countdown,p=playerCar.getLocalPosition(),portrait=innerHeight>innerWidth;
   const u=smooth((t-1.38)/1.48),a=t<1.38?-2.64+t*.53:-.87*(1-u);
   const r=(portrait?8.1:6.25)+(t<1.38?-.48*t:2.45*u);
   camera.camera.fov=46+12*u;
   camera.setLocalPosition(p.x+Math.sin(a)*r,1.04+(t<1.38?.43*t:.66+1.85*u),p.z+Math.cos(a)*r);
   camera.lookAt(p.x,1.02-.54*u,p.z-18*u*u*u);
   return true;
 }
 return {equipment,cinema};
})();
