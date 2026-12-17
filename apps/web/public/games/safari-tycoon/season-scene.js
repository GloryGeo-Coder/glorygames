'use strict';
// Screen-space precipitation spans the orthographic reserve. Distant dust
// travels behind the rigs and near drops pass in front of them.
function seasonWeather(bg,fx,w,t){
 const {rain,wind,heat}=w.weather;
 const mist=fx.createLinearGradient(0,0,0,900);
 const storm=rain===9;
 mist.addColorStop(0,storm?'#152f56cc':rain?'#385a8b70':heat?'#ffe67359':'#ec965123');
 mist.addColorStop(.57,storm?'#1b426447':rain?'#5685a411':heat?'#ffc15526':'#f9ad4808');
 mist.addColorStop(1,storm?'#34466140':'#642d120a');
 fx.fillStyle=mist;fx.fillRect(0,0,1600,900);
 if(rain){
   for(let layer=0;layer<2;layer++){
     const c=layer?fx:bg;
     c.strokeStyle=layer?'#dcfaff71':'#d2e9f74d';c.lineWidth=layer?1.6:1;c.beginPath();
     for(let i=0;i<rain*31;i++){
       const speed=382+(i*79%190)+layer*329;
       const y=(i*337.7+t*speed)%980-35,x=(1900+i*217.3-t*speed*.22%1800)%1800-70;
       const h=7+layer*11+i%5;
       c.moveTo(x,y);c.lineTo(x-.22*h,y+h);
     }
     c.stroke();
   }
   if(w.watering)for(let i=0;i<31;i++){
     const p=(i*.431+t*1.7)%1;
     bg.strokeStyle='rgba(236,255,255,'+(.7*(1-p))+')';bg.lineWidth=1.5;bg.beginPath();
     bg.ellipse(940+Math.min(1,w.progress*3)*(i*139%440),619+Math.sin(i*76)*Math.min(1,w.progress*3)*32,11*p,3*p,0,0,Math.PI*2);bg.stroke();
   }
 }else{
   const dusty=w.week===3;
   for(let i=0;i<(dusty?15:6);i++){
     const x=(i*877+t*(wind*32+i*2))%2400-400,y=245+34*i+21*Math.sin(i*3+t);
     bg.save();bg.translate(x,y);bg.scale(1,.16);
     const plume=bg.createRadialGradient(0,0,1,0,0,360);
     plume.addColorStop(0,dusty?'#f6c48990':'#ffdf9549');plume.addColorStop(1,'#fca86100');
     bg.fillStyle=plume;bg.fillRect(-360,-360,720,720);bg.restore();
   }
   fx.fillStyle=dusty?'#ffdc96aa':'#fff3b9aa';
   for(let i=0;i<(dusty?155:55);i++){
     const x=(i*443+t*wind*(33+7*(i%8)))%1660-28,y=140+i*163%675+Math.sin(i*37+t)*29;
     fx.fillRect(x,y,dusty?8:wind,1.7);
   }
 }
}
// Mount tank fittings at the cistern depth. Passing elephants and staff
// occlude both gauges. Only the texture changes when a new order is applied.
function tankFittings(B,scene){
 const tex=new B.DynamicTexture('Season meters',{width:1024,height:512},scene,false);
 const plane=B.MeshBuilder.CreatePlane('Tank fittings',{width:1024,height:512},scene);
 plane.position.set(512-800,450-556,261);
 const mat=plane.material=new B.StandardMaterial('Brass gauges',scene);
 mat.backFaceCulling=false;mat.disableLighting=true;mat.emissiveColor=B.Color3.White();
 mat.diffuseTexture=tex;tex.hasAlpha=true;mat.useAlphaFromDiffuseTexture=true;mat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
 let last;
 return w=>{
   plane.setEnabled(!!w?.season);
   if(!w?.season)return;
   const key=[w.capacity,w.tank,w.covered].join('/');
   if(key===last)return;
   last=key;
   const fx=tex.getContext();fx.clearRect(0,0,1024,512);fx.save();fx.translate(0,-300);
   for(let j=0;j<9;j++){
     fx.fillStyle=j<w.tank?'#62f8ff':'#273d34';fx.fillRect(609,552-j*11.1,7,8);
   }
   paintTankCaps(fx,w);
   fx.restore();tex.update();
 };
}
function seasonStorage(bg,w,t){
 if(w.capacity>9){
   // Satellite tank, connected to the mill by a buried feed with brass unions.
   bg.save();bg.lineJoin='round';bg.beginPath();bg.moveTo(192,711);bg.lineTo(312,681);bg.lineTo(392,591);
   for(const [width,color] of [[16,'#633415a0'],[11,'#344d41'],[3,'#c5915d']]){
     bg.strokeStyle=color;bg.lineWidth=width;bg.stroke();bg.translate(0,-3);
   }
   bg.restore();
 }
 if(w.birdBath){
   bg.save();bg.translate(777,481);bg.lineWidth=5;
   for(const [r,c] of [[52,'#885935'],[48,'#eac48a'],[42,'#256562'],[39,'#59bfbd']]){
     bg.fillStyle=c;bg.beginPath();bg.ellipse(0,0,r,r*.26,0,0,Math.PI*2);bg.fill();
   }
   const a=(t*1.4)%1;
   bg.strokeStyle='rgba(224,255,246,'+(1-a)+')';bg.lineWidth=1.5;bg.beginPath();bg.ellipse(0,0,33*a,8*a,0,0,Math.PI*2);bg.stroke();bg.restore();
 }
}

function paintTankCaps(fx,w){
 if(w.capacity>9){
   const k=w.capacity===17?56:43;
   const n=w.capacity-9;
   for(let i=0;i<n;i++){
     fx.fillStyle=i<w.tank-9?'#7cffff':'#203c39';fx.fillRect(192,710-(.84+i*1.35/n)*k,6,k*1.1/n);
   }
   if(w.covered){
     // Insulating sun caps follow each tank's projected roof.
     for(const [x,y,r] of [[191,710,k],[608,613,72]]){
       fx.save();fx.translate(x,y-2.37*r);fx.scale(r,r);
       const shade=fx.createLinearGradient(-1,0,1,0);
       for(const [p,c] of [[0,'#70412d'],[.24,'#ffc867'],[.5,'#ffe59c'],[.77,'#c38236'],[1,'#85421f']])shade.addColorStop(p,c);
       fx.fillStyle=shade;fx.beginPath();fx.moveTo(-1.07,0);fx.lineTo(-.22,-.33);fx.lineTo(.22,-.33);
       fx.lineTo(1.07,0);fx.quadraticCurveTo(0,.27,-1.07,0);fx.fill();
       fx.lineWidth=.024;fx.strokeStyle='#6a442aaa';fx.stroke();
       for(let i=-3;i<=3;i++){fx.beginPath();fx.moveTo(i*.06,-.32);fx.lineTo(i*.3,.12-i*i*.009);fx.stroke()}
       fx.restore();
     }
   }
 }
}
