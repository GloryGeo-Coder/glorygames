// A continuous illustrated horizon around the small plots. No collision or picking.
export function highStreet(B,scene,box,cyl) {
  const art=new B.DynamicTexture('Hillside neighbourhood',{width:2048,height:512},scene,false);
  const c=art.getContext();
  const sky=c.createLinearGradient(0,40,0,418);
  sky.addColorStop(0,'#199ce7');sky.addColorStop(.8,'#87dcfa');sky.addColorStop(1,'#fff1bd');
  c.fillStyle=sky;c.fillRect(0,0,2048,512);
  function patch(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  for(let layer=0;layer<3;layer++){
    for(let i=0;i<128;i++){
      const x=i*16;
      const y=345+layer*32+23*Math.sin(i*Math.PI/16+layer)+12*Math.cos(i*Math.PI/8);
      patch(x,y,16,512-y,['#8ccab7','#91c984','#79af56'][layer]);
      if(!layer)continue;
      const h=8+(i*7+layer*3)%13;
      patch(x,y-h,15,h+3,['#ffdea4','#f78356','#5cbab0','#ffb549','#f6d2b4'][(i+layer)%5]);
      patch(x,y-h,4,h+3,'#59363940');
      patch(x-1,y-h-3,17,3,i%2?'#526878':'#a35441');
      patch(x+7,y-h+3,5,4,'#346976');
      patch(x+6,y-h+7,7,1,'#fff5d5');
      patch(x+1,y-4,3,7,'#345964');
      patch(x,y-h-1,15,1,'#fff5d5');
      if(i%4===0)patch(x+3,y-h-6,2,3,'#684234');
      if(i%3===1){
        patch(x-2,y-14,3,16,'#884830');
        patch(x-7,y-20,14,9,'#367852');
        patch(x-5,y-23,11,7,'#92c846');
      }
    }
  }
  art.update();
  const ring=B.MeshBuilder.CreateCylinder('Town skyline',{height:86,diameter:162,tessellation:64,cap:B.Mesh.NO_CAP,sideOrientation:B.Mesh.BACKSIDE},scene);
  ring.position.y=29;
  const paint=new B.StandardMaterial('Distant afternoon',scene);
  paint.disableLighting=true;paint.emissiveTexture=art;ring.material=paint;
  ring.isPickable=false;ring.applyFog=false;
  const cloudParts=[];
  for(let i=0;i<15;i++){
    const a=i*2*Math.PI/15,x=Math.sin(a)*57,z=Math.cos(a)*57,y=9+i%4*2;
    for(let k=-1;k<2;k++){
      cloudParts.push(box('Vapour',x+k*3.4*Math.cos(a),y+(k?0:1.2),z-k*3.4*Math.sin(a),5,k?1.8:3.4,5,'#ffffff'));
    }
  }
  const clouds=B.Mesh.MergeMeshes(cloudParts,true,true);
  clouds.name='Drifting cloud banks';clouds.isPickable=false;clouds.receiveShadows=false;
  const van=new B.TransformNode('Neighbourhood shuttle',scene);
  const part=(x,y,z,w,h,d,color)=>box('Shuttle',x,y,z,w,h,d,color,van);
  part(0,.59,0,3.4,.69,1.52,'#ffac14');
  part(-.25,1.17,0,2.8,.68,1.47,'#164853');
  part(-.25,1.56,0,2.91,.15,1.52,'#fff1c2');
  for(const x of [-1.6,-.7,.2,1.1])part(x,1.2,0,.082,.65,1.5,'#fcbe35');
  for(const s of [-1,1]){
    part(0,.73,s*.77,3.4,.12,.034,'#11797c');
    part(1.71,.56,s*.48,.06,.19,.31,'#fffbc2');
    for(const x of [-1.04,1.04]){
      cyl('Tyre',x,.32,s*.74,.34,.2,'#263845',van,12).rotation.x=Math.PI/2;
      cyl('Hub',x,.32,s*.85,.16,.04,'#d5e6db',van,10).rotation.x=Math.PI/2;
    }
  }
  // The driver looks through the front side window.
  part(.69,1.11,-.75,.34,.36,.10,'#209d9c');
  part(.69,1.32,-.76,.27,.26,.12,'#bc6936');
  part(.69,1.46,-.77,.29,.10,.14,'#f9ae21');
  part(.82,1.42,-.79,.19,.04,.12,'#ffd25a');
  part(.77,1.33,-.828,.044,.05,.02,'#2b2118');
  part(.92,1.08,-.78,.18,.06,.1,'#bc6936');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  return (kind,t)=>{
    const on=kind!=='city'&&kind!=='district';
    for(const obj of [ring,clouds,van])if(obj.isEnabled()!==on)obj.setEnabled(on);
    if(!on)return;
    clouds.rotation.y=quiet.matches?0:t*.022;
    van.position.set(quiet.matches?-6:(t*3.3+32)%74-37,0,12.66);
  };
}
