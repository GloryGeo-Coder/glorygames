// The play lane stays clear. All training equipment sits behind the bell stands.
export function reboundGym(s, root, sign) {
  const {box, ball, tube, joint, panel, round, glow, shadow} = s;
  const timber = 0x69432d, iron = 0x394248, cream = 0xe0c8a2;
  const red = 0xad4244, blue = 0x395f79, ochre = 0xd9a747;
  const fans = [], bags = [];
  // Reuse individual paintings and the distant hillside from the club concept.
  // Crop the mesh UVs so no painted player, pickups or UI enter the 3D play lane.
  function painting(x,y,z,w,h,left,top,right,bottom){
    const plane=panel(root,"club-mural.webp",x,y,z,w,h);
    const uv=plane.getVerticesData(BABYLON.VertexBuffer.UVKind).map((value,index)=>
      index%2 ? 1-(bottom+(top-bottom)*value)/676 : (left+(right-left)*value)/1200);
    plane.setVerticesData(BABYLON.VertexBuffer.UVKind,uv);
  }
  function brace(x1,y1,x2,y2,z,width) {
    box(root,timber,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),width,.21,Math.atan2(y2-y1,x2-x1));
  }

  // Across the open doors: a sloping neighbourhood, corrugated roofs and flowering trees.
  box(root,0x8b926e,17,-1.6,16,128,2.6,34);
  for(let i=0;i<12;i++){
    const x=-36+i*9;
    ball(root,i%2?0x75876e:0x879780,x,1.2+Math.sin(i),27,21,8,8);
    const y=.2+Math.max(0,Math.sin(i*.85))*.9;
    box(root,[0xd2ad83,0xbab6a3,0xbb907b][i%3],x,y+.72,15,3.3,1.9,2.4);
    for(const side of [-1,1])
      box(root,i%2?0x788993:0xb57156,x+side*.89,y+1.88,15,1.98,.13,2.7,-side*.22);
    for(const dx of [-.9,.9])box(root,blue,x+dx,y+.86,13.78,.52,.55,.07);
    tube(root,timber,x+3.2,1.47,12,.23,3.4,.23);
    for(const side of [-1,0,1])ball(root,[0x8a758f,0x9d87a6,0x757f68][(i+side+1)%3],
      x+3.2+side*.72,3.1+.54*(1-Math.abs(side)),12,1.95,1.68,1.8);
  }

  // Continuous roof, rear lintel and below-floor masonry close the portrait camera envelope.
  box(root,0x55423c,16,7.7,-2,83,.38,18);
  box(root,iron,16,8.25,5.9,83,3.2,.42);
  box(root,0x795e51,16,-5.15,1.1,83,10.3,8.2);
  for(let x=-20;x<=52;x+=6){
    panel(root,"brick.webp",x,-4,-3.02,6.01,8);
    box(root,blue,x,-.56,-3.06,6,.75,.13);
    box(root,ochre,x,-.2,-3.15,6,.075,.08);
    if(x===4||x===16||x===28){
      painting(x,-2.15,-3.10,7.2,2.52,215,529,730,674);
    }
    box(root,timber,x,6.35,4.35,6.02,.3,.38);
    box(root,timber,x-2.92,3.35,4.45,.28,6.7,.38);
    brace(x-2.91,5,x-1.57,6.30,4.32,.17);
    brace(x+1.57,6.30,x+2.91,5,4.32,.17);
    box(root,timber,x,7.08,1.6,.22,.29,9);
    box(root,iron,x,6.88,1.75,.32,.09,.54);
  }
  // Back wall alternates between solid boxing bays and actual floor-to-lintel openings.
  for(let i=0;i<11;i++){
    const x=-12+i*6,door=i===3||i===5||i===7;
    if(door){
      box(root,blue,x-2.5,2.65,5.3,.78,5.3,.31);
      box(root,blue,x+2.5,2.65,5.3,.78,5.3,.31);
      for(const side of [-1,1])box(root,cream,x+side*2.5,2.8,5.09,.58,.075,.08);
      box(root,iron,x,5.66,5.35,5.8,.25,.28);
      box(root,cream,x,.015,6.6,4.4,.08,3.6);
      painting(x,3.45,9.9,11.2,5.1,842,114,1117,247);
    }else{
      box(root,cream,x,2.7,5.58,6.02,5.4,.28);
      panel(root,"brick.webp",x,1.03,5.4,5.95,2.08);
      box(root,blue,x,.39,5.29,5.96,.76,.12);
      box(root,timber,x,2.03,5.29,6,.14,.16);
      // A painted roundel above the sparring pads.
      ball(root,blue,x,3.79,5.35,1.94,1.94,.16);
      for(const side of [-1,1]){
        box(root,ochre,x+side*.25,3.67,5.22,.23,.55,.11,-side*.28);
        ball(root,ochre,x+side*.33,4.0,5.19,.47,.43,.12);
      }
      if(i%3!==0){
        painting(x,3.7,5.08,4.55,2.72,8,45,259,216);
        box(root,timber,x,2.31,5.02,4.62,.13,.15);
      }
    }
    for(let j=0;j<3;j++){
      // High windows remain open between the steel mullions.
      box(root,iron,x-2+j*2,5.83,5.55,.08,.97,.12);
    }
    box(root,iron,x,6.0,5.55,5.98,.065,.12);
  }
  // A little practice ring at the heart of the club.
  box(root,blue,15,.30,3.46,7.4,.59,2.2);
  box(root,cream,15,.60,3.46,7.43,.10,2.24);
  for(const x of [11.4,18.6])for(const z of [2.52,4.4]){
    tube(root,iron,x,1.64,z,.16,2,.16);
    round(root,x<15?red:blue,x,2.06,z,.39,.89,.37);
  }
  for(let k=0;k<3;k++)for(const z of [2.52,4.4])
    box(root,[red,cream,blue][k],15,1.15+.39*k,z,7.2,.064,.065);
  sign(root,"MDANTSANE BC",15,.34,2.31,3.48,.48);

  for(const [i,x] of [0,9,22.9,34].entries()){
    const axle=joint(root,x,6.28,3.2);
    tube(axle,iron,0,-.65,0,.06,1.3,.06);
    for(const side of [-1,1])box(axle,timber,side*.15,-1.48,0,.07,.48,.07,side*.61);
    round(axle,i%2?blue:red,0,-2.57,0,.87,1.97,.78);
    for(const h of [-1.86,-3.26])box(axle,cream,0,h,-.395,.65,.10,.035);
    bags.push(axle);
    shadow(root,x,.04,3.2,1.5,.73);
  }
  for(const x of [3,15,27]){
    tube(root,iron,x,6.55,2,.095,.9,.095);
    const hub=joint(root,x,6.1,2);
    tube(hub,ochre,0,0,0,.38,.23,.38);
    for(let i=0;i<3;i++){
      const blade=joint(hub);blade.rotation.y=i*2*Math.PI/3;
      box(blade,0x847868,.52,.01,0,.91,.055,.21);
    }
    fans.push(hub);
    glow(root,0xffdbaa,x+2,5.86,3.5,.49,.35);
  }
  return t=>{
    fans.forEach((fan,i)=>fan.rotation.y=t*1.65+i);
    bags.forEach((bag,i)=>bag.rotation.z=.085*Math.sin(t*1.75+i*.82));
  };
}
