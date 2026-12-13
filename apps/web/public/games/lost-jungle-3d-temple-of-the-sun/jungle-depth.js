// Sun terraces. Screen-space projection puts the running lane at depth zero.
// Static paint is cached per biome. The camera, water and actors animate independently.
(function(root) {
  'use strict';
  const TAU=Math.PI*2, {sin,cos}=Math;
  const noise=i=>{const n=sin(i*78.233+12.9898)*43758.5453;return n-Math.floor(n);};
  const mod=(v,m)=>((v%m)+m)%m;
  function create(ctx,doc) {
    const cache=new Map();
    let atlas, theme=0, stone, moss, accent;
    // Reuse selected scenery and carved ornaments from the original cover.
    // Coordinates are in a 920-unit reference frame independent of source size.
    function sample(c,x,y,w,h,u,v,dw,dh){
      const scale=atlas.width/920;
      c.drawImage(atlas,x*scale,y*scale,w*scale,h*scale,u,v,dw,dh);
    }
    function biome(id,image) {
      if(theme===id&&atlas===image)return;
      atlas=image;
      theme=id;cache.clear();
      const cave=[4,7].includes(id), ash=id===9;
      stone=cave?['#23233a','#484460','#9890c2']:ash?['#2e1b25','#563341','#af6850']:['#30261a','#655138','#bda16a'];
      moss=cave?['#103131','#18696f','#4abda1','#b0fbbc']:ash?['#461f20','#9c4025','#f58219','#ffd763']:['#193519','#406619','#8db21c','#e2ea4e'];
      accent=ash?'#ff732f':cave?'#86f6ef':'#faca47';
    }
    function stamp(key,w,h,paint) {
      if(!cache.has(key)){
        const c=doc.createElement('canvas');c.width=w;c.height=h;
        paint(c.getContext('2d'));cache.set(key,c);
      }
      return cache.get(key);
    }
    function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
    function path(c,color,xy,line=0){
      c.beginPath();c.moveTo(xy[0],xy[1]);
      for(let n=2;n<xy.length;n+=2)c.lineTo(xy[n],xy[n+1]);
      if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke();}
      else{c.closePath();c.fillStyle=color;c.fill();}
    }
    function oval(c,color,x,y,w,h=w){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
    }
    function shade(c,y,h,...colors){
      const g=c.createLinearGradient(0,y,0,y+h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function halo(x,y,r,color){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(ctx,g,x-r,y-r,r*2,r*2);
    }
    function sun(){
      return stamp('sun',160,160,c=>{
        if(atlas){
          c.beginPath();c.arc(80,80,79,0,TAU);c.clip();
          sample(c,721,83,103,103,0,0,160,160);return;
        }
        c.translate(80,80);
        for(let i=0;i<16;i++){
          c.rotate(TAU/16);
          const tip=i%2?-64:-79;
          path(c,'#652704',[-14,-38,0,tip,14,-38]);
          path(c,'#ffda3c',[-10,-40,0,tip+6,0,-42]);
          path(c,'#fb8111',[0,-40,0,tip+6,11,-40]);
        }
        for(const [r,ink] of [[50,'#823008'],[47,'#fff282'],[43,'#bf5a08'],[39,'#ffce3c']])oval(c,ink,0,0,r);
        oval(c,shade(c,-36,74,'#fff896','#ffbb21','#f07e12'),0,1,37);
        for(const d of [-1,1]){
          c.save();c.scale(d,1);
          path(c,'#83320a',[4,1,9,-10,25,-8,30,-3,14,-5]);
          path(c,'#803406',[7,2,19,-3,27,1,19,6,11,5]);
          oval(c,'#ffec6e',17,2,6,2);oval(c,'#6a3109',17,2,2);
          c.restore();
        }
        path(c,'#974011',[-1,-3,-5,12,5,12,7,9,1,9]);
        path(c,'#853303',[-15,18,0,20,15,18,1,25]);oval(c,'#fff58b',-14,-24,10,3);
      });
    }
    function leaf(c,x,y,angle,len,width,color,light){
      c.save();c.translate(x,y);c.rotate(angle);
      c.fillStyle=color;c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(-width,-len*.48,0,-len);c.quadraticCurveTo(width*1.4,-len*.66,0,0);c.fill();
      c.fillStyle=light;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-width,-len*.48,0,-len);c.lineTo(1,-len*.28);c.fill();c.restore();
    }
    function foliage(){
      return stamp('fern',200,148,c=>{
        for(let i=0;i<33;i++){
          const a=(noise(i)-.5)*3.4;
          leaf(c,100,130,a,42+noise(i+8)*61,8+noise(i+80)*15,i<12?'#092b1b':moss[0],moss[i%3]);
        }
        for(let i=0;i<14;i++){
          const a=i*.17;
          leaf(c,99+Math.cos(a)*10,120,a-.4,17+noise(i)*42,7,moss[1],moss[2]);
        }
        if(atlas){
          c.globalCompositeOperation='source-atop';c.globalAlpha=.8;
          sample(c,0,7,77,58,0,0,200,148);
        }
      });
    }
    function masonry(c,x,y,w,h,k){
      const chip=3+noise(k)*5;
      const face=shade(c,y,h,stone[2],stone[1],stone[0]);
      path(c,face,[x+chip,y,x+w-5,y,x+w,y+6,x+w-2,y+h-6,x+w-9,y+h,x+5,y+h-1,x,y+h-8,x+1,y+5]);
      path(c,'#ffedaa66',[x+2,y+9,x+chip,y,x+w-5,y,x+w-14,y+4,x+chip,y+5,x+4,y+h*.5]);
      path(c,'#110d0a77',[x+w-2,y+4,x+w-2,y+h-6,x+w-10,y+h,x+6,y+h-2,x+w-12,y+h-6]);
      for(let i=0;i<31;i++){
        const s=k*79+i;rect(c,i%2?'#170d0a33':'#fff3bb22',x+5+noise(s)*(w-13),y+4+noise(s+3)*(h-10),1+noise(s+77)*6,1+i%3);
      }
      if(k%3===1)path(c,'#271d19aa',[x+w*.62,y+1,x+w*.45,y+h*.23,x+w*.54,y+h*.4,x+w*.42,y+h*.67],1.7);
    }
    function wall(){
      return stamp('ashlar',384,288,c=>{
        rect(c,'#171811',0,0,384,288);
        for(let j=0;j<5;j++)for(let k=-1;k<5;k++)masonry(c,96*k+(j%2)*48,58*j,94,56,7*j+k);
        for(let i=0;i<80;i++){
          const u=noise(i)*384,v=58*(i%4);
          oval(c,moss[i%2]+'bb',u,v+noise(i+6)*6,noise(i+3)*13,noise(i+4)*6);
        }
        if(atlas){
          c.globalAlpha=theme===9||theme===4||theme===7 ? .32 : .84;
          for(let j=0;j<3;j++)sample(c,476,443,205,56,0,j*96,384,98);
          c.globalAlpha=1;
        }
        rect(c,shade(c,0,288,'#080a08b3','#0e151326','#071812d0','#05110f'),0,0,384,288);
      });
    }
    function fringe(){
      return stamp('fringe',256,95,c=>{
        for(let i=0;i<12;i++){
          const x=6+i*21,len=4+noise(i*11)*62;
          path(c,moss[0],[x,10,x+2,16+len],2);
          for(let j=0;j<len;j+=6)leaf(c,x,14+j,(j%4?1:-1)*2.4,10,5,moss[0],moss[1+j%3]);
        }
        for(let i=0;i<350;i++){
          const x=noise(i)*256,y=10+noise(i+99)*10;
          oval(c,moss[i%2],x,y,3+noise(i+1)*5,2+noise(i+2)*6);
          leaf(c,x,y-4,(noise(6*i)-.5)*2,4+noise(i+44)*9,3,moss[1],moss[2+i%2]);
        }
      });
    }
    function pillar(){
      return stamp('shrine',410,365,c=>{
        if(atlas){
          // Trace the broken silhouette above the stairs, excluding the title, actors and type.
          c.save();c.scale(1.42,1.42);c.translate(-651,0);
          const rim=[663,250,685,200,702,189,702,160,700,149,699,106,704,89,718,88,718,71,730,61,727,34,760,28,764,12,775,5,790,10,792,23,834,20,840,54,851,59,861,97,879,99,888,140,906,144,915,186,920,197,920,260];
          c.beginPath();c.moveTo(rim[0],rim[1]);for(let i=2;i<rim.length;i+=2)c.lineTo(rim[i],rim[i+1]);c.closePath();c.clip();
          sample(c,651,0,269,256,651,0,269,256);
          c.globalCompositeOperation='destination-in';
          rect(c,shade(c,194,62,'#ffffff','#ffffff00'),651,0,269,256);
          c.restore();return;
        }
        c.translate(205,0);
        for(let j=0;j<5;j++){
          const n=3+2*j,y=14+j*51;
          rect(c,'#292315',-n*15,y,n*30,59);
          for(let k=0;k<n;k++)masonry(c,-n*15+k*30,y,29,55,j*10+k);
          rect(c,stone[0],-n*15-7,y-2,n*30+14,11);
          rect(c,stone[2],-n*15-6,y-2,n*30+12,3);
          for(let d of [-1,1])for(let i=0;i<25;i++){
            leaf(c,d*(n*15-i),y+2,noise(i*4)*3-1.5,6+noise(3*i)*21,6,moss[0],moss[i%3]);
          }
        }
        rect(c,'#211612',-46,90,92,133);
        rect(c,'#da8932',-37,117,74,103);
        rect(c,'#412311',-33,121,66,99);
        rect(c,shade(c,125,97,'#562a0a','#ffb520','#fffac2'),-26,125,52,97);
        for(let d of [-1,1])for(let k=0;k<5;k++){
          masonry(c,d*51-12,74+k*29,24,28,k);
          if(k%2===0)path(c,'#1fae97',[d*51,79+k*29,d*51+7,87+k*29,d*51,95+k*29,d*51-7,87+k*29]);
        }
        c.drawImage(sun(),-55,42,110,110);
        for(let j=0;j<19;j++){
          const w=72+j*6;
          rect(c,'#563919',-w/2,220+j*4,w,5);rect(c,'#ffe079',-w/2,220+j*4,w,1.7);
        }
        for(let i=0;i<7;i++)c.drawImage(foliage(),-226+57*i,246+noise(i)*30,116,88);
      });
    }
    function cataract(){
      return stamp('cascade',302,326,c=>{
        sample(c,146,96,134,73,0,0,302,326);
        c.globalCompositeOperation='destination-in';
        const edge=c.createLinearGradient(0,0,302,0);
        for(const [p,v] of [[0,0],[.32,1],[.68,1],[1,0]])edge.addColorStop(p,'rgba(0,0,0,'+v+')');
        rect(c,edge,0,0,302,326);
        rect(c,shade(c,0,326,'#ffffff00','#ffffff','#ffffff','#ffffff','#ffffff00'),0,0,302,326);
      });
    }
    function scenery(cam,w,h,lv,t,still,image){
      biome(lv.themeId,image);
      const scroll=still?0:cam.x;
      const ground=570-cam.y;
      const cave=[4,7,9].includes(theme);
      const scale=Math.min(1.12,Math.max(.86,w/1160));
      const span=Math.max(1090,w*1.26);
      const tower=mod(.77*w-scroll*.19+260,span)-260;
      const base=ground-65;
      ctx.save();
      // The far layer recedes into the haze behind the aqueduct.
      if(!cave){
        rect(ctx,shade(ctx,0,ground,'#48bfdc38','#fff7c700','#01483b68'),0,0,w,ground);
        ctx.save();ctx.translate(tower,base-18);ctx.scale(scale*.91,scale*.91);
        ctx.drawImage(pillar(),-205,-352);
        halo(atlas?-34:0,atlas?-38:-134,84+8*sin(t*2),'#ffda5699');
        ctx.restore();
        for(let i=0;i<3;i++){
          const x=mod(520+i*36-scroll*.11-t*17,w+160)-80,y=base-302+i*18+4*sin(t+i);
          const a=5*sin(t*5+i);
          path(ctx,'#393620ba',[x-10,y-a,x-5,y-a-1,x,y,x+6,y-a-2,x+10,y-a],1.6);
        }
      }
      const period=Math.max(990,w*1.06);
      for(let x=mod(.24*w-scroll*.34+300,period)-300;x<w+260;x+=period){
        const y=base-184*scale;
        ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
        // The rope bridge and cataract live on different depth planes.
        if(!cave){
          // Anchor each end to the ravine even when the temple scrolls past.
          ctx.globalAlpha=.7;
          for(const u of [38,500]){
            rect(ctx,'#3e2a15',u,19,10,134);rect(ctx,'#a98854',u+1,20,2,99);
            for(let j=0;j<5;j++)rect(ctx,'#ae8a58',u-2,28+4*j,14,2);
            ctx.drawImage(foliage(),u-91,65,191,155);
          }
          for(let rail=0;rail<=1;rail++){
            const ink=rail?'#755228':'#38261a';
            for(let i=0;i<=32;i++){
              const u=38+i*14,v=74+46*sin(i*Math.PI/32)+rail*9;
              if(i%2===0)path(ctx,ink,[u,v-43,u,v],2);
              path(ctx,ink,[u,v-42,u+14,v-42+4.5*cos(i*Math.PI/32)],2);
              path(ctx,ink,[u,v,u+13,v+4.5*cos(i*Math.PI/32)],5);
            }
          }
        }
        ctx.globalAlpha=1;
        if(!atlas||cave){
        for(let d of [-1,1]){
          const ox=d<0?-144:45;
          for(let i=0;i<7;i++)masonry(ctx,ox,42*i,99,44,8+i);
          ctx.drawImage(foliage(),ox-14,-62,121,88);
          ctx.drawImage(foliage(),ox-14,103,125,98);
        }
        }else{
          ctx.drawImage(cataract(),-166,-48);
          ctx.drawImage(foliage(),-186,40,128,97);
          ctx.drawImage(foliage(),35,82,126,96);
        }
        const lava=theme===9;
        ctx.save();ctx.beginPath();ctx.rect(-46,0,92,280);ctx.clip();
        if(!atlas||cave)rect(ctx,shade(ctx,0,280,...(lava?['#ffb820','#fc4b11','#cc1700']:['#e6ffff','#46b3b8','#176475','#a2fff2'])), -46,0,92,280);
        if(!cave&&atlas)ctx.globalAlpha=.41;
        for(let i=0;i<48;i++){
          const u=-34+i*1.43,v=mod(noise(i)*300+t*(123+noise(i+1)*97),300)-52;
          if(!atlas||cave)rect(ctx,lava?'#ffed7788':'#efffff66',u,0,noise(i)*2,265);
          rect(ctx,lava?'#ffda73':'#eafcffae',u,v,1.6,22+noise(i)*42);
        }
        ctx.restore();
        for(let i=0;i<20;i++)oval(ctx,lava?'#ffaa442b':'#bafcff30',sin(i*3.1+t*.8)*92,256+12*cos(i+t*1.6),16+i,25);
        ctx.restore();
      }
      rect(ctx,shade(ctx,ground-215,226,'#09271900','#15362555','#0e281ab8'),0,ground-215,w,220);
      rect(ctx,shade(ctx,ground+7,120,'#0f6d6c','#0c383d','#0a201d'),0,ground+7,w,h-ground);
      for(let i=0;i<80;i++)rect(ctx,'#a2ffea60',mod(noise(i)*w-scroll*.47+sin(i+t)*10,w),ground+9+noise(i*44)*68,5+i%21,1.2);
      for(let x=-mod(scroll*.59,222)-65;x<w;x+=222){
        ctx.drawImage(foliage(),x,ground-90+sin(x*.022+scroll*.01298)*16,148,112);
      }
      ctx.restore();
    }
    function canopy(cam,w,h,t,still){
      const x=still?0:cam.x;
      ctx.save();
      // High leaves move faster than the distant temple and never cover a landing.
      for(let i=0;i<Math.ceil(w/450)+1;i++){
        const a=mod(170+450*i-x*1.13,450*(Math.ceil(w/450)+1))-170;
        ctx.save();ctx.translate(a,-26);ctx.rotate(.04*sin(t*1.5+i)+Math.PI);
        ctx.drawImage(foliage(),-108,-103,223,163);ctx.restore();
        for(let d=0;d<2;d++){
          const u=a+32*d, v=33+26*d;
          ctx.beginPath();ctx.moveTo(u-10,-4);ctx.quadraticCurveTo(u+51,v*2,u+104,0);
          ctx.strokeStyle='#433713';ctx.lineWidth=3;ctx.stroke();
          for(let j=1;j<6;j++)leaf(ctx,u+j*19-10,4*j/6*(1-j/6)*v,2.4+.15*sin(t+j),21,9,moss[0],moss[2]);
        }
      }
      for(let i=0;i<9;i++){
        const u=mod(noise(i+9)*w-x*.66+t*9,w),v=mod(noise(i)*h+t*15,h);
        leaf(ctx,u,v,1.8*sin(t+i),10,5,'#527421a6','#dbdb5696');
      }
      ctx.restore();
    }
    function platform(p,x,y,w,h,t){
      const mid=w/2,end=x+p.w,full=p.type==='ground',lift=p.type==='moving';
      const rise=full?Math.min(32,Math.max(14,(y-h*.34)*.09)):8;
      const focus=Math.min(end-8,Math.max(x+8,mid));
      const back=u=>u+(focus-u)*(full?.057:.033);
      const depth=full?Math.min(p.h,h-y+2):p.h;
      if(depth<=0||x>w+30||end< -30)return;
      if(full){
        const side=x>mid?x:end<mid?end:null;
        if(side!==null){
          const a=side+Math.max(-21,Math.min(21,(mid-side)*.06));
          path(ctx,'#181b11',[side,y,a,y+15,a,y+depth,side,y+depth]);
          for(let j=0;j<depth;j+=58)path(ctx,'#0c100a',[side,y+18+j,a,y+30+j],3);
        }
        ctx.save();ctx.beginPath();ctx.rect(x,y,p.w,depth);ctx.clip();
        rect(ctx,'#061410',x,y,p.w,depth);
        for(let i=Math.max(0,Math.floor(-x/384));i*384<p.w&&x+i*384<w;i++){
          const u=x+384*i;
          ctx.drawImage(wall(),u,y+13);
          const sx=u+Math.min(184,(p.w-i*384)/2);
          if(sx-u>58){
            masonry(ctx,sx-58,y+21,116,113,i);
            ctx.save();
            if(atlas)sample(ctx,126,397,110,106,sx-56,y+24,112,108);
            else ctx.drawImage(sun(),sx-51,y+29,102,102);
            ctx.restore();
            path(ctx,'#0e201724',[sx-57,y+22,sx+57,y+22,sx+57,y+134,sx-57,y+134]);
          }
        }
        rect(ctx,shade(ctx,y,64,'#121708e6','#1a210f00'),x,y,p.w,64);
        for(let i=0;i<p.w;i+=256)if(x+i>-256&&x+i<w)ctx.drawImage(fringe(),x+i,y-3);
        ctx.restore();
      }else{
        rect(ctx,shade(ctx,y,depth,stone[2],stone[1],stone[0]),x,y,p.w,depth);
        for(let i=4;i<p.w-12;i+=16)path(ctx,lift?'#56f7ea':stone[2],[x+i,y+10,x+i+6,y+depth-6,x+i+12,y+10],2.5);
        if(lift)for(let i=0;i<3;i++)halo(x+p.w*(i+.5)/3,y+depth,16+3*sin(t*5),'#32ffec95');
      }
      const n=Math.ceil(p.w/54),cap=shade(ctx,y-rise,rise,stone[1],stone[2],'#ffe694');
      for(let i=0;i<n;i++){
        const a=x+p.w*i/n,b=x+p.w*(i+1)/n;
        if(b< -65||a>w+65)continue;
        path(ctx,cap,[a,y,back(a),y-rise,back(b),y-rise,b,y]);
        path(ctx,'#453626',[a,y,back(a),y-rise,back(b),y-rise],1.6);
        path(ctx,'#ffedacbb',[a+2,y,back(a)+2,y-rise],1.2);
        if(full){
          path(ctx,'#73593280',[a+35,y,a+31,y-5,a+36,y-8,a+28,y-rise],1);
          for(let k=0;k<8;k++){
            const u=back(a)+(back(b)-back(a))*k/8;
            leaf(ctx,u,y-rise+2,sin(i+3*k+t)*.55,3+noise(i*9+k)*10,3.4,moss[1],moss[3]);
          }
        }
      }
      if(full&&atlas&&![4,7,9].includes(theme)){
        for(let i=0;i<p.w;i+=212){
          if(x+i<-212||x+i>w)continue;
          const width=Math.min(212,p.w-i);
          sample(ctx,470,439,width,19,x+i,y-5,width,22);
        }
      }
      rect(ctx,lift?'#68fff0':'#f7e797bb',x,y,p.w,2);
      if(full)for(const u of [x+10,end-15]){
        for(let k=0;k<11;k++){
          const a=2.5*k+sin(t+k)*1.5;
          leaf(ctx,u+sin(k)*5,y+6+k*5,2.1*sin(a*.55),13,8,moss[1],moss[2]);
        }
      }
    }
    function relic(x,y,t){
      ctx.save();ctx.translate(x,y+Math.sin(t*3+x*.005)*3);
      halo(0,0,43+4*sin(t*3),'#ffbe16dc');
      ctx.rotate(.055*sin(t*2));ctx.drawImage(sun(),-26,-26,52,52);
      for(let i=0;i<3;i++){
        const a=t+i*TAU/3,u=27*cos(a),v=25*sin(a);
        path(ctx,'#fffcc1',[u,v-5,u+1,v-1,u+4,v,u+1,v+1,u,v+5,u-1,v+1,u-4,v,u-1,v-1]);
      }
      ctx.restore();
    }
    function shadow(x,y,r){oval(ctx,'#0a140b52',x,y,r,5);oval(ctx,'#0b100995',x,y,r*.74,3);}
    function gate(x,y,w,h,t){
      ctx.save();ctx.translate(x,y);rect(ctx,'#271a12',0,0,w,h);
      for(let k=0;k<5;k++)for(const a of [0,1])masonry(ctx,a*w/2,k*h/5,w/2-1,h/5-1,k);
      for(let k=0;k<4;k++)rect(ctx,'#cd9c3a',k%2?w-8:5,k<2?5:h-45,3,40);
      halo(w/2,h*.36,56+3*sin(t*2),'#ffc52a66');ctx.drawImage(sun(),w/2-38,h*.36-38,76,76);
      rect(ctx,'#231807',3,h*.68,w-6,28);ctx.restore();
    }
    return {biome,scenery,platform,canopy,shadow,relic,gate,halo};
  }
  root.JungleDepth={create};
})(window);
