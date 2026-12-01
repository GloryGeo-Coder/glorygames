/* Original mid-distance scenery, painted once. Both renderers use the same
   silhouettes, choreography and flight clock. Coordinates in each tile are 128 x 128. */
(() => {
  'use strict';
  const names = ['aurora','satellite','debris','comet','lens','carrier','prominence','ion'];
  const routes = [
    ['aurora','satellite'], ['comet','debris'], ['lens','ion'], ['prominence','satellite'],
    ['aurora','comet'], ['ion','satellite'], ['lens','aurora'], ['debris','carrier'],
    ['prominence','debris'], ['ion','lens'], ['comet','carrier'], ['prominence','lens'],
    ['debris','satellite'], ['aurora','ion'], ['lens','satellite'], ['aurora','carrier'],
    ['comet','lens'], ['ion','prominence'],
  ];
  const size = {aurora:.76,satellite:.27,debris:.35,comet:.43,lens:.46,carrier:.37,prominence:.58,ion:.65};
  const tau=Math.PI*2;
  function paintSheet() {
    const sheet=document.createElement('canvas');
    sheet.width=1024;sheet.height=512;
    const c=sheet.getContext('2d');
    function path(points,fill,outline) {
      c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
      c.closePath();c.fillStyle=fill;c.fill();
      if(outline){c.strokeStyle=outline;c.lineWidth=.8;c.stroke();}
    }
    function line(points,color,width) {
      c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function bloom(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function curtains(violet) {
      // Closely spaced rays make a folded, translucent sheet. Taper both ends.
      for(let i=0;i<208;i++){
        const u=i/207,x=5+118*u, wave=Math.sin(u*10+.6*Math.sin(16*u));
        const y=64+12*wave-14*u,envelope=Math.pow(Math.sin(Math.PI*u),.72);
        const ray=(15+16*(.5+.5*Math.sin(u*15)) + 7*Math.sin(u*89))*envelope;
        const color=violet?'177,134,255':'93,246,204';
        const g=c.createLinearGradient(x,y-ray,x,y+2);
        g.addColorStop(0,'rgba('+color+',0)');g.addColorStop(.85,'rgba('+color+','+(.26*envelope)+')');
        g.addColorStop(1,'rgba('+color+','+(.76*envelope)+')');
        line([[x+ray*.17,y-ray],[x,y]],g,.88);
      }
    }
    function satellite(){
      c.translate(64,64);c.rotate(-.27);
      line([[-51,0],[51,0]],'#d5ab79',2.4);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path([[13,-13],[52,-17],[55,10],[16,14]],'#152744','#ddc299');
        for(let j=0;j<4;j++)for(let k=0;k<3;k++){
          const x=15+j*9.4+k*.72,y=-11-j*.9+k*8;
          path([[x,y],[x+8.3,y-.8],[x+9,y+5.8],[x+.7,y+6.6]],['#416088','#2a456b','#587aa1'][(j+k)%3]);
        }
        c.restore();
      }
      path([[-11,-7],[-1,-15],[11,-9],[12,10],[1,16],[-10,9]],'#8d7969','#f5d7aa');
      path([[-1,-15],[11,-9],[12,10],[1,16]],'#423f47');
      path([[-14,-13],[-4,-24],[6,-23],[2,-16],[-8,-10]],'#c9d6da','#f6e9ca');
      line([[-4,-19],[-9,-29]],'#dbbb86',1.2);bloom(3,11,5,'#7ce6ff');
    }
    function rubble(x,y,r,angle){
      // Bake an irregular lit surface, recessed crater bowls and raised rims into
      // the atlas once. The flying debris needs no per-frame lighting or geometry.
      const rock=document.createElement('canvas'),n=96;
      rock.width=n;rock.height=n;
      const brush=rock.getContext('2d'),pixels=brush.createImageData(n,n);
      const pits=[[-.27,-.24,.20],[.32,.12,.15],[-.07,.49,.10],[.44,-.34,.075],[-.52,.20,.1]];
      for(let py=0;py<n;py++)for(let px=0;px<n;px++){
        const u=(px+.5-n/2)/(n*.45),v=(py+.5-n/2)/(n*.40);
        const theta=Math.atan2(v,u),edge=.94+.045*Math.sin(theta*3+angle)+.037*Math.cos(theta*5-.9)+.026*Math.sin(theta*9);
        const radius=Math.hypot(u,v)/edge;
        if(radius>=1)continue;
        const z=Math.sqrt(1-radius*radius);
        let nx=u,ny=v,shade=1;
        for(const [cx,cy,size] of pits){
          const dx=(u-cx)/size,dy=(v-cy)/size,d=Math.hypot(dx,dy);
          if(d>=1.2)continue;
          if(d<1){nx-=dx*.86;ny-=dy*.86;shade*=.70+.30*d;}
          else shade+=.25*(1-(d-1)*5);
        }
        const grain=Math.sin(px*17.17+py*73.29+angle)*13758.31;
        const strata=Math.sin(13*u+4*Math.sin(5*v)+2*z)+.55*Math.sin(18*v-4*u);
        nx+=.11*strata;ny+=.08*Math.cos(16*u+6*v);
        const day=Math.max(0,(-nx*.58-ny*.65+z*.46)/Math.max(.4,Math.hypot(nx,ny,z)));
        const grit=grain-Math.floor(grain)-.5;
        const brightness=(.32+.78*day)*shade+.055*strata+.13*grit;
        const i=(py*n+px)*4;
        pixels.data[i]=36+157*brightness;pixels.data[i+1]=33+117*brightness;
        pixels.data[i+2]=39+91*brightness;
        pixels.data[i+3]=255*Math.min(1,(1-radius)*n*.48);
      }
      brush.putImageData(pixels,0,0);
      c.save();c.translate(x,y);c.rotate(angle);c.drawImage(rock,-r,-r,2*r,2*r);c.restore();
    }
    function comet(){
      for(let i=0;i<22;i++){
        const s=(i-10.5)/10.5,reach=75-19*Math.abs(s);
        const g=c.createLinearGradient(28,72,28+reach,54);
        g.addColorStop(0,'rgba(179,244,255,.72)');g.addColorStop(.3,'rgba(92,191,255,.25)');g.addColorStop(1,'rgba(88,138,255,0)');
        c.beginPath();c.moveTo(28,72+s*1.5);c.quadraticCurveTo(53,67+s*3,28+reach,48+s*14);
        c.strokeStyle=g;c.lineWidth=1.45;c.stroke();
      }
      bloom(28,72,11,'#a6ecff');bloom(28,72,3,'white');
    }
    function lens(){
      c.save();c.translate(64,64);c.rotate(-.3);c.scale(1,.42);
      for(let i=0;i<13;i++){
        c.beginPath();c.ellipse(0,0,41+i*.65,29+i*.95,0,-2.98+i*.04,2.8-i*.08);
        c.strokeStyle=i===4?'rgba(245,216,255,.91)':'rgba(177,138,251,.30)';c.lineWidth=i===4?1.5:.85;c.stroke();
      }
      c.restore();
    }
    function carrier(){
      path([[6,69],[26,64],[42,58],[59,55],[66,48],[82,47],[86,54],[118,61],[106,70],[68,80],[34,77]],'#232b43','#b3abd1');
      path([[8,69],[61,58],[114,61],[65,69]],'#65738d');
      path([[60,57],[66,49],[80,48],[84,54]],'#818aa2');
      for(let i=0;i<7;i++)line([[44+i*7,72-i*.48],[47+i*7,71.8-i*.48]],'#e4bf88',1);
      for(let i=0;i<3;i++)bloom(22+i*5,72+i,4,'#90cfff');
      for(const [x,y] of [[30,37],[96,88]])path([[x-9,y+3],[x+6,y-3],[x+11,y],[x+2,y+4]],'#485672','#aea4ba');
    }
    function flare(){
      for(let i=0;i<24;i++){
        const u=i/23;c.beginPath();c.moveTo(9+u*8,89-u*3);
        c.bezierCurveTo(17+u*19,8+u*28,76+u*28,12-u*6,108+u*6,71+u*4);
        c.strokeStyle=i%5===0?'rgba(255,211,128,.70)':'rgba(255,136,70,.28)';c.lineWidth=i%5===0?1.1:.7;c.stroke();
      }
      bloom(17,86,11,'#ffbe75');
    }
    const painters=[()=>curtains(false),satellite,()=>{
      rubble(43,72,16,-.32);rubble(76,49,10,.42);rubble(86,79,5,-.8);rubble(33,41,3,.75);
    },comet,lens,carrier,flare,()=>curtains(true)];
    painters.forEach((paint,i)=>{
      c.save();c.translate((i%4)*256,Math.floor(i/4)*256);c.scale(2,2);
      paint();c.restore();
    });
    return sheet;
  }
  // Stable variation per sector. Near and far silhouettes have different speeds
  // and bearings. Keep their centres to either side of the central aiming lane.
  function pose(index,layer,t) {
    const type=routes[index][layer],seed=(index+1)*1.37+layer*2.7;
    const phase=t*(layer ? .21 : .11)+seed,side=(index%2===0)===(layer===0)?-1:1;
    const x=.5+side*(.28+.12*Math.sin(phase));
    const y=(layer ? .42 : .23)+.085*Math.cos(phase*.84+seed);
    const angle=type==='debris'?seed+t*.15 : .13*Math.sin(phase)+.09*Math.sin(seed);
    const luminous=['aurora','ion','prominence','lens'].includes(type);
    return {x,y,angle,size:size[type]*(layer?1:.91),tile:names.indexOf(type),
      alpha:luminous ? .59+.13*Math.sin(phase*1.7) : .88};
  }
  window.StarfallScenery=Object.freeze({paintSheet,pose});
})();
