// Sail sizes, bow counts and the moving trim needle stay readable from the side camera.
export function workshopCourse(s,root,sign,kite){
  const {joint,box,tube,round,gem}=s, ink=0x294152, birch=0xd3ab77, cloth=0xffebc6, mint=0x33ccb2, red=0xee7853;
  for(const [l,r] of [[8,13.8],[22,28.6],[38,45.6]]){
    for(let x=l+.2;x<r;x+=.4)box(root,birch,x,-.11,0,.38,.20,2.4);
    box(root,ink,(l+r)/2,-.27,0,r-l,.16,2.4);
  }
  const second=joint(root,18,0,.85);
  box(second,birch,0,.92,0,2.8,.16,1.1);
  for(const x of [-1,1])box(second,ink,x,.45,0,.16,.9,.9);
  sign(root,"SWIFT · LIGHT SAIL",18,2.6,1.4,3.2,.48);
  const markers=[10,25].map((x,i)=>{
    round(root,ink,x,.08,0,2.65,.13,2.4);
    const strips=[];
    for(const side of [-1,1])for(let n=0;n<3;n++){
      const p=joint(root,x+side*.94,.4,.8);strips.push(p);
      for(const d of [-1,1])box(p,i?red:mint,d*.11,0,0,.29,.065,.08,-d*.54);
    }
    return strips;
  });
  const rig=joint(root),wings=[kite(rig,0,.85,0),kite(rig,1,.85,0)];
  wings[0].scaling.x=1.18;wings[1].scaling.x=.63;
  const extras=[0,1,2].map(n=>{
    const tail=joint(rig,0,-.8,0);
    for(let i=0;i<=n;i++){box(tail,cloth,0,-.20-i*.4,0,.07,.43,.10);
      for(const k of [-1,1])gem(tail,n===2?red:mint,k*.12,-.35-i*.4,0,.26,.15,.1,k*.34)}
    return tail;
  });
  const gauge=joint(root),needle=joint(gauge);
  box(gauge,ink,0,0,0,2.85,.30,.15);box(gauge,mint,0,0,-.1,.60,.22,.06);
  gem(needle,cloth,0,.03,-.19,.15,.45,.1);
  sign(root,"LAUNCH DECK",32,2.7,1.55,3.25,.52);
  const delivered=[0,1].map(i=>{const k=kite(root,i,.92);k.position.set(31+i*2,3.65,1.2);return k});
  const giant=joint(root,41,3.5,.7);
  for(const [i,dx] of [-1,0,1].entries()){const k=kite(giant,i,1.12);k.position.set(dx*1.25,-Math.abs(dx)*.26,0)}
  const loops=[38,44].map((x,i)=>{
    const p=joint(root,x,1.95,.2);
    for(let n=0;n<8;n++){const a=n*Math.PI/4;box(p,i?mint:red,.34*Math.cos(a),.34*Math.sin(a),0,.29,.11,.12,a+Math.PI/2)}
    return p;
  });
  return (g,t)=>{
    const delivery=g.step===3||g.step===7;
    rig.setEnabled(g.step<8);rig.position.set(delivery?g.x+.45:g.balancing?g.x:g.step<4?g.step===0?4:10:g.step===4?18:25,delivery?2.25:g.balancing?3.1:2.16,.42);
    rig.rotation.z=g.balancing?-g.tilt*.8:.10*Math.sin(t*2);wings.forEach((v,i)=>v.setEnabled(i===Number(g.step>=4)));
    extras.forEach((v,i)=>{v.setEnabled(i===g.a.tail);v.rotation.z=.13*Math.sin(t*3)});
    markers.forEach((row,i)=>row.forEach((v,j)=>{v.position.y=.35+((t*1.3+j%3*.72)%2.15);v.setEnabled(g.step<8&&i===Number(g.step>=4))}));
    gauge.setEnabled(g.balancing);gauge.position.set(g.x,4.65,0);needle.position.x=g.tilt*1.23;
    delivered.forEach((v,i)=>{v.setEnabled(g.step>=4*(i+1));v.rotation.z=.14*Math.sin(t*2+i)});
    giant.setEnabled(g.step>=8);giant.rotation.z=(g.won?0:g.step===8?.25:-.25)+.06*Math.sin(t*2);
    loops.forEach((p,i)=>{p.setEnabled(g.step===8+i);p.rotation.y=.3*Math.sin(t*2)});
  };
}
