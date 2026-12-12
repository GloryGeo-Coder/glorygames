import {lantern,heart,panels,mirrorAngle,traceAngles} from "./light-courtyard.mjs";
export function prismStage(s,root,sign){
  const {joint,box,gem,round,disc}=s;
  const clay=0x9d503d,ink=0x293947,glaze=0xffebbd;
  const lamp=joint(root,lantern.x,lantern.y,1);
  box(lamp,clay,0,-.58,0,.18,1.16,.30);
  round(lamp,ink,0,0,0,.7,.55,.42);gem(lamp,glaze,.25,0,-.24,.32,.37,.24);
  const stands=panels.map(({x,y,name,colour},i)=>{
    const base=joint(root,x,0,1),wheel=joint(base,0,y,-.2);
    round(base,clay,0,.12,0,1.35,.24,.82);
    for(const side of [-1,1])box(base,ink,side*.30,y/2,0,.13,y,.2,-side*.15);
    disc(wheel,clay,0,0,0,1.65,1.65,.20);disc(wheel,ink,0,0,-.12,1.39,1.39,.10);
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6;
      gem(wheel,k%2?glaze:colour,.68*Math.cos(a),.68*Math.sin(a),-.19,.09,.14,.05,a);
    }
    // Each ceramic face has its own relief, identifiable without colour.
    if(i===0){
      for(let k=0;k<8;k++){const a=k*Math.PI/4;box(wheel,colour,.33*Math.cos(a),.33*Math.sin(a),-.21,.22,.065,.07,a)}
    }else if(i===1){
      for(const y of [-.23,.03,.29])for(const side of [-1,1])box(wheel,colour,side*.16,y,-.21,.39,.08,.06,-side*.47);
    }else{
      for(const side of [-1,1])for(const h of [-1,1])box(wheel,colour,side*.17,h*.17,-.21,.48,.07,.06,-side*h*.78);
    }
    box(wheel,glaze,0,0,-.27,1.48,.075,.08);gem(wheel,colour,.71,0,-.27,.22,.22,.09);
    sign(base,name.toUpperCase(),0,1.13,-.37,1.85,.35);
    const shutter=joint(base,0,y+1.08,-.23);
    gem(shutter,glaze,0,0,0,.32,.40,.16);
    const covers=[-1,1].map(side=>{const j=joint(shutter);box(j,ink,0,0,-.12,.21,.45,.09);return j});
    return {wheel,shutter,covers};
  });
  const keeper=joint(root,heart.x,0,1.03);
  round(keeper,clay,0,.28,0,1.65,.56,1.05);gem(keeper,ink,0,1.45,0,1.21,2.24,.90);
  const crown=joint(keeper,0,heart.y,0);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;gem(crown,i%2?0x82d9d5:0xaf91d0,.84*Math.cos(a),.84*Math.sin(a),0,.42,.85,.52,a-Math.PI/2)}
  gem(keeper,glaze,0,heart.y,-.25,.72,.92,.49);
  const wings=[-1,1].map(side=>{const j=joint(keeper,side*.43,2.16,0);gem(j,0x569c9c,side*.48,.29,0,.54,1.33,.37,-side*.63);return j});
  const rays=[0,1,2,3].map(i=>{
    const node=joint(root);box(node,panels[Math.max(0,i-1)].colour,0,0,0,1,.102,.08);box(node,0xfff2c7,0,0,-.045,1,.037,.035);return node;
  });
  const sparks=rays.map((_,i)=>{
    const bead=joint(root);gem(bead,glaze,0,0,0,.19,.13,.11);
    return bead;
  });
  const garlands=panels.map((p,i)=>{
    const strand=joint(root,p.x,4.88,1.65);
    for(let k=-3;k<=3;k++){
      const h=.045*k*k;
      box(strand,ink,k*.64,h,0,.67,.034,.05,k*.12);
      gem(strand,p.colour,k*.64,h-.21,0,.27,.37,.12);
      gem(strand,glaze,k*.64,h-.19,-.08,.10,.12,.05);
    }
    return strand;
  });
  const light=new BABYLON.PointLight("Reflected stage light",new BABYLON.Vector3(0,0,-.8),root.getScene());
  light.range=12;light.diffuse=new BABYLON.Color3(1,.76,.48);
  const paving=panels.map((p,i)=>{
    const path=joint(root),end=panels[i+1]??heart;
    for(let k=0;k<6;k++)gem(path,p.colour,p.x+(end.x-p.x)*(k+.5)/6,.047,-.58,.44,.063,.37);
    return path;
  });
  const trim=joint(keeper);for(let k=0;k<11;k++)gem(trim,panels[k%3].colour,(k-5)*.24,2.90+.12*Math.abs(k-5),-.44,.22,.29,.14);
  let initial=true;
  return (g,t,dt,reduced)=>{
    const angles=stands.map(({wheel},i)=>{
      const target=mirrorAngle(i,g.a.poses[i]);
      // A mirror has the same normal after a half-turn. Crossing stop four to
      // stop one should visibly turn through one notch in the chosen direction.
      const diff=2*(target-wheel.rotation.z);
      const turn=Math.atan2(Math.sin(diff),Math.cos(diff))/2;
      wheel.rotation.z=initial||reduced?target:wheel.rotation.z+turn*Math.min(1,12*dt);
      return wheel.rotation.z;
    });
    initial=false;
    const points=traceAngles(angles);
    stands.forEach(({shutter,covers},i)=>{
      shutter.setEnabled(g.boss&&g.station===panels[i]);
      covers.forEach((j,k)=>j.position.x=(k?1:-1)*(g.openFacet?.38:.10));paving[i].setEnabled(g.step>=i+2);
    });
    rays.forEach((r,i)=>{
      const a=points[i],b=points[i+1],lit=g.step>0&&!!b;
      r.setEnabled(lit);sparks[i].setEnabled(lit);if(!lit)return;
      const dx=b.x-a.x,dy=b.y-a.y;r.position.set((a.x+b.x)/2,(a.y+b.y)/2,.52);
      r.rotation.z=Math.atan2(dy,dx);r.scaling.x=Math.hypot(dx,dy);
      const travel=(t*.77+i*.24)%1;sparks[i].position.set(a.x+dx*travel,a.y+dy*travel,.43);
    });
    crown.rotation.z=g.boss?g.phase*Math.PI*2:t*.27;
    wings.forEach((j,k)=>j.rotation.z=(k?1:-1)*(.28+.17*Math.sin(t*2)));
    garlands.forEach((strand,i)=>strand.setEnabled(g.step>=7-i));
    const focus=g.boss||g.won?heart:g.station;
    light.position.set(focus.x,focus.y,-1.3);light.intensity=g.step?(g.won?3:1.8):0;
    trim.setEnabled(g.won);
  };
}
