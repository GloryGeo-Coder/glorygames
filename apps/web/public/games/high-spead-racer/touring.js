window.Touring=(()=>{
 let asset;
 const specs={
  'veyra-starter':[0,.94,.02,0,[1,.55,.14],[.65,.14,.052]],
  'mclaren-senna':[1,.86,.012,-.105,[1,.19,.084],[.79,.025,.04]],
  'dodge-challenger':[2,.97,.036,.08,[1,.74,.18],[.95,.53,.052]],
  'porsche-911-gt2':[3,.89,.023,.012,[.53,.88,1],[.55,.59,.67]],
  'audi-r8':[4,.93,.015,-.012,[.09,.68,1],[.025,.29,.71]]
 };
 function load(app,done){
  app.assets.loadFromUrl('assets/bayline/touring.glb?v=4','container',(err,a)=>{asset=a?.resource;done(err)});
 }
 function install(shell,id){
  if(!asset||!specs[id]||shell.touring||shell.findByName('Steering'))return;
  const [index,size,height,z,accent,paint]=specs[id],root=asset.instantiateRenderEntity();
  shell.touring=root;shell.addChild(root);
  root.setLocalScale(size,size,size);root.setLocalPosition(0,height,z);
  for(let n=0;n<5;n++)for(const key of ['Specification','Fascia','Profile'])root.findByName(key+n).enabled=n===index;
  root.profile=root.findByName('Profile'+index);
  const cache=new Map();
  for(const r of root.findComponents('render'))for(const mi of r.meshInstances){
   const base=mi.material,name=base.name;
   if(!['VDO amber','Copper thread','Ceramic metallic paint','Midnight glass','Nappa'].includes(name))continue;
   if(!cache.has(base)){
    const m=base.clone();cache.set(base,m);
    if(name==='Midnight glass'){m.opacity=.085;m.blendType=pc.BLEND_NORMAL;m.depthWrite=false}
    else if(name==='Ceramic metallic paint'){m.diffuse.set(...paint);m.name='Cabin lacquer'}
    else if(name==='Nappa')m.diffuse.set(...accent.map(x=>.06+.08*x));
    else{m.diffuse.set(...accent);m.emissive.set(...accent.map(x=>x*(name==='VDO amber'?.95:.14)))}
    m.update();
   }
   mi.material=cache.get(base);
  }
  root.once('destroy',()=>cache.forEach(m=>m.destroy()));
 }
 const art=window.RacerCityArt;
 if(art){
  const original=art.makeAtlas;
  art.makeAtlas=(pc,device)=>{
   const base=original(pc,device),src=base.getSource?.();
   if(!src||device.maxTextureSize<2048||window.Racer3D?.qualityFor()?.compact)return base;
   const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
   const ctx=canvas.getContext('2d');ctx.drawImage(src,0,0,2048,2048);
   let seed=405;
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const data=ctx.getImageData(0,0,2048,1024),pixels=data.data;
   for(let i=0;i<pixels.length;i+=4){
    const grit=(rnd()+rnd()-1)*23+(rnd()>.994?43:0);
    for(let c=0;c<3;c++)pixels[i+c]+=grit;
   }
   ctx.putImageData(data,0,0);
   ctx.strokeStyle='#0715279c';
   for(let i=0;i<24;i++){
    let x=rnd()*2048,y=rnd()*840;
    ctx.beginPath();ctx.moveTo(x,y);
    for(let j=0;j<24;j++)ctx.lineTo(x+=rnd()*18-8,y+=rnd()*7);
    ctx.stroke();
   }
   for(let i=0;i<4900;i++){
    ctx.fillStyle=i%3?'#bedfff20':'#000a172b';
    ctx.fillRect(rnd()*2048,rnd()*1015,1+rnd()*1.4,2+rnd()*7);
   }
   // Window louvres, metal seams and uneven runoff. Keep the sign UVs intact.
   for(let y=1026;y<2046;y+=6){
    ctx.fillStyle='#08162332';ctx.fillRect(4,y,1016,1.4);
   }
   for(let x=8;x<1016;x+=16){
    ctx.fillStyle='#040e1d50';ctx.fillRect(x,1028,2,1014);
    ctx.fillStyle='#dfedff2d';ctx.fillRect(x+2,1028,1,1014);
    for(let j=0;j<10;j++)ctx.fillRect(x+rnd()*15,1028+rnd()*980,1,rnd()*34);
   }
   const texture=new pc.Texture(device,{name:'Veyra wet aggregate and glass',width:2048,height:2048,mipmaps:true});
   texture.setSource(canvas);base.destroy();return texture;
  };
 }
 return {load,install};
})();
