// Race-local visual state only. Distances are in road coordinates.
window.BayShore=(()=>{
 const {sin,cos,floor,abs,max,min}=Math;
 function winter(){
   const last=new Map(),marks=[];
   let depth=0,clock=0;
   function reset(){depth=clock=0;last.clear();marks.length=0}
   function sample(r,s,dt,amount,line,cars){
     if(!(dt>0))return;
     clock+=dt;
     depth=min(1,depth+dt*(.006+.052*amount));
     const base=line(r,s);
     for(const car of cars){
       const p=car.getLocalPosition();
       const u=s+8-p.z-1.22,x=p.x+base;
       if(!car.enabled||p.y>.29||p.z>25||p.z< -93||abs(x-line(r,u))>5.45){
         last.delete(car);continue;
       }
       const a=last.get(car),b={x,u};
       if(a&&u>=a.u&&u-a.u<.72)continue;
       if(a&&u>a.u&&u-a.u<7&&abs(a.x-x)<6)marks.push({a,b,at:clock});
       last.set(car,b);
     }
     for(const car of last.keys())if(!cars.includes(car))last.delete(car);
     while(marks.length&&(marks.length>340||clock-marks[0].at>9||marks[0].b.u<s-24))marks.shift();
   }
   function draw(g,r,s,line,compact){
     const stride=compact?4:2;
     for(let u=floor(s/stride)*stride-16;u<s+(compact?94:164);u+=stride){
       for(const side of [-1,1]){
         function ridge(v){
           const drift=.48+.22*sin(.33*v+side)+.16*cos(v*.77)+.14*sin(v*.15);
           const h=.14+drift*(.29+.83*depth);
           const x=line(r,v);
           const at=(d,y)=>[x+d*side,y,-v];
           return [at(5.98-.39*depth*drift,.024),at(6.43,.065+.18*h),at(7.46,h),at(8.22,h*.93),at(9.43,.015)];
         }
         const a=ridge(u),b=ridge(u+stride);
         for(let j=0;j<4;j++)g.quad(a[j],b[j],b[j+1],a[j+1],['bdcede','96b6d3','f8fdff','e4f4ff'][j],['e5f4fe','f4fdff','e9f5ff','94b1c9'][j]);
       }
       // Windblown dusting beyond the packed grooves.
       for(const lane of [-4,0,4]){
         const w=.13+depth*(.52+.21*sin(u*.35+lane));
         const spot=(v,k)=>[line(r,v)+lane+k*w+.11*sin(v*.47),.021,-v];
         g.quad(spot(u,-1),spot(u,1),spot(u+stride,1),spot(u+stride,-1),'d4e7ef','e9faff');
       }
     }
     for(const {a,b,at} of marks){
       if(b.u<s-18||a.u>s+88)continue;
       const fade=min(1,(clock-at)*(.11+.08*depth));
       if(fade>=1)continue;
       const c=[103+99*fade,139+84*fade,162+69*fade].map(Math.round);
       for(const side of [-.78,.78]){
         const edge=(p,w)=>[p.x+side+w,.036,-p.u];
         g.quad(edge(a,-.15),edge(a,.15),edge(b,.15),edge(b,-.15),c);
         if(!compact){
           const w=side>0?.15:-.15;
           g.quad(edge(a,w),edge(a,w*1.52),edge(b,w*1.52),edge(b,w),'f5fbff');
         }
       }
     }
   }
   function airborne(g,r,s,line,compact,t,amount){
     const power=.25+.75*amount;
     // Stagger bank-to-bank gusts, anchored to the road rather than the camera.
     for(let i=floor((s-8)/18);i*18<s+(compact?49:85);i++){
       const phase=t*.37+i*.618,age=phase-floor(phase);
       for(let j=0;j<(compact?10:23);j++){
         const u=i*18+sin(j*78)*3+age*2;
         const x=line(r,u)-8+age*16+sin(j*11)*1.76;
         const y=.065+(.22+.21*cos(j*3))*sin(age*Math.PI)*power;
         const length=(.32+.24*sin(j*5))*(.54+power);
         g.quad([x-length,y,-u],[x,y+.032,-u-.08],[x+length,y,-u],[x,y-.027,-u+.1],'add0e1','ffffff');
       }
     }
     // Short-lived pairs of wheel sprays follow recent ground contacts.
     let budget=compact?29:70;
     for(let i=marks.length-1;i>=0&&budget>0;i--){
       const {a,b,at}=marks[i],age=clock-at;
       if(age>.36)break;
       if(abs(b.u-s)>35)continue;
       for(const sign of [-1,1]){
         for(let k=0;k<(compact?1:3);k++){
           const speed=min(1,(b.u-a.u)*.76);
           const seed=sin(b.u*37+k*5);
           const h=.093+age*((3.42+seed)*speed+depth-9.8*age);
           if(h<.055)continue;
           const x=b.x+sign*(.83+age*(1.96+seed)),z=-b.u+age*(2.4+k);
           const w=.048+.068*power+.15*age;
           g.quad([x-w,h,z],[x,h+.91*w,z-.12],[x+w,h,z],[x,h-w,z+.15],'6092b9','f9ffff');
           budget--;
         }
       }
     }
   }
   return {sample,draw,airborne,reset,get depth(){return depth},get count(){return marks.length}};
 }
 function terminal(r,p,index){
   const at=index*48+24;
   return [0,6,12,20,33,35].includes(p.id)&&index%4===3&&
     (!r.veyra||at*.92>1350)&&!r.crossings?.some(c=>abs(c.at-at*.92)<21);
 }
 function coast(g,r,p,s,t,wind,line,compact,model,reduced){
   const limit=s+(compact?116:194);
   const night=p.type==='harbor';
   function lamp(x,y,z,c,phase,size=.16){
     const glow=size*(1+.36*max(0,sin(t*3+phase))**6);
     g.box(x,y-glow/2,z,glow,glow,glow,c);
     g.box(x,y-.019,z,glow*1.9,.039,.04,c);
   }
   for(let i=floor((s-24)/16);i*16<limit;i++){
     const u=i*16+6;
     if(r.veyra&&u*.92<1350)continue;
     if(r.crossings?.some(c=>abs(c.at-u*.92)<12))continue;
     if(p.type==='surf'||p.id===4){
       const side=p.id===4&&i%2?1:-1;
       const scale=.81+.19*sin(i*4);
       model('FanPalm',(a,h,z)=>{
         const sway=max(0,h-4)*(.08+.1*wind)*sin(t*2.3+i*.8+z*.38);
         return [line(r,u)+side*12.76+scale*a+sway,scale*h+.17*abs(z)*sin(t*3+i+a),-u+scale*z];
       });
     }
     if(p.id===4)continue;
     const city=r.city||r.veyra,edge=city?12.3:8.45;
     const pier=terminal(r,p,floor(u/48));
     if(pier)continue;
     if(i%3===0){
       const x=line(r,u)+edge+3;
       const c=i%2?'fe5548':'40ffba';
       g.box(x,.07,-u,.32,2.26,.32,'28384b');
       g.box(x,1.72,-u,.38,.32,.38,'fff4cd');
       lamp(x,2.55,-u,c,i,.36);
       if(night)for(let j=0;j<4;j++)g.box(x+.09*sin(t*4+j),.435,-u+j*.59,.16+j*.04,.016,.39,c);
     }
     if(i%2)continue;
     const colour=night?'9bbdd5':'eaffff';
     for(let j=0;j<6;j++){
       const m=u+j*1.37;
       const x=line(r,m)+edge+.34*cos(i+j*7);
       g.cone(x,-.32,-m,1.2,.99+.34*sin(i+j*2.5),j%2?'465669':'64778a',5,.51);
       const phase=t*.77+i*.63-j*.042,age=phase-floor(phase);
       const foam=(v,k)=>[line(r,v)+edge+1.08+k+.19*sin(t*3+v),.44+.075*cos(v*4+t*3),-v];
       g.quad(foam(m,0),foam(m,1-age*.72),foam(m+1.37,1-age*.72),foam(m+1.37,0),colour,'62a9bd');
       if(reduced||age>.85)continue;
       const crest=4*age*(1-age)*(.84+.89*wind+.37*sin(j+i));
       for(let k=0;k<(compact?3:7);k++){
         const v=m+.67*cos(k*13+i)+age*sin(j+k);
         const d=edge+.86-age*.76+.35*sin(k*5);
         const y=.41+crest*(.5+.52*cos(k*7))+.27*sin(k*2);
         const size=.044+.115*(1-age);
         const x=line(r,v)+d;
         g.quad([x-size,y,-v],[x,y-size,-v],[x+size,y,-v],[x,y+size*1.72,-v],colour,'ffffff');
       }
     }
   }
 }
 return {winter,coast,terminal};
})();
