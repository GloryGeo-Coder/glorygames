// Project the far debris belt, rift and deck backs separately from the collision plane.
// Each chapter retains its own painted backdrop, enemies and playable surface.
(function(root){
  'use strict';
  const art=root.SpacePilotArt, base=art.draw, tau=2*Math.PI;
  function path(c,points,fill){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=fill;c.fill();
  }
  function line(c,x,y,X,Y,color,size=1){
    c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function portal(c,x,y,r,t,hue){
    c.save();c.translate(x,y);c.rotate(-.34);c.scale(r*.83,r);
    const tint='hsl('+hue+' 100% 68%)';
    c.globalCompositeOperation='screen';
    glow(c,0,0,2.4,'hsla('+hue+' 95% 49% / .65)');
    c.globalCompositeOperation='source-over';
    const pool=c.createRadialGradient(0,0,0,0,0,1);
    pool.addColorStop(0,'#0a032e');pool.addColorStop(.43,'#381372');pool.addColorStop(.78,tint);pool.addColorStop(.83,'#fff');pool.addColorStop(1,'#46099500');
    c.fillStyle=pool;c.beginPath();c.arc(0,0,1,0,tau);c.fill();
    // Broken metal flanges orbit the axis of the gate, each at a different depth.
    for(let i=0;i<3;i++){
      c.save();c.rotate(t*[.33,-.16,.09][i]);
      for(let j=0;j<12;j++){
        c.rotate(tau/12);
        const z=Math.cos(j*2.61799+i+t*.62)*.08;
        const size=(.96+i*.2+(j%3)*.035)/(1-z);
        path(c,[[size,-.18],[size+.1,-.21],[size+.12,.18],[size,.13]],j%2?'#746485':'#302046');
        path(c,[[size,-.18],[size,.13],[size-.055,.17],[size-.055,-.13]],'#120831');
        line(c,size,-.18,size,.13,j%3?tint:'#ffebff',.026);
        line(c,size+.09,-.18,size+.1,.08,'#706395',.018);
      }
      c.restore();
    }
    for(let i=0;i<7;i++){
      c.rotate(.89);
      const radius=.15+(((i*.138+t*.16)%.65+.65)%.65);
      c.strokeStyle=i%2?tint:'#ffcaffac';c.lineWidth=.017;
      c.beginPath();c.arc(0,0,radius,t,t+1.7);c.stroke();
      c.beginPath();c.moveTo(.75,0);
      c.lineTo(.86,.04);c.lineTo(1.05,-.02);c.lineTo(1.18,.04);
      c.lineTo(1.6+Math.sin(t*3+i)*.14,-.05);
      c.strokeStyle='#ffd5f2ae';c.lineWidth=.008;c.stroke();
    }
    c.restore();
  }
  function space(a,t){
    const {ctx:c,view:v,state:s,images}=a,w=s.world;
    if(!w)return;
    const quiet=a.settings.reducedMotion,cam=quiet?0:s.cameraX;
    const x=v.width*.76-cam*.043,y=v.height*.32+(quiet?0:(640-s.cameraY-v.height*.65)*.09);
    const radius=Math.min(v.width*.147,v.height*.155);
    c.save();
    if(w.spec.kind==='link'||w.spec.kind==='anchor'){
      c.globalCompositeOperation='screen';
      glow(c,v.width*.09,v.height*.2,v.width*.55,'#0951ce94');
      glow(c,x,y,radius*3.8,'#ad006db0');
      c.globalCompositeOperation='source-over';
      portal(c,x,y,radius,t,310);
    }
    // Receding orbits. Faster near rocks stay in the bottom margin, off the jump line.
    if(images.chapterDevices?.naturalWidth){
      for(let i=0;i<22;i++){
        const near=i>=18, layer=near?1.18:.08+.075*(i%4);
        const span=v.width+220;
        const px=((i*.618034*span-cam*layer-t*(2+i%4))%span+span)%span-110;
        const py=near?v.height+15+i%3*12:v.height*(.05+(.5+.5*Math.sin(i*37.84+i*i))*.39)+Math.sin(t*.28+i)*6;
        const r=near?Math.min(53,v.height*.1):6+layer*54;
        c.save();c.translate(px,py);c.rotate(i+t*(.04+i%4*.025));c.globalAlpha=near?.84:.29;
        c.drawImage(images.chapterDevices,i%2*512,0,512,512,-r,-r,2*r,2*r);c.restore();
      }
    }
    c.restore();
  }
  function deck(a,p,t){
    const {ctx:c,state:s,view:v}=a;
    const x=p.x-s.cameraX,y=p.y-s.cameraY,width=p.w;
    if(x>v.width+30||x+width< -30||y< -80||y>v.height+35)return;
    const move=p.type==='moving',light=move?'#ffba37':'#32dcff';
    const dx=Math.max(-22,Math.min(22,(v.width/2-x-width/2)*.054)),depth=move?10:15;
    const top=c.createLinearGradient(0,y-depth,0,y+8);
    top.addColorStop(0,'#b5d6f1');top.addColorStop(.34,'#466898');top.addColorStop(.87,'#182548');top.addColorStop(1,'#080e25');
    const left=x+dx+5,right=x+width+dx-5;
    c.save();
    path(c,[[x,y],[left,y-depth],[right,y-depth],[x+width,y]],top);
    line(c,left,y-depth,right,y-depth,light,1.6);
    for(let i=1;i<width/35;i++){
      const px=x+35*i;
      line(c,px,y,px+dx,y-depth,'#112244',1.8);
    }
    const n=Math.max(1,Math.floor(width/66));
    for(let i=0;i<n;i++){
      const px=x+width*(i+.5)/n;
      path(c,[[px-20,y+4],[px+20,y+4],[px+15,y+21],[px-15,y+21]],'#091126');
      line(c,px-14,y+9,px+14,y+9,i%3?light:'#ff852f',3);
      line(c,px-10,y+14,px+10,y+14,'#687ea4',2);
      if(!a.settings.reducedMotion)line(c,px-15+(t*22)%25,y+9,px-10+(t*22)%25,y+9,'white',2);
    }
    line(c,x,y,x+width,y,'#e1fcff',2.5);
    if(move){
      const mid=x+width/2;
      line(c,mid-16,y-7,mid+16,y-7,light,3);
      for(const d of [-1,1])path(c,[[mid+20*d,y-7],[mid+12*d,y-13],[mid+12*d,y-1]],light);
    }
    for(const end of [x+6,x+width-6]){
      line(c,end,y+2,end,y+17,'#0b0a23',9);line(c,end,y+3,end,y+12,'#ff9944',4);
    }
    c.restore();
  }
  function pilot(a,t){
    const {ctx:c,player:p,state:s,settings}=a;
    const x=p.x-s.cameraX,y=p.y-s.cameraY;
    c.save();
    const floor=s.world.platforms.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&b.y>=p.y+27&&b.y-p.y<155);
    if(floor){
      c.fillStyle='#02041ba8';c.beginPath();c.ellipse(x,floor.y-s.cameraY-2,Math.max(6,24-(floor.y-p.y)*.1),4,0,0,tau);c.fill();
    }
    if(!p.onGround||p.dashCd>1.02){
      c.translate(x-p.dir*13,y-8);c.scale(p.dir,1);
      const boost=p.dashCd>1.02,length=(boost?65:p.vy<0?33:14)+Math.sin(t*30)*4;
      const slope=boost?.14:.84;
      glow(c,-9,9,23,'#00cfffcd');
      for(const off of [-6,3]){
        path(c,[[off,-3],[off+7,4],[off-length,length*slope]],'#00adffd9');
        path(c,[[off,-2],[off+4,2],[off-length*.69,length*slope*.72]],'#d2ffff');
      }
    }
    c.restore();
  }
  function guide(a,t){
    const {ctx:c,state:s,player:p,view:v}=a,w=s.world;
    if(!w.objectives||s.status==='menu')return;
    const nearest=list=>list.reduce((best,n)=>!best||Math.abs(n.x-p.x)<Math.abs(best.x-p.x)?n:best,null);
    const target=nearest(w.objectives.filter(n=>!n.done))||
      (s.cores<w.spec.cores&&nearest(w.cores.filter(n=>!n.taken)))||
      w.enemies.find(e=>e.type==='boss'&&e.alive)||w.portal;
    if(!target)return;
    const x=Math.max(29,Math.min(v.width-29,p.x-s.cameraX-66*p.dir));
    let y=Math.max(34,p.y-s.cameraY-69+Math.sin(t*3)*4);
    if(w.objectives.some(n=>Math.abs(n.x-s.cameraX-x)<88&&Math.abs(n.y-s.cameraY-82-y)<32))y+=37;
    c.save();c.translate(x,y);
    const angle=Math.atan2(target.y-s.cameraY-y,target.x-s.cameraX-x);
    c.save();c.rotate(angle);path(c,[[19,-6],[29,0],[19,6],[22,0]],'#84ffdf');c.restore();
    glow(c,0,5,24,'#17cfffaa');
    const metal=c.createLinearGradient(0,-12,0,13);
    metal.addColorStop(0,'#fff');metal.addColorStop(.55,'#8dbdd2');metal.addColorStop(1,'#182451');
    c.fillStyle=metal;c.beginPath();c.ellipse(0,0,14,11,0,0,tau);c.fill();
    c.fillStyle='#03112c';c.beginPath();c.ellipse(0,0,11,7,0,0,tau);c.fill();
    for(const side of [-1,1]){
      line(c,side*4,-2,side*4,2,'#62fff7',3);
      line(c,side*12,4,side*18,2+Math.sin(t*6)*4,'#93e3ff',3);
    }
    c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#08102c';
    c.strokeText('ORBIT',0,-15);c.fillStyle='#d5ffff';c.fillText('ORBIT',0,-15);
    c.restore();
  }
  art.draw=function(name,a,arg){
    const t=a.settings.reducedMotion?0:a.state.time;
    if(name==='pilot')pilot(a,t);
    const drawn=base(name,a,arg);
    if(!drawn)return false;
    if(name==='background')space(a,t);
    if(name==='platform')deck(a,arg,t);
    if(name==='pilot')guide(a,t);
    return true;
  };
})(globalThis);
