/* Ari's joint rig. All cut lines and pivots refer to the shipped explorer atlas.
   Canvas coordinates face right. The origin is the centre of the ground contact. */
(function (root) {
  'use strict';
  const scale = .33, cycle = 120, tau = Math.PI * 2;
  const clamp = v => Math.min(1, Math.max(0, v));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = v => { const t=clamp(v); return t*t*(3-2*t); };

  // Phase, x, y and sole angle. The contact stroke cancels horizontal
  // movement in world space. The heel then lifts before the knee comes through.
  const plant = .28, reach = cycle*plant/(2*scale);
  const swing = [
    [plant,-reach,0,0], [.38,-79,-24,.8], [.50,-68,-52,1.17],
    [.62,-34,-61,.9], [.74,12,-49,.46], [.86,58,-30,-.13],
    [.94,68,-11,-.22], [1,reach,0,0]
  ];
  function step(t) {
    if (t<=plant) return [reach-t*cycle/scale,0,0];
    const i=swing.findIndex(k=>k[0]>=t);
    const a=swing[i-1], b=swing[i], u=(t-a[0])/(b[0]-a[0]);
    // Hermite interpolation keeps heel recovery smooth around the extrema.
    const p=swing[i-2]||a, q=swing[i+1]||b;
    const curve=k=>mix(a[k],b[k],smooth(u)) + u*(1-u)*(b[0]-a[0])*
      ((1-u)*(b[k]-p[k])/(b[0]-p[0])-u*(q[k]-a[k])/(q[0]-a[0]));
    return [curve(1),curve(2),curve(3)];
  }

  function pose(player, stride, landing, time, reduced=false) {
    const phase=(stride/cycle)%1, angle=phase*tau;
    const run=smooth(Math.abs(player.vx)/240);
    const air=!player.onGround, fall=smooth((player.vy+420)/880);
    const dash=smooth(player.dashTimer/.085), hurt=smooth(player.hurt/.35);
    const aim=smooth(player.shootTimer/.15)*smooth((.26-player.shootTimer)/.04);
    const kick=aim*Math.sin(clamp((.26-player.shootTimer)/.125)*Math.PI);
    const spring=Math.sin(clamp(landing/.14)*Math.PI);
    const breath=reduced?0:Math.sin(time*3);
    const pump=run*Math.cos(angle+.25);
    const bounce=run*Math.cos(2*(angle-.82));
    const hip=(air?-79:-77+7*bounce+14*spring+2*breath*(1-run))+8*dash;
    const lean=(air?mix(.17,-.04,fall):.13*run+.06*spring)+.22*dash-.26*hurt-.065*kick;
    function leg(side) {
      const near=side<0;
      const [x,y,r]=step((phase+(near?0:.5))%1);
      const foot=air
        ? (near?[mix(-69,-27,fall),mix(-36,-6,fall),mix(.97,.25,fall)]
               :[mix(44,58,fall),mix(-44,-12,fall),mix(.21,-.27,fall)])
        : [mix(side*27,x+side*8,run),y*run,r*run];
      const lunge=near?[-89,-33,1.02]:[62,-5,-.12];
      return foot.map((v,i)=>mix(v,lunge[i],dash));
    }
    const staff=mix(air?mix(.03,.53,fall):.16-.21*pump+.28*dash,1.55,aim)-.12*kick;
    const gripX=mix(99+15*pump,113,aim)-17*kick;
    // Keep the staff ferrule clear of the ground, even at full dash lean.
    const gripLimit=(-hip-10-gripX*Math.sin(lean)-103*Math.cos(staff+lean*(1-aim)))/Math.cos(lean);
    return {near:leg(-1),far:leg(1),hip,lean,aim,kick,
      shoulder:mix(air?mix(.95,-.72,fall):.06+1.17*pump,1.4,dash)-.55*hurt,
      elbow:air?-.42-.46*fall:-.27-run*(.74-.33*pump)-.42*dash,
      head:-.45*lean+(reduced?0:.028*bounce+.018*breath)-.12*hurt,
      pack:(air?-.17:.08*pump)+.15*dash,
      staff,gripX,
      gripY:Math.min(gripLimit,mix(-49+8*pump-(air?26:0),-72,aim)-4*kick)};
  }

  // Cut once while the full atlas is resident. No pixel readback is needed.
  function pieces(doc,image) {
    function cut(px,py,points) {
      const xs=points.filter((_,i)=>!(i%2)), ys=points.filter((_,i)=>i%2);
      const x=Math.min(...xs), y=Math.min(...ys);
      const tile=doc.createElement('canvas');
      tile.width=Math.max(...xs)-x; tile.height=Math.max(...ys)-y;
      const c=tile.getContext('2d');
      c.beginPath(); c.moveTo(xs[0]-x,ys[0]-y);
      for(let i=1;i<xs.length;i++) c.lineTo(xs[i]-x,ys[i]-y);
      c.closePath(); c.clip();
      c.drawImage(image,x,y,tile.width,tile.height,0,0,tile.width,tile.height);
      return (ctx,dx,dy,angle=0)=>{
        ctx.save(); ctx.translate(dx,dy); ctx.rotate(angle);
        ctx.drawImage(tile,x-px,y-py); ctx.restore();
      };
    }
    return {
      head:cut(192,148,[96,112,99,70,136,20,233,17,270,66,291,73,284,97,257,106,257,147,250,152,190,152,156,143,145,146,144,111,117,117]),
      chest:cut(187,244,[134,160,158,142,190,151,237,149,241,175,235,210,247,230,253,254,236,260,208,260,201,250,199,261,138,257,138,208]),
      pack:cut(142,174,[77,141,98,119,145,116,146,153,128,180,113,216,104,246,76,246]),
      sleeve:cut(151,174,[119,190,134,159,146,153,161,155,172,165,170,183,157,209,118,193]),
      fist:cut(137,202,[122,191,155,204,143,248,123,253,106,245,107,228]),
      boot:cut(215,321,[188,269,233,269,233,290,249,300,249,325,188,324]),
      staff:cut(305,794,[263,663,349,662,346,902,286,902,289,821,295,807,294,783,283,772,287,744,271,730])
    };
  }

  function create(doc) {
    let parts;
    function prepare(image) { parts=pieces(doc,image); }
    function draw(ctx,x,y,player,stride,landing,time,reduced) {
      if(!parts) return false;
      const a=pose(player,stride,landing,time,reduced);
      ctx.save(); ctx.translate(x,y); ctx.scale(player.dir*scale,scale);
      function link(x1,y1,x2,y2,w,colors) {
        const length=Math.hypot(x2-x1,y2-y1)||1;
        const u=(y2-y1)*w/(2*length), v=(x1-x2)*w/(2*length);
        const g=ctx.createLinearGradient(x1-u,y1-v,x1+u,y1+v);
        colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
        ctx.lineCap='round'; ctx.lineWidth=w; ctx.strokeStyle=g;
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
      }
      function leg(side,[fx,fy,roll]) {
        const kneeX=fx+Math.sin(roll)*41, kneeY=fy-Math.cos(roll)*41;
        link(side*22,a.hip-3,kneeX,kneeY,41,side>0?
          ['#271209','#6f3819','#381806']:['#321509','#8c4a22','#ad6734','#512510']);
        parts.boot(ctx,fx,fy,roll);
      }
      ctx.save();
      ctx.translate(0,a.hip); ctx.rotate(a.lean);
      // The far hand follows the sun staff. The near arm is free to counter-swing.
      const ex=62+(a.gripX-100)*.4, ey=a.gripY+16;
      link(30,-69,ex,ey,35,['#233709','#71922b','#263e08']);
      link(ex,ey,a.gripX,a.gripY,29,['#914819','#ffd08b','#f1ac56']);
      parts.staff(ctx,a.gripX,a.gripY,a.staff-a.lean*a.aim);
      ctx.restore();
      leg(1,a.far); leg(-1,a.near);
      ctx.translate(0,a.hip); ctx.rotate(a.lean);
      link(-45,-66,-51,-25,42,['#381809','#905020','#442111']);
      parts.pack(ctx,-45,-70,a.pack);
      link(-27,-59,-22,-16,41,['#355511','#587315','#2e4510']);
      parts.chest(ctx,0,0);
      parts.head(ctx,5,-96,a.head);
      ctx.translate(-36,-70); ctx.rotate(a.shoulder);
      parts.fist(ctx,0,26,a.elbow-.31);
      parts.sleeve(ctx,0,0,-.46);
      ctx.restore();
      return true;
    }
    return {prepare,draw};
  }
  root.JungleAri={create,pose};
})(window);
