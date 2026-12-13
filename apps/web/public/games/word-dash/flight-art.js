'use strict';
function flightArt(canvas) {
  const ctx = canvas.getContext('2d');
  const palette = [
    ['#0a1027','#693859','#ffc088','#ae5473'], ['#05142b','#154c62','#96fce3','#298cb3'],
    ['#100e29','#482267','#d5abff','#7753c8'], ['#1b0d25','#762536','#ffb98c','#de445e']
  ];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=Math.PI*2, sky=document.createElement('canvas');
  let width=0,height=0,time=0,angle=0,flashes=[],cached=-1;
  const stars=Array.from({length:180},(_,i)=>({
    x:((i*179+7)%997)/997, y:((i*i*31+83*i+13)%983)/983, size:.5+i%5*.29
  }));
  const observer=new ResizeObserver(()=>{
    const box=canvas.getBoundingClientRect();
    width=box.width; height=box.height;
    const ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    cached=-1;
  });
  observer.observe(canvas);

  function gradient(g,stops) {
    for(const [t,colour] of stops)g.addColorStop(t,colour);
    return g;
  }
  function disc(c,x,y,r,colour) {
    c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function glow(c,x,y,r,colour) {
    disc(c,x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),[[0,colour],[1,colour.slice(0,7)+'00']]));
  }
  function polygon(points,colour) {
    ctx.fillStyle=colour;ctx.beginPath();
    points.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));
    ctx.closePath();ctx.fill();
  }

  // Work in planet radii, painting the far arcs first so the globe hides them.
  function gasGiant(c,sector,px,py,r) {
    const [night,haze,sun,shade]=palette[sector];
    c.save();c.translate(px,py);c.rotate(-.33);c.scale(r,r);
    glow(c,0,0,1.54,sun+'66');
    function rings(start) {
      const light=gradient(c.createLinearGradient(-1.7,0,1.7,0),
        [[0,shade],[.15,'#fff6db'],[.38,sun],[.72,shade],[1,sun]]);
      for(const [size,weight,opacity] of [[1.14,.05,.33],[1.24,.105,.53],[1.35,.052,1],[1.42,.025,.84],[1.53,.095,.87],[1.61,.01,1],[1.69,.015,.56]]) {
        c.globalAlpha=opacity;c.strokeStyle=light;c.lineWidth=weight;
        c.beginPath();c.ellipse(0,0,size,size*.21,0,start,start+Math.PI);c.stroke();
      }
      c.globalAlpha=1;
    }
    rings(Math.PI);
    disc(c,0,0,1,gradient(c.createLinearGradient(0,-1,0,1),[[0,'#fff1ce'],[.34,sun],[.74,shade],[1,haze]]));
    c.save();c.clip();
    // Thin, irregular bands bow towards the viewer at the equator.
    for(let i=0;i<60;i++){
      const y=i/27-1.2;
      c.globalAlpha=.07+.27*(.5+.5*Math.cos(i*1.8));
      c.strokeStyle=[shade,sun,'#fff3d7',haze,sun][i%5];
      c.lineWidth=.013+.042*(1+Math.sin(i*5.2));
      c.beginPath();c.moveTo(-1.05,y);
      c.bezierCurveTo(-.44,y+.21+Math.sin(i*.7)*.042,.31,y+.23,1.05,y+.01);c.stroke();
    }
    for(let i=0;i<5;i++){
      c.globalAlpha=.32;c.fillStyle=i%2?haze:sun;
      c.beginPath();c.ellipse(-.3,.47,.16-i*.03,.057-i*.01,.08,0,tau);c.fill();
    }
    c.globalAlpha=1;
    disc(c,0,0,1,gradient(c.createRadialGradient(-.53,-.63,.06,-.52,-.64,1.8),
      [[0,'#fff5d23d'],[.35,sun+'00'],[.62,night+'70'],[.85,night+'f2'],[1,'#070622']]));
    c.strokeStyle=haze+'80';c.lineWidth=.045;
    c.beginPath();c.ellipse(0,.12,1.42,.31,0,0,Math.PI);c.stroke();
    c.restore();
    c.strokeStyle=gradient(c.createLinearGradient(-.8,-.7,.72,.6),[[0,'#fff8e0'],[.6,sun+'38'],[1,shade+'c0']]);
    c.lineWidth=.012;c.beginPath();c.arc(0,0,1,0,tau);c.stroke();
    rings(0);glow(c,-.985,.25,.19,sun+'aa');
    c.restore();
  }
  function backdrop(sector) {
    // Cache only this sector. Stars, targets and the ship animate independently.
    const [night,haze,sun,shade]=palette[sector];
    sky.width=canvas.width;sky.height=canvas.height;
    const c=sky.getContext('2d');
    c.scale(sky.width/width,sky.height/height);
    c.fillStyle=gradient(c.createLinearGradient(0,0,width*.38,height),
      [[0,night],[.5,'#151630'],[.84,haze],[1,'#0b1029']]);
    c.fillRect(0,0,width,height);
    c.save();c.translate(width*.46,height*.55);c.rotate(-.36);
    c.scale(width*.8,height*.47);
    for(let i=0;i<40;i++){
      glow(c,Math.sin(i*4)*.76,Math.cos(i*3.1)*.19,.13+(i%6)*.05,
        [shade+'30','#8961ec1e',sun+'13'][i%3]);
    }
    c.restore();
    for(let i=0;i<500;i++){
      const x=(i*337%997)/997,y=(i*i*7+31*i)%977/977;
      c.fillStyle=i%3?'#fffaf07a':'#bae1ff80';c.fillRect(x*width,y*height,.8,.8);
    }
    const r=Math.min(width*.197,height*.295);
    gasGiant(c,sector,width*.735,height*.39,r);
    const mx=width*.145,my=height*.61,mr=r*.22;
    glow(c,mx,my,mr*1.7,shade+'61');
    disc(c,mx,my,mr,gradient(c.createRadialGradient(mx-mr*.36,my+mr*.43,0,mx,my,mr*1.2),
      [[0,night],[.66,night],[.8,shade],[.94,sun],[1,'#fffaff']]));
    c.fillStyle=gradient(c.createLinearGradient(0,0,0,height),[[0,'#080d20ef'],[.16,'#080d2000'],[.6,'#080d2000'],[1,'#070f24fa']]);
    c.fillRect(0,0,width,height);
    cached=sector;
  }
  function ship(x,y,size,heading) {
    ctx.save();ctx.translate(x,y);ctx.rotate(heading);ctx.scale(size,size);
    const thrust=26+Math.sin(time*16)*2;
    glow(ctx,0,17,33,'#46ffe856');
    for(const side of [-1,1]) {
      ctx.save();ctx.scale(side,1);
      polygon([[10,7],[16,thrust],[20,7]],'#46d8ed');
      polygon([[12,9],[16,thrust-5],[18,10]],'#edffff');
      polygon([[10,-6],[17,-10],[21,12],[12,13]],'#183950');
      polygon([[13,9],[19,9],[19,13],[13,13]],'#8dfaea');
      polygon([[4,-16],[12,-2],[35,15],[34,19],[16,16],[5,22]],'#132036');
      polygon([[6,-13],[14,1],[35,16],[20,15],[6,11]],side<0?'#fdf3cb':'#a8cdc6');
      polygon([[6,11],[20,15],[35,16],[16,14],[6,19]],'#567f8f');
      polygon([[10,-1],[29,14],[15,11],[9,7]],side<0?'#ff9a56':'#ef684d');
      polygon([[16,6],[25,12],[17,10]],'#ffe6a5');
      polygon([[6,2],[10,7],[14,16],[7,15]],'#2b485d');
      polygon([[29,9],[35,14],[34,17],[32,16]],'#b2fbff');
      glow(ctx,34,16,5,'#98faffbd');
      ctx.restore();
    }
    polygon([[-6,13],[0,thrust+4],[6,13]],'#53dfd6');
    polygon([[-4,13],[0,thrust],[4,13]],'#fbffed');
    polygon([[0,-30],[7,-9],[10,11],[5,18],[-5,18],[-10,11],[-7,-9]],'#6994a4');
    polygon([[0,-30],[0,15],[-6,11],[-8,0]],'#fff5d2');
    polygon([[0,-30],[7,-9],[8,0],[6,10],[0,15]],'#bbd7cf');
    polygon([[0,-18],[5,-3],[4,6],[0,9],[-4,6],[-5,-3]],'#0b1c30');
    polygon([[0,-15],[4,-3],[3,4],[0,7],[-3,4],[-4,-3]],'#175471');
    polygon([[0,-15],[-1,3],[-4,-3]],'#89ffff');
    polygon([[-4,13],[4,13],[5,17],[-5,17]],'#10283e');
    ctx.fillStyle='#cbffff';ctx.fillRect(-4,16,8,2);
    ctx.restore();
  }

  // Remap the approach on short screens without changing target travel time.
  // Labels, comet centres and shots must all use the same vertical position.
  function contactY(y) {
    const entry=Math.max(.1,46/Math.max(1,height));
    return entry+(.82-entry)*(y-.1)/.72;
  }
  function comet(target) {
    const {x,y,word,core,index}=target;
    const loose=word.length===1;
    const r=Math.min(29,width*.068,height*.072);
    const tint=core?'#ffd263':loose?'#ffab62':'#b994ff';
    const edge=core?'#fff4b9':loose?'#ffe49b':'#ebe3ff';
    ctx.save();ctx.translate(width*x,height*contactY(y));
    glow(ctx,0,0,r*2.15,tint+'73');
    if(loose) {
      ctx.rotate(time*.55);
      for(let i=0;i<4;i++){
        ctx.rotate(Math.PI/2);
        polygon([[-r*.62,-r*.95],[0,-r*1.52],[r*.62,-r*.95],[0,-r*1.14]],tint);
      }
    } else {
      const tail=gradient(ctx.createLinearGradient(0,-3.25*r,0,0),[[0,tint+'00'],[.76,tint+'88'],[1,edge]]);
      for(let i=-1;i<=1;i++){
        const u=r*i*.58;
        polygon([[u-r*.54,0],[u+Math.sin(time*3+i)*r*.21,-r*(i?2.35:3.36)],[u+r*.54,0]],tail);
      }
      ctx.save();ctx.rotate(Math.sin(time*1.2+x*6)*.2);
      for(let i=0;i<9;i++){
        const a=tau*i/9,b=tau*(i+1)/9;
        polygon([[0,0],[Math.cos(a)*r*1.37,Math.sin(a)*r*1.15],
          [Math.cos(b)*r*1.37,Math.sin(b)*r*1.15]],[tint,core?'#c8792d':'#7965cc',edge][i%3]);
      }
      ctx.restore();
    }
    if(core||index){
      ctx.lineWidth=2;ctx.strokeStyle=core?'#ffdc74':'#72ffde';
      for(let i=0;i<4;i++){
        const a=time*.6+i*Math.PI/2;
        ctx.beginPath();ctx.arc(0,0,r*1.52,a,a+1.08);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function fire(x,y,burst) {
    y=contactY(y);
    angle=Math.atan2((x-.5)*width,(.912-y)*height);
    flashes.push({x,y,burst,angle,age:0});
  }
  function draw(dt,sector,intro,contacts) {
    if(!width||!height)return;
    if(!reduce.matches)time+=dt;
    if(cached!==sector)backdrop(sector);
    ctx.drawImage(sky,0,0,width,height);
    const radius=Math.min(width*.197,height*.295);
    for(const star of stars) {
      const x=star.x*width,y=(star.y*height+time*star.size*3)%height;
      if((x-width*.735)**2+(y-height*.39)**2 < radius**2 ||
        (x-width*.145)**2+(y-height*.61)**2 < (radius*.22)**2)continue;
      ctx.globalAlpha=.61+.25*Math.sin(star.x*230+time);
      ctx.fillStyle='#fff6e7';ctx.fillRect(x,y,star.size,star.size);
      if(star.size>1.6){ctx.fillRect(x-2,y+.5,6,.7);ctx.fillRect(x+.5,y-2,.7,6);}
    }
    ctx.globalAlpha=1;
    for(const target of contacts)comet(target);
    const cx=width*(intro?.75:.5),cy=height*(intro?.76:.912);
    const size=intro?Math.min(width/238,height/168):Math.min(width/290,height/475,1.46);
    if(!intro) {
      // Remember each point of origin even if the next key changes lanes.
      for(const f of flashes){
        f.age+=dt;
        const x=f.x*width,y=f.y*height;
        ctx.globalAlpha=Math.max(0,1-f.age/.32);
        if(f.age<.13){
          ctx.beginPath();ctx.moveTo(cx+Math.sin(f.angle)*size*26,cy-Math.cos(f.angle)*size*26);ctx.lineTo(x,y);
          if(!reduce.matches){ctx.strokeStyle='#55ffe857';ctx.lineWidth=6;ctx.stroke();}
          ctx.strokeStyle='#c6fff8';ctx.lineWidth=1.7;ctx.stroke();
        }
        if(f.burst&&!reduce.matches){
          glow(ctx,x,y,45,'#ffefa4ba');ctx.strokeStyle='#ffeaa1';ctx.lineWidth=2;
          for(let i=0;i<10;i++){
            const a=i*tau/10,dist=8+f.age*100;
            ctx.beginPath();ctx.moveTo(x+Math.cos(a)*dist,y+Math.sin(a)*dist);
            ctx.lineTo(x+Math.cos(a)*(dist+6),y+Math.sin(a)*(dist+6));ctx.stroke();
          }
        }
      }
      flashes=flashes.filter(f=>f.age<.32);
    }
    ctx.globalAlpha=1;
    ship(cx,cy,size,intro?-.47:angle);
    if(!reduce.matches && !flashes.some(f=>f.age<.13))angle*=Math.exp(-dt*5);
  }
  return {draw,fire,contactY};
}
