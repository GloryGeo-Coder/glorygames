// The play lane stays clear. All training equipment sits behind the bell stands.
export function reboundGym(s, root, sign) {
  const {box, tube, joint, panel, round, glow, shadow} = s;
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

  // One authored wall spans all five stops. The ring, people and apparatus
  // occupy nearer depth planes, so they move against the painting as the camera tracks.
  const wall=panel(root,"mdantsane-training-hall.webp",16,4.18,6.1,45,11);
  wall.material.diffuseColor=new BABYLON.Color3(.88,.88,.88);
  wall.material.emissiveColor=new BABYLON.Color3(.14,.13,.12);
  for(const x of [-17,49]){
    panel(root,"wood.webp",x,4.18,6.2,21.1,11);
    box(root,blue,x,1.1,6.04,21.2,2.2,.18);
    box(root,cream,x,2.19,5.89,21.2,.09,.12);
  }
  // Continuous roof, rear lintel and below-floor masonry close the portrait camera envelope.
  box(root,0x55423c,16,7.7,-2,83,.38,18);
  box(root,iron,16,8.25,5.9,83,3.2,.42);
  box(root,0x795e51,16,-5.15,1.1,83,10.3,8.2);
  for(let x=-20;x<=52;x+=6){
    panel(root,"wood.webp",x,7.49,-2,6.01,18,-Math.PI/2);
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
  // Pendant shades pick out the three distinct parts of the hall.
  for(const x of [1,13,26]){
    tube(root,iron,x,6.57,3.68,.045,1.05,.045);
    s.piece("taper",root,iron,x,5.98,3.68,.65,.32,.65);
    tube(root,ochre,x,5.81,3.68,.62,.035,.62);
    glow(root,0xffdd9c,x,5.77,3.62,.68,.31);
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
    glow(root,0xffdbaa,x,6.03,2,.25,.12);
  }
  return t=>{
    fans.forEach((fan,i)=>fan.rotation.y=t*1.65+i);
    bags.forEach((bag,i)=>bag.rotation.z=.085*Math.sin(t*1.75+i*.82));
  };
}
