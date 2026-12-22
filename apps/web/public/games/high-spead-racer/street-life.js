window.inBayTunnel=m=>(m>=155&&m<249)||(m>=872&&m<972);
// First Green street life. Placement is measured from the unchanged route axis.
window.VeyraStreet=function(pc,app,group,route,quality,layers,vehicles){
  const {line,slope}=window.RacerTour,scale=window.RacerDriving.DISTANCE_SCALE;
  const compact=quality.compact,reduced=quality.reducedMotion;
  const tube=window.inBayTunnel;
  const stand=m=>m>=1543&&m<1682;
  const kitItems=[];
  // Each articulated vertex carries its shoulder in the first texture coordinate.
  // Rotate a complete sleeve, hand and flag together about that joint.
  const crowd=new pc.ShaderMaterial({
    uniqueName:'VeyraFestival',attributes:{vertex_position:pc.SEMANTIC_POSITION,vertex_color:pc.SEMANTIC_COLOR,vertex_normal:pc.SEMANTIC_NORMAL,vertex_texCoord0:pc.SEMANTIC_TEXCOORD0},
    vertexGLSL:`
      attribute vec3 vertex_position;
      attribute vec4 vertex_color;
      attribute vec3 vertex_normal;
      attribute vec2 vertex_texCoord0;
      uniform mat4 matrix_model;
      uniform mat4 matrix_viewProjection;
      uniform float cheering;
      uniform float seed;
      uniform float signalFlag;
      varying vec3 lit;
      void main(){
        vec3 p=vertex_position;
        vec2 joint=vertex_texCoord0;
        float phase=seed*7.91+joint.x*4.27;
        if(joint.y>1.){
          float a=(.24+.105*sin(seed)+.22*signalFlag)*sin(cheering*(3.6+.7*sin(phase))+phase);
          vec2 d=p.xy-joint;
          p.xy=joint+mat2(cos(a),sin(a),-sin(a),cos(a))*d;
          if(signalFlag>.5&&p.y>2.)p.z+=.072*sin(p.x*13.+cheering*12.);
        }
        if(signalFlag<.5)p.y*=1.+.061*sin(seed*3.7);
        vec4 w=matrix_model*vec4(p,1.);
        vec3 n=normalize(mat3(matrix_model)*vertex_normal);
        float shade=.74+.31*max(0.,dot(n,normalize(vec3(.45,1.,.38))));
        vec3 c=pow(max(vertex_color.rgb,vec3(.002)),vec3(.45455));
        if(signalFlag<.5 && p.y>.61 && p.y<1.35)c*=.94+.38*cos(vec3(seed)+vec3(.3,2.4,4.6));
        lit=c*shade*(.86+.14*cos(seed+vertex_position.x*1.8))+vec3(.03,.069,.113)*max(0.,n.y);
        gl_Position=matrix_viewProjection*w;
        lit=mix(lit,vec3(.16,.21,.32),smoothstep(46.,146.,gl_Position.w));
      }`,
    fragmentGLSL:`varying vec3 lit;void main(){gl_FragColor=vec4(lit,1.);}`
  });
  crowd.cull=pc.CULLFACE_NONE;crowd.setParameter('cheering',0);crowd.update();
  let latest=0,elapsed=0;
  app.assets.loadFromUrl('assets/bayline/street.glb','container',(err,asset)=>{
    if(err){console.warn('Street kit unavailable',err);return}
    const library=asset.resource.instantiateRenderEntity();
    function place(name,m,side,offset,height,yaw=0){
      const at=m/scale,crane=name==='PortCrane',part=library.findByName(name).clone();
      part.enabled=false;group.addChild(part);
      const angle=-Math.atan(slope(route,at))*180/Math.PI;
      part.setLocalEulerAngles(0,crane?yaw:angle-90*side+yaw,0);
      for(const r of part.findComponents('render')){
        r.castShadows=false;
        r.layers=crane?layers:[pc.LAYERID_WORLD];
        for(const mi of r.meshInstances){
          mi.material=crowd;
          mi.setParameter('seed',m+height*19);
          mi.setParameter('signalFlag',name==='Marshal'?1:0);
        }
      }
      kitItems.push({part,at,x:line(route,at)+offset*side,height,crane});
    }
    for(const side of [-1,1]){
      for(let i=0;i<235;i++){
        const m=i*7+3;
        if(tube(m)||stand(m)||m>665&&side>0||m>970&&m<1350)continue;
        if(m>105&&m<300||m>650&&m<1350&&i%3||i%5===3)continue;
        place(i%2?'SpectatorsA':'SpectatorsB',m,side,8.16,.09);
      }
    }
    for(const m of [18,148,258,303,463,643,859,990,1339,1511,1560,1642,1656])
      place('Marshal',m,-1,7.97,.25,17);
    for(let i=0;i<23;i++){
      for(let row=0;row<(compact?2:4);row++){
        place(row===0&&i%3===1?'SpectatorsA':'Supporters',1548+i*5.84,-1,8.98+row*1.52,.88+row*.85,i%2?5:-5);
      }
    }
    for(const [m,x,yaw] of [[791,43,32],[1022,60,-27],[1105,58,25],[1372,50,42],[1422,44,-22],[1596,41,26],[1716,56,39]])
      place('PortCrane',m,1,x,0,yaw);
    library.destroy();position(latest);
  });
  function position(s){
    const base=line(route,s);
    for(const {part,at,x,height,crane} of kitItems){
      const z=s+8-at;
      part.enabled=z>-(crane?206:compact?56:89)&&z<(crane?56:22);
      if(part.enabled)part.setLocalPosition(x-base,height,z);
    }
  }
  // Continuous tunnel shell with recesses, service conduits and repeated light bays.
  function architecture(g,start,pos){
    for(let k=0;k<48;k+=2){
      const m=(start+k+1)*scale,z=-k,x=pos(k);
      function ribbon(a,y,b,h,c,t=c,depth=2){
        const next=pos(k+depth);
        g.quad([x+a,y,z],[next+a,y,z-depth],[next+b,h,z-depth],[x+b,h,z],c,t);
      }
      if(tube(m)){
        const portal=!tube(m-2*scale)||!tube(m+2*scale);
        const rib=portal||k%8===0;
        for(const side of [-1,1]){
          const w=side*7.65;
          ribbon(w,0,w,3.1,'141f2d',k%4?'48515e':'353f4e');
          for(const y of [.76,.94,2.64,2.8])ribbon(w*.99,y,w*.99,y+.067,y===.94?'45dfff':'111827');
          if(k%6===0){
            g.box(x+w*.971,1.49,z,.12,1.01,1.06,'24323f');
            const a=x+w*.952;
            for(const dir of [-1,1]){
              const l=z+.39,f=z-.19;
              g.quad([a,1.96+dir*.42,l],[a,1.96+dir*.28,l],[a,1.96-dir*.06,f],[a,1.96+dir*.075,f],'ff9525','fff1a8');
            }
          }
          for(let i=0;i<12;i++){
            const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
            const at=q=>[w*Math.cos(q),3.04+5.66*Math.sin(q)];
            const A=at(a),B=at(b);
            const col=['455565','3b4e61','354151','2e384a','222c3a','161e2d'][i>>1];
            ribbon(...A,...B,col,i%2?col:'34445a');
            if(rib){
              const r=portal?.93:.97;
              const inner=q=>[x+w*r*Math.cos(q),3.04+5.66*r*Math.sin(q),z];
              g.quad([x+A[0],A[1],z],inner(a),inner(b),[x+B[0],B[1],z],'617483','232f42');
              ribbon(A[0]*r,inner(a)[1],B[0]*r,inner(b)[1],portal?'ffbb66':'101925',undefined,portal?.65:.21);
            }
          }
          for(const d of [3.25,5.47]){
            const h=3.04+5.66*Math.sqrt(1-(d/7.65)**2)-.14;
            ribbon(side*(d-.2),h,side*(d+.2),h-.23,'101725');
            if(k%6!==4)ribbon(side*(d-.11),h-.13,side*(d+.11),h-.26,d<4?'f2fbff':'ffc387');
          }
          if(portal){
            g.box(x+w,0,z,.67,4,.61,'4e6070');
            g.box(x+w,0,z+.32,.27,3.86,.07,'ffd083');
          }
        }
      }
      if(stand(m)){
        for(let j=0;j<4;j++){
          const edge=-8.19-1.52*j,h=.88+j*.85;
          ribbon(edge,h-.88,edge,h,'1a2332','646f81');
          ribbon(edge,h,edge-1.54,h,'414a57');
        }
        ribbon(-14.37,.1,-14.37,7.7,'1d293c','42556e');
        ribbon(-14.6,7.86,-7.83,6.78,'2c3a49','1e2b3f');
        ribbon(-7.8,6.69,-7.8,7.26,'0a1726','31665e');
        ribbon(-7.77,6.62,-7.77,6.73,'45f2bc');
        if(k%6===0){
          g.box(x-13.95,0,z,.24,7.81,.25,'475867');
          g.beam(x-14,7.54,x-7.85,6.6,z,.19,'9aa5ab');
          g.beam(x-14,5.22,x-10,6.94,z,.14,'80949f');
          g.box(x-9,6.37,z,1.1,.115,.49,'ffdd98');
        }
        if(k%12===0){
          g.box(x-7.79,.14,z,.18,6.74,.18,'283844');
          g.box(x-7.74,4.42,z,.12,1.91,.83,k%24?'25be8a':'fd8031');
        }
        ribbon(-7.16,.32,-7.16,1.24,k%4?'e46849':'ded9bf');
      }
    }
  }
  // Droplets inherit wheel velocity, spread out and fall back onto the road.
  const mist=new pc.Entity('Veyra tyre fans'),mesh=new pc.Mesh(app.graphicsDevice),m=new pc.ShaderMaterial({
    uniqueName:'TyreMist7',attributes:{vertex_position:pc.SEMANTIC_POSITION,vertex_color:pc.SEMANTIC_COLOR},
    vertexGLSL:`
      attribute vec3 vertex_position;
      attribute vec4 vertex_color;
      uniform mat4 matrix_model;
      uniform mat4 matrix_viewProjection;
      varying vec4 tint;
      void main(){
        tint=vertex_color;
        gl_Position=matrix_viewProjection*matrix_model*vec4(vertex_position,1.);
      }`,
    fragmentGLSL:`
      varying vec4 tint;
      void main(){
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
        gl_FragColor=vec4(tint.rgb,tint.a*(.53+.75*grain));
      }`
  });
  const seedMesh=window.RacerTour.geometry();
  seedMesh.box(0,-20,0,1,1,1,'000000');seedMesh.upload(mesh);
  m.blendType=pc.BLEND_NORMAL;m.depthWrite=false;m.cull=pc.CULLFACE_NONE;m.update();
  const instance=new pc.MeshInstance(mesh,m);instance.cull=false;
  mist.addComponent('render',{meshInstances:[instance],castShadows:false});group.addChild(mist);mist.enabled=false;
  const wake=[];
  let last=-9;
  function spray(s,car,slip,dt){
    if(!car||reduced||!dt)return;
    const base=line(route,s),speed=Math.min(1.4,(s-latest)/dt/31);
    if(speed<=0)return;
    if(s-last>.66){
      last=s;
      const cars=[car,...vehicles().filter(c=>c.enabled).map(c=>c.getLocalPosition()).filter(p=>p.z>-41&&p.z<11).slice(0,compact?1:4)];
      for(const p of cars)for(const sign of [-1,1]){
        if(p.y>.48)continue;
        const axis=s+8-p.z;
        const dir=slope(route,axis);
        wake.push({sign,x:base+p.x+sign*1.04-dir*1.8,z:axis-1.8,t:elapsed,
          seed:Math.random()*31,power:speed*(tube(axis*scale)?.36:1)*(1+Math.abs(slip)*.3)});
      }
    }
    const pos=[],col=[],idx=[];
    while(wake.length&&elapsed-wake[0].t>.44)wake.shift();
    for(const a of wake){
      const age=elapsed-a.t,fade=1-age/.44,fx=a.power*fade;
      const x=a.x-base+a.sign*age*4.1,y=.151+age*4.58-age*age*8.4,z=8+s-a.z-age*13;
      if(z>18)continue;
      const size=.32+age*2.34;
      let n=pos.length/3;
      pos.push(x,y,z);col.push(187,210,234,Math.min(139,119*fx));
      for(let i=0;i<=7;i++){
        const t=i*Math.PI*2/7;
        pos.push(x+Math.cos(t)*size,Math.max(.025,y+Math.sin(t)*size*.91),z);
        col.push(155,192,228,0);
        if(i)idx.push(n,n+i,n+i+1);
      }
      for(let j=0;j<(compact?3:8);j++){
        const angle=a.seed+2.4*j,px=x+Math.sin(angle)*size*.84,py=y+Math.cos(angle)*size*.8;
        if(py<.04)continue;
        const v=pos.length/3;
        pos.push(px,py,z,px+.024,py,z,px+.036*a.sign,py+.09,z+.16);
        col.push(186,215,251,Math.min(210,176*fx),216,232,255,Math.min(210,179*fx),205,220,255,0);
        idx.push(v,v+1,v+2);
      }
    }
    mist.enabled=idx.length>0;
    if(mist.enabled){mesh.setPositions(pos);mesh.setColors32(col);mesh.setIndices(idx);mesh.update(pc.PRIMITIVE_TRIANGLES)}
  }
  function update(s,car,slip,dt){
    if(s<latest||!car){wake.length=0;last=-9;mist.enabled=false}
    elapsed+=dt;
    crowd.setParameter('cheering',reduced?0:elapsed);
    spray(s,car,slip,dt);
    latest=s;position(s);
  }
  return {architecture,update,stand,tube};
};

