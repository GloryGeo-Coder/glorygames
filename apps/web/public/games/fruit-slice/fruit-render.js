/* Bounded sprite caches; original art stays available as a loading fallback. */
(function(root){
 'use strict';
 function create(env=root){
  const frames={},cuts={};let background=null;
  const anchors={apple:[.5,.61],orange:[.5,.58],watermelon:[.5,.53],kiwi:[.5,.5],pineapple:[.5,.66],bomb:[.45,.65]};
  function loadImage(src){return new Promise(resolve=>{const im=new env.Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});}
  function crop(im,box){const [x,y,w,h]=box,c=env.document.createElement('canvas'),ratio=Math.min(1,192/Math.max(w,h));c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));c.getContext('2d').drawImage(im,x,y,w,h,0,0,c.width,c.height);return c;}
  async function load(){
   const data=env.FruitFrames,urls=[...new Set(Object.values(data).flatMap(a=>[a.url,...(a.cuts?[a.cuts.url]:[])]))];
   // Decode one atlas at a time, retain only small cropped frames, then release it.
   for(const url of urls){const im=await loadImage(url);if(!im)continue;
    for(const [key,a] of Object.entries(data)){if(a.url===url)frames[key]=a.frames.map(box=>crop(im,box));if(a.cuts?.url===url)cuts[key]=a.cuts.frames.map(box=>crop(im,box));}im.src='';
   }
   for(const key of Object.keys(data))if(!frames[key]){const im=await loadImage('./assets/fruits/'+key+'.png');if(im){frames[key]=[crop(im,[0,0,im.width,im.height])];im.src='';}}
   background=await loadImage('./assets/backgrounds/dojo-sunset.png');
  }
  function sprite(ctx,key,x,y,r,rot=0,age=0,side=null,alpha=1,reduced=false){
   const list=side===null?frames[key]:cuts[key],im=list?.[side===null?(reduced?0:Math.floor(age*8)%list.length):side<0?0:1];
   ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;
   if(im){const h=r*(side!==null?2.1:key==='pineapple'?2.75:key==='bomb'?2.7:2.3),w=h*im.width/im.height,anchor=side===null?anchors[key]:[.5,.5];ctx.drawImage(im,-w*anchor[0],-h*anchor[1],w,h);}
   else{ctx.fillStyle={apple:'#f85c66',orange:'#ffa83f',watermelon:'#64b976',kiwi:'#abc968',pineapple:'#facc54',bomb:'#272b34'}[key]||'#fff';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();if(side!==null){ctx.fillStyle='#ffe0a0';ctx.beginPath();ctx.ellipse(0,0,r*.65,r*.85,0,0,Math.PI*2);ctx.fill();}if(key==='bomb'){ctx.strokeStyle='#ffba49';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.25,-r*1.35);ctx.stroke();}}
   ctx.restore();
  }
  // Hang the lights in the margins so the centre stays clear on portrait screens.
  function lantern(ctx, x, y, size, sway) {
   ctx.save();
   ctx.translate(x, y);
   ctx.scale(size, size);
   ctx.rotate(sway);
   ctx.fillStyle = '#4f1d14';
   ctx.fillRect(-2, -280, 4, 280);
   const glow = ctx.createRadialGradient(0, 39, 12, 0, 39, 98);
   glow.addColorStop(0, '#ffd658b0');
   glow.addColorStop(.5, '#ff77172f');
   glow.addColorStop(1, '#ff780000');
   ctx.fillStyle = glow;
   ctx.fillRect(-98, -59, 196, 196);
   const silk = ctx.createRadialGradient(-6, 40, 2, 0, 39, 46);
   silk.addColorStop(0, '#fff4b1');
   silk.addColorStop(.48, '#ffbf42');
   silk.addColorStop(.8, '#ed5119');
   silk.addColorStop(1, '#842619');
   ctx.save();
   ctx.beginPath();
   ctx.roundRect(-32, 0, 64, 78, 22);
   ctx.fillStyle = silk;
   ctx.fill();
   ctx.clip();
   ctx.strokeStyle = '#ad411755';
   ctx.lineWidth = 1.3;
   for (let rib=0; rib<80; rib+=6) {
    ctx.beginPath();
    ctx.moveTo(-34, rib-3);
    ctx.quadraticCurveTo(0, rib+5, 34, rib-3);
    ctx.stroke();
   }
   // A five-petal blossom stamped into the paper.
   ctx.translate(0, 39);
   ctx.fillStyle = '#9e281bd6';
   for (let petal=0; petal<5; petal++) {
    ctx.rotate(Math.PI*2/5);
    ctx.beginPath();
    ctx.ellipse(0, -10, 4.8, 7.7, 0, 0, Math.PI*2);
    ctx.fill();
   }
   ctx.restore();
   for (const cap of [-4, 74]) {
    ctx.fillStyle = '#481714';
    ctx.fillRect(-18,cap,36,8);
    ctx.fillStyle = '#e19747';
    ctx.fillRect(-16,cap+3,32,1.6);
   }
   ctx.fillStyle = '#75251c';
   ctx.fillRect(-2,82,4,10);
   for(let i=-2;i<=2;i++){
    ctx.fillStyle = i%2 ? '#ff9f2a' : '#eb4523';
    ctx.fillRect(i*2,91,2,24-Math.abs(i)*2);
   }
   ctx.restore();
  }

  function sunset(ctx,s,W,H,reduced) {
   const shade=ctx.createRadialGradient(W*.5,H*.5,H*.08,W*.5,H*.48,Math.hypot(W,H)*.57);
   shade.addColorStop(0,'#3b140626');
   shade.addColorStop(.66,'#350f1075');
   shade.addColorStop(1,'#170714e3');
   ctx.fillStyle=shade;
   ctx.fillRect(0,0,W,H);
   const narrow=W<610;
   const size=Math.min(1.24,W/610);
   const swing=reduced ? 0 : Math.sin(s.visualTime*1.2)*.046;
   for(const side of [-1,1]){
    const edge=side===-1 ? 0 : W;
    lantern(ctx,edge-side*size*40,narrow?147:122,size,side*.065+swing);
    if(W>810 && side===1)lantern(ctx,edge-126,77,.68,-.05-swing);
   }
  }

  // A cut is aligned with the input segment, even after the finger lifts.
  function juiceCut(ctx, splash, reduced) {
   const t=splash.age/splash.life;
   const reach=splash.r*(1.3+1.55*Math.sqrt(t));
   ctx.save();
   ctx.translate(splash.x,splash.y);
   ctx.rotate(splash.angle);
   ctx.globalAlpha=(1-t)*(reduced ? .5 : 1);
   if(!reduced){
    ctx.fillStyle=splash.color;
    for(const side of [-1,1]){
     for(let i=0;i<6;i++){
      const angle=side*(.35+i*.49);
      const dist=reach*(.55+(i%3)*.13);
      ctx.beginPath();
      ctx.ellipse(Math.cos(angle)*dist,Math.sin(angle)*dist,
       splash.r*.25*(1-t),splash.r*.068,angle,0,Math.PI*2);
      ctx.fill();
     }
    }
   }
   const length=reduced?splash.r:reach;
   for(const [width,color] of [[.48,splash.color+'44'],[.22,splash.color],[.07,'#fff8de']]){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(-length,0);
    ctx.quadraticCurveTo(0,-splash.r*width,length,0);
    ctx.quadraticCurveTo(0,splash.r*width,-length,0);
    ctx.fill();
   }
   ctx.restore();
  }


  function draw(ctx,s,v){
   const {W,H,scale}=v,reduced=env.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   ctx.fillStyle='#24150d';ctx.fillRect(0,0,W,H);
   if(background){const k=Math.max(W/background.width,H/background.height),bw=background.width*k,bh=background.height*k;ctx.drawImage(background,(W-bw)/2,(H-bh)/2,bw,bh);}else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#a44b35');g.addColorStop(1,'#301b14');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
   sunset(ctx,s,W,H,reduced);
   if(!reduced)for(let i=0;i<24;i++){const x=(i*.137%1)*W+Math.sin(s.visualTime*.3+i)*7,y=((i*.193%1)*H+s.visualTime*(4+i%3))%H;ctx.fillStyle=i%2?'#ffbd5785':'#fff1ad6b';ctx.beginPath();ctx.arc(x,y,2+i%2,0,Math.PI*2);ctx.fill();}
   for(const h of s.halves)sprite(ctx,h.key,h.x,h.y,h.r,h.rot,h.age,h.side,Math.max(0,1-h.age/h.life),reduced);
   for(const splash of s.splashes)juiceCut(ctx,splash,reduced);
   for(const o of s.objects){if(o.sliced)continue;
    if(o.golden){ctx.strokeStyle='#ffe399';ctx.lineWidth=3/scale;ctx.beginPath();ctx.arc(o.x,o.y,o.r*1.13,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffe9ac';ctx.font=`900 ${18/scale}px system-ui`;ctx.textAlign='center';ctx.fillText('★',o.x,o.y-o.r*1.3);}
    sprite(ctx,o.key,o.x,o.y,o.r,o.rot,o.age+o.phase,null,1,reduced);
    if(o.kind==='bomb'){ctx.strokeStyle='#ff8b6d';ctx.lineWidth=2/scale;ctx.setLineDash([5/scale,5/scale]);ctx.beginPath();ctx.arc(o.x,o.y,o.r*1.14,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#fff4db';ctx.font=`900 ${15/scale}px system-ui`;ctx.textAlign='center';ctx.fillText('!',o.x,o.y+6/scale);}
   }
   if(!reduced)for(const p of s.particles){ctx.globalAlpha=Math.max(0,1-p.age/p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
   for(const blade of s.blades.values()){
    const points=blade.trail;
    if(points.length<2)continue;
    ctx.save();
    ctx.lineCap='round';
    for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],weight=i/points.length;
     ctx.globalAlpha=weight*Math.max(0,1-(s.elapsed-b.t)/.18);
     ctx.beginPath();
     ctx.moveTo(a.x,a.y);
     ctx.lineTo(b.x,b.y);
     ctx.strokeStyle=b.tint || '#ffb259';
     ctx.lineWidth=(2+weight*7)/scale;
     ctx.stroke();
     ctx.strokeStyle='#fffceb';
     ctx.lineWidth=(1+weight*2)/scale;
     ctx.stroke();
    }
    ctx.restore();
   }
   for(const f of s.floaters){ctx.save();ctx.globalAlpha=Math.max(0,1-f.age/f.life);ctx.font=`900 ${f.size/scale}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4/scale;ctx.strokeStyle='#2a170c99';ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);ctx.restore();}
   if(s.frenzyTimer>0){ctx.strokeStyle='#ffcf6d';ctx.lineWidth=4/scale;ctx.strokeRect(2/scale,2/scale,W-4/scale,H-4/scale);}
   if(s.phase==='countdown'){ctx.save();ctx.fillStyle='#fff1cb';ctx.textAlign='center';ctx.font=`950 ${62/scale}px system-ui`;ctx.shadowColor='#291309';ctx.shadowBlur=15;ctx.fillText(Math.ceil(s.countdown/.8),W/2,H*.46);ctx.restore();}
  }
  return {load,draw,sprite,get frames(){return frames;},get cuts(){return cuts;}};
 }
 const api={create};if(typeof module==='object'&&module.exports)module.exports=api;else root.FruitRender=api;
})(typeof window!=='undefined'?window:globalThis);
