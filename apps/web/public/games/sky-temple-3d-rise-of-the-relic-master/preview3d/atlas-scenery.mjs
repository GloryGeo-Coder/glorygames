import { hasStar, atSummit, zenithKey, createTrial, deviceStorage, trails } from './star-atlas.mjs';

// Batch the masonry by material. Only the three gameplay markers need independent transforms.
export function buildAtlas(B,scene,world,reduced,onSeal) {
  const route=trails[world], groups=new Map(), markers=[];
  function material(name,hex,glow=0) {
    const m=new B.StandardMaterial('Atlas '+name,scene);
    m.diffuseColor=B.Color3.FromHexString(hex);
    m.emissiveColor=m.diffuseColor.scale(glow);
    m.specularColor=m.diffuseColor.scale(.18);
    groups.set(m,[]);return m;
  }
  const stone=material('cut stone',route.stone,.17), dark=material('basalt',route.dark,.15);
  const gold=material('hammered metal',route.gold,.35), light=material('starlight',route.light,.78);
  function place(mesh,x,y,h,mat,batch=true) {
    mesh.position.set(x,h,-y);mesh.material=mat;mesh.isPickable=false;
    if(batch)groups.get(mat).push(mesh);
    return mesh;
  }
  function drum(x,y,h,top,bottom,height,sides,mat) {
    return place(B.MeshBuilder.CreateCylinder('Atlas drum',{diameterTop:top,diameterBottom:bottom,height,tessellation:sides},scene),x,y,h,mat);
  }
  function ring(x,y,h,size,tube,mat,batch=true) {
    return place(B.MeshBuilder.CreateTorus('Atlas ring',{diameter:size,thickness:tube,tessellation:32},scene),x,y,h,mat,batch);
  }
  function beam(a,b,width,depth,mat) {
    const dx=b[0]-a[0], dz=a[1]-b[1], rise=b[2]-a[2];
    const m=B.MeshBuilder.CreateBox('Atlas lintel',{width,height:depth,depth:Math.hypot(dx,dz,rise)},scene);
    place(m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,mat);
    m.rotation.y=Math.atan2(dx,dz);
    m.rotation.x=-Math.atan2(rise,Math.hypot(dx,dz));
    return m;
  }
  for(const island of route.islands){
    const {x,y,h,r}=island;
    drum(x,y,h-.22,2*r,2*r-.15,.44,24,stone);
    drum(x,y,h-.55,2*r-.12,2*r-.35,.20,24,gold);
    drum(x,y,h-2.75,2*r-.30,r*.64,4.5,11,dark);
    drum(x,y,h-5.25,r*.68,.18,.8,9,stone);
    ring(x,y,h+.025,r*1.82,.055,gold);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6, vx=Math.cos(a),vy=Math.sin(a);
      const inset=i%3===0 ? .55 : .78;
      beam([x+vx*r*inset,y+vy*r*inset,h+.02],[x+vx*r*.87,y+vy*r*.87,h+.02],i%3===0?.13:.08,.035,dark);
      if(i%2===0){
        const px=x+vx*r*.91, py=y+vy*r*.91;
        drum(px,py,h-.75,.57,.37,1.35,5,stone);
        drum(px,py,h-1.71,.38,0,.57,5,gold);
      }
    }
  }
  for(const {from:a,to:b,width} of route.bridges) {
    const lift=(p,n)=>[p[0],p[1],p[2]+n];
    beam(lift(a,-.20),lift(b,-.20),width,.4,stone);
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    for (const side of [-1,1]){
      const edge=p=>[p[0]-side*dy/length*(width*.5-.12),p[1]+side*dx/length*(width*.5-.12),p[2]+.04];
      beam(edge(a),edge(b),.12,.09,light);
    }
  }

  // An engraved gate at the starting island points along the new branch.
  const [sx,sy,sh]=route.origin;
  for(const s of [-1,1]){
    drum(sx-4.2,sy+s*1.85,sh+.22,1.12,1.34,.44,8,stone);
    drum(sx-4.2,sy+s*1.85,sh+1.62,.55,.81,2.4,8,dark);
    drum(sx-4.2,sy+s*1.85,sh+2.94,.94,.60,.36,8,gold);
    beam([sx-4.2,sy+s*1.85,sh+3.1],[sx-4.2,sy,sh+3.95],.48,.32,stone);
  }
  const {x,y,h}=route.islands[1];
  // Keep the approach and the centre of each sanctum open for the hero.
  if(world==='garden'){
    for(let i=0;i<7;i++){
      const px=x-2.7+i*.81, py=y+2.45, height=2+Math.sin(i*Math.PI/6)*3.6;
      drum(px,py,h+height/2,.16,.24,height,9,gold);
      drum(px,py,h+height,.30,.32,.24,9,light);
    }
    for(const s of [-1,1]){
      beam([x+s*3.6,y+2.5,h],[x+s*2.6,y+2.5,h+6],.5,.5,stone);
      beam([x+s*2.6,y+2.5,h+6],[x,y+2.5,h+6.65],.48,.5,gold);
    }
  } else if(world==='crystal'){
    for(let i=0;i<9;i++){
      const a=i*Math.PI/8,px=x+3.6*Math.cos(a),py=y+3.6*Math.sin(a),height=2+i%4*1.08;
      const shard=drum(px,py,h+height*.5,.76,.98,height,5,i%2?stone:gold);
      shard.rotation.y=a;
      const point=drum(px,py,h+height+.66,0,.76,1.32,5,light);point.rotation.y=a;
    }
  } else if(world==='storm'){
    for(const s of [-1,1]){
      const px=x+s*2.9,py=y+2;
      drum(px,py,h+2,.64,1.4,4,6,dark);
      for(let i=0;i<4;i++)ring(px,py,h+2.5+i*.55,1.6-i*.18,.15,gold);
      drum(px,py,h+5,0,.48,2.2,6,light);
    }
    const arc=[[x-2.9,y+2,h+5.9],[x-1.3,y+2,h+4.9],[x-.45,y+2,h+5.5],[x+.8,y+2,h+4.8],[x+2.9,y+2,h+5.9]];
    arc.slice(1).forEach((p,i)=>beam(arc[i],p,.11,.11,light));
  } else {
    for(let i=0;i<3;i++){
      const orbit=ring(x,y+2,h+3.7,5.9-i*.65,.17,i===1?light:gold);
      orbit.rotation.x=Math.PI/2-i*.48;orbit.rotation.z=i*.68;
    }
    drum(x,y+2,h+3.7,.06,1.05,1.48,8,light);
    drum(x,y+2,h+2.24,1.05,.06,1.48,8,light);
  }
  // Silhouettes along the original relic route also identify the world from arrival.
  const skyline={garden:[5,14,3.58],crystal:[9,12,2.4],storm:[7,13,4.2],solar:[8,11,4]}[world];
  const [cx,cy,ch]=skyline;
  for(const side of [-1,1]){
    const px=cx+side*10, py=cy+5;
    drum(px,py,ch-2.1,5.5,1.25,4.2,7,dark);
    drum(px,py,ch+.12,5.6,5.45,.38,12,stone);
    if(world==='garden'){
      drum(px,py,ch+2,.56,1.05,3.8,8,gold);
      for(let n=0;n<4;n++){
        const a=n*2.4, ex=px+Math.cos(a)*1.6, ey=py+Math.sin(a)*1.6;
        beam([px,py,ch+2.4],[ex,ey,ch+3.9+n*.5],.32,.32,gold);
        drum(ex,ey,ch+4.5+n*.5,1.3,3.7,1.5,7,stone);
        drum(ex,ey,ch+5.4+n*.5,.2,1.8,.7,7,light);
      }
    }else if(world==='crystal'){
      for(let n=0;n<5;n++){
        const a=n*2.4,height=2.6+n,ex=px+Math.cos(a)*1.4,ey=py+Math.sin(a)*1.4;
        drum(ex,ey,ch+height/2,1.2,1.6,height,5,stone);
        drum(ex,ey,ch+height+.8,0,1.2,1.6,5,light);
      }
    }else if(world==='storm'){
      drum(px,py,ch+2.6,1.2,2.6,5.2,6,dark);
      for(let n=0;n<4;n++)drum(px,py,ch+3.5+n*.52,2.4-n*.28,1.8-n*.22,.21,6,gold);
      drum(px,py,ch+6.5,.04,.7,2.6,6,light);
    }else{
      drum(px,py,ch+1.4,2.7,3.5,2.8,8,stone);
      const wheel=ring(px,py,ch+4.8,4.9,.38,gold);wheel.rotation.x=Math.PI/2;
      const iris=ring(px,py,ch+4.8,3.1,.17,light);iris.rotation.x=1.05;iris.rotation.z=side*.5;
    }
  }
  for(const node of route.nodes){
    ring(node.x,node.y,node.h+.08,2.6,.16,gold);
    const air=node.action==='jump'||node.action==='blast';
    const marker=ring(node.x,node.y,node.h+(air?1.54:.17),air?2.65:2.15,.14,light,false);
    if(air){marker.rotation.x=Math.PI/2;marker.rotation.y=Math.PI/3;}
    markers.push(marker);
  }
  // The last seal lights a physical crest that is visible when revisiting the shrine.
  const crest=place(B.MeshBuilder.CreatePolyhedron('Restored '+route.crest+' crest',{type:1,size:.69},scene),x,y,h+2.9,light,false);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, tip=i%2===0?2.4:1.8;
    const at=(r,angle)=>[x+r*Math.cos(angle),y+r*Math.sin(angle),h+.042];
    beam(at(.74,a-.24),at(tip,a),.095,.048,gold);
    beam(at(tip,a),at(.74,a+.24),.095,.048,gold);
  }
  ring(x,y,h+.045,1.46,.10,dark);
  for(const meshes of groups.values()){
    if(!meshes.length)continue;
    const merged=B.Mesh.MergeMeshes(meshes,true,true);
    if(merged){merged.isPickable=false;merged.freezeWorldMatrix();}
  }
  let time=0, claimed=hasStar(world,deviceStorage());
  const trial=createTrial(world,deviceStorage(),(count,chapter)=>{
    refresh();onSeal(count===3 ? chapter.crest+' crest restored! Jump up the blue steps to Zenith.' : chapter.name+' · seal '+count+' restored');
  });
  function refresh(){
    markers.forEach((m,i)=>m.setEnabled(i===trial.seals));
    crest.setEnabled(trial.seals===3);
  }
  refresh();
  return {
    get claimed(){return claimed;},
    hint(hero){
      if(hero.x<sx-20 && hero.y>sy+7){
        if(trial.seals<3 && hero.y>sy+16)return "Restore all three seals before claiming the star";
        if(claimed)return hero.y>sy+16 ? 'Zenith star earned · Glide back down the steps' : 'Zenith star earned · Return by the lit bridge';
        if(trial.seals===3)return hero.y<sy+22?'Zenith · Jump to the blue steps beyond the shrine':'Zenith · Jump then hold Glide to reach the star';
      }
      if(hero.x>=sx-5.3 || hero.y<sy-5 || hero.y>sy+17)return null;
      const next=route.nodes[trial.seals];
      if(!next)return trial.hint;
      const distance=Math.round(Math.hypot(hero.x-next.x,hero.y-next.y));
      return distance>3 ? trial.hint+' · '+distance+' m to the light' : trial.hint;
    },
    update(hero,dt,blast){
      trial.step(hero,dt,blast);
      if(!claimed && trial.seals===3 && atSummit(world,hero)){
        claimed=true;
        try{deviceStorage().setItem(zenithKey(world),'1');onSeal('Zenith star saved!');}
        catch{onSeal('Zenith star earned for this visit');}
      }
      const marker=markers[trial.seals];
      if(!reduced){
        time+=dt;
        if(marker)marker.scaling.setAll(1+.055*Math.sin(time*2.6));
        else {crest.rotation.y=time*.6;crest.position.y=h+2.9+.12*Math.sin(time*1.7);}
      }
    }
  };
}
