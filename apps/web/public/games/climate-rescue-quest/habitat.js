/* Visuals share the simulation clock. No random calls, timers, inputs or collisions. */
(function(root){
 'use strict';
 const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
 const themes=[
  ['#70cbf4','#1f8097','#fff3c0','#9caab1','#365469'],
  ['#b2efef','#367876','#eed486','#c79555','#633f26'],
  ['#63d3ed','#256779','#ffd8a4','#a66a46','#4f352a'],
  ['#174073','#0a1532','#afdbb1','#4b7a78','#213947'],
  ['#76d4c1','#284f51','#e2bf75','#9a7640','#543519'],
  ['#99ddff','#075383','#ffe6b7','#ceb680','#716553'],
  ['#99e7ff','#316487','#e6efe9','#82a4a6','#375975'],
  ['#96ddea','#276569','#ffde99','#ae7648','#664335'],
  ['#b2edd9','#036451','#ffdb87','#bf874d','#714a32'],
  ['#efa080','#420f27','#ffbf68','#886055','#392d38']
 ];
 function target(s,level){
  let pick=null;
  for(const item of s.items){
   if(!item.good||item.power||item.warning>0||item.y<0)continue;
   if((s.counts[item.kind]||0)>=(level.quota[item.kind]||0))continue;
   if(!pick||item.y>pick.y)pick=item;
  }
  return pick;
 }
 function create(c,engine,reduced){
  let cam=0,prev=0,levelIndex=-1,friendX=0;
  function oval(x,y,rx,ry,color,a=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fill();
  }
  function shape(color,...v){
   c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1]);
   for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
   c.closePath();c.fill();
  }
  function shade(x,y,h,...colors){
   const g=c.createLinearGradient(x,y,x,y+h);
   colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
  }
  function leaf(x,y,length,angle,dark){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(length,length);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.18,-.28,.48,-.27,1,-.12);
   c.quadraticCurveTo(.56,.25,0,0);
   c.fillStyle=shade(0,-.22,.38,dark?'#78a433':'#cbf552',dark?'#1d643d':'#4baf25','#064237');c.fill();
   shape('#e4fd806e',0,0,.83,-.105,.25,-.063);c.restore();
  }
  function turbine(x,y,size,t){
   c.save();c.translate(x,y);c.scale(size,size);
   shape('#faf7ea',-1,0,1,0,2.5,44,-2.5,44);shape('#90c4ce',0,0,1,0,2.5,44,-.5,44);
   c.rotate(t);
   for(let k=0;k<3;k++){
    shape('#fffef2',-1,0,-2,-12,1,-34,2,-10,.9,0);
    shape('#91d2df',1,-34,2,-10,.9,0,0,-11);c.rotate(tau/3);
   }
   oval(0,0,3.4,3.4,'#448eab');oval(-.6,-.9,2.5,2.5,'#fff');c.restore();
  }
  function ferry(x,y,k,t){
   c.save();c.translate(x,y+sin(t*2)*1.3);c.scale(k,k);
   oval(-14,2,63,3,'#e6ffffa8');oval(0,4,44,3,'#14576e80');
   shape('#fcffec',-43,-12,45,-12,33,-1,-32,-1);
   shape('#0a5874',-40,-9,42,-9,32,-2,-32,-2);
   shape('#fffadd',-27,-12,-22,-25,20,-25,34,-12);
   c.fillStyle='#207d9d';
   for(let i=0;i<5;i++)c.fillRect(i*9-20,-22,7,8);
   shape('#143f71',-30,-24,-25,-29,19,-29,24,-24);
   for(let i=0;i<6;i++){c.fillStyle='#76daef';c.fillRect(i*7-24,-28,5,2);}
   c.restore();
  }
  function world(bg){
   const s=engine.state,p=engine.player,w=engine.W,h=engine.H,level=engine.level();
   const b=level.bg,t=reduced?0:s.time,k=Math.min(h/480,w/530),pal=themes[b];
   if(levelIndex!==s.index||s.time<prev||s.time===0){prev=0;levelIndex=s.index;cam=0;friendX=.14;}
   const dt=Math.min(.12,s.time-prev);prev=s.time;
   const nx=(p.x+p.w/2)/w;
   cam+=((reduced?0:nx-.5)-cam)*(1-Math.exp(-dt*4));
   const pick=target(s,level);
   friendX+=((pick?Math.max(.09,Math.min(.91,(pick.x+pick.w/2)/w)):nx>.5?.19:.81)-friendX)*(1-Math.exp(-dt*2.4));
   const sky=b===0?h*.96:h*.94;
   c.fillStyle=shade(0,0,h,pal[0],pal[1]);c.fillRect(0,0,w,h);
   const ratio=bg?bg.naturalWidth/bg.naturalHeight:16/9;
   // Anchor the waterfront above the lane on tall screens. Crop out the
   // old painted titles on the nine legacy backplates.
   const city=b===0,sourceTop=city?0:.166;
   const iw=Math.max(w*1.075,sky*ratio*(city?.84:1.21));
   const ih=Math.min(sky*1.21,iw/ratio*(1-sourceTop));
   const ix=(w-iw)*(w<h&&city?.645:.5)-cam*w*.058;
   const iy=sky-ih*(city?.99:1);
   if(bg){
    // Protect the round globe on wide screens. Extra width belongs to the flanking buildings.
    if(city&&iw>ih*ratio){
     const norm=ih*ratio;
     const slices=[[0,0],[.604,.689*iw-.085*norm],[.775,.689*iw+.086*norm],[1,iw]];
     for(let i=1;i<slices.length;i++){
      const [from,left]=slices[i-1],[to,right]=slices[i];
      c.drawImage(bg,from*bg.naturalWidth,0,(to-from)*bg.naturalWidth,bg.naturalHeight,ix+left,iy,right-left+1,ih);
     }
    }else c.drawImage(bg,0,sourceTop*bg.naturalHeight,bg.naturalWidth,bg.naturalHeight*(1-sourceTop),ix,iy,iw,ih);
    if(iy>0){
     c.fillStyle=shade(0,0,iy+2,pal[0],city?'#1fb5ef':pal[1]);c.fillRect(0,0,w,iy+1);
     c.fillStyle=shade(0,iy-1,Math.max(4,ih*.09),city?'#1fb5ef':pal[1],city?'#1fb5ef00':pal[1]+'00');c.fillRect(0,iy-1,w,ih*.09);
    }
   }
   if(city||[1,6,8].includes(b)){
    const base=city?iy+ih*.524:iy+ih*(b===6?.54:.59);
    for(let j=0;j<2;j++){
     const x=city?ix+iw*(.455+j*.082):w*(.28+j*.115-cam*.065);
     const size=k*(1.35-j*.35);
     turbine(x,base-44*size,size,t*(1.22+j*.41)+j);
    }
   }
   if([0,2,4,5].includes(b)){
    const top=city?sky-ih*.19:iy+ih*(b===2?.79:.56);
    const bottom=city?sky:iy+ih*(b===2?.96:.75);
    for(let i=0;i<34;i++){
     const y=top+(bottom-top)*((i*17%37)/37);
     c.fillStyle='rgba(237,255,255,'+(.32+.26*sin(t*2.6+i))+')';
     c.fillRect((i*191+sin(t+i)*9)%w,y,5+i%16,1.5);
    }
    if(city||b===5)ferry(((t*27+135)%(w+160))-80-cam*17,city?sky-ih*.116:iy+ih*.63,k*.89,t);
   }
   // Each flock follows a curved route with independently beating wings.
   if(b!==9){
    for(let j=0;j<4;j++){
     const x=(w+190)-((t*31+j*27+105)%(w+230))-cam*24;
     const y=h*.205+sin(t*.8+j*.52)*11+j*5;
     const wing=sin(t*6+j*1.7)*5;
     c.save();c.translate(x,y);c.scale(.82*k,.82*k);
     c.strokeStyle=b===3?'#acced8':'#145164';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-10,wing);
     c.quadraticCurveTo(-3,wing*.4,0,2);c.quadraticCurveTo(4,wing*.4,10,wing);c.stroke();c.restore();
    }
   }
   // Haze clears as the mission progresses, with fireflies in the forest
   // and sparks drifting up from the industrial valley.
   const restored=Math.min(1,s.collected/level.target);
   c.fillStyle='rgba(14,45,58,'+(.17-.1*restored)+')';c.fillRect(0,0,w,h);
   if(b===3||b===9||b===4){
    for(let i=0;i<24;i++){
     const x=i*147%w+sin(i+t)*8;
     const y=h*(.83-((t*.047+i*.131)%.72));
     oval(x,y,1.8,1.8,b===9?'#ff9353':'#f4ff85');
     oval(x,y,4+sin(t*4+i),4+sin(t*4+i),'#ffef6232');
    }
   }
   promenade(w,h,k,t,pal,b);
   scout((reduced?.12:friendX)*w,h*.295+sin(t*2.9)*k*7,k,t,pick,s.time-p.caughtAt,s.invuln>0&&s.hits>0);
  }
  function promenade(w,h,k,t,pal,b){
   const y=h-12,depth=Math.min(h*.09,32),start=y-depth;
   const shift=cam*w*.115;
   c.fillStyle=shade(0,start,depth+12,pal[2],pal[3],pal[4]);c.fillRect(0,start,w,depth+12);
   const step=Math.max(50,115*k);
   for(let i=-2;i<w/step+3;i++){
    const x=i*step-shift,dx=(x-w/2)*.17;
    shape('#25241959',x,start,x+2,start,x+dx+3,h,x+dx,h);
    shape('#ffefbf80',x-1,start,x,start,x+dx,h,x+dx-2,h);
   }
   const metal=[0,5,7,9].includes(b);
   if(metal){
    const rail=start-23*k;
    c.fillStyle=shade(0,rail,26*k,'#ffffff88','#47a1a470');c.fillRect(0,rail,w,23*k);
    c.fillStyle='#285067';c.fillRect(0,rail,w,4*k);
    for(let i=-2;i<w/step+3;i++){
     const x=i*step-shift;c.fillStyle='#28475a';c.fillRect(x,rail,6*k,24*k);
     c.fillStyle='#f6fffc';c.fillRect(x,rail,2*k,24*k);
    }
    c.fillStyle='#e4fdff';c.fillRect(0,rail,w,1.8*k);
   }else{
    for(let i=-4;i<w/15+5;i++)leaf(i*15-shift,start,11+5*sin(i),-1.6+sin(i+t*2)*.42,i%2===0);
   }
   c.fillStyle=pal[2];c.fillRect(0,start,w,2);
   c.fillStyle='#192b34a8';c.fillRect(0,h-6,w,6);
   for(const dir of [1,-1]){
    c.save();c.translate(dir>0?0:w,h+4);c.scale(dir,1);
    for(let n=0;n<6;n++)leaf(n*6*k-14,5,(33+n%3*16)*k,-1.37+n*.25+.065*sin(t*2+n),n%2);
    c.restore();
   }
  }
  // Sprig is a guide, never an item. Tracker and target share a mint bracket.
  function scout(x,y,k,t,item,age,hit){
   const cheer=age>=0&&age<.52&&!reduced?sin(age/.52*Math.PI):0;
   const dx=item?item.x+item.w/2-x:0;
   c.save();c.translate(x,y-10*cheer);c.scale(k,k);c.rotate(.08*sin(t*2)+cheer*.17);
   const shell=shade(0,-17,34,'#fffde8','#e4fcf6','#61c2bf');
   for(const d of [-1,1]){
    c.save();c.scale(d,1);c.translate(17,-5);
    c.rotate(-.38+sin(18*t)*.4);oval(10,0,15,5,'#c6ffffbb');oval(10,-1,13,1.4,'#ffffff');c.restore();
   }
   oval(0,3,21,17,'#103852');oval(0,0,20,17,shell);oval(0,1,16.5,11.5,'#08374b');
   leaf(0,-14,18,-.75+.12*sin(t*2),false);leaf(0,-14,13,-2.6,false);
   const color=hit?'#ffad59':'#82ffcf';
   for(const d of [-1,1]){
    const blink=!reduced&&t%3.6>3.46;
    oval(d*6+Math.sign(dx)*2,0,2.5,blink?1:4-cheer*2,color);
    oval(d*12,5,2,1.2,'#ffb78b');
   }
   if(item){
    c.rotate(Math.atan2(item.y+item.h/2-y,dx));
    shape('#08374b',21,-7,33,0,21,7);shape(color,23,-4,30,0,23,4);
   }
   c.restore();
  }
  function marker(it,o,s){
   const good=it.good,focus=good&&engine.level().quota[it.kind]>(s.counts[it.kind]||0);
   const x=o.x+o.w/2,y=o.y+o.h/2,r=o.w*.53;
   const color=it.power?'#ffde71':good?'#75ffcd':'#ff7059';
   c.save();c.translate(x,y);
   if(!reduced){
    const stream=shade(0,-2.6*r,2.3*r,color+'00',color+'69');
    c.fillStyle=stream;
    for(let j=-1;j<=1;j++)c.fillRect(j*r*.51-1,-r*(2.2+.32*sin(it.age*6+j)),2,r*1.62);
   }
   oval(0,0,r,r,good?'#093d40a3':'#421b3bc2');
   c.strokeStyle=color;c.lineWidth=focus?3:1.6;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
   if(focus){
    for(const d of [-1,1]){
     c.strokeStyle='#00433e';c.lineWidth=6;c.beginPath();c.moveTo(d*(r+10),-7);c.lineTo(d*(r+4),0);c.lineTo(d*(r+10),7);c.stroke();
     c.strokeStyle='#afffe0';c.lineWidth=3;c.stroke();
    }
   }
   if(!good)shape('#ff7744',-6,-r+1,0,-r-7,6,-r+1);
   c.restore();
  }
  return {world,marker};
 }
 const api={create,target};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.ClimateHabitat=api;
})(typeof window!=='undefined'?window:globalThis);
