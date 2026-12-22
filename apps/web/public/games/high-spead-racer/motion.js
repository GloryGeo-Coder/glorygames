// World-space scenery. The race camera translation is applied separately every frame.
window.BayMotion=(()=>{
 const ocean=p=>['surf','harbor'].includes(p.type);
 const forest=p=>['fir','sakura','grove','grass','lavender'].includes(p.type);
 const {sin,cos,floor}=Math;
 // One truck per 192 m block. Reverse into the next bay before the cycle wraps.
 function deployment(t){
   const phase=t%40,reverse=phase>=30;
   const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
   const open=ease((phase-1)/3)-ease((phase-36)/3);
   const travel=15*ease(((reverse?40-phase:phase)-4)/6);
   const angle=Math.max(0,travel-7.15)/7.85*Math.PI/2;
   const x=23.35-Math.min(travel,7.15)-4.96*sin(angle)+.96*sin(2*angle);
   const z=7.48+4.96*(1-cos(angle))+192*ease((phase-10)/20);
   return {phase,open,x,z,angle,distance:travel+z-7.48-4.96*(1-cos(angle)),cruise:phase>10&&phase<30};
 }
 function draw(g,r,s,t,rain,line,compact,reduced=false){
   const p=BayScenery.profile(r),end=s+(compact?163:248);
   const gust=(.45+rain)*(.78+.22*sin(t*1.7));
   function model(name,point,tint=null){
     const [v,f]=LandscapeKit[name],points=v.map(([x,y,z])=>point(x,y,z));
     for(const [c,a,b,d,e] of f)g.quad(points[a],points[b],points[d],points[e],tint?tint(c):c);
   }
   // Positive model Z points towards the starting grid.
   function repeat(spacing,offset,callback){
     for(let u=floor((s-32-offset)/spacing)*spacing+offset;u<end;u+=spacing)
       if(u>=s-32)callback(u);
   }
   if(r.surface==='snow'){
     window.BayHarbour?.service(g,r,s,t,line,compact);
     const truck=deployment(t),{angle,open}=truck;
     repeat(192,168,m=>{
       if(open<1)model('RollerDoor',(a,h,z)=>[line(r,m-z)+24+a,Math.min(5.23,h+5.1*open),z-m]);
       for(const z of [4.6,10.35])
         g.box(line(r,m-z)+18.36,4.7,z-m,.26,.35,.31,
           open===0?'a42c23':open<1||sin(t*10)>0?'ffad27':'ad550e');
     });
     repeat(192,168-truck.z,m=>{
       const at=(a,h,c)=>{
         const z=a*cos(angle)+c*sin(angle);
         const x=truck.x+a*sin(angle)-c*cos(angle);
         const height=.068+.09*Math.max(0,Math.min(1,(x-12.78)/.50));
         return [line(r,m-z)+x,h+height,z-m];
       };
       // A compacted strip extends behind the blade. Fade into the existing tracks.
       for(let j=0;truck.cruise&&j<Math.min(12,(truck.z-12.44)/2);j++){
         const z=3-j*2;
         const tone=105+j*3;
         g.quad(at(-1.68,.003,z),at(1.68,.003,z),at(1.68,.003,z-2),at(-1.68,.003,z-2),
           [tone,tone+21,tone+34],[tone+3,tone+24,tone+37]);
       }
       for(let k=-3;k<3;k++){
         const w=k===-3||k===2?1.34:1.51;
         g.quad(at(-w,.012,k),at(w,.012,k),at(w,.012,k+1),at(-w,.012,k+1),'364653');
       }
       model('Snowplough',at);
       for(const side of [-1,1]){
         const flash=cos(t*7+side*1.57)>0;
         g.box(...at(side*.87,3.47,1.7),.43,.27,.4,flash?'fff7a2':'dd6b08');
         if(flash)g.box(...at(side*.87,3.56,1.7),.85,.07,.12,'ffc747');
         for(const z of [-2,-.71,1.76]){
           const a=side*1.417;
           for(let k=0;k<3;k++){
             const angle=truck.distance/.61+k*2.094;
             g.box(...at(a,.61+.21*sin(angle),z+.21*cos(angle)),.055,.07,.07,'e9f2f8');
           }
         }
       }
       if(!reduced&&truck.cruise)for(let k=0;k<(compact?8:21);k++){
         const age=(t*1.54+k*.618)%1,z=3.46-age*2.65;
         const x=1.37+age*(1.82+.4*sin(k)),h=.31+age*(4.1-3.97*age);
         const w=.15*(1-age)+.055;
         g.quad(at(x-w,h,z),at(x,h+w,z),at(x+w,h,z),at(x,h-w,z),'ecfbff','b3d7e6');
       }
     });
   }
   if(p.id===2||p.id===25){
     repeat(155,36-16*t,u=>{
       for(let i=0;i<3;i++){
         const m=u+i*12.32;
         model('Bayliner',(x,y,z)=>[line(r,m-z)-10.16+x,y+5.09,z-m]);
       }
     });
   }
   if(ocean(p)||p.id===4)window.BayShore?.coast(g,r,p,s,t,rain,line,compact,model,reduced);
   if(ocean(p)){
     window.BayHarbour?.buoys(g,r,s,t,line,compact,model);
     window.BayHarbour?.render(g,r,p,s,t,line,compact,model);
     repeat(145,91-4.6*t,m=>{
       if(r.veyra&&m*.92<1350)return;
       const x=Math.max(line(r,m)+53+3*sin(m*.022),line(r,m+10)+21,line(r,m-10)+21),bob=.18*sin(t*1.9+m*.04);
       model('Ferry',(a,h,z)=>[x+a+sin(t*1.5)*h*.023,h+bob+z*.016*cos(t*1.9),z-m]);
       // Port is positive X for vessels travelling towards the starting grid.
       const blink=1+.6*Math.max(0,cos(t*3))**8;
       g.box(x,8.9+bob,-m,.22,.34,.22,'fff9cc');
       for(const side of [-1,1]){
         const c=side>0?'ff322e':'33ffac';
         g.box(x+side*3.66,4.2+bob,6.2-m,.52*blink,.44,.52*blink,c);
         g.box(x+side*3.66,4.35+bob,6.2-m,1.14,.092,.28,c);
         for(let j=0;j<16;j++){
           const pt=(k,d)=>[Math.max(line(r,m+1+k*1.46)+14,x+side*(3.4+k*.39+d+.36*sin(k*2-t*5))),.41+.08*sin(k+t*4),-m-1-k*1.46];
           g.quad(pt(j,0),pt(j,1-j/18),pt(j+1,1-(j+1)/18),pt(j+1,0),j%3?'86d3df':'e7fffa','4985a1');
         }
       }
     });
   }
   if(p.models.includes('Balloon')){
     repeat(129,83+1.4*t,m=>{
       const n=Math.round((m-83-1.4*t)/129),side=n%2?1:-1;
       const x=line(r,m)+side*(26+10*sin(.21*t+n)),y=13+3*sin(.42*t+n*7);
       model('Balloon',(a,h,z)=>[x+a+sin(.8*t)*(.07*h-.65),y+h,z-m]);
     });
   }
   if(forest(p)){
     for(let j=floor((s-20)/48);j*48<s+(compact?68:114);j++){
       for(const side of [-1,1]){
         const m=j*48+23,x=line(r,m)+side*12.55;
         const bend=gust*(.7*sin(t*2.8+m)+.3*sin(5*t+x));
         model(p.type==='fir'?(p.id===13?'Pines':'WinterFir'):'Canopy',(a,h,z)=>
           [x+a*.58+bend*h*h*.004,h*.58,-m+z*.58+.011*h*sin(t*3+x+a)]);
       }
     }
   }
 }
 function surface(pc){
   const m=new pc.ShaderMaterial({
     uniqueName:'BaySwell20',attributes:{vertex_position:pc.SEMANTIC_POSITION},
     vertexGLSL:`
     attribute vec3 vertex_position;
     uniform mat4 matrix_model; uniform mat4 matrix_viewProjection;
     uniform float clockTime; uniform float wind;
     varying vec3 pos;
     varying vec3 sight;

     void main(){
       pos=vertex_position;
       float a=dot(pos.xz,vec2(.48,.21))-clockTime*2.27;
       float b=dot(pos.xz,vec2(-.29,.89))-clockTime*3.05;
       pos.y=.21+(sin(a)+.47*sin(b))*(.095+.065*wind);
       vec4 world=matrix_model*vec4(pos,1.);
       sight=vec3(0.,3.9,12.)-world.xyz;
       gl_Position=matrix_viewProjection*world;
     }`,
     fragmentGLSL:`
     varying vec3 pos; varying vec3 sight;
     uniform float clockTime; uniform float wind; uniform float night;
     void main(){
       vec2 p=pos.xz;
       float t=clockTime;
       vec2 a=vec2(.48,.21),b=vec2(-.29,.89);
       vec2 slope=(a*cos(dot(p,a)-t*2.27)+.47*b*cos(dot(p,b)-t*3.05))*(.095+.065*wind);
       float chop=sin(dot(p,vec2(2.6,4.3))-t*4.+sin(p.x*3.+t));
       slope+=vec2(chop,cos(8.*p.y+chop+2.*t))*(.034+.038*wind);
       // Fine capillary waves break up reflected light near shore.
       float micro=sin(p.x*15.+t*5.+chop)*cos(p.y*22.-t*4.);
       slope+=vec2(.017*micro,.021*sin(p.x*13.+micro-t*3.))*(1.-smoothstep(18.,68.,length(sight)));
       vec3 N=normalize(vec3(-slope.x,1.,-slope.y)),V=normalize(sight);
       float f=pow(1.-clamp(dot(V,N),0.,1.),4.);
       vec3 deep=mix(vec3(.015,.29,.4),vec3(.013,.052,.13),night);
       vec3 sky=mix(vec3(.46,.74,.84),vec3(.17,.33,.48),night);
       vec3 c=mix(deep,sky,.11+.54*f+.65*(pos.y-.21));
       float sparkle=pow(max(0.,dot(reflect(-V,N),normalize(vec3(.42,.17,-.88)))),110.);
       c+=sparkle*.72*mix(vec3(.85,.88,.76),vec3(1.,.51,.19),night);
       c+=smoothstep(.26,.395,pos.y+.063*chop)*vec3(.16,.22,.24);
       gl_FragColor=vec4(mix(c,sky*.76,smoothstep(104.,260.,length(sight))),1.);
     }`});
   m.cull=pc.CULLFACE_NONE;m.update();
   return m;
 }
 function create(layer,geometry,line,quality,vehicles){
   const pack=window.BayShore?.winter(),snow=layer('Snow cover and wheel ruts',true);
   let snowFrame=-1;
   const actors=layer('Bay transit and wind',true),sea=layer('Coastal swell',true);
   const water=surface(pc);
   sea.e.render.meshInstances[0].material=water;
   let time,frame,anchor,sector;
   function reset(){pack?.reset();snowFrame=-1;time=0;frame=-1;anchor=sector=-Infinity}
   function update(r,s,dt,rain=0){
     const p=BayScenery.profile(r);
     snow.e.enabled=!!(pack&&p&&r.surface==='snow');
     if(!p){actors.e.enabled=sea.e.enabled=false;return}
     const compact=quality?.compact;
     if(!quality?.reducedMotion)time+=Math.max(0,dt);
     const tick=floor(time*(compact?15:30)),base=line(r,s);
     if(snow.e.enabled){
       pack.sample(r,s,dt,rain,line,vehicles?.()||[]);
       const pose=floor(s/(compact?1.65:.72))+floor(pack.depth*100)+tick;
       if(pose!==snowFrame){
         const g=geometry();
         pack.draw(g,r,s,line,compact);
         if(!quality?.reducedMotion)pack.airborne(g,r,s,line,compact,time,rain);
         snow.refresh(g);snowFrame=pose;
       }
       snow.e.setLocalPosition(-base,0,8+s);
     }
     actors.e.enabled=r.surface==='snow'||ocean(p)||forest(p)||p.id===2||p.id===25||p.models.includes('Balloon');
     if(actors.e.enabled){
       if(tick!==frame||Math.abs(s-anchor)>7){
         const g=geometry();
         g.box(0,-100,0,1,1,1,'000000');
         draw(g,r,s,time,quality?.reducedMotion?0:rain,line,compact,quality?.reducedMotion);actors.refresh(g);
         frame=tick;anchor=s;
       }
       actors.e.setLocalPosition(-base,0,8+s);
     }
     sea.e.enabled=ocean(p)&&!r.veyra;
     if(!sea.e.enabled)return;
     const first=floor(s/48);
     if(first!==sector){
       const g=geometry(),step=compact?4:2;
       for(let u=first*48-24;u<first*48+288;u+=step){
         if(r.crossings?.some(o=>Math.abs((u+step/2)*.92-o.at)<7))continue;
         const a=line(r,u),b=line(r,u+step);
         for(let x=r.city?11.34:7.2;x<76;x+=step)
           g.quad([a+x,0,-u],[a+x+step,0,-u],[b+x+step,0,-u-step],[b+x,0,-u-step],'ffffff');
       }
       sea.refresh(g);sector=first;
     }
     sea.e.setLocalPosition(-base,0,8+s);
     water.setParameter('clockTime',time);
     water.setParameter('wind',quality?.reducedMotion?0:rain);
     water.setParameter('night',p.type==='harbor'?1:0);
   }
   return {reset,update,get time(){return time}};
 }
 return {create,draw,deployment};
})();
