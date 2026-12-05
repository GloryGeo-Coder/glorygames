// Fort Nova defender. The feet, armour, scarf and aiming arm have independent
// joints. Draw at the canvas resolution so the same silhouette reads on phones.
(function(root){
  'use strict';
  function pose(p,quiet){
    const dash=p.dashT>0,air=!p.onGround,run=Math.abs(p.vx)>2;
    const face=dash?p.dashDir:p.facing,phase=quiet?0:p.stepPhase;
    const stride=run?Math.sin(phase)*Math.sign(p.vx)*face:0;
    const lift=quiet?0:p.landT*32;
    const angle=p.fireCd>0?Math.atan2(Math.sin(p.aimAngle),face*Math.cos(p.aimAngle)):0;
    return {face,angle,stride,action:dash?'dash':p.pulseT>0?'pulse':air?(p.vy<0?'rise':'fall'):p.landT>0?'land':run?'run':'idle',
      bob:dash?10:air?-2:lift+(quiet?0:run?Math.abs(Math.sin(phase))*4:Math.sin(p.anim*3)*1.4),
      lean:quiet?0:p.hitT>0?-.18:dash?.42:run?.12*Math.sign(p.vx)*face:0};
  }
  function draw(c,p,quiet){
    const q=pose(p,quiet),u=p.h/96,dash=q.action==='dash',air=!p.onGround;
    const ink='#051329',blue='#3567c5',steel='#7694c8',white='#f1fcff',cyan='#55fff9',gold='#ffbb39';
    const poly=(fill,points,edge=ink,size=2)=>{
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
      c.fillStyle=fill;c.fill();if(edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke()}
    };
    const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
    const bar=(x,y,X,Y,w,color)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
    c.save();c.translate(p.x+p.w/2,p.y+p.h);c.scale(q.face*u,u);
    c.lineJoin='round';c.lineCap='round';
    const halo=c.createRadialGradient(0,-54,8,0,-54,67);
    halo.addColorStop(0,p.hitT>0?'#ff526daa':'#14eaff55');halo.addColorStop(1,'#00bfff00');
    c.fillStyle=halo;c.fillRect(-68,-122,136,136);
    if(dash){
      for(let i=0;i<4;i++)poly(i%2?cyan:'#3286ff',[[-13,-64+i*13],[-(quiet?36:78+i*9),-61+i*13],[-14,-57+i*13]],null);
    }
    // Feet plant on alternating beats. The trailing leg folds under the hip.
    function leg(sign){
      const front=sign===1,s=q.stride*sign;
      const x=dash?(front?8:-33):air?(front?15:-18):sign*10+s*15;
      const y=dash?(front?-7:-14):air?(front?(p.vy<0?-20:-8):-12):
        -3-(quiet||Math.abs(p.vx)<2?0:Math.max(0,-sign*Math.cos(p.stepPhase))*13);
      const kneeX=x*.46+7+(air?6:0)+q.bob*.4,kneeY=(y-39+q.bob)*.5;
      bar(sign*6,-38+q.bob,kneeX,kneeY,15,ink);bar(kneeX,kneeY,x,y-4,14,ink);
      bar(sign*6,-38+q.bob,kneeX,kneeY,9,front?blue:'#273865');
      bar(kneeX,kneeY+1,x,y-6,9,front?white:steel);
      disc(kneeX,kneeY,6,ink);disc(kneeX,kneeY,3,cyan);
      poly(front?blue:'#2e4775',[[x-6,y-6],[x+5,y-7],[x+12,y-2],[x+11,y+2],[x-7,y+2]]);
      bar(x-4,y+1,x+9,y+1,2,cyan);
    }
    leg(-1);leg(1);
    c.translate(0,-39+q.bob);c.rotate(q.lean);
    const flutter=quiet?0:Math.sin(p.anim*8)*4,tail=dash?62:Math.abs(p.vx)>2?45:31;
    poly('#fa427e',[[-5,-30],[-23,-24],[-tail,-30+flutter],[-tail+8,-20],[-tail-2,-16+flutter],[-24,-14],[-6,-20]]);
    poly('#ff9b43',[[-8,-26],[-24,-22],[-tail+5,-26+flutter],[-23,-19]],null);
    poly(blue,[[-20,-24],[-9,-28],[-8,-1],[-18,0],[-24,-8]],cyan,1.4);
    if(dash||air)poly(cyan,[[-23,-6],[-16,0],[dash?-55:-23,air?17:9]],null);
    const pulse=p.pulseT>0;
    bar(-9,-21,-21,-9,13,ink);bar(-21,-9,pulse?-32:-14,pulse?-24:-3,11,steel);
    disc(pulse?-32:-14,pulse?-24:-3,6,pulse?cyan:ink);
    poly('#203769',[[-14,-25],[3,-31],[15,-22],[10,1],[-9,3]]);
    poly(white,[[-14,-24],[8,-27],[15,-21],[10,-14],[1,-10],[-11,-16]]);
    poly(cyan,[[-4,-18],[6,-20],[2,-12]],blue,1);
    bar(-9,-2,9,-3,5,ink);bar(-2,-2,3,-2,3,gold);
    // Helmet shell, inset visor, side comms unit and scarf collar.
    c.save();c.translate(0,-32);c.rotate(Math.max(-.36,Math.min(.18,q.angle*.28)));
    poly(steel,[[-19,-9],[-15,-24],[-5,-31],[10,-30],[21,-21],[20,-8],[12,1],[-9,1],[-16,-3]],'#7defff',1.5);
    poly(white,[[-16,-17],[-10,-27],[4,-30],[15,-26],[23,-17],[4,-18],[-6,-13]],ink,1.5);
    poly(blue,[[-10,-26],[-4,-30],[1,-30],[-3,-18],[-9,-15]],null);
    poly(ink,[[-6,-16],[22,-18],[20,-8],[10,-4],[1,-6]]);
    poly(p.hitT>0?'#ff7b74':cyan,[[-1,-14],[20,-15],[17,-11],[5,-9]],null);
    disc(-13,-10,7,ink);disc(-13,-10,4,blue);disc(-13,-10,2,cyan);
    bar(-17,-17,-20,-29,2,ink);disc(-20,-30,2,gold);
    poly('#ff547a',[[-13,-3],[12,0],[6,5],[-14,2]]);
    c.restore();
    // Articulated forearm follows the actual shot angle, even on a double jump.
    c.save();c.translate(0,-20);c.rotate(q.angle-q.lean);
    c.translate(quiet?0:-p.muzzle*54,0);
    bar(0,0,19,3,13,ink);bar(0,0,17,3,8,blue);
    disc(0,0,8,ink);disc(0,0,6,white);disc(0,0,3,blue);
    poly(steel,[[11,-6],[28,-6],[33,-3],[33,4],[15,6],[10,2]]);
    bar(15,-3,27,-3,3,white);bar(18,2,31,2,3,cyan);
    if(p.muzzle>0){
      disc(35,0,quiet?4:8,cyan);disc(35,0,4,white);
      if(!quiet)poly(white,[[35,-3],[49,0],[35,3]],null);
    }
    c.restore();c.restore();
  }
  root.OrbHero={pose,draw};
})(typeof window!=='undefined'?window:globalThis);
