// Shared foreground equipment for every Nova district. Coordinates are in world units.
function novaWorkshop(ctx,rect,ellipse) {
  function metal(y,h) {
    const g=ctx.createLinearGradient(0,y,0,y+h);
    ['#ebfaff','#7eabc9','#325a81','#162c47'].forEach((c,i)=>g.addColorStop(i/3,c));
    return g;
  }
  function rails(w,h,view,t) {
    // Overhead power conduit travels more slowly than the floor.
    const y=Math.min(46,h*.12);
    rect(0,y-6,w,13,'#071d39',0);
    rect(0,y-4,w,2,'#6887a6',0);
    rect(0,y+1,w,2,'#0db5e0',0);
    for(let x=-(view*.43%210);x<w;x+=210){
      rect(x,y-11,32,26,metal(y-11,26),4);
      rect(x+5,y-6,22,14,'#091c36',2);
      rect(x+8,y-2,16,5,'#ffbe3f',1);
      const q=x+38+(t*82)%150;
      rect(q,y,16,4,'#9fffff',2);
    }
    for(let i=0;i<18;i++){
      const x=((i*157-view*.22)%(w+32)+w+32)%(w+32)-16;
      const py=h-((i*71+t*(8+i%5))%h);
      ellipse(x,py,2,2,'#a2fbff80');
    }
  }
  function energy(x,y,t){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
    rect(-13,-13,26,26,'#19e8fd42',7);
    rect(-10,-10,20,20,'#032039',4);
    rect(-8,-8,16,16,'#28dded',3);
    rect(-6,-6,12,5,'#eaffff',2);
    rect(-4,-4,8,8,'#edffff',2);
    ctx.restore();
    ctx.beginPath();ctx.ellipse(x,y,16,5,t*.9,0,Math.PI*2);
    ctx.strokeStyle='#9afaffb0';ctx.lineWidth=1.5;ctx.stroke();
  }
  function terminal(x,i,solved,t,near){
    const c=solved?'#79ffac':near?'#ffce58':'#62faff';
    ctx.save();ctx.translate(x,420);
    ellipse(0,-2,48,6,'#03142c88');
    rect(-39,-75,78,74,'#061328',8);
    rect(-36,-72,72,64,metal(-72,64),7);
    rect(-30,-65,60,39,'#071c35',5);
    rect(-24,-63,48,2,c,1);
    for(const dx of [-34,29])rect(dx,-57,5,25,'#ffc043',2);
    for(let j=-2;j<=2;j++)rect(j*10-3,-20,6,7,'#071b34',1);
    rect(-19,-6,38,3,c,1);
    ctx.textAlign='center';ctx.font='bold 23px system-ui';ctx.fillStyle=c;
    ctx.fillText(solved?'✓':String(i+1),0,-36);
    if(!solved){
      const pulse=Math.sin(t*3+i)*3;
      rect(94,-111,7,110,'#ffbd38',2);
      for(let j=0;j<6;j++)rect(94,-106+j*18,7,9,'#152238',1);
      rect(90,-120,15,12,'#10284b',3);
      ellipse(97,-115,4,4,c);
      ellipse(97,-115,10+pulse,10+pulse,'#ffc34248');
      for(let k=0;k<2;k++)for(let j=0;j<6;j++)
        rect((k?1:-1)*(10-j*2)-2,-94+pulse+j*2,5,5,c,1);
    }
    ctx.restore();
  }
  function blueprint(t){
    ctx.save();ctx.translate(150,268);
    rect(-130,-92,260,188,'#07152c',12);
    rect(-127,-89,254,182,metal(-89,182),10);
    rect(-123,-85,246,174,'#073550',8);
    for(let x=-110;x<=110;x+=22)rect(x,-82,1,166,'#15d8f022',0);
    for(let y=-66;y<=66;y+=22)rect(-120,y,240,1,'#15d8f022',0);
    const glow=ctx.createRadialGradient(0,0,0,0,0,88);
    glow.addColorStop(0,'#10ffff90');glow.addColorStop(1,'#00ffff00');
    ellipse(0,0,88,88,glow);
    for(let i=0;i<3;i++){
      ctx.save();ctx.rotate(Math.PI*i/3+t*.09);
      ctx.beginPath();ctx.ellipse(0,0,67,22,0,0,Math.PI*2);
      ctx.lineWidth=2;ctx.strokeStyle='#39ecff';ctx.stroke();
      const a=t*1.8+i*2;
      ellipse(67*Math.cos(a),22*Math.sin(a),5,5,'#ffda63');
      ctx.restore();
    }
    ellipse(0,0,9,9,'#a6ffff');ellipse(-2,-2,5,5,'#fff');
    for(let j=0;j<4;j++)rect(84+j*8,-76,5,9,j<3?'#66fff3':'#418ab0',1);
    rect(-100,77,200,2,'#0f7091',0);rect(-100,77,50+44*Math.sin(t),2,'#54fff2',0);
    ctx.restore();
  }
  return {rails,energy,terminal,blueprint};
}
