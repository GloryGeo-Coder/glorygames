import {currents,ledges} from "./crosswind.mjs";

export function crosswindCourse(scene,s,root,sign,kite){
  const {joint,box,tube,ball,round,gem,panel}=s;
  const ink=0x283749,linen=0xffe4a9,blue=0x46d7d1,gold=0xf4c25c;
  function perch(parent,x,y,w){
    round(parent,ink,x,y-.14,0,w,.28,2.55);
    panel(parent,"wood.webp",x,y+.006,0,w,2.45,Math.PI/2);
    for(const side of [-1,1]){
      box(parent,gold,x+side*(w/2-.18),y+.023,0,.13,.04,2.34);
      box(parent,ink,x+side*(w/2-.24),y/2-.1,.95,.18,y+.2,.18);
    }
    if(y>1)box(parent,0x946c50,x,y/2,.97,Math.hypot(w-.5,y),.12,.14,Math.atan2(y,w-.5));
  }
  ledges.slice(1).forEach(({left,right,h})=>perch(root,(left+right)/2,h,right-left));
  const chart=joint(root,3.2,1.17,.77);
  box(chart,linen,0,0,0,1.10,.055,.56);
  for(let i=0;i<2;i++)box(chart,i?gold:blue,-.22+i*.44,.042,0,.34,.025,.075);

  const beacons=currents.map((c,i)=>{
    const rig=joint(root,c.x,0,.82),base=Math.max(.32,c.low),top=c.high+.65;
    // Two helical streams travel up the column. The moving kite tails point to the usable air.
    const flights=[];
    for(let j=0;j<12;j++){
      const node=joint(rig);const side=j%2?1:-1;
      box(node,c.color,-.12,0,0,.35,.085,.08,.48);box(node,c.color,.12,0,0,.35,.085,.08,-.48);
      flights.push({node,j,side});
    }
    const staff=joint(rig,1.24,top,.36);
    box(staff,ink,0,-.44,0,.075,.96,.075);
    for(let j=0;j<(i%2)+1;j++)gem(staff,c.color,-.25-j*.29,-.12,0,.38,.25,.06,.12);
    sign(staff,i%2?"II":"I",0,-.83,-.1,.55,.38);
    return {base,top,flights};
  });
  const rest=joint(root);perch(rest,0,0,2.55);
  const ring=joint(root,55.5,7.17,.86),rotor=joint(ring,0,1.3,0);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;box(rotor,i%6===0?gold:blue,1.56*Math.cos(a),1.56*Math.sin(a),0,.42,.105,.13,a+Math.PI/2);
  }
  sign(ring,"HIGH LANDING",0,3.28,0,2.45,.42);
  const spotter=s.person(root,57.65,7.1,1.08,5);
  const rival=joint(root);rival.name="Cloud Skater";
  const pilot=s.person(rival,0,0,0,4);
  // A crescent canopy, a bright pilot scarf and paired runners distinguish the rival from the player.
  const wing=joint(rival,0,2.36,.04);
  for(const side of [-1,1]){
    const fin=kite(wing,1,.87);fin.position.x=side*.69;fin.rotation.set(.92,side*.27,side*.59);
    box(rival,linen,side*.43,1.82,0,.043,1.22,.04,-side*.49);
    round(rival,ink,side*.14,-.02,0,.13,.10,.86);
  }
  // Flight cap, shaded goggles and a striped pennant remain readable at phone scale.
  round(rival,ink,0,1.97,-.02,.61,.21,.53);
  round(rival,linen,0,1.79,-.22,.55,.13,.14);
  round(rival,blue,0,1.79,-.30,.44,.095,.063);
  const scarf=joint(rival,-.19,1.44,.02);
  for(let i=0;i<4;i++)box(scarf,i%2?linen:0xdd704b,-.14-.24*i,0,0,.25,.13,.07);

  return (g,t)=>{
    beacons.forEach(({base,top,flights},i)=>{
      for(const {node,j,side} of flights){
        const u=(t*.55+Math.floor(j/2)/6+(side+1)*.038)%1;
        const a=u*Math.PI*2+i+side*Math.PI/2;
        node.position.set(Math.cos(a)*1.02,base+u*(top-base),Math.sin(a)*.48);
        node.scaling.setAll(g.step===i+1?1.1:.68);
      }
    });
    rest.setEnabled(g.rescue);if(g.rescue)rest.position.set(g.step===4?39.3:47.5,g.step===4?6.1:8.4,0);
    rotor.rotation.z=g.won?t*.27:.06*Math.sin(t);
    rival.position.set(g.skaterX,g.skaterY+.07,.73);
    scarf.rotation.z=.11+.11*Math.sin(t*4);rival.rotation.z=.04*Math.sin(t*2.4);pilot.animate(t,g.won?"dance":"point",1);
    wing.rotation.z=.11*Math.sin(t*2);spotter.animate(t,g.won?"dance":"point",-1);
  };
}
