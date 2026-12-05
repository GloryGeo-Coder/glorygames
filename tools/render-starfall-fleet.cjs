// Bake transparent compatibility views directly from the original GLBs.
// Run with playwright-core available and optionally CHROME_PATH set.
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright-core');
const root=path.join(__dirname,'../apps/web/public/games/space-dodger');
const names=['sunskipper','skate','needle','bastion','mantle','halo','crescent','orchid'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage();
  await p.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<canvas width="640" height="640"></canvas><script src="/vendor/babylon-9.31.0.js"></script><script src="/vendor/babylon-loaders-9.31.0.min.js"></script>'});
    return route.fulfill({path:path.join(root,url.pathname)});
  });
  await p.goto('https://fleet.test/');
  const views=await p.evaluate(async names=>{
    const B=BABYLON,canvas=document.querySelector('canvas'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,alpha:true});
    const scene=new B.Scene(engine);scene.clearColor=new B.Color4(0,0,0,0);
    const camera=new B.FreeCamera('camera',new B.Vector3(0,10,-4),scene);
    camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
    new B.HemisphericLight('fill',new B.Vector3(0,1,0),scene).intensity=.68;
    const key=new B.DirectionalLight('sun',new B.Vector3(.55,-.85,.25),scene);key.intensity=2.25;
    const rim=new B.DirectionalLight('rim',new B.Vector3(-.6,-.1,-1),scene);rim.diffuse=new B.Color3(.2,.64,1);rim.intensity=2;
    const views={};
    for(const [i,name] of names.entries()){
      const model=await B.SceneLoader.LoadAssetContainerAsync('/assets/models/starfall/',name+'.glb',scene);
      model.addAllToScene();
      for(const beauty of i?[false]:[false,true]){
        camera.position.set(...(beauty?[6,6,8]:i?[0,10,4]:[0,10,-4]));
        camera.setTarget(B.Vector3.Zero());
        const radius=beauty?3.12:i?2.18:2.65;
        camera.orthoLeft=camera.orthoBottom=-radius;camera.orthoRight=camera.orthoTop=radius;
        await scene.whenReadyAsync();scene.render();scene.render();
        views[beauty?'sunskipper-portrait':name]=canvas.toDataURL('image/webp',.94).split(',')[1];
      }
      model.removeAllFromScene();model.dispose();
    }
    engine.dispose();return views;
  },process.argv.includes('--player')?names.slice(0,1):names);
  const dir=path.join(root,'assets/fleet');fs.mkdirSync(dir,{recursive:true});
  for(const [name,data] of Object.entries(views))fs.writeFileSync(path.join(dir,name+'.webp'),Buffer.from(data,'base64'));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
