(function(root) {
  'use strict';
  const data=root.CityAnimationData;
  const cache=new Map();
  function load(kind) {
    const a=data?.atlases[kind]; if(!a)return Promise.resolve(false);
    if(cache.has(a.url))return cache.get(a.url).ready;
    const item={img:new Image(),ok:false};
    item.ready=new Promise(resolve=>{
      item.img.onload=()=>{item.ok=item.img.width===a.width&&item.img.height===a.height;resolve(item.ok);};
      item.img.onerror=()=>resolve(false);
      item.img.src=a.url;
    });cache.set(a.url,item);return item.ready;
  }
  function draw(ctx,kind,clip,time,x,feet,height,dir=1,alpha=1) {
    const a=data?.atlases[kind],item=a&&cache.get(a.url);
    if(!item?.ok)return false;
    const c=a.clips[clip]||a.clips.idle;
    const n=c.loop?Math.floor(time*c.fps)%c.count:Math.min(c.count-1,Math.floor(time*c.fps));
    const f=a.frames[c.start+n], [sx,sy,sw,sh]=f.crop,s=height/a.referenceHeight;
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,feet);ctx.scale(dir,1);
    ctx.drawImage(item.img,sx,sy,sw,sh,-sw*s/2,-sh*s,sw*s,sh*s);ctx.restore();return true;
  }
  function prop(ctx,img,x,y,w,h,dir=1) {
    if(!img?.width)return;
    const crop=img.cityCropped?null:data?.originals[img.getAttribute?.('src')||img.citySource];
    const [sx,sy,sw,sh]=crop||[0,0,img.width,img.height];
    const s=Math.min(w/sw,h/sh),dw=sw*s,dh=sh*s;
    ctx.save();ctx.translate(x+w/2,y+h);ctx.scale(dir,1);
    ctx.drawImage(img.bitmap||img,sx,sy,sw,sh,-dw/2,-dh,dw,dh);ctx.restore();
  }
  // Joint coordinates in the first two rows of guardian-v21. Each outfit
  // repeats the same poses. Cut pieces once, retaining the original pixels.
  const parts = {
    body: [535,139,[505,1,607,1,607,95,571,99,556,138,543,147,514,139,516,110,510,90,505,82]],
    arm: [518,97,[466,85,520,82,532,91,531,106,518,110,506,111,499,131,464,130]],
    fist: [1188,97,[1175,94,1186,85,1196,93,1207,108,1219,103,1222,89,1251,87,1251,134,1201,136,1180,113]],
    thigh: [535,139,[515,127,544,135,570,150,569,163,552,173,517,151,513,142]],
    calf: [558,157,[544,151,557,146,570,151,579,173,604,181,605,205,546,205,547,169,542,160]],
    cast: [942,344,[871,211,1108,211,1108,352,965,352,952,347,920,347,886,357,870,345]]
  };
  const rigs=new Map();
  function slices(kind,img,offset){
    if(rigs.has(kind))return rigs.get(kind);
    const rig={};
    for(const [name,[px,py,points]] of Object.entries(parts)){
      const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2);
      const l=Math.min(...xs),t=Math.min(...ys),tile=document.createElement('canvas');
      tile.width=Math.max(...xs)-l;tile.height=Math.max(...ys)-t;
      const b=tile.getContext('2d');
      b.beginPath();
      for(let i=0;i<xs.length;i++)b.lineTo(xs[i]-l,ys[i]-t);
      b.closePath();b.clip();
      b.drawImage(img,l,t+offset,tile.width,tile.height,0,0,tile.width,tile.height);
      rig[name]={tile,x:l-px,y:t-py};
    }
    rigs.set(kind,rig);return rig;
  }
  // Absolute thigh and shin angles through contact, push, lift and reach.
  const stride=[[14,11],[42,21],[74,32],[91,55],[83,90],[47,100],[3,62],[-11,23]];
  const rad=Math.PI/180;
  function legAt(phase){
    const k=(phase%1)*stride.length,i=Math.floor(k),a=stride[i],b=stride[(i+1)%stride.length];
    const [hip,knee]=a.map((v,j)=>(v+(b[j]-v)*(k-i))*rad);
    const x=23*Math.cos(hip)-18*Math.sin(hip),y=23*Math.sin(hip)+18*Math.cos(hip);
    // Track the lower of the heel and toe as the shoe rolls off the ground.
    const floor=y+Math.max(-7*Math.sin(knee)+45*Math.cos(knee),40*Math.sin(knee)+35*Math.cos(knee));
    return {hip,knee,x,y,floor};
  }
  const quiet=root.matchMedia?.('(prefers-reduced-motion: reduce)');
  function guardian(ctx,kind,p,time,x,feet,height,alpha){
    const a=data?.atlases[kind],item=a&&cache.get(a.url);
    if(!item?.ok)return false;
    const hurt=p.invuln>1.35,air=!p.onGround,fire=p.castTime>0&&!hurt;
    const clip=hurt?'hurt':air?(p.vy<0?'rise':'fall'):fire?'shoot':p.running?'run':'idle';
    const still=quiet?.matches;
    const compression=still?0:Math.sin(Math.PI*p.landing/.16)*.085;
    const kick=fire&&!still?Math.sin(Math.PI*p.castTime/.145):0;
    ctx.save();ctx.translate(x,feet);ctx.scale(p.dir*height/200,height/200);
    ctx.translate(-kick*7,0);ctx.scale(1+compression*.35,1-compression);
    let ok=true;
    if((p.running||(air&&fire))&&!hurt&&typeof ctx.clip==='function'&&typeof Path2D!=='undefined'){
      const rig=slices(kind,item.img,Math.floor(a.frames[a.clips.run.start].crop[1]/418)*418);
      const phase=p.running?p.anim:.76,near=legAt(phase),far=legAt(phase+.5);
      const swing=Math.cos(phase*2*Math.PI);
      const lift=still?0:3*(1-Math.cos(phase*4*Math.PI));
      ctx.globalAlpha=alpha;
      ctx.translate(0,-Math.max(near.floor,far.floor)-lift);
      function piece(name,x,y,angle){
        const part=rig[name];ctx.save();ctx.translate(x,y);ctx.rotate(angle);
        ctx.drawImage(part.tile,part.x,part.y);ctx.restore();
      }
      function leg(l,dx){piece('thigh',dx,0,l.hip);piece('calf',dx+l.x,l.y,l.knee);}
      leg(far,4);
      if(!fire)piece('fist',24,-36,(70-74*swing)*rad);
      leg(near,-4);
      if(fire)piece('cast',0,0,-kick*.065);
      else {
        piece('body',0,0,still?0:swing*.032);
        piece('arm',-15,-42,(-80+79*swing)*rad);
      }
    }else{
      if(!still){
        if(hurt)ctx.rotate(-.14*Math.sin(Math.PI*(p.invuln-1.35)/.25));
        else if(air)ctx.rotate(.10*Math.max(-1,Math.min(1,p.vy/500)));
        else ctx.scale(1,1+.012*Math.sin(time*3));
      }
      // The standing cast includes the energy flare to the right of the body.
      ok=draw(ctx,kind,clip,time,fire?42:0,0,200,1,alpha);
    }
    ctx.restore();return ok;
  }
  root.CityAnimation={load,draw,prop,guardian};
})(typeof window!=='undefined'?window:globalThis);
