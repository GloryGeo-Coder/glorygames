// Fort Nova defender. All coordinates are local to a 96-unit standing pose.
(function(root){
  'use strict';
  function pose(p,quiet){
    const dash=p.dashT>0,air=!p.onGround,run=Math.abs(p.vx)>2;
    const face=dash?p.dashDir:p.facing,phase=quiet?0:p.stepPhase;
    const stride=run?Math.sin(phase)*Math.sign(p.vx)*face:0;
    const lift=quiet?0:p.landT*32;
    const angle=p.fireCd>0||p.sighting?Math.atan2(Math.sin(p.aimAngle),face*Math.cos(p.aimAngle)):0;
    return {face,angle,stride,action:dash?'dash':p.pulseT>0?'pulse':air?(p.vy<0?'rise':'fall'):p.landT>0?'land':run?'run':'idle',
      bob:dash?10:air?-2:lift+(quiet?0:run?Math.abs(Math.sin(phase))*4:Math.sin(p.anim*3)*1.4),
      lean:quiet?0:p.hitT>0?-.18:dash?.42:run?.12*Math.sign(p.vx)*face:0};
  }
  // The transparent atlas has six separate parts. Each draw uses the actual
  // joint centre inside the cutout, leaving a little overlap over the socket.
  const parts={
    helmet:[160,0,350,406], chest:[742,0,360,408],
    shoulder:[198,412,242,380], glove:[626,480,580,248],
    thigh:[216,796,224,455], boot:[785,796,304,448]
  };
  const atlas=root.Image?new root.Image():null;
  if(atlas)atlas.src='./assets/fort-nova-armour.webp';
  const ready=()=>!!atlas?.naturalWidth;
  function glow(c,x,y,r,color){
    const light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function draw(c,p,quiet){
    const q=pose(p,quiet),u=p.h/96,dash=q.action==='dash',air=!p.onGround;
    const pulse=q.action==='pulse',moving=Math.abs(p.vx)>2&&!quiet;
    const phase=p.stepPhase||0;
    const twist=moving&&!air&&!dash?Math.cos(phase)*.082:0;
    const hip=-40+q.bob+(quiet?0:p.pulseT*9);
    const tuck=quiet?0:Math.max(-1,Math.min(1,p.vy/440));
    const lit=p.muzzle>0,angle=Math.max(-Math.PI/2,Math.min(Math.PI/2,q.angle));
    const recoil=quiet?0:(p.muzzle||0)*43;
    function plate(id,x,y,w,h){
      if(ready())c.drawImage(atlas,...parts[id],x,y,w,h);
      else{
        // Keep the player visible on a slow or failed download.
        c.fillStyle='#122343';c.strokeStyle='#71dfff';c.lineWidth=1;
        c.beginPath();c.ellipse(x+w/2,y+h/2,w*.45,h*.45,0,0,Math.PI*2);c.fill();c.stroke();
        if(id==='helmet'){c.fillStyle='#66ffff';c.fillRect(x+w*.32,y+h*.56,w*.64,h*.15)}
      }
    }
    function segment(id,x,y,tx,ty,width,top,bottom,horizontal=false){
      const length=Math.hypot(tx-x,ty-y);
      c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x)-(horizontal?0:Math.PI/2));
      if(horizontal)plate(id,-top,-width/2,length+top+bottom,width);
      else plate(id,-width/2,-top,width,length+top+bottom);
      c.restore();
    }
    c.save();c.translate(p.x+p.w/2,p.y+p.h);c.scale(q.face*u*1.08,u);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    glow(c,0,-53,64,p.hitT>0?'#ff456aaa':'#387ff299');
    glow(c,-14,-67,32,'#ee36c766');
    glow(c,13,-59,34,'#00eaff66');
    // Flexible luminous ribbons hang at rest and trail the shoulder in motion.
    const drag=quiet?0:dash?1:Math.min(1,Math.abs(p.vx)*.0025);
    for(let j=0;j<2;j++){
      c.save();c.translate(-7,hip-25);c.rotate(q.lean);
      const xs=-12-drag*(25+8*j),ys=19-drag*21+j*6;
      const flick=quiet?0:Math.sin(p.anim*8+j)*4;
      c.fillStyle=j?'#7542f1':'#ed269b';
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-14,0,xs+12,ys+flick,xs,ys+flick-3);
      c.lineTo(xs+5,ys+flick+3);
      c.bezierCurveTo(xs+8,ys+6,-14,7,0,5);c.fill();c.restore();
    }
    if(!quiet&&p.landT>0){
      c.save();c.strokeStyle='#6af4ff';c.globalAlpha*=Math.min(1,p.landT*6);
      c.beginPath();c.ellipse(0,0,48-p.landT*195,4,0,0,Math.PI*2);c.stroke();
      c.restore();
    }
    if(dash){
      for(let i=0;i<4;i++){
        c.fillStyle=i%2?'#ff23b9':'#41ffff';
        c.beginPath();c.moveTo(-9,-61+i*12);c.lineTo(quiet?-40:-76-i*9,-56+i*12);
        c.lineTo(-8,-55+i*12);c.fill();
      }
    }
    // Plant the sole during the support beat. A flexing knee absorbs landings.
    function leg(near){
      const side=near?-1:1,step=q.stride*side,hipX=side*6;
      const ankleX=dash?(near?-32:11):air?(near?-22+tuck*7:16-tuck*6):moving?step*22:side*13;
      const lift=dash?(near?15:4):air?(near?12+6*tuck:14-7*tuck):
        moving?Math.max(0,-side*Math.cos(phase))*15:0;
      const ankleY=-5-lift,dx=ankleX-hipX,dy=ankleY-hip,len=Math.max(1,Math.hypot(dx,dy));
      const bend=Math.sqrt(Math.max(4,18.7**2-(len/2)**2));
      const kneeX=hipX+dx*.5+dy/len*bend,kneeY=hip+dy*.5-dx/len*bend;
      segment('thigh',hipX,hip,kneeX,kneeY,15,4,3);
      const tilt=Math.atan2(kneeX-ankleX,ankleY-kneeY);
      c.save();c.translate(kneeX,kneeY);c.rotate(tilt);
      plate('boot',-6.8,-5,19,Math.hypot(ankleX-kneeX,ankleY-kneeY)+9);
      c.restore();
    }
    c.save();c.globalAlpha*=.75;leg(false);c.restore();leg(true);
    c.translate(0,hip);c.rotate(q.lean+twist);
    // Far arm extends underneath the lead hand. Pulse opens the stance.
    const a=angle-q.lean-twist,dx=Math.cos(a),dy=Math.sin(a);
    const reach=Math.max(0,-dy);
    const handX=9+reach*18+dx*(22-recoil),handY=-14+dy*(25-recoil);
    const elbowX=handX-dx*24,elbowY=handY-dy*24;
    segment('shoulder',8,-22,12,-6,13,6,4);
    segment('glove',12,-6,pulse?39:handX-1,pulse?-5:handY+4,10,4,4,true);
    if(pulse)glow(c,39,-5,17,'#60ffffee');
    plate('chest',-15.5+twist*21,-31,31,36);
    if(!quiet&&p.pulseT>0)glow(c,3,-12,25,'#35ffffbb');
    // Look toward the action while the torso leans into acceleration.
    c.save();c.translate(1,-26);c.rotate(Math.max(-.47,Math.min(.22,a*.32-twist*.6+tuck*.1)));
    plate('helmet',-18,-37,36,42);
    glow(c,8,-13,13,lit?'#31e8ff77':'#28cfff33');
    c.restore();
    // Reach around the visor when aiming up so it stays readable.
    const ex=elbowX-reach*5,ey=elbowY+Math.abs(dx)*3+twist*30+recoil;
    segment('shoulder',-10,-21,ex,ey,14,6,4);
    segment('glove',ex,ey,handX,handY,12,4,4,true);
    // A floating shard of the Fort Nova orb lights the glove as it charges.
    c.save();c.translate(handX,handY);c.rotate(a);
    const swell=quiet?0:Math.sin(p.anim*6)*.7;
    glow(c,8,0,lit?18:11,'#00cfff99');
    c.translate(8+swell,0);
    c.fillStyle='#158aff';c.beginPath();c.moveTo(-5,0);c.lineTo(0,-6);
    c.lineTo(6,0);c.lineTo(0,6);c.closePath();c.fill();
    c.strokeStyle='#8fffff';c.lineWidth=1;c.stroke();
    c.fillStyle='#ddffff';c.beginPath();c.moveTo(-4,0);c.lineTo(0,-5);
    c.lineTo(5,0);c.lineTo(0,2);c.closePath();c.fill();
    c.restore();
    if(lit||pulse){
      const x=handX+dx*13,y=handY+dy*13;
      glow(c,x,y,quiet?7:17,'#16cfffdd');
      c.fillStyle='#eaffff';c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();
    }
    c.restore();
    return ready();
  }
  root.OrbHero={pose,draw,ready};
})(typeof window!=='undefined'?window:globalThis);
