// Street-level scenery beneath the kite course. All dimensions are independent of the playable decks.
export function lookoutStreet(s,scene,root,decks){
  const {box,tube,ball,joint,round}=s, B=BABYLON;
  const streetY=-4.82, ink=0x35414a, concrete=0xc6b398, cream=0xefdbb4;
  const paints=[0xd8b07b,0xae6d51,0x91b4a4,0xc78673];
  const roofs=[0x68827e,0x884f43,0x637485,0x908777];
  const surfaces={positions:[],indices:[],uvs:[]};
  // One atlas and one mesh for every painted wall, including the closest cutaway houses.
  function facade(x,y,z,w,h,tile){
    const v=surfaces.positions.length/3;
    surfaces.positions.push(x-w/2,y,z,x+w/2,y,z,x+w/2,y+h,z,x-w/2,y+h,z);
    const l=tile%2*.5+.004,r=l+.492,top=1-Math.floor(tile/2)*.5-.004,bottom=top-.492;
    surfaces.uvs.push(l,bottom,r,bottom,r,top,l,top);
    surfaces.indices.push(v,v+2,v+1,v,v+3,v+2);
  }
  function fascia(x,top,z,w){
    box(root,ink,x,top,z,w+.10,.16,.16);
    box(root,cream,x,top+.06,z-.07,w+.13,.055,.055);
  }
  function veranda(x,y,z,w,cloth){
    const h=1.98;
    for(const side of [-1,1]){
      const px=x+side*(w/2-.09);
      box(root,cream,px,y+h/2,z-.74,.095,h,.095);
      box(root,ink,px,y+.12,z-.74,.16,.24,.16);
    }
    box(root,ink,x,y+h,z-.68,w+.17,.13,.15);
    box(root,cloth,x,y+h+.14,z-.35,w+.28,.105,1.05,0,-.13);
    for(let i=0;i<5;i++)box(root,cream,x+(i-2)*w/5,y+h+.20,z-.35,.09,.034,1.02,0,-.13);
    box(root,concrete,x,y+.09,z-.40,w+.25,.18,1.13);
  }
  function sideWindow(x,y,z,side){
    box(root,cream,x,y,z,.09,1.06,.76);
    box(root,0x435466,x+side*.06,y,z,.065,.89,.63);
    box(root,cream,x+side*.104,y,z,.032,.048,.63);
    box(root,cream,x+side*.104,y,z,.032,.89,.044);
    box(root,0xaa8a72,x+side*.08,y-.56,z,.25,.11,.85);
  }
  function stoepGarden(x,y,z){
    box(root,0x9c6c51,x,y+.21,z,1.07,.42,.41);
    box(root,0xb7825d,x,y+.43,z,1.14,.10,.47);
    box(root,0x594c39,x,y+.49,z,.98,.035,.33);
    for(let i=0;i<9;i++){
      const stem=x+(i%3-1)*.30;
      ball(root,[0x58825c,0x739363,0x688452][i%3],stem+Math.sin(i*2.3)*.07,
        y+.67+(i%3)*.04,z+Math.cos(i*1.7)*.10,.11,.37,.12,Math.sin(i*2)*.54);
    }
  }
  function house(x,z,w,h,tile,lean){
    const y=streetY+.16,depth=3.28,front=z-depth/2,top=y+h;
    box(root,paints[tile],x,y+h/2,z,w,h,depth);
    facade(x,y+.07,front-.015,w-.03,h-.1,tile);
    sideWindow(x+w/2+.035,y+1.65,z+.08,1);
    sideWindow(x-w/2-.035,y+1.55,z-.13,-1);
    if(lean)stoepGarden(x+w*.32,y,front-1.10);
    box(root,0x866b59,x,y+.10,z,w+.13,.20,depth+.11);
    const slope=.17+(tile%2)*.06;
    for(const side of [-1,1]){
      const rz=z+side*.87,rx=side*slope;
      box(root,roofs[tile],x,top+.16,rz,w+.4,.105,1.83,0,rx);
      for(let dx=-w/2;dx<=w/2+.02;dx+=.34)
        box(root,roofs[tile],x+dx,top+.222,rz,.034,.038,1.83,0,rx);
    }
    tube(root,cream,x,top+.34,z,.09,w+.42,.09,Math.PI/2);
    fascia(x,top-.01,front-.16,w+.25);
    const drainX=x+w/2-.18;
    tube(root,0x777f78,drainX,y+h/2,front-.11,.072,h,.072);
    if(lean)veranda(x-.18,y,front-.05,w*.62,[0x457774,0x975647,0x527965,0x656884][tile]);
    else box(root,concrete,x,y+.10,front-.26,1.12,.2,.55);
    if(tile===1 || tile===3){
      const px=x-w*.27,pz=z+.56;
      box(root,0xb16c53,px,top+.58,pz,.45,.85,.40);
      box(root,coalCap,px,top+1.02,pz,.53,.11,.48);
    }
  }
  const coalCap=0x555a5c;
  // Vary plot widths and rooflines independently in the two rows so the lanes have real sightlines.
  for(let row=0;row<2;row++){
    let edge=-19+row*2;
    for(let i=0;edge<82;i++){
      const tile=(i*3+row+Math.floor(i/4))%4,w=4.0+(i%3)*.63,h=3.0+((i+2*row)%4)*.31;
      const z=(row?14.9:9.3)+.28*Math.sin(i*1.9);
      house(edge+w/2,z,w,h,tile,!row&&i%3!==1);
      edge+=w+1.0+(i%4)*.33;
    }
  }
  // A feeder lane runs toward the viewer in each playable gap. Its paving meets the main street.
  const tar=new B.DynamicTexture("Fine aggregate asphalt",128,scene,false);
  const ctx=tar.getContext();ctx.fillStyle="#565358";ctx.fillRect(0,0,128,128);
  let seed=5149;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<4200;i++){
    ctx.fillStyle=i%2?"rgba(35,31,37,.20)":"rgba(221,205,180,.18)";
    ctx.fillRect(Math.floor(rand()*128),Math.floor(rand()*128),1+rand(),1);
  }
  tar.update();tar.wrapU=tar.wrapV=B.Texture.WRAP_ADDRESSMODE;
  const roadMat=new B.StandardMaterial("Lookout road surface",scene);
  roadMat.diffuseTexture=tar;roadMat.specularColor=B.Color3.Black();
  const road={positions:[],indices:[],uvs:[]};
  function asphalt(x,z,w,d){
    const n=road.positions.length/3;
    road.positions.push(x-w/2,streetY,z-d/2,x+w/2,streetY,z-d/2,x+w/2,streetY,z+d/2,x-w/2,streetY,z+d/2);
    road.indices.push(n,n+1,n+2,n,n+2,n+3);road.uvs.push(0,0,w/3,0,w/3,d/3,0,d/3);
  }
  function mesh(data,name,material){
    const m=new B.Mesh(name,scene),vd=new B.VertexData(),normals=[];
    B.VertexData.ComputeNormals(data.positions,data.indices,normals);
    Object.assign(vd,data,{normals});vd.applyToMesh(m);m.material=material;m.parent=root;m.isPickable=false;
  }
  const near=2.65,far=6.18,junctions=[];
  asphalt(28,(near+far)/2,102,far-near);
  box(root,0x996e51,28,streetY-.65,4,104,1.23,26);
  for(let j=1;j<decks.length;j++){
    const left=decks[j-1][1],right=decks[j][0],x=(right+left)/2,w=Math.min(3.35,right-left-1.5);
    junctions.push({x,w});asphalt(x,(near-8)/2,w,near+8);
    for(const side of [-1,1]){
      const kerbX=x+side*(w/2+.29);
      box(root,concrete,kerbX,streetY+.052,(near-8)/2,.58,.112,near+8);
      for(let z=-7;z<near;z+=.86)box(root,0x938674,kerbX,streetY+.113,z,.53,.012,.018);
    }
    for(let k=0;k<5;k++)box(root,0xdccdaf,x+(k-2)*w/6,streetY+.021,near-.57,w/10,.025,.63);
  }
  // Pavement and kerb stop at the mouths of the side streets.
  for(let x=-22;x<79;x+=.80){
    for(const z of [near-.41,far+.47]){
      if(z<near && junctions.some(j=>Math.abs(j.x-x)<j.w/2+.32))continue;
      box(root,concrete,x,streetY+.047,z,.79,.12,.96);
      box(root,0xe2caaa,x,streetY+.08,z+(z<near?.43:-.43),.78,.13,.12);
    }
  }
  for(let x=-20;x<77;x+=4)if(junctions.every(j=>Math.abs(x-j.x)>2.5))
    box(root,0xd7c8ab,x,streetY+.018,(near+far)/2,1.25,.021,.07);
  for(const [i,j] of junctions.entries()){
    // Houses on the corner open onto the side lane, with a low front-yard wall and a gate.
    const bx=j.x+j.w/2+.72, bz=-3.25;
    for(const centre of [bz-1.13,bz+1.13]){
      box(root,0xb38266,bx,streetY+.39,centre,.20,.78,1.44);
      box(root,0xd6c2a2,bx,streetY+.81,centre,.25,.075,1.51);
    }
    for(let k=-2;k<=2;k++)box(root,ink,bx,streetY+.47,bz+k*.13,.046,.91,.032);
    for(const h of [.23,.74])box(root,ink,bx,streetY+h,bz,.055,.045,.68);
    stoepGarden(j.x-j.w/2-.88,streetY,-1.85+i*.4);
    const x=j.x+j.w/2+.68;
    box(root,0x685f57,x,streetY+.015,near+.15,.54,.023,.34);
    for(let k=0;k<5;k++)box(root,0x353a3d,x-.20+k*.10,streetY+.03,near+.15,.045,.013,.26);
    // A bent lamp and warm lens give each turning a silhouette below the flying line.
    tube(root,ink,x,streetY+1.72,near-.61,.09,3.45,.09);
    box(root,ink,x-.25,streetY+3.44,near-.61,.58,.073,.09);
    round(root,ink,x-.57,streetY+3.39,near-.61,.38,.12,.24);
    box(root,0xf5d593,x-.57,streetY+3.32,near-.61,.28,.035,.16);
  }
  mesh(road,"Lookout streets and junctions",roadMat);
  // The rooftop landing blocks are the upper storeys of real, grounded frontages.
  decks.forEach(([l,r],i)=>{
    const w=r-l,x=(r+l)/2,front=-1.66,h=-streetY-.38;
    box(root,paints[i],x,streetY+h/2,0,w,h,3.25);
    facade(x,streetY+.08,front,w-.04,h-.08,i);
    for(const side of [-1,1]){
      const end=x+side*(w/2+.035);
      sideWindow(end,streetY+2.2,-.24,side);
      box(root,0x947c69,end,streetY+.25,0,.09,.50,3.22);
      for(let k=0;k<4;k++)box(root,ink,end+side*.025,-1.17+k*.088,.89,.075,.044,.42);
    }
    fascia(x,-.37,front-.06,w);
    const dx=x+w/2-.22;
    tube(root,0x78877e,dx,streetY+h/2,front-.11,.10,h,.10);
    for(const y of [-1.3,-2.9])box(root,ink,dx,y,front-.15,.17,.055,.08);
    box(root,0x9a8373,x,streetY-.02,0,w+.18,.22,3.47);
    if(i>1)veranda(x,streetY,front-.09,w*.60,i===2?0x47755f:0x905c50);
  });
  const walls=new B.StandardMaterial("Painted Khayelitsha frontages",scene);
  walls.diffuseTexture=new B.Texture("lookout-frontages.webp",scene);
  walls.specularColor=B.Color3.Black();walls.emissiveColor=new B.Color3(.14,.13,.12);
  walls.backFaceCulling=false;roadMat.backFaceCulling=false;
  mesh(surfaces,"Lookout house fronts",walls);
  const walkCentres=[8,26,46];
  const neighbours=walkCentres.map((x,i)=>s.person(root,x,streetY+.14,far+.45,(i+2)%6));
  return t=>neighbours.forEach((person,i)=>{
    const phase=t*.13+i*1.94, dx=Math.cos(phase);
    person.root.position.x=walkCentres[i]+4.1*Math.sin(phase);
    person.animate(t*1.7+i,Math.abs(dx)<.16?"idle":"walk",dx>=0?1:-1);
  });
}
