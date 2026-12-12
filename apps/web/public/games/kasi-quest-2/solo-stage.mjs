import {stages} from "./eight-stages.mjs";
export function soloStage(s,root,sign){
  const {joint,round,box,disc,gem}=s, brass=0xffc860, ink=0x253951;
  const towers=stages.map(({name,x,colour},i)=>{
    const n=joint(root,x,0, i%2?1.6:.55),height=i>=3&&i<6?3.3:1.85;
    box(n,ink,0,height/2,0,.18,height,.21);
    const lamp=joint(n,0,height,.03);
    disc(lamp,colour,0,0,0,.56,.56,.14);
    sign(n,name.toUpperCase(),0,height+.50,0,1.98,.32);
    return lamp;
  });
  const motor=joint(root,0,0,2.2);
  round(motor,ink,0,2.15,0,2.45,2.95,.91);
  sign(motor,"SOLO ENGINE",0,3.25,-.52,2.30,.44);
  const meters=stages.map(({colour},i)=>{const meter=joint(motor,(i-3.5)*.24,1.36,-.55);box(meter,colour,0,.5,0,.13,1,.08);return meter});
  const arms=[-1,1].map(side=>{
    const arm=joint(motor,side*1.15,2.54,0);
    box(arm,brass,side*.53,0,0,1.1,.19,.22);
    gem(arm,0xe38877,side*1.15,0,0,.42,.55,.44);return arm;
  });
  const wave=joint(root);
  for(let i=-3;i<=3;i++)gem(wave, i%2?0xffe091:0x65dacd,0,.22,i*.27,.17,.39,.38);
  const mat=joint(root);
  for(let i=-2;i<=2;i++)box(mat,i%2?brass:ink,i*.26,.04,-.10,.24,.08,1.3);
  const echo=joint(root,stages[6].x,0,.05), double=s.person(echo,0,0,0,1);
  sign(echo,"ECHO HOLD",0,2.25,0,1.8,.33);
  const arch=joint(root,3.4,0,1.85);
  for(const x of [-2.4,2.4])box(arch,ink,x,2,0,.21,4,.25);
  box(arch,brass,0,4,0,5.1,.19,.25);
  const lanterns=stages.map(({colour},i)=>{
    const x=(i-3.5)*.62, y=3.52+.22*Math.cos((i-3.5)*.5);
    box(arch,ink,x,(4+y)/2,0,.05,4-y,.05);
    const lamp=joint(arch,x,y,-.04);gem(lamp,colour,0,0,0,.39,.56,.33);
    return lamp;
  });
  const singer=s.person(root,3.4,0,1.05,0);
  let mx;
  return(g,t,dt,reduced)=>{
    const target=g.station.x+1.85;
    mx=mx==null||reduced?target:mx+(target-mx)*(1-Math.exp(-3*dt));
    motor.position.x=mx;motor.position.y=.17*Math.sin(t*2.8);
    arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(.45+.40*Math.sin(t*4+i)));
    meters.forEach((m,i)=>m.scaling.y=.32+.64*Math.abs(Math.sin(t*4.2+i)));
    towers.forEach((lamp,i)=>{
      const signal=g.voice===i,active=i===g.step-1;
      lamp.scaling.setAll(signal?1.5:active?1.14+.14*Math.sin(t*5):i<g.lit?.84:.30);
    });
    mat.setEnabled(g.flight);mat.position.x=g.launchX;
    lanterns.forEach((lamp,i)=>lamp.scaling.setAll(g.voice===i?1.65:i<g.lit?.89:.35));
    wave.setEnabled(g.wave);wave.position.set(g.station.x+3.3-6.6*g.phase,.03,-.10);
    wave.scaling.y=g.crest?1.4:.5;
    echo.setEnabled(g.step===8);double.animate(t,"mix",1);
    singer.animate(t,g.won?"dance":"point",1);
  };
}
