const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../public/games/word-dash/flight-art.js'),'utf8');

function scene(width,height,reduced=false) {
  let resize,paintCount=0;
  const box={width,height},calls=[];
  const context=new Proxy({},{
    get(obj,key) {
      if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>({addColorStop(){}});
      return (...args)=>calls.push([key,...args]);
    }
  });
  const canvas={getContext:()=>context,getBoundingClientRect:()=>box};
  const art=vm.runInNewContext(source+'\nflightArt(canvas)',{
    canvas,devicePixelRatio:2,matchMedia:()=>({matches:reduced}),
    ResizeObserver:class {constructor(fn){resize=fn}observe(){resize()}},
    document:{createElement:()=>({getContext(){paintCount++;return context}})}
  });
  return {art,calls,paints:()=>paintCount,resize(w,h){Object.assign(box,{width:w,height:h});resize()}};
}

for(const [width,height] of [[318,262],[306,314],[374,590],[978,563]]) {
  test('Word Dash keeps labels, rocks and shots together at '+width+'x'+height,()=>{
    const {art,calls}=scene(width,height);
    const t={x:.74,y:.1,index:0,word:'POWER'};
    const cy=art.contactY(t.y)*height;
    assert.ok(cy>=45.99);
    assert.ok(art.contactY(.15)>art.contactY(.1));
    assert.ok(Math.abs(art.contactY(.82)-.82)<1e-8);
    art.draw(.01,0,false,[]);
    calls.length=0;
    art.fire(t.x,t.y,false);
    art.draw(.01,0,false,[t]);
    for(const method of ['translate','lineTo']){
      assert.ok(calls.some(([name,x,y])=>name===method&&x===width*t.x&&y===cy));
    }
  });
}

test('Word Dash paints the sky once per sector or resize',()=>{
  const s=scene(900,500);
  for(let i=0;i<4;i++)s.art.draw(.02,0,i===0,[]);
  assert.equal(s.paints(),1);
  s.art.draw(.02,1,false,[]);
  assert.equal(s.paints(),2);
  s.resize(360,600);s.art.draw(.02,1,false,[]);
  assert.equal(s.paints(),3);
});

test('Word Dash freezes ambient motion while paused or in reduced motion',()=>{
  for(const reduced of [true,false]){
    const s=scene(320,540,reduced);
    s.art.draw(.02,0,false,[]);
    const frame=()=>{s.calls.length=0;s.art.draw(reduced?.05:0,0,false,[]);return s.calls.slice()};
    assert.deepEqual(frame(),frame());
  }
});
