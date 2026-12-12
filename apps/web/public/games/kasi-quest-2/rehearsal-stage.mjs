import {desks,master} from "./pass-lead.mjs";
import {twins} from "./last-rehearsal.mjs";
export function rehearsalStage(s,root,sign){
  const {joint,round,box,disc,gem}=s,ink=0x233348,brass=0xffd385;
  const stands=desks.map(({name,x,colour},i)=>{
    const n=joint(root,x,0,.8);
    round(n,ink,0,.76,0,1.65,1.48,.7);
    sign(n,name.toUpperCase(),0,1.92,-.32,1.85,.43);
    for(let j=0;j<=i;j++)box(n,colour,(j-i/2)*.23,.91,-.39,.13,.44,.08);
    const ring=joint(n,0,2.44,-.15);disc(ring,colour,0,0,0,.42,.42,.08);
    const line=joint(root,(x+master.x)/2,.16+i*.08,1.39);
    box(line,colour,0,0,0,x-master.x,.055,.055);
    return {ring,line};
  });
  const actors=twins.map((name,i)=>{
    const n=joint(root),colour=i?0xb977ee:0x53d7be;
    const person=s.person(n,0,0,0,i+2);
    const baton=joint(n,i?.52:-.52,1.28,-.27);
    box(baton,brass,0,.29,0,.082,.58,.09);
    for(let j=0;j<=i;j++)gem(baton,colour,0,.52+j*.16,0,.23,.22,.17);
    sign(n,name.toUpperCase(),0,2.72,0,2.18,.36);
    return {n,person,baton};
  });
  const echo=joint(root);
  const echoPlayer=s.person(echo,0,0,0,1);
  sign(echo,"ECHO HOLD",0,2.13,-.22,1.65,.36);
  const gate=joint(root,master.x,0,2.1);
  for(const dx of [-1.7,1.7])box(gate,ink,dx,1.6,0,.23,3.2,.31);
  sign(gate,"FINALE",0,3.24,0,3.58,.52);
  const doors=[-1,1].map(side=>{
    const leaf=joint(gate,side*.8,0,0);
    round(leaf,0x824767,0,1.42,0,1.57,2.84,.15);
    for(let i=0;i<3;i++)box(leaf,brass,0,.50+i*.85,-.11,1.15,.10,.07,side*.19);
    return leaf;
  });
  const pulse=joint(root);disc(pulse,brass,0,0,0,.32,.32,.08);
  let gateOpen,crewX;
  return(g,t,dt,reduced)=>{
    const ease=reduced?1:1-Math.exp(-5*dt);
    const destination=g.pair?g.receiver.x:master.x;
    crewX=crewX==null?destination:crewX+(destination-crewX)*ease;
    gateOpen=gateOpen==null?Number(g.won):gateOpen+(Number(g.won)-gateOpen)*ease;
    doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.8+1.38*gateOpen));
    echo.setEnabled(g.carrying);
    if(g.carrying){echo.position.set(g.source.x,0,.3);echoPlayer.animate(t,"mix",g.receiver.x>g.source.x?1:-1)}

    stands.forEach(({ring,line},i)=>{
      const active=g.pair&&(g.carrying?g.pair.returnTo:g.pair.send)===i;
      ring.scaling.setAll(active?1.3+.26*Math.sin(t*5):.65);
      line.setEnabled(g.won||!!g.pair&&(g.pair.send===i||g.pair.returnTo===i));
    });
    actors.forEach(({n,person,baton},i)=>{
      const calls=g.carrying&&g.pair.twin===i;
      n.position.set(crewX+(i?1.40:-1.40),0,1.63);
      person.animate(t+i,Math.abs(destination-crewX)>.18?"run":calls&&g.windowOpen?"point":g.won?"dance":"mix",i?-1:1);
      baton.rotation.z=(i?1:-1)*(calls&&g.windowOpen?.15:1.1+.18*Math.sin(t*3+i));
    });
    pulse.setEnabled(g.carrying);pulse.position.set(g.x,g.y+2.2+.08*Math.sin(t*5),0);
  };
}
