import {frames,locks} from "./signal-clouds.mjs";
const ink=0x283b52,ivory=0xffe6bf,gold=0xffc558,sea=0x26baaf,coral=0xdf654e;
const dyes=[sea,coral,gold];
export function signalCourse(s,root,sign,kite){
  const {box,ball,joint,tube,gem,round}=s;
  const rigs=frames.map((f,i)=>{
    const rim=joint(root,f.x,f.height+1.1,0);
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6,r=1.56;
      box(rim,n%3===0?ivory:dyes[i],r*Math.cos(a),r*Math.sin(a),0,.83,.16,.15,a+Math.PI/2);
    }
    const marker=joint(rim);
    for(let n=0;n<=i;n++)gem(marker,dyes[i],(n-i*.5)*.19,0,0,.17,.35,.09);
    const wheel=joint(root,f.post,.98,.57);
    tube(root,ink,f.post,.5,.6,.19,1,.19);
    for(let n=0;n<6;n++){
      const a=n*Math.PI/3;
      box(wheel,ivory,Math.cos(a)*.3,Math.sin(a)*.3,0,.63,.07,.09,a);
      ball(wheel,dyes[i],Math.cos(a)*.63,Math.sin(a)*.63,0,.16,.16,.16);
    }
    box(root,ink,f.mat,.04,0,1.8,.13,2.6);
    for(const dx of [-.55,0,.55])box(root,gold,f.mat+dx,.13,0,.16,.055,2.25);
    const mast=joint(root,f.post,0,1.5);tube(mast,ink,0,1.65,0,.10,3.3,.10);
    const flag=joint(mast,0,3.15,0);box(flag,dyes[i],.34,0,0,.7,.31,.06);
    sign(root,["I · DIAMOND","II · STRIPE","III · TAIL"][i],f.post,2.15,1.48,2.2,.43);
    return {rim,marker,wheel,flag};
  });
  round(root,sea,47.5,.07,0,2.4,.15,2.35);
  const spiral=Array.from({length:12},(_,i)=>{
    const streamer=joint(root);gem(streamer,i%2?sea:ivory,0,0,0,.14,.28,.10);return streamer;
  });
  const posts=locks.map((x,i)=>{
    const post=joint(root,x,0,.9);box(post,ink,0,.72,0,.36,1.43,.5);
    const light=joint(post,0,1.59,0);gem(light,gold,0,0,0,.42,.42,.25);
    sign(post,["I","II","III"][i],0,.89,-.28,.37,.36);return light;
  });
  const rival=joint(root),body=kite(rival,1,.78,0);body.scaling.x=1.28;
  for(const dx of [-.5,.5])gem(rival,ink,dx,.02,-.13,.62,.27,.13,dx*.45);
  const trail=[];
  for(let side of [-1,1]){
    let parent=joint(rival,side*.42,-.1,0);
    for(let n=0;n<6;n++){
      const link=joint(parent,n?-.32:0,n?0:-.12,0);
      box(link,n%2?ivory:coral,-.16,0,0,.34,.13,.06);
      trail.push(link);parent=link;
    }
  }
  const ramp=joint(root,57.8,.05,0);
  box(ramp,ink,0,0,0,2.2,.19,2.4);
  for(const v of [-.6,0,.6])box(ramp,gold,v,.13,0,.14,.045,2.22);
  return (g,t)=>{
    rigs.forEach(({rim,marker,wheel,flag},i)=>{
      const active=g.step===i*2,aligned=g.step>=i*2+2;
      const clicks=aligned?frames[i].turns:g.step===i*2+1?g.a.turns:0;
      const loose=g.step>=6&&g.step<=7+i;
      const target=loose?1.02+.37*Math.sin(t*3+i):aligned?1.23:.33+clicks*.44;
      rim.rotation.y+=(target-rim.rotation.y)*.22;marker.setEnabled(active);
      marker.rotation.y=t*1.8;wheel.rotation.z=clicks*Math.PI/2;
      flag.rotation.y=.14*Math.sin(t*3+i);flag.rotation.z=aligned?.02:-.43+.09*Math.sin(t*2+i);
    });
    spiral.forEach((v,i)=>{const a=t*2+i*Math.PI/3;
      v.position.set(47.5+Math.cos(a)*.85,.35+((i*.28+t*1.4)%3.4),Math.sin(a)*.7);});
    rival.setEnabled(g.step>=6);rival.position.set(g.racerX,(g.racing?2.35:2.82)+.22*Math.sin(t*3),.32);
    rival.rotation.z=.19*Math.sin(t*2);trail.forEach((p,i)=>p.rotation.z=.16*Math.sin(t*6-i));
    posts.forEach((p,i)=>{p.scaling.setAll(g.step>7+i?1.25:g.step===7+i&&g.ready?1.42: .8);p.rotation.y=t*.7;});
    ramp.rotation.z=g.won?.19:0;
  };
}
