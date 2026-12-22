// Scenery only. Keep the inherited course seeds and progress keys unchanged.
window.BayScenery=(()=>{
 const designs=[
  'Villa Beacon Ferry|2d796e|ffc683|surf',
  'Totem Solar Balloon|af5836|ffc268|scrub',
  'Spire Crown ArtDeco|22335c|4cefff|neon',
  'Lodge Pines IceFin|375e61|e4faff|fir',
  'Canopy TeaHouse Canopy|196447|c1ee6e|grove',
  'Crown Spire Control|462564|ff4ac8|neon',
  'Truss Silo Ferry|21546a|ffb94b|harbor',
  'Villa TeaHouse ArtDeco|874c40|ffe6b0|town',
  'Kiln Silo Truss|643439|ff7c37|works',
  'Spire Control Crown|182d53|69f6ff|neon',
  'Control Solar Silo|474865|6de5ff|runway',
  'Truss Beacon Spire|303759|ffcd69|harbor',
  'Beacon Villa Ferry|326370|ffebcb|surf',
  'Pines Lodge Truss|275447|daa363|fir',
  'Totem Truss Balloon|a54e3c|e8a663|scrub',
  'IceFin Observatory Pines|71aada|f4ffff|ice',
  'TeaHouse Canopy Villa|875684|ffb6da|sakura',
  'Truss Kiln Control|643344|ffb859|works',
  'Balloon Canopy Silo|8b6c2f|ffce5c|grass',
  'Observatory IceFin Lodge|304872|69ffdc|ice',
  'ArtDeco Beacon Ferry|236286|ffd298|surf',
  'Kiln Totem Observatory|452537|ff632c|basalt',
  'Solar Silo Balloon|63814e|fff6aa|grass',
  'TeaHouse Canopy Pines|206350|ddd959|grove',
  'Solar Control Balloon|96a5b2|fff9de|salt',
  'Truss Totem Silo|783533|ffbd69|works',
  'Villa Balloon Lodge|744589|dea2ff|lavender',
  'ArtDeco Spire Crown|262d58|66f7ff|neon',
  'Balloon Totem Solar|c38947|ffdb96|scrub',
  'Control Truss Beacon|414678|ff996c|harbor',
  'Lodge IceFin Pines|374962|ffc883|fir',
  'Crown ArtDeco Spire|492658|fc63cf|neon',
  'Crown Spire ArtDeco|252347|ff6bc8|neon',
  'Beacon ArtDeco Ferry|233553|55e0f9|harbor',
  'Silo Truss Kiln|522936|ff9746|works',
  'Spire ArtDeco Ferry|21304a|fdba78|harbor'
 ].map((row,id)=>{
   const [models,shade,light,type]=row.split('|');
   return {id,models:models.split(' '),shade,light,type};
 });
 const profile=r=>designs[r.veyra?35:r.city?{prism:32,sound:33,forge:34}[r.city.id]:r.seed>=101?r.seed-101:11+r.seed];
 const mix=(a,b,t)=>[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t));
 const hash=(x)=>{const t=Math.sin(x*79.363+4.71)*27981;return t-Math.floor(t)};
 const dark=p=>['neon','harbor','works','basalt','runway'].includes(p.type)||p.id===19;
 function horizon(g,r){
   const p=profile(r);if(!p)return;
   const night=dark(p),sky=r.skyHex;
   for(let k=0;k<2;k++){
     function pt(i,base=false){
       const angle=i*.018,phase=p.id*.76;
       const h=(k?12:27)+(k?8:18)*Math.sin(angle*5+phase)**2+hash(i+p.id)*5+
         4*Math.sin(i*.37)+3*Math.sin(i*.79+phase);
       const rad=k?246:280;
       return [rad*Math.sin(angle),base?-7:h*(p.type==='salt'?.23:1),-rad*Math.cos(angle)];
     }
     for(let j=-100;j<100;j++){
       const a=pt(j),b=pt(j+1);
       g.quad(pt(j,true),pt(j+1,true),b,a,mix(p.shade,r.horizon,k?.31:.56),mix(r.ridge,r.horizon,k?.26:.48));
       if(night&&k&&hash(j)>.34)
        for(let u=0;u<4;u++)g.box(a[0]*.965,a[1]*(.21+.14*u),a[2]*.965,.56,.25,.37,u%2?p.light:'ffe4aa');
       if(!k&&['fir','ice'].includes(p.type)){
        const edge=(v,h)=>[v[0]*.997,v[1]-h,v[2]*.997];
        g.quad(edge(a,4+hash(j)*5),edge(b,4+hash(j+1)*5),edge(b,0),edge(a,0),'a7bece','f9feff');
       }
     }
   }
   if(night){
     for(let i=0;i<118;i++){
      const h=hash(i+43)*125+35;
      g.box((hash(i+p.id)-.5)*609,h,-301,.28,.26,.1,i%3?'ced9f7':'fff1b4');
     }
   }else{
     for(let n=0;n<14;n++){
       const x=(hash(n+347)-.5)*620,y=43+hash(n+p.id)*70;
       for(let j=-4;j<4;j++){
         const top=i=>[x+6*i,y+(17-i*i)*(.24+hash(n*9+i)*.49),-304];
         g.quad([x+6*j,y,-304],[x+6*j+6,y,-304],top(j+1),top(j),mix(sky,r.horizon,.69),mix(r.horizon,'fff6e9',.53));
       }
     }
   }
 }
 function section(g,r,index,line,compact){
   const p=profile(r);if(!p||!window.LandscapeKit)return;
   const start=index*48,city=!!(r.city||r.veyra);
   const pos=(l,h,t)=>[line(r,start+t)+l,h,-t];
   const clear=(t,margin)=>!r.crossings?.some(o=>Math.abs((start+t)*.92-o.at)<margin);
   function place(name,side,d,t,size,altitude){
     const [verts,faces]=LandscapeKit[name];
     const points=verts.map(([a,h,c])=>pos(side*(d+a*size),altitude+h*size,t-c*size));
     for(const [color,a,b,c,e] of faces){
       const steel=name==='WinterDepot'&&['5f7c8a','668391','577687','637481','344c5b','273b4a'].includes(color);
       const siding=name==='WinterInn'&&color==='855037';
       const uv=steel?[42,164,520,274]:siding?[351,40,825,210]:undefined;
       g.quad(points[a],points[b],points[c],points[e],color,color,uv);
     }
   }
   for(const side of [-1,1]){
     const sea=side===1&&['surf','harbor'].includes(p.type);
     for(let t=0;t<48;t+=2){
       if(!clear(t+1,6))continue;
       const n=start+t,variation=hash(n+side*p.id);
       function ribbon(a,b,h,c,d=c){
         g.quad(pos(a*side,h,t),pos(b*side,h,t),pos(b*side,h,t+2),pos(a*side,h,t+2),c,d);
       }
       if(sea&&!city&&!window.BayMotion){
         ribbon(7.18,76,-.022,'154465',p.shade);
         for(let j=0;j<(compact?2:5);j++){
           const u=9+hash(n+17*j)*39;
           ribbon(u,u+.19+variation*.36,-.007,mix('29668a',p.light,hash(n+j)*.68));
         }
       }
       // Foreground architecture is anchored to each two-metre chord.
       const point=(d,h,u=0)=>pos(side*d,h,t+u);
       const block=(d,h,u,w,H,D,c)=>g.box(...point(d,h,u),w,H,D,c);
       const wall=(d,h,H,c,C=c)=>g.quad(point(d,h),point(d,h,2),point(d,H,2),point(d,H),c,C);
       const roof=(d,D,h,H,c)=>g.quad(point(d,h),point(D,H),point(D,H,2),point(d,h,2),c);
       const id=p.id;
       if(id===2||id===25||id===27){
         // Elevated tram on Metro, rain shelters and warm lanterns on Monsoon.
         const tram=id!==27,base=tram?4.65:2.96;
         if(!tram||side<0){
           wall(8.58,base,base+.44,'182135','485069');
           roof(8.58,11.87,base,base+.17,'29374c');
           wall(8.55,base+.16,base+.25,tram?'45dafa':'fc5778');
           if(n%8===0){
             block(9.4,0,0,.4,base,.36,'465675');
             if(!tram){
               block(8.47,2.04,.55,.41,.73,.44,'ff7549');
               block(8.47,2.78,.55,.26,.22,.24,'572c39');
             }
           }
           if(tram)for(const rail of [9.44,10.88])roof(rail,rail+.14,5.06,5.06,'91acbb');
         }
       }else if(id===9&&Math.floor(n/64)%3!==2){
         wall(8.29,.1,6.92,'152133','363758');
         for(const h of [1.27,4.71])wall(8.22,h,h+.109,side<0?'5473ff':'45ffe0');
         if(n%4===0)block(8.15,.09,.64,.16,6.68,.24,'1d263c');
       }else if(id===5||id===31||id===32){
         const color=id===31?'ffc55e':id===32?'66edfd':'ff4375';
         const d=id===32?9.14:8.12;
         if(n%16===6){
           block(d,0,0,.109,6.21,.116,'323451');
           const tip=(v,x)=>point(d+x,6.08-v,.2*Math.sin(v+n));
           for(let i=0;i<5;i++){
             const h=.64*i;
             g.quad(tip(h,.03),tip(h,.97),tip(h+.65,.97),tip(h+.65,.03),i===1||i===3?color:'1c2439');
           }
           block(d,6.12,0,2.08,.075,.1,color);
         }
         if(id===31){
           wall(9.08,2.65,2.91,'604038',color);
           if(n%6===0){
             block(9.14,0,0,.45,3.22,.36,'74473b');
             block(9.14,3.21,0,.54,.21,.52,'fff2ca');
           }
         }
       }else if(id===7||id===16){
         if(n%8===0){
           block(8.58,0,0,.14,4,.14,'59322d');
           block(8.58,3.94,0,1.43,.13,.19,'59322d');
           block(8.17,3.06,0,.41,.86,.43,'ffaf56');
           block(8.17,3,0,.36,.1,.38,'943226');
         }
         if(id===7)roof(8.81,11.4,3.22,4.08,n%4?'c3583d':'ffcf82');
       }else if(id===8||id===17||id===34){
         const d=id===34?13.92:9.16;
         for(const h of [4.94,5.51])wall(d,h,h+.47,'563537','d48144');
         if(n%8===0){
           block(d,0,0,.28,6.25,.26,'4b4957');
           block(d,6.22,0,.36,.3,.32,'ffa653');
         }
       }else if(id===10){
         if(n%6===0){
           block(7.61,.02,0,.17,.59,.18,'333444');
           block(7.61,.6,0,.24,.18,.25,n%12?'43f8ff':'ff8d55');
         }
         if(n%24===0){
           block(9.68,.1,0,.24,5.42,.22,'474953');
           block(9.68,5.51,0,3,.11,.15,'4e566c');
           for(let j=0;j<5;j++)block(8.45+j*.6,5.62,0,.27,.21,.27,'fff4d3');
         }
       }else if(id===35){
         const m=n*.92;
         if(n%12===0&&(m<650||side<0)){
           const c=m<300?'4ed9ec':m<650?'ff567f':m<1000?'ffd088':'8ec5ff';
           block(7.86,.2,0,.097,2.54,.114,'343d46');
           block(7.86,2.62,0,.32,.12,.26,c);
           block(7.86,1.57,0,.124,.91,.13,c);
         }
       }else if(id===33&&side===1&&n%12===0){
         block(9.23,.11,.34,.16,2.11,.14,'849699');
         block(9.23,2.21,.34,.23,.38,.23,'ffe2a0');
       }


       if(r.surface==='snow'){
         if(n%8===4){
           block(6.79,.12,0,.13,1.57,.13,'223447');
           block(6.79,1.22,0,.16,.32,.16,'fd7425');
           block(6.79,1.54,0,.18,.17,.18,'fff6c3');
         }
         ribbon(5.81,5.96,.039,'557592');
         if(side>0){
           ribbon(9.21,13.34,.058,'8998a3','9dacb5');
           for(const d of [10.24,12.03])ribbon(d,d+.29,.063,'6e8695');
           if(n%6===0)ribbon(9.34,9.45,.071,'ffac39');
         }
       }
       if(city)continue;
       if(!sea){
         ribbon(7.18,10.28,-.018,mix(p.shade,r.ground,.41+.13*variation));
         ribbon(10.28,12.55,-.024,mix(p.shade,r.ground,.74));
       }
       if(p.type==='runway'||p.type==='neon'||p.type==='works'||p.type==='town'){
         ribbon(7.2,8.9,.039,'343647');
         ribbon(7.34,7.46,.046,p.light);
         if(n%16===0){
           const X=line(r,n)+side*8.44;
           g.box(X,0,-t,.13,5.1,.14,'243248');
           g.beam(X,5,X-side*1.31,5.53,-t,.14,'586477');
           g.box(X-side*1.44,5.44,-t,.86,.123,.31,p.light);
         }
       }else if(!sea&&!(side>0&&r.surface==='snow')){
         const flower=p.type==='lavender'||p.type==='sakura';
         for(let j=0;j<(compact?2:4);j++){
           const u=7.42+hash(n*3+j)*2.6,v=t+.41*j;
           const h=.18+variation*(flower?.72:.47);
           const color=flower?mix(p.shade,p.light,hash(n-j+18)):mix(p.shade,r.ground,.27);
           g.cone(line(r,start+v)+side*u,-.04,-v,.32+variation*.34,h,color,5,.093);
         }
       }
     }
     if(sea&&window.BayShore?.terminal(r,p,index)){
       const hub=city?17.2:14.35,foot=city?11.16:7.19;
       place('PierHouse',1,hub,24,1,0);
       // Staggered timber deck planks along the boarding apron.
       for(let j=0;j<28;j++){
         const a=hub-5+j*10/28,b=a+.341;
         const deckPoint=(x,z)=>pos(x,1.098,z);
         const seam=13.7+hash(j)*1.05;
         if(!compact){
           for(let k=0;k<3;k++){
             const u=a+.04+.084*k+.035*hash(j*17+k);
             const grain=(x,z)=>pos(x,1.102,z);
             g.quad(grain(u,12.61),grain(u+.012,12.61),grain(u+.042,15.31),grain(u+.026,15.31),'80593a','dab17d');
           }
         }
         for(const [l,h] of [[12.53,seam],[seam+.027,15.42]])
           g.quad(deckPoint(a,l),deckPoint(b,l),deckPoint(b,h),deckPoint(a,h),
             mix('634833','d09c64',hash(j+index+l)), 'b28f69');
       }
       const deck=hub-4.88;
       g.quad(pos(foot,.51,21),pos(deck,1.1,21),pos(deck,1.1,27),pos(foot,.51,27),'706759','c0ac80');
       for(const z of [21,27]){
         for(const [h,c] of [[.54,'234963'],[1.34,'fff2bb']])
           g.quad(pos(foot,h,z),pos(deck,h+.59,z),pos(deck,h+.69,z),pos(foot,h+.1,z),c);
         for(const x of [foot,deck])g.box(...pos(x,.36,z),.13,x===foot?1.08:1.66,.14,'24495b');
       }
       for(const z of [13,35])for(const x of [hub-4.83,hub+4.83]){
         g.box(...pos(x,-.35,z),.56,2.17,.54,'233345');
         g.box(...pos(x,1.81,z),.46,.36,.48,x<hub?'ffbf51':'4dffb4');
       }
       continue;
     }
     if(r.surface==='snow'){
       if(side===1&&index%4===3){
         place('WinterDepot',1,24,24,1,0);
         // Stencilled bay identifiers, bolted cladding and wall vents.
         for(const [z,number] of [[23,'26227'],[16.5,'71247']]){
           const point=(u,y)=>pos(18.33,y,z+u);
           for(let j=0;j<5;j++)for(let k=0;k<3;k++){
             if(!(Number(number[j])&(4>>k)))continue;
             const u=.21-.14*k,y=6.21-.123*j;
             g.quad(point(u,y),point(u-.13,y),point(u-.13,y+.112),point(u,y+.112),'fff4bc');
           }
         }
         if(!compact)for(let j=0;j<32;j++){
           const u=13.94+j*.643;
           g.box(...pos(18.36,6.22,u),.042,.043,.042,'92b3be');
           if(j<12)g.box(...pos(18.63,1.21,27.18+j*.58),.069,.041,.51,'658191');
         }
         const [verts,faces]=LandscapeKit.Snowplough;
         const truck=verts.map(([x,y,z])=>pos(20.52-z,y+.165,23-x));
         for(const [c,a,b,v,e] of faces)g.quad(truck[a],truck[b],truck[v],truck[e],c);
         for(let k=10;k<38;k+=2){
           const point=(d,t)=>pos(d,.149,t);
           g.quad(point(13.28,k),point(19,k),point(19,k+2),point(13.28,k+2),'697b88','8396a0',[58,130,894,431]);
           if(k%4===0)g.quad(point(13.47,k),point(13.61,k),point(13.61,k+2),point(13.47,k+2),'ffcf64');
           for(const d of [15.28,17.44])g.quad(point(d,k),point(d+.027,k),point(d+.027,k+2),point(d,k+2),'526471');
         }
         for(const z of [10.5,20.5,28,33]){
           g.cone(...pos(14.24,.15,z),.26,.67,'ff7129',6,.069);
           g.cone(...pos(14.24,.42,z),.204,.14,'fff9cf',6,.15);
         }
         continue;
       }
       const lodge=(index+(side>0?1:0))%2===0;
       const setback=side>0?5.5:0;
       if(lodge)place('WinterInn',side,setback+15.3,13,.96,0);
       place('WinterFir',side,setback+12.78,lodge?34:17,.73,0);
       if(!compact&&!lodge)place('WinterFir',side,setback+14.2,39,.91,0);
     }
     const slot=Math.abs(index*2+(side===1?1:0));
     const t=side<0?9:32;
     if(!clear(t,18))continue;
     let model=p.models[slot%3];
     if(sea)model=p.models.includes('Ferry')?'Ferry':p.models[1];
     else if(model==='Ferry')model=p.models[0];
     if(r.surface==='snow'||p.id===3||p.id===30){
       if(model==='Pines')model='WinterFir';
       if(model==='Lodge')model='WinterInn';
     }
     const flying=model==='Balloon',boat=model==='Ferry';
     if((boat||flying)&&(window.BayMotion||slot%4===3))continue;
     const far=city?34:sea?29:22;
     const size=(.79+.37*hash(slot+p.id))*(city?1.45:1);
     place(model,side,far+hash(index)*9,t,size,flying?18+hash(index+5)*18:0);
     if(!city&&!sea&&['fir','sakura','grove','grass','lavender'].includes(p.type)){
       const tree=p.type==='fir'?(p.id===13?'Pines':'WinterFir'):'Canopy';
       if(!window.BayMotion)place(tree,side,10.92,23,.58,0);
       if(!compact)place(tree,side,11.9,43,.65,0);
     }
   }
 }
 return {profile,horizon,section};
})();
