'use strict';
// Bind-space fur stays attached to moving skin. All five animals share one
// mipmapped grain tile and shader program. Each animal has its own markings.
function predatorMaterial(B,scene,species,cub,grain){
 const mat=new B.ShaderMaterial('Savanna pelage',scene,{
 vertexSource:`precision highp float;
 attribute vec3 position,normal;
 attribute vec4 coat;
 varying vec3 N;
 varying vec4 fur;
 uniform mat4 world,worldViewProjection;
 void main(){
   N=normalize(mat3(world)*normal);
   fur=coat;
   gl_Position=worldViewProjection*vec4(position,1.);
 }`,
 fragmentSource:`precision highp float;
 varying vec3 N;
 varying vec4 fur;
 uniform float species,cub,day;
 uniform sampler2D grain;
 vec3 noise(vec2 p){return texture2D(grain,p/256.).rgb;}
 void main(){
   vec3 n=normalize(N);
   float part=fur.w;
   bool dog=species>.5&&species<1.5;
   bool cat=species<.5;
   vec2 point=fur.xy;
   vec2 uv=point+vec2(cub*77.3+part*13.2,part*41.9);
   vec3 wool=noise(uv*.64);
   vec3 strands=noise(uv*vec2(.92,4.6)+wool.xy*.72);
   float fibres=(strands.x-.5)*.28+(wool.z-.5)*.12;
   float side=fur.z;
   vec3 dark=vec3(.151,.108,.088),bone=vec3(.928,.847,.717);
   vec3 base=cat?vec3(.717,.392,.201):dog?vec3(.579,.466,.347):
       vec3(.795,.529,.255)+vec3(.021,.04,.046)*cub;
   vec3 c=base;
   if(part<4.5){
     bool body=part<.5;
     bool leg=part>.5&&part<1.5;
     bool face=part>1.5&&part<2.5;
     bool tail=part>2.5&&part<3.5;
     float white=smoothstep(.46,.94,-side+fibres);
     if(body){
       c=mix(c,bone,white*(dog?.28:.94));
       c*=1.-smoothstep(.5,1.,side)*(dog?.39:.20);
       if(dog)c=mix(c,dark,.84*smoothstep(.86,1.,side+fibres*.3));
     }
     if(leg){
       c*=point.x<0.?.72:1.;
       c*=mix(.71,1.,smoothstep(.0,.5,side));
       if(dog)c=mix(dark,c,smoothstep(.08,.49,side+fibres*.29));
       else c=mix(c,bone,.58*(1.-smoothstep(.06,.16,side+fibres*.22)));
     }
     if(face){
       c=mix(c,bone,white*.85);
       if(dog)c=mix(c,dark,.76*smoothstep(-6.,16.,point.x));
     }
     // Broken irregular rosettes, small solid spots on the face and limbs.
     if(!cat){
       float size=face?3.65:leg?5.4:tail?5.:dog?7.8:8.7;
       vec2 q=uv/size+vec2(.23*sin(uv.y*.23),.08*sin(uv.x*.7))+(wool.xy-.5)*.095;
       q.x+=mod(floor(q.y),2.)*.5;
       vec3 seed=noise(floor(q)*7.+.5);
       vec2 delta=fract(q)-.5+(seed.xy-.5)*.28;
       float r=length(delta*vec2(.94,1.09))+.04*(wool.x-.5);
       float radius=.14+.15*seed.z;
       float mark=1.-smoothstep(radius-.067,radius+.032,r);
       if(!dog&&body){
         float angle=atan(delta.y,delta.x+.00001);
         float gaps=sin(5.*angle+seed.x*33.)+sin(3.*angle-seed.z*21.);
         float edge=radius*1.32+.025*gaps;
         float ring=smoothstep(edge*.31,edge*.72,r)*(1.-smoothstep(edge-.045,edge+.045,r));
         c*=1.-.22*mark;
         mark=mix(mark,ring*smoothstep(-1.61,-.55,gaps+fibres),smoothstep(.12,.47,seed.y));
       }
       float density=face?1.-smoothstep(1.,8.,point.x):leg?.86*smoothstep(.13,.36,side):1.;
       if(body)density*=1.-.62*smoothstep(28.,58.,point.x);
       c=mix(c,dark,mark*density*(dog?.86:.94));
     }
     if(tail){
       if(dog)c=mix(c,dark,smoothstep(.17,.55,point.x/72.));
       else if(cat)c=mix(c,dark,.52*smoothstep(52.,68.,point.x));
       else{
         float rings=smoothstep(.2,.64,sin(point.x*.68+.37*wool.y));
         c=mix(c,mix(bone,dark,rings),smoothstep(37.,64.,point.x));
         c=mix(c,dark,smoothstep(67.,70.,point.x));
       }
     }
     if(face&&!cat){
       vec2 brow=(point-vec2(7.,13.))*vec2(1.24,1.);
       float dots=1.-smoothstep(.62,1.13,length(mod(brow+1.7,3.4)-1.7));
       c=mix(c,dark,.84*dots*smoothstep(6.,11.,point.y)*(1.-smoothstep(9.,14.,point.x)));
     }
     if(part>3.5)c=vec3(.26,.184,.128)*(1.+.42*fibres);
   }else c=fur.xyz;
   // Low sun behind the back, cool open sky above and reflected earth below.
   float sun=max(0.,dot(n,normalize(vec3(-.68,.69,.26))));
   float edge=pow(max(0.,1.-abs(n.z)),2.8);
   vec3 sky=mix(vec3(.66,.7,.79),vec3(.79,.77,.72),day);
   vec3 light=sky*(.9+.26*n.y)+vec3(.17,.092,.05)*max(-n.y,0.);
   light+=sun*mix(vec3(.47,.51,.57),vec3(.59,.4,.21),day);
   vec3 outCol=c*light*(1.+(part>5.5?0.:fibres));
   outCol+=mix(vec3(.38,.52,.68),vec3(1.,.74,.4),day)*edge*(.067+.48*sun);
   if(part>5.5)outCol=c*(.9+.2*n.y);
   gl_FragColor=vec4(outCol,1.);
 }`
 },{attributes:['position','normal','coat'],uniforms:['world','worldViewProjection','species','cub','day'],samplers:['grain']});
 mat.backFaceCulling=false;mat.forceDepthWrite=true;
 mat.setFloat('species',species);mat.setFloat('cub',cub);mat.setFloat('day',.7);mat.setTexture('grain',grain);
 return mat;
}

// Loft curved sections into continuous surfaces. Ring angles follow the tail
// centreline. Limbs use horizontal sections to preserve knee and hock volume.
function predatorSkin(B,parent,mat,name,segments,animated=false){
 const mesh=new B.Mesh(name,parent.getScene());mesh.parent=parent;mesh.material=mat;
 const indices=[],fields=[],co=Array.from({length:segments},(_,i)=>Math.cos(i*Math.PI*2/segments));
 const si=co.map((_,i)=>Math.sin(i*Math.PI*2/segments));
 let points=[],normals=[],bound=false,cursor=0;
 function loft(rows,type,mode='body'){
   // Corner cutting rounds the silhouette without overshooting a planted foot.
   if(mode==='leg'||type===0||type===2){
     const curve=[rows[0]];
     for(let n=1;n<rows.length;n++){
       const p=rows[n-1],q=rows[n];
       for(const w of [.24,.76]){
         const row=[];
         for(let m=0;m<p.length;m++)row.push(p[m]+(q[m]-p[m])*w);
         curve.push(row);
       }
     }
     curve.push(rows[rows.length-1]);rows=curve;
   }
   const first=cursor;
   for(let k=0;k<rows.length;k++){
     const [x,y,z,r,depth,tilt=0]=rows[k],a=Math.cos(tilt),b=Math.sin(tilt);
     for(let i=0;i<segments;i++){
       const j=3*cursor++;
       points[j]=x-r*co[i]*b;points[j+1]=y+r*co[i]*a;points[j+2]=z+depth*si[i];
       if(bound)continue;
       const f=k/(rows.length-1),phi=Math.acos(co[i]);
       if(Array.isArray(type))fields.push(...type);
       else if(mode==='leg')fields.push((phi-1.57)*6+z*4,52*f+Math.sign(x)*31,1-f,type);
       else if(type===0)fields.push(-44+102*f,(1.57-phi)*13,co[i],type);
       else if(mode==='tail')fields.push(f*72,phi*4,co[i],type);
       else fields.push(x,(1.57-phi)*12,co[i],type);
       if(!k)continue;
       const m=cursor-1,n=i===segments-1?m+1-segments:m+1;
       indices.push(m-segments,n-segments,m,n-segments,n,m);
     }
   }
   for(let k=0;k<rows.length;k++)for(let i=0;i<segments;i++){
     const j=3*(first+k*segments+i);
     const l=j-3*(i===0?1-segments:1),r=j+3*(i===segments-1?1-segments:1);
     const p=k?j-segments*3:j,q=k<rows.length-1?j+segments*3:j;
     const ax=points[r]-points[l],ay=points[r+1]-points[l+1],az=points[r+2]-points[l+2];
     const bx=points[q]-points[p],by=points[q+1]-points[p+1],bz=points[q+2]-points[p+2];
     const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
     const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
     normals[j]=nx*inv;normals[j+1]=ny*inv;normals[j+2]=nz*inv;
   }
 }
 function oval(x,y,z,a,b,c,rgb,angle=0,shine=false){
   const field=bound?null:[...B.Color3.FromHexString('#'+rgb).asArray(),shine?6:5],rows=[];
   for(let k=0;k<=8;k++){
     const d=(k-4)*.3918,l=a*Math.sin(d);
     rows.push([x+l*Math.cos(angle),y+l*Math.sin(angle),z,b*Math.cos(d),c*Math.cos(d),angle]);
   }
   loft(rows,field);
 }
 function flush(){
   if(!bound){
     points=new Float32Array(points);normals=new Float32Array(normals);
     mesh.setVerticesData('position',points,animated);mesh.setVerticesData('normal',normals,animated);
     mesh.setVerticesData('coat',new Float32Array(fields),false,4);mesh.setIndices(indices);
     bound=true;
   }else{
     mesh.updateVerticesData('position',points,false);mesh.updateVerticesData('normal',normals,false);
   }
   cursor=0;
 }
 return {loft,oval,flush,mesh};
}

function predatorRigs(group,place,shadow,scene){
 const B=BABYLON,{sin,cos,PI}=Math;
 let seed=27313;
 const data=new Uint8Array(256*256*4);
 for(let i=0;i<data.length;i++)data[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24;
 const grain=B.RawTexture.CreateRGBATexture(data,256,256,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
 grain.wrapU=grain.wrapV=B.Texture.WRAP_ADDRESSMODE;
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 function build(j,cub=0){
   const dog=j===1,cat=j===0,root=group(null),head=group(root),ears=[],eyes=[];
   const mat=predatorMaterial(B,scene,j,cub,grain);
   const body=predatorSkin(B,root,mat,'Patrol skin '+j+'-'+cub,16,true);
   const face=predatorSkin(B,head,mat,cub?'DawnCub'+cub:'TrapHead'+j,20);
   const {oval,loft}=face;
   const black='231d1c',pale=dog?'926f51':'f1dfbb',nose=dog?22:18;
   head.scaling.setAll(cub?1.23:cat?.96:1);
   loft([[-15,1,0,.2,.2],[-13,1,0,7,7],[-9,1,0,11,10],[-4,1,0,13,12],
     [1,1,0,13,12.3],[5,.4,0,11.9,11.7],[9,-1,0,9.3,9.7],
     [12,-2,0,6.8,7.9],[nose-2,-3,0,5.3,6.3],[nose,-3,0,3,5],[nose+1,-3,0,.2,.2]],2);
   oval(9,-8.3,0,8.4,3.6,7,dog?'654a37':'ecdcba',.014);
   oval(nose-6,-7.85,0,5.8,1.4,7.2,black,-.09);
   oval(nose,-2.2,0,3.3,2.45,4.2,black,-.13);
   oval(nose+1,-1,0,1.45,.5,2.7,'675756',-.2);
   for(const side of [-1,1]){
     const s=side;
     oval(nose-4,-5,s*3.8,5.8,3.75,4.1,dog?'5d4435':pale,-.13);
     oval(nose+1.35,-2.35,s*2.85,1.2,.93,.85,'120e0e');
     oval(5,-2,s*10.25,5.2,3.8,1.8,dog?'654c3b':'debf90',.45);
     oval(9.4,-1.3,s*9.8,4.6,.87,1.17,dog?'46342c':'3f2e20',.92);
     oval(7.75,6.1,s*9.0,4.13,1.42,1.66,pale,-.29);
     oval(9.6,1.37,s*9.15,2.98,.97,1.62,pale,-.25);
     oval(9.3,3.25,s*9.09,3.71,2.21,2.16,black,-.26);
     const eye=group(head,10.65,3.23,s*10.21);eyes.push(eye);
     eye.rotation.y=s*.61;
     const iris=predatorSkin(B,eye,mat,'Eye',10);
     iris.oval(0,0,0,2.04,1.73,1.21,dog?'a27646':cat?'b8b67e':'d6a247',0,true);
     iris.oval(.21,0,s*.88,1.05,1.52,.81,'171411');
     iris.oval(.77,.7,s*1.63,.57,.55,.45,'fff5d6',0,true);iris.flush();
     if(!cat)for(let k=0;k<11;k++){
       const x=-7+k%4*2.8,y=7-Math.floor(k/4)*3.1+sin(k*4);
       oval(x,y,s*(12.3-.034*(x+1)**2-.034*(y-1)**2),1+.4*sin(k*11),.88,1,dog?'483023':black,k*.37);
     }
     if(!dog)for(let k=0;k<3;k++){
       oval(13.1+k,-4.1-.9*k,s*7.75,.53,.43,.38,'72513c');
       oval(10,-4.8-k*1.4,s*(9.3+k*.37),6,.155,.14,'eedbc2',.12+.1*k);
     }
     const ear=group(head,-5.6,9,s*7.6);ears.push(ear);
     const pinna=predatorSkin(B,ear,mat,'Pinna',12);
     if(cat){
       pinna.loft([[0,-3,0,5,3,1.57],[0,3,0,5.4,3.7,1.57],[-1,9,0,3,2,1.57],[-3,15,0,.3,.3,1.57]],[.145,.093,.069,5]);
       pinna.oval(0,4,s*2,2.6,6,1.9,'b27553',.19);
       for(let i=0;i<3;i++)pinna.oval(-4-i*.55,17,0,.48,7-i*.87,.35,black,.27+i*.09);
     }else{
       pinna.oval(0,3,0,dog?5.85:5.3,dog?7:5.7,4,black,.12);
       pinna.oval(.6,3,s*2,4,4.55,2.5,dog?'996952':'c09168');
       pinna.oval(1,2.4,s*3.55,2.84,3.6,1.35,'604437');
     }
     pinna.flush();
   }
   face.flush();
   return {j,cub,root,head,mat,ears,eyes,body};
 }

 // Move the supporting paw back by the distance travelled. Ease the other
 // paw forward above the ground, with a separate phase for each limb.
 function pose(r,{x,y,k,turn,z,t,distance,speed,sniff=0,crouch=0,look=0,attention=0,day}){
   const {j,cub,body,head}=r,dog=j===1,cat=j===0;
   const {loft,oval}=body;
   r.root.setEnabled(true);
   r.mat.setFloat('day',day);
   place(r.root,x,y,k,turn,.105,z);
   const stride=cub?39:dog?49:cat?45:53;
   const cycle=distance/stride+cub*.31+j*.19;
   const bounce=sin(cycle*4*PI)*speed;
   const h=(cat?38:dog?43:44)+.63*sin(t*2.37)+1.32*bounce-8*crouch;
   const shoulder=h+(dog?6:1)-4*sniff-3*crouch;
   const hip=h-(dog?4:0)+.48*cos(cycle*4*PI)*speed;
   const hx=48+sniff*7+crouch*4-4*look;
   const hy=shoulder+(dog?8:14)-sniff*(31+1.18*sin(4.3*t))-crouch*8+.62*sin(t*2.18);
   head.position.set(hx,hy,look*7);
   head.rotation.set(.067*cos(t*2),-.21-1.35*look-.17*attention+.11*sin(t*1.72),
     -.08-.44*sniff+.048*sin(t*3)+.13*look-.11*crouch);
   r.eyes.forEach(e=>e.scaling.y=1-.94*Math.max(0,sin(t*1.71))**90);
   r.ears.forEach((e,l)=>{
     const flick=Math.max(0,sin(t*3.87+l*2.61))**10;
     e.rotation.set((l?1:-1)*(.3+.08*sin(2*t)),.24*sin(2.2*t+l),.14+flick*(cat?.33+.66*attention:.28));
   });
   // Hip, tucked flank, rib cage, shoulder and nape share a continuous skin.
   const chest=dog?19:16,bridge=shoulder*.54+hy*.46;
   loft([[-42,hip,0,.22,.22],[-41,hip,0,6,6],[-38,hip,0,11,10],
     [-33,hip,0,14,13],[-26,hip,0,15,14],[-20,hip+1,0,14,13.1],
     [-13,h+1.6,0,12.6,12],[-5,h+1,0,13.7,12.7],[3,h,0,15.7,14.7],
     [12,shoulder-1,0,chest,15.7],[20,shoulder-1,0,chest+.6,15.1],
     [26,shoulder,0,chest,14.1],[31,shoulder+.27*(hy-shoulder),0,16,13],
     [37,bridge,look*2,15.3,12.7],[hx-8,hy*.75+shoulder*.25,look*4,12,10.8],
     [hx-2,hy,look*6,10,9.7],[hx+2,hy,look*6,4,4]],0);
   if(dog){
     const ridge=[];
     for(let m=0;m<=42;m++){
       const f=m/42,crest=sin(f*PI);
       ridge.push([-28+61*f,hip+12+(shoulder-hip+4)*f+2.5*crest,0,
         .1+crest*(4.6+.82*sin(m*4)+.66*cos(m*1.8)),.1+crest*4.2,.29]);
     }
     loft(ridge,4);
   }
   shadow(x+3*k,y+1,61*k,10*k,.56);
   shadow(x+18*k,y+4,67*k,10*k,.24);
   for(const s of [-1,1])for(const f of [-1,1]){
     const front=f===1,anchor=f*26;
     // The cubs trot to catch up. A shorter contact phase gives their
     // paws longer to swing forward, especially on the last dash.
     const stance=cub?.49:.59;
     const q=(cycle+(s>0?.5:0)+(front?(cub?.44:.23):0))%1;
     const lift=smooth((q-stance)/(1-stance));
     const step=stance*.5-q+lift;
     const foot=anchor+f*2+speed*stride*step+(1-speed)*s*f*3.25;
     const up=7.1*speed*sin(lift*PI);
     const top=front?shoulder:hip;
     const knee=anchor-f*(front?3.1:5.4)+.48*(foot-anchor)-up*.38*f-crouch*3*f;
     const heel=foot-(front?1.68:3)-up*.18;
     const outer=8*s,contact=3.3+up;
     const shade=front?9.2:11.7;
     loft([[anchor,top+11,outer,.16,.1,-1.57],
       [anchor,top+8,outer,shade*.7,4.8,-1.57],
       [anchor,top+1,outer,shade,6.7,-1.57],
       [anchor*.5+knee*.5,top*.8+up*.16,outer,shade,6.9,-1.57],
       [knee,top*.59+up*.44,outer,shade*.76,5.6,-1.57],
       [(knee+heel)*.5,top*.43+up*.58,outer,4.9,4,-1.57],
       [heel,top*.29+up*.79,outer,4.15,3.76,-1.57],
       [(heel+foot)*.5,contact+4,outer,3.25,3.15,-1.57],
       [foot,contact+1,outer,3.77,3.5,-1.57],
       [foot+2,contact,outer,6.6,4.1,-1.57],
       [foot+2,contact-2.85,outer,4.2,3.4,-1.57],
       [foot+2,contact-3.08,outer,.1,.1,-1.57]],1,'leg');
     const toe=dog?'44322a':cat?'b27047':'b78858';
     for(let a=-1;a<=1;a++)oval(foot+6-.7*a*a,contact-1,outer+2.27*a,2.52,2.03,1.49,toe,-.08);
     const xx=x+k*((foot+2)*cos(turn)+outer*sin(turn));
     shadow(xx,y+outer*.105*k,11*k,3.8*k,.92-.08*up);
   }
   // Continuous tapered tail. A travelling bend follows the hips instead
   // of rotating a row of separate beads.
   const sections=[],length=dog?34:cat?36:72;
   let tx=-34,ty=hip+6;
   for(let i=0;i<=24;i++){
     const f=i/24;
     const angle=PI+(dog?.95-.41*f:cat?.89-.98*f:1.12-1.63*f)-(cub?.38:0)
       +.23*sin(2.12*t-5*f)+.09*speed*sin(2*PI*cycle-3*f);
     const radius=(dog?4+3.3*sin(f*PI)**2:cat?3.55-.93*f:4.2-1.25*f)*(i===24?.07:i===23?.83:1);
     sections.push([tx,ty,3.7*sin(1.9*t-4*f)*f,radius,radius,angle]);
     tx+=cos(angle)*length/24;ty+=sin(angle)*length/24;
   }
   loft(sections,3,'tail');
   body.flush();
 }
 return {build,pose};
}
