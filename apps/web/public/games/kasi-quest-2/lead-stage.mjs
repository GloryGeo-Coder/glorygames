import {desks,master} from "./pass-lead.mjs";

const ink=0x25263f,ivory=0xffe3af,cyan=0x38dacc,purple=0x7340a2,magenta=0xf163b8;
export function leadStage(s,root,sign){
  const {joint,box,round,disc,gem,ball,tube}=s;
  const stations=[master,...desks].map((desk,i)=>{
    const colour=desk.colour??ivory,stand=joint(root,desk.x,0,.96);
    if(i){
      for(const side of [-1,1])box(stand,ink,side*.72,.53,0,.15,1.06,.64);
      round(stand,ink,0,1.49,0,1.78,1.32,.69);box(stand,colour,0,2.09,-.35,1.6,.10,.06);
      sign(stand,desk.name.toUpperCase(),0,2.45,-.14,1.97,.42);
    }
    const plate=joint(stand,0,i?1.02:.82,-.43);
    box(plate,ink,0,.50,0,1.35,1.20,.14);
    for(let j=0;j<4;j++){
      box(plate,ivory,-.09,.14+j*.22,-.10,.45,.035,.045);
      // Discrete tick lengths give every notch an identity even with sound muted.
      for(let k=0;k<=j;k++)box(plate,colour,.21+k*.09,.14+j*.22,-.10,.052,.083,.04);
    }
    const cap=joint(plate,-.12,.14,-.17);round(cap,colour,0,0,0,.43,.14,.14);
    const target=joint(plate,-.60,.14,-.16);gem(target,ivory,0,0,0,.19,.17,.07);
    const signal=joint(stand,.66,2.20,-.24);disc(signal,cyan,0,0,0,.23,.23,.09);
    return {cap,target,signal};
  });
  function performer(colour,trim,isShadow){
    const actor=joint(root),body=joint(actor,0,.75,0);
    for(const dx of [-.2,.2]){box(actor,colour,dx,.36,0,.18,.56,.22,dx*.45);round(actor,ink,dx,.11,-.06,.28,.20,.38)}
    round(body,colour,0,.30,0,.63,.72,.40);
    const head=joint(body,0,.90,0);ball(head,colour,0,0,0,.68,.62,.49);
    round(head,ink,0,.05,-.22,.58,.22,.12);box(head,trim,0,.05,-.30,.43,.055,.05);
    for(const dx of [-.34,.34])disc(head,trim,dx,0,-.06,.14,.26,.14);
    if(isShadow){
      for(const dx of [-.22,0,.22])gem(head,magenta,dx,.32,0,.14,.38,.12,-dx);
      for(let i=0;i<5;i++)box(body,trim,(i-2)*.085,.29,-.23,.06,.10+(.10*Math.sin(i)),.055);
    }else gem(body,ivory,0,.34,-.24,.23,.27,.07);
    const arm=joint(body,.34,.48,0);box(arm,colour,.21,0,0,.42,.17,.18);ball(arm,trim,.49,-.03,-.06,.23,.18,.23);
    box(body,colour,-.35,.24,0,.15,.48,.20,-.29);
    return {actor,body,head,arm};
  }
  const shadow=performer(purple,magenta,true),echo=performer(cyan,0x92fff3,false);
  const rails=joint(root,0,0,1.39);
  for(let i=0;i<4;i++){
    const left=i?desks[i-1].x:master.x,right=desks[i].x;
    box(rails,i%2?purple:cyan,(left+right)/2,.22,.12,right-left,.05,.06);
  }
  const pulse=joint(root);gem(pulse,ivory,0,0,0,.23,.19,.17);
  const halo=joint(root);for(let i=0;i<12;i++){const a=i*Math.PI/6;gem(halo,cyan,.74*Math.cos(a),0,.55*Math.sin(a),.14,.09,.14)}
  // One illuminated score strip per phrase spans the back of the stage.
  const banners=[];
  for(const [i,x] of [5,10,15,20].entries()){
    const board=joint(root,x,4.85,2);
    for(const dx of [-.78,.78])box(board,ink,dx,.65,0,.055,1.22,.07);
    box(board,ink,0,0,0,2.06,.71,.15);const lights=[];
    for(let j=0;j<9;j++){const l=joint(board,(j-4)*.19,-.2,-.12);box(l,desks[i].colour,0,.15,0,.11,.30,.05);lights.push(l)}
    banners.push(lights);
  }
  return (g,t)=>{
    const id=g.receiverId,prev=g.sourceId;
    stations.forEach(({cap,target,signal},i)=>{
      cap.position.y=.14+.22*g.levelAt(i-1);
      target.setEnabled(g.mixing&&id===i-1);target.position.y=.14+.22*g.target;
      signal.setEnabled(g.mixing&&(g.a.held?id:prev)===i-1);
    });
    shadow.actor.setEnabled(!g.won);echo.actor.setEnabled(g.mixing&&g.a.held);
    const x=g.mixing?g.source.x:master.x;
    // Once the echo shields the old desk, Solo projects the copied motion beside
    // the receiving fader. Keep both its hand and the notch in the phone camera.
    const projection=g.mixing&&g.a.held&&g.step>=5?g.receiver.x:x;
    shadow.actor.position.set(projection-1.15,.04,-.32);
    shadow.body.position.y=.77+.047*Math.sin(t*3.5);
    const reach=g.mixing&&g.phase<.42;
    shadow.arm.rotation.z=reach?-.75+.17*g.levelAt(prev):.62;shadow.head.rotation.z=.11*Math.sin(t*2);
    echo.actor.position.set(x+.96,.03,-.27);echo.actor.scaling.x=-1;echo.actor.rotation.y=.18;
    echo.arm.rotation.z=-.64;echo.head.rotation.z=.045*Math.sin(t*3);
    halo.setEnabled(g.mixing&&g.a.held);halo.position.set(x+.96,.12,-.27);halo.rotation.y=t*.8;
    pulse.setEnabled(g.mixing&&g.a.held);pulse.position.set(x+(g.receiver.x-x)*g.phase,.43,1.37);
    banners.forEach((row,i)=>row.forEach((l,j)=>{l.scaling.y=.32+(g.won||id===i?1:.43)*Math.abs(Math.sin(t*(2+i*.34)+j*.59))}));
  };
}
