// Test the shipped renderer on a separate local preview, without saved data.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const {crossing,bendPose,ranges}=require('../public/games/safari-tycoon/motion.js');
const herd=[0,1,2].map(i=>Array.from({length:1001},(_,k)=>crossing(i,k/1000)));
for(const poses of herd){
  assert.equal(poses[0].u,0);
  assert.equal(poses.at(-1).u,1);
  poses.forEach(({u},i)=>assert.ok(!i||u>=poses[i-1].u-1e-8));
}
assert.equal(new Set(herd.map(a=>a.findIndex(v=>v.u>0))).size,3);
assert.equal(new Set(herd.map(a=>a.findIndex(v=>v.u===1))).size,3);
assert.ok(herd[2].some((v,i)=>v.stopped>.99&&herd[0][i].walk>.95&&herd[1][i].walk>.95));
console.log('PASS 1001 crossing samples, distinct departures and arrivals, calf stops while adults walk');

// Exercise the same route samplers and sizes as the reserve, including
// itinerary wraparound. Angles are compared on the circle at 60 Hz.
for(const [id,sample] of ranges.entries()){
  let last,turns=0,peak=0;
  const tall=id<2,k=[32,27,42,37,32][id];
  for(let j=0;j<=60*660;j++){
    const plan=sample(j/60),pose=bendPose(plan,tall?79:63,k,tall);
    if(last){
      const delta=pose.yaw-last.yaw;
      const angle=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));
      const distance=Math.hypot(pose.dx-last.dx,pose.depth-last.depth);
      peak=Math.max(peak,angle*60);
      assert.ok(angle<.033&&distance<1.6,'sudden turn or position jump');
      if(angle>.002){
        assert.ok(distance>angle*k*.71,'turn in place');
        assert.ok(pose.step>0||last.step>0,'legs stopped during turn');
      }
      if(last.step>.08&&pose.step>.08)assert.ok(pose.travel>=last.travel,'stride reversed');
      if(last.stepping>0&&!plan.stepping)turns++;
    }
    last={...pose,stepping:plan.stepping};
  }
  assert.ok(turns>25);
  console.log('PASS',id,'turns',turns,'peak degrees/sec',Math.round(peak*180/Math.PI));
}
async function verify(page){
  await page.goto(pathToFileURL(process.argv[2]).href);
  await page.locator('#loading').waitFor({state:'hidden'});
  // Pause the normal loop, then step the real render function through
  // unmodified reserve state. No animation variables are patched.
  await page.locator('[data-do=pause]').click();
  const frames=await page.evaluate(async()=>{
    const scene=BABYLON.Engine.LastCreatedScene;
    const actors=['Guide','Guest','Birder','Zebra','Zebra:1','Zebra:2','Giraffe','Giraffe:1',
      'Impala','Impala:1','Impala:2','Crane','Crane:1'];
    const heads=scene.meshes.filter(m=>m.name.startsWith('Passenger'));
    const poses=[];
    for(let i=0;i<=90;i++){
      const time=.38*i;
      game.render({...s,site:sites[s.lot],photo:false,splash:0},time);
      poses.push({
        x:actors.map(a=>scene.getMeshByName(a).parent.position.x),
        heads:['ImpalaNeck','ImpalaNeck:1','ImpalaNeck:2','CraneNeck','CraneNeck:1']
          .map(a=>scene.getMeshByName(a).rotation.z),
        joints:['ImpalaLower0','ImpalaLower1:1','ImpalaLower2:2','CraneLower0','CraneLower1:1']
          .map(a=>scene.getMeshByName(a).rotation.z),
        looks:heads.map(h=>h.rotation.y),
        ears:['Ear1','Ear11','Ear12'].map(name=>scene.getMeshByName(name).rotation.y)
      });
      if(i%6===0)await new Promise(requestAnimationFrame);
    }
    return poses;
  });
  assert.equal(frames[0].looks.length,6);
  for(const key of ['x','looks','ears','heads','joints']){
    const paths=frames[0][key].map((_,i)=>frames.map(f=>f[key][i]));
    for(const [i,a] of paths.entries()){
      assert.ok(Math.max(...a)-Math.min(...a)>(key==='x'?15:.08));
      for(const [k,b] of paths.entries()){
        if(k<=i)continue;
        // At least one is stopped while the other walks, in each direction.
        const alone=(a,b)=>a.some((v,j)=>j>0&&Math.abs(v-a[j-1])<.001&&Math.abs(b[j]-b[j-1])>1);
        if(key==='x')assert.ok(alone(a,b)&&alone(b,a),'shared walking schedule '+i+' and '+k);
        else{
          const delta=a.map((x,j)=>x-b[j]);
          assert.ok(Math.max(...delta)-Math.min(...delta)>.1,'locked pose');
        }
      }
    }
    console.log('PASS',key,paths.length,'distinct paths, 34.2 seconds');
  }
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']});
 try{
   const page=await b.newPage({viewport:{width:640,height:360}});
   await verify(page);
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,320));process.exitCode=1});
