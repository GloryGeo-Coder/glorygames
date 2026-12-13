// Perspective scenery for City Quest. Movement stays on the z=0 plane.
// Project scenery behind it towards a shared horizon. The two landing
// corners always stay at the exact collision coordinates, even on lifts.
(function (root) {
  'use strict';
  const materials = {
    roof:   ['#582e43','#2b1934','#ed9461','#ffe2a1'],
    street: ['#3f465d','#141931','#a6a5bf','#ffe89f'],
    taxi:   ['#553438','#201c34','#f3882b','#ffea82'],
    market: ['#743247','#2f1d42','#ee6652','#ffdc88'],
    bridge: ['#364961','#191834','#65acbe','#ffdea0'],
    rail:   ['#544155','#201c32','#b87049','#ffc885'],
    cave:   ['#423457','#160e28','#9564b0','#e4caff'],
    vault:  ['#264062','#0c142d','#477bb2','#98f5ff']
  };
  function create(ctx) {
    const rect = (color,x,y,w,h) => {ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    function path(color,pts,thickness=0) {
      ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
      if(thickness){ctx.strokeStyle=color;ctx.lineWidth=thickness;ctx.stroke();}
      else{ctx.closePath();ctx.fillStyle=color;ctx.fill();}
    }
    function disc(color,x,y,rx,ry=rx) {
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
    function glow(x,y,r,color) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
      rect(g,x-r,y-r,r*2,r*2);
    }
    function fade(y,h,a,b){
      const g=ctx.createLinearGradient(0,y,0,y+h);
      g.addColorStop(0,a);g.addColorStop(1,b);return g;
    }
    function title(str,x,y,size,color) {
      ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(str,x,y);
    }
    function crest(x,y,r,t,open) {
      const ink=open?'#74ffdf':'#ff78dd';
      glow(x,y,2*r,open?'#17e7c176':'#fd21cf86');
      for(let i=0;i<3;i++){
        const a=t*(i%2?-1:1)+Math.PI*2*i/3;
        ctx.beginPath();ctx.arc(x,y,r,a,a+1.76);ctx.strokeStyle=ink;ctx.lineWidth=r*.09;ctx.stroke();
      }
      const s=r*(.54+.04*Math.cos(t*3));
      path(ink,[x,y-s,x+s*.76,y,x,y+s,x-s*.76,y]);
      path('#fff7f4',[x,y-s,x+s*.76,y,x,y+2,x-s*.76,y]);
    }
    function minibus(x,y){
      ctx.save();ctx.translate(x,y);
      for(const a of [18,91,118]){disc('#1b132d',a,0,11,13);disc('#a06869',a,0,5,7);}
      path('#9a432a',[0,-44,42,-65,89,-65,71,-33,69,-2,0,0]);
      path(fade(-62,61,'#ffc658','#d5651c'),[44,-62,114,-62,133,-33,132,-1,63,0,58,-36]);
      path('#ffd072',[0,-45,43,-66,112,-66,65,-53,45,-53]);
      path('#302039',[53,-53,113,-53,126,-34,62,-34]);
      path('#745174',[68,-51,99,-51,84,-34,74,-34]);
      for(let j=0;j<3;j++)path('#372241',[4+j*15,-42-j*3,16+j*15,-45-j*3,19+j*15,-30-j*2,5+j*15,-28-j*2]);
      rect('#fcc058',2,-21,58,4);rect('#c04736',2,-17,58,4);
      rect('#24172b',78,-21,37,16);
      for(let i=0;i<4;i++)rect('#7c545b',78,-20+i*4,37,1);
      rect('#543442',62,-5,71,6);rect('#ffd389',64,-5,65,1);
      rect('#f2d4a2',88,-5,18,5);rect('#332033',58,-40,7,8);
      rect('#2e1933',49,-34,2,28);rect('#ffd389',52,-34,1,28);
      title('CITY',91,-43,9,'#ffafd6');
      for(const a of [70,124]){rect('#fff6a0',a-5,-21,10,7);glow(a,-18,21,'#ffb736c0');}
      rect('#361531',65,-72,44,12);title('TAXI',87,-63,9,'#ffd459');
      ctx.restore();
    }
    function skyline(cam,cy,w,h,theme,t,still) {
      const underground=theme==='vault'||theme==='cave';
      const scroll=still?0:cam;
      const ground=580-cy;
      const anchor=h*.68+(ground-h*.68)*.32;
      ctx.save();
      rect(fade(0,h,'#56238f28','#fd713922'),0,0,w,h);
      // Keep the old illustrated street behind the foreground, especially at gaps.
      rect(fade(ground-185,205,'#33205800','#281635fa'),0,ground-185,w,h-ground+185);
      if(!underground){
        // Distant relay tower and its rotating crest.
        for(let x=w*.75-(scroll*.105)%(w+620);x<w+160;x+=w+620){
          if(x< -160)continue;
          const y=anchor-188;
          ctx.save();ctx.translate(x,y);ctx.globalAlpha=.84;
          for(const side of [-1,1]){
            const s=side*65;
            rect(fade(-4,180,'#864164','#39193f'),s-10,-4,20,209);
            rect('#4a264a',s-10,-4,7,205);
            path('#452548',[s-16,-2,s,-34,s+16,-2]);
            path('#f49369',[s+5,-2,s,-34,s+16,-2]);
            for(let h=8;h<120;h+=30){
              rect('#391c40',s-12,h,24,4);
              rect('#feb69a',s+6,h+8,2,8);
            }
            rect('#ffad7c',s-16,0,32,4);
            glow(s,-38,18,'#ff579bec');disc('#ffda90',s,-38,3);
          }
          rect(fade(-9,187,'#71345c','#341937'),-49,-9,98,230);
          for(let j=0;j<4;j++)rect('#824169',-54+j*3,-13-j*7,108-j*6,6);
          for(let j=-2;j<=2;j++){
            rect('#321438',j*17-5,38,10,96);
            for(let i=0;i<6;i++)rect('#d75b89',j*17-2,42+i*12,4,7);
          }
          for(const side of [-1,1]){
            path('#442540',[side*51,-12,side*46,-84,side*19,-61,side*17,-37]);
            path('#db7791',[side*45,-42,side*45,-76,side*27,-59]);
          }
          disc('#381639',0,-19,52);
          disc('#955476',0,-21,48);
          for(let j=0;j<16;j++) {
            const a=j*Math.PI/8;
            disc('#ffbc79',44*Math.cos(a),-21+44*Math.sin(a),1.6);
          }
          disc('#371345',0,-21,40);crest(0,-21,34,t*.32,false);
          ctx.restore();
        }
      }
      // Middle distance is tied to camera travel. The street stays below the actor plane.
      const span=640,offset=scroll*.43;
      for(let n=Math.floor(offset/span);n*span-offset<w;n++){
        const x=n*span-offset, y=ground-13;
        ctx.save();ctx.translate(x,y);ctx.globalAlpha=.9;
        rect('#281837',0,-5,span,h-y+8);
        rect('#955050',0,-8,span,4);
        for(let j=0;j<8;j++){
          const a=j*80,b=16+(n*7+j*3)%5*9;
          rect('#493055',a,b,73,h-y);
          for(let m=0;m<3;m++)rect(m===j%3?'#ee8f53':'#241b3b',a+8+m*21,b+10,11,17);
        }
        if(underground){
          for(let j=0;j<7;j++){
            const u=j*94;
            path('#241634',[u,-7,u+25,-75-j%3*28,u+58,-34,u+94,-63,u+94,0,u,0]);
            const ink=theme==='cave'?'#d77cff':'#58eaff';
            glow(u+43,-53,51,ink+'55');
            path(ink,[u+30,-34,u+43,-86,u+51,-51,u+44,-30]);
            path('#8326ac',[u+43,-86,u+51,-51,u+44,-30,u+42,-49]);
          }
        }else if(theme==='bridge'||theme==='rail'){
          for(let j=0;j<8;j++){
            const u=j*80;
            path('#292340',[u,-8,u+40,-68,u+80,-8],6);
            rect('#4e3953',u,-70,81,9);
            rect('#eea164',u,-70,81,2);
            glow(u+40,-73,18,'#ffc270a5');disc('#ffeab0',u+40,-73,2.4);
          }
        }else{
          for(let j=0;j<=2;j++){
            const u=j*320;
            rect('#43203d',u,-152,5,145);
            rect('#95516b',u+4,-152,2,145);
            if(j===2)break;
            const cable=[];
            for(let i=0;i<=16;i++){
              const f=i/16,py=-141+148*f*(1-f);
              cable.push(u+f*320,py);
            }
            path('#382041',cable,2);
            for(let i=1;i<16;i+=2){
              const bx=cable[i*2],by=cable[i*2+1]+4;
              const light=i%4===1?'#ffb426':'#ff5284';
              glow(bx,by,14,light+'99');disc('#fff3b4',bx,by,2.1,3);
            }
          }
          if(n%2===0||theme==='taxi'){
            rect('#351e37',50,-138,5,130);
            rect('#ffad50',5,-132,101,28);rect('#472442',7,-130,97,24);
            title('TAXI RANK',55,-113,15,'#ffd567');minibus(14,-21);
          }
          for(let j=0;j<2;j++){
            const sx=365+j*133,sy=-87+j*12;
            rect('#472044',sx,sy,117,-sy-8);
            path('#2a1336',[sx+117,sy,sx+132,sy+10,sx+132,-8,sx+117,-8]);
            rect('#211a37',sx+9,sy+10,101,50);
            rect(fade(sy+45,32,'#a94726','#401729'),sx+6,sy+45,106,24);
            rect('#ffb462',sx+3,sy+45,111,3);
            for(let k=0;k<8;k++){
              const a=sx+15+12*k;
              const fruit=['#fc963f','#ec485e','#92b868'][k%3];
              for(let j=0;j<3;j++)disc(fruit,a-2+j*4,sy+42,3.5);
              disc(fruit,a+2,sy+37,3.5);
              const u=sx+k*15;
              path(fade(sy-6,18,k%2?'#a42849':'#d7713b',k%2?'#ff5765':'#ffc769'),[u,sy-6,u+15,sy-6,u+11,sy+12,u-4,sy+12]);
              disc(k%2?'#99153a':'#e98d55',u+3,sy+12,7.6,5);
            }
            for(const u of [sx+4,sx+110]){
              rect('#b9734e',u,sy+15,3,-sy-23);
              glow(u,sy+22,22,'#ffb52faa');disc('#fff9a4',u,sy+21,3);
            }
            rect('#ffa054',sx-4,sy+12,122,3);
          }
        }
        ctx.restore();
      }
      rect(fade(ground-145,176,'#2b164400','#28173caa'),0,ground-145,w,h-ground+145);
      ctx.restore();
    }
    function platform(p,x,height,focus,cy){
      const y=p.y,w=p.w,thin=p.move||p.ledge;
      const [wall,dark,trim,light]=materials[p.theme]||materials.roof;
      const rim=p.move?'#94fffa':light;
      const depth=thin?10:32;
      // A foreshortened back edge. Clamp its horizontal ends so no part of
      // the cap can appear to bridge an unwalkable gap.
      const vanishing=Math.max(x+w*.12,Math.min(x+w*.88,focus));
      const ratio=depth/(depth+540);
      const back=a=>a+(vanishing-a)*ratio;
      const far=y-Math.max(depth*.48,Math.min(depth,(y-cy+4)*ratio));
      const end=x+w;
      ctx.save();
      if(!thin){
        // Recessed side wall on the side facing the camera. Never extend a
        // bright walkable edge or a shadow into the next landing.
        const side=x>focus?x:end<focus?end:null;
        if(side!==null){
          const inner=side+Math.max(-19,Math.min(19,(focus-side)*ratio));
          path('#1a1029',[side,y+1,inner,y+11,inner,y+height,side,y+height]);
          for(let j=32;j<height;j+=20)path('#472338',[side,y+j,inner,y+j+8],1);
        }
      }
      rect(fade(y,Math.min(185,height),wall,dark),x,y,w,height);
      if(!thin){
        ctx.save();
        ctx.beginPath();ctx.rect(x,y,w,height);ctx.clip();
        const rows=Math.ceil(Math.min(height,430)/17);
        for(let j=1;j<rows;j++){
          for(let i=-(j%2);i<w/46;i++){
            const u=x+i*46+(j%2)*23;
            rect((i+j)%3?'#100b222b':'#ffbd9217',u+1,y+j*17+1,44,15);
          }
        }
        for(let i=0;i<w-80;i+=114){
          const u=x+i+22,v=y+43,lit=(Math.floor(p.x/20)+i/114)%3!==1;
          rect('#180f29',u-5,v-7,63,70);
          rect('#8e5262',u-5,v-7,63,3);
          rect(lit?fade(v,54,'#ffe59d','#ed6938'):'#322749',u,v,53,54);
          if(lit)glow(u+26,v+21,67,'#ff793453');
          for(let a=1;a<3;a++)rect('#31172c',u+a*18-2,v,3,55);
          rect('#32182b',u,v+20,53,4);
          rect('#ad6361',u-7,v+55,67,4);
          rect('#120e24',u-7,v+59,67,6);
        }
        rect('#140e2680',x,y+16,w,10);
        if(w>120){
          rect('#231631',end-19,y+16,10,height);
          rect('#88516a',end-18,y+16,3,height);
          for(let j=0;j<height;j+=78)rect('#49304c',end-21,y+32+j,14,5);
        }
        ctx.restore();
      }
      const face=thin?Math.min(10,height*.45):16;
      rect(fade(y,face,trim,wall),x,y,w,face);
      const slabs=Math.max(1,Math.ceil(w/50));
      for(let i=0;i<slabs;i++){
        const a=x+w*i/slabs,b=x+w*(i+1)/slabs;
        const stone=fade(far,y-far,p.move?'#157090':trim,p.move?'#69e5ec':light);
        path(stone,[a,y,back(a),far,back(b),far,b,y]);
        if(!p.move&&i%3)path('#69294730',[a,y,back(a),far,back(b),far,b,y]);
        if(!thin&&i%4===2)path('#64254066',[a+4,y,a+14,y-6,a+11,y-9,a+19,y-12],1);
        path('#31182e77',[back(a),far,a,y,a,y+face],1.5);
        path('#fff3be66',[a+2,y,back(a)+2,far],1.5);
      }
      if(thin){
        rect('#1c1634',x,y+face,w,height-face);
        for(let a=x+6;a<end-13;a+=19)path(p.move?'#21baca':trim,[a,y+height-2,a+6,y+face+2,a+13,y+face+2,a+7,y+height-2]);
      }
      rect(rim,x,y,w,3);
      for(const a of [x,end-5])rect(rim,a,y,5,face);
      ctx.restore();
    }
    function beacon(x,y,on,t) {
      const color=on?'#74ffdf':'#ffcb50';
      rect('#19192f',x-6,y-8,23,8);rect('#341638',x,y-61,6,55);rect(color,x+2,y-60,2,53);
      path(color,[x+5,y-59,x+39,y-57+3*Math.sin(t*4),x+31,y-46,x+39,y-36,x+5,y-38]);
      path('#3b2344',[x+11,y-48,x+16,y-43,x+27,y-53],3);
      glow(x+2,y-62,21,color+'b0');disc('#fff7dd',x+2,y-62,4);
    }
    function gate(x,y,w,h,ready,t){
      const color=ready?'#74ffdf':'#ff76da';
      ctx.save();ctx.translate(x+w/2,y+h);
      const r=w/2;
      rect('#291438',-r,-h,w,h);disc('#331449',0,-h,r+8);
      rect(fade(-h,h,ready?'#16dbac':'#9f3989','#39214a'),-r,-h,w,h);
      for(let j=0;j<6;j++)rect('#220f304d',-r,-h+12+j*h/7,w,4);
      for(const u of [-r-8,r-7]){
        rect('#352341',u,-h-9,15,h+9);rect(color,u+3,-h,3,h);
        rect('#ffa351',u-3,-h-9,21,7);rect('#ae626a',u-3,-14,21,14);
      }
      crest(0,-h,r*.88,t,ready);
      rect('#150e29',-r,-h*.62,w,25);
      title(ready?'EXIT':'LOCKED',0,-h*.62+17,ready?16:12,color);
      ctx.restore();
    }
    function cast(x,y,dir,t) {
      ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
      glow(0,0,41,'#fa35ffd1');
      path('#ea47ffad',[-55,4,-17,-7,15,0,-10,6]);
      path('#ffb4fa',[-39,-10,-12,-9,11,0,-16,-6]);
      disc('#fff1ff',0,0,12,6);
      ctx.strokeStyle='#ff92f7';ctx.lineWidth=2;ctx.beginPath();
      ctx.ellipse(-6,0,8,13,.36,t*12,t*12+4.9);ctx.stroke();
      ctx.restore();
    }
    function shadow(x,y,rx){
      disc('#140c2588',x,y,rx,5);disc('#140c2590',x,y,rx*.63,3);
    }
    return {skyline,platform,beacon,gate,cast,shadow,glow};
  }
  root.CityDepth={create};
})(globalThis);
