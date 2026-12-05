/* Original GLBs augment the existing Babylon scene. Solid geometry remains usable if a download fails. */
(() => {
  'use strict';
  const FILES={player:'meridian.glb',scout:'skate.glb',darter:'needle.glb',turret:'bastion.glb',heavy:'mantle.glb',shield:'halo.glb',crescent:'crescent.glb',orchid:'orchid.glb',boss:'sovereign_citadel.glb',rock:'lava_asteroid.glb',ice:'cryo_shard.glb',relay:'command_relay.glb',ark:'dawn_ark.glb',ring:'orbital_ring.glb',pod:'escape_pod.glb'};
  function create(B,scene,quality,onStatus=()=>{}){
    const containers=new Map(),pending=new Map(),roots=new Set(),decor=[];let disposed=false,generation=0;
    const key=new B.DirectionalLight('Starfall key light',new B.Vector3(-.4,-.8,.6),scene);key.diffuse=B.Color3.FromHexString('#e3edff');key.intensity=1.65;
    const rim=new B.DirectionalLight('Starfall blue rim',new B.Vector3(.6,.3,-1),scene);rim.diffuse=B.Color3.FromHexString('#75bfff');rim.intensity=.8;
    let glow=null;if(!quality.compact&&B.GlowLayer){glow=new B.GlowLayer('Starfall reactor glow',scene,{mainTextureFixedSize:512,blurKernelSize:24});glow.intensity=.38;}
    async function load(kind){
      const file=FILES[kind];if(!file||disposed)return null;
      if(containers.has(file))return containers.get(file);if(pending.has(file))return pending.get(file);
      const request=B.SceneLoader.LoadAssetContainerAsync('assets/models/starfall/',file+'?v=4.1',scene,undefined,'.glb').then(c=>{
        if(disposed||scene.isDisposed){c.dispose();return null;}containers.set(file,c);onStatus(file,true);return c;
      }).catch(()=>{onStatus(file,false);return null;}).finally(()=>pending.delete(file));pending.set(file,request);return request;
    }
    async function attach(root,kind,scale=1){
      if(!root||disposed)return false;
      const fallback=root.getChildMeshes().filter(m=>!['playerShieldRing','shieldEnemyRing'].includes(m.name));
      roots.add(root);root.onDisposeObservable.add(()=>roots.delete(root));
      const container=await load(kind);
      if(!container||disposed||root.isDisposed())return false;
      const entry=container.instantiateModelsToScene(name=>'StarfallGLB_'+name,false,{doNotInstantiate:false});
      for(const node of entry.rootNodes){node.parent=root;node.scaling.scaleInPlace(scale);node.getChildMeshes().forEach(mesh=>{mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=false;});}
      fallback.forEach(mesh=>mesh.setEnabled(false));root.metadata={...(root.metadata||{}),starfallGLB:kind};
      return true;
    }
    function clearDecor(){while(decor.length)decor.pop().dispose();}
    // Modelled on the two aft reactor outlets of the Meridian GLB.
    function thrusters(root,scale){
      const blue=new B.StandardMaterial('Ion exhaust sheath',scene);
      blue.disableLighting=true;blue.emissiveColor=B.Color3.FromHexString('#598dff');blue.alpha=.43;
      const white=new B.StandardMaterial('Ion exhaust core',scene);
      white.disableLighting=true;white.emissiveColor=B.Color3.FromHexString('#a7ecff');white.alpha=.93;
      const mount=new B.TransformNode('Meridian exhaust',scene);mount.parent=root;
      mount.position.set(0,.27*scale,-2.14*scale);mount.scaling.setAll(scale);
      for(const [radius,length,mat] of [[.185,1.06,blue],[.095,.70,white]]){
        const pair=[-1.38,1.38].map(x=>{
          const jet=B.MeshBuilder.CreateCylinder('Ion jet',{diameterTop:0,diameterBottom:radius*2,height:length,tessellation:10},scene);
          jet.position.set(x,0,-length*.5);jet.rotation.x=-Math.PI/2;jet.material=mat;return jet;
        });
        const mesh=B.Mesh.MergeMeshes(pair,true);mesh.parent=mount;mesh.isPickable=false;
      }
      return mount;
    }
    async function theme(index){
      const token=++generation;clearDecor();
      // A neutral fill preserves object colours while the directional rim reflects each sector.
      const lightPairs=[
        ['#ffe7c6','#78baff'],['#ffd7ae','#b1a3ee'],['#fae0ff','#8ee0fb'],
        ['#ffd4bc','#b9b8ff'],['#daefff','#85cec9'],['#ffd6bc','#a3bedf'],
      ];
      const [sun,edge]=lightPairs[index%lightPairs.length];
      key.diffuse=B.Color3.FromHexString(sun);rim.diffuse=B.Color3.FromHexString(edge);
      const kind=[3,7,10,11,17].includes(index)?'boss':'ring';const asset=await load(kind);
      if(!asset||disposed||token!==generation)return;
      const root=new B.TransformNode('Distant sector landmark',scene);root.position.set(index%2?22:-20,7,155);root.rotation.y=Math.PI;root.scaling.setAll(kind==='boss'?3.8:2.4);decor.push(root);void attach(root,kind);
      const rock=await load(index%4===0?'ice':'rock');if(!rock||disposed||token!==generation)return;
      const count=quality.compact ? 5 : 9;
      for(let i=0;i<count;i++){
        const r=new B.TransformNode('Asteroid horizon',scene),phase=i*2.39996+index*.75;
        r.metadata={orbit:{phase,depth:60+i*11,side:i%2?1:-1,height:Math.sin(phase)*.33+.08}};
        const radius=1.15+(i*7%5)*.24;
        r.scaling.set(radius*1.18,radius*(i%2 ? .68 : .93),radius*.84);
        r.rotation.set(phase*.37,phase*.61,phase*.19);
        positionHorizon(r);decor.push(r);void attach(r,index%4===0?'ice':'rock');
      }
    }
    function positionHorizon(root){
      const orbit=root.metadata.orbit,camera=scene.activeCamera;
      const depth=orbit.depth+Math.sin(orbit.phase)*5;
      const halfHeight=(depth-camera.position.z)*Math.tan(camera.fov/2);
      const halfWidth=halfHeight*scene.getEngine().getRenderWidth()/Math.max(1,scene.getEngine().getRenderHeight());
      root.position.set(orbit.side*(.66+.16*Math.cos(orbit.phase))*halfWidth,
        (orbit.height+.07*Math.sin(orbit.phase))*halfHeight,depth);
    }
    function update(dt,state){
      if(state.status!=='playing')return;
      for(const root of decor){
        const orbit=root.metadata?.orbit;
        if(!orbit)continue;
        orbit.phase+=dt*(state.input.boost ? .17 : .085);
        positionHorizon(root);root.rotation.y+=dt*.13;
      }
    }
    function dispose(){if(disposed)return;disposed=true;++generation;clearDecor();glow?.dispose();containers.forEach(c=>c.dispose());containers.clear();key.dispose();rim.dispose();roots.clear();}
    scene.onDisposeObservable.add(dispose);
    return {attach,thrusters,theme,update,dispose,containers,pending,roots,quality,load};
  }
  window.Starfall3D=Object.freeze({create,FILES});
})();
