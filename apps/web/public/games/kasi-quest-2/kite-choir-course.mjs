import {voices} from "./kite-choir.mjs";

const ink=0x253548, flax=0xffeac0, amber=0xfaba52, sea=0x35d7cb,rose=0xed6e76;
const dyes=[sea,rose,amber];
function glyph(s,parent,shape,colour){
  if(shape===0){
    for(let n=0;n<8;n++){const a=n*Math.PI/4;s.box(parent,colour,.34*Math.cos(a),.34*Math.sin(a),0,.29,.1,.08,a+Math.PI/2)}
  }else if(shape===1)s.gem(parent,colour,0,0,0,.67,.78,.09);
  else{
    s.box(parent,colour,0,-.17,0,.11,.39,.08);
    for(const d of [-1,1])s.box(parent,colour,d*.14,.14,0,.12,.53,.08,-d*.56);
  }
}
export function choirCourse(s,root,sign,kite){
  const {joint,box,ball,gem,round,tube}=s;
  const rigs=voices.map((v,i)=>{
    for(const mat of [v.mat,v.returnMat]){
      box(root,ink,mat,.04,0,1.65,.09,2.35);
      for(const dx of [-.48,0,.48])box(root,dyes[i],mat+dx,.10,0,.15,.05,2.14);
    }
    const stand=joint(root,v.post,0,.8);
    tube(stand,ink,0,.90,.1,.13,1.8,.13);round(stand,ink,0,1.8,0,1.16,1.16,.18);
    const dial=[0,1,2].map(shape=>{const group=joint(stand,0,1.8,-.15);glyph(s,group,shape,flax);return group});
    sign(stand,"RX "+(i+1),0,.92,-.15,.79,.34);
    const beacon=joint(root,v.x,3.6,.25);
    const wing=kite(beacon,i,.82,2);wing.scaling.x=1.12;
    const badge=joint(beacon,0,.03,-.28);badge.scaling.setAll(.65);glyph(s,badge,v.shape,ink);
    const pennant=joint(root,v.post,3.12,.92);
    box(pennant,ink,0,-.65,0,.075,1.4,.075);box(pennant,dyes[i],.44,.03,0,.92,.32,.05);
    return {dial,beacon,pennant};
  });
  const pad=joint(root,49,.035,0);round(pad,ink,0,0,0,2.15,.16,2.15);round(pad,amber,0,.115,0,1.62,.09,1.62);
  const echo=joint(root,49,.14,0);
  ball(echo,sea,0,1.63,0,.56,.58,.49);box(echo,ink,0,1.66,-.25,.44,.13,.07);
  box(echo,sea,0,1.10,0,.53,.62,.36);
  for(const d of [-1,1]){box(echo,sea,d*.2,.47,0,.18,.75,.20,-d*.09);box(echo,sea,d*.36,.95,0,.16,.61,.18,d*.2)}
  const halo=joint(echo,0,.18,0);for(let n=0;n<10;n++){const a=n*Math.PI/5;gem(halo,flax,.82*Math.cos(a),0,.82*Math.sin(a),.12,.12,.12)}
  const chorus=Array.from({length:7},(_,i)=>{
    const bird=kite(root,i%3,i===3?1.2:.72,2+i%2);
    bird.scaling.x*=1.18;
    const tip=joint(bird,.47,.03,0);
    for(let n=0;n<4;n++)box(tip,n%2?flax:dyes[i%3],.20+n*.35,-.07*n,0,.38,.105,.06,-.19);
    return bird;
  });
  const stage=joint(root,3,0,.35);
  const lamps=Array.from({length:7},(_,i)=>{
    const group=joint(stage,-.96+i*.32,.78,.28);box(group,dyes[i%3],0,0,0,.21,.28,.17);return group;
  });
  return (g,t)=>{
    rigs.forEach(({dial,beacon,pennant},i)=>{
      const tuned=g.step>2+i*2, active=g.voiceIndex===i;
      dial.forEach((node,n)=>node.setEnabled(n===(tuned?voices[i].shape:g.tuning&&active?g.a.dial:0)));
      beacon.position.x=active?g.callerX:voices[i].x;
      beacon.position.y=active?g.callerY:3.52+.16*Math.sin(t*2+i);
      beacon.scaling.setAll(tuned&&!g.returning?.9:active&&g.ready&&g.returning?1.18:1);
      beacon.rotation.z=.13*Math.sin(t*2.8+i)+(g.returning?-.22:.17);
      pennant.rotation.y=(g.wind>0?0:Math.PI)+.14*Math.sin(t*4+i);
    });
    echo.setEnabled(g.echo);halo.rotation.y=t*1.6;
    const home=g.step>=11,centre=home?6:g.returning?g.voice.x:g.step===7?49:g.voice.post;
    chorus.forEach((bird,i)=>{
      const d=i-3;
      bird.position.set(centre+d*(home?1.28:1.12),home?5.75-.13*d*d:5.55+.22*Math.cos(t*1.7+i)-.08*d*d,2.8+Math.abs(d)*.19);
      bird.rotation.z=.18*Math.sin(t*2+i)+(home?d*.08:g.wind*.21);
    });
    lamps.forEach((lamp,i)=>{lamp.setEnabled(g.won||i<Math.floor(g.step/2));lamp.scaling.y=g.won?1.15+.48*Math.sin(t*4+i):1});
  };
}
