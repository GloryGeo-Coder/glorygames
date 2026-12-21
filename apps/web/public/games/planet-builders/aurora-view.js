// The three hatchlings leave their nursery orbits to escort the calf.
// The shared harbour keeps the cable car, beacon and windmills running.
function createAuroraView({B,P,X,root,scene,place,casters,rock,grove,surface,cradles,dome,reduced}){
  const group=new B.TransformNode('Aurora Passage',scene);
  group.parent=root;
  const brass=surface('Compass brass','VESSEL');
  const front=-14.7,aim=P(X,front,3);
  const altitude=h=>1.05+.72*h;
  function make(key,x,y,z,size=1,mat=brass){
    const o=place(key,X+x,y,z,size,mat,group);
    casters.push(o);return o;
  }
  const gates=AuroraPassage.goals.map((h,i)=>{
    const x=(i-1)*3.6,z=altitude(h);
    const base=z-2.32;
    make('SkyCrag',x,front,base,.91,rock).rotation.y=i*2;
    make('CloudGrove',x,front,base,.86,grove).rotation.y=i*2;
    make('NorthPlinth',x,front,base);
    const arch=make('SunArch',x,front,z);
    const dial=place('NorthDial',0,0,0,1,brass,arch);
    const lamp=new B.StandardMaterial('Gate light '+i,scene);
    lamp.emissiveColor=B.Color3.FromHexString(['#39ffe7','#ffb955','#db8aff'][i]);
    const halo=place('AuroraHalo',0,0,0,1,lamp,arch);
    const pulse=B.MeshBuilder.CreateTorus('Resonance '+i,{diameter:2,thickness:.034,tessellation:56},scene);
    pulse.parent=arch;pulse.rotation.x=Math.PI/2;pulse.material=lamp;
    return {arch,dial,halo,pulse,turn:0};
  });
  const award=make('StarMedallion',3.6,front-.75,altitude(3)-1.79,1.06);
  const calf=make('CloudWhale',0,front,3,.54,surface('Blue calf','WHALE CALF'));
  const mother=make('CloudWhale',0,front,4,1.03,surface('Whale parent','WHALE'));
  calf.name='Whale calf';mother.name='Whale parent';
  let active=false,aligned=false,started=false,done=false,mode=null,last=-1,step=0;
  let time=0,move=1,reunion=0,oldStep=0;
  const origin=P(0,0,0),dest=origin.clone();
  const smooth=t=>t*t*(3-2*t);
  group.setEnabled(false);
  function show(a,entering){
    const reset=entering||!active;
    active=a.active;group.setEnabled(active);
    if(!active){
      dome.material.setFloat('curtain',0);mode=null;
      return;
    }
    const d=AuroraPassage.align(a.dials),f=AuroraPassage.escort(a.guides);
    started=a.started;aligned=d.done;done=f.done;
    oldStep=step;step=a.guides.length;last=step?Number(a.guides[step-1]):-1;
    dome.material.setFloat('curtain',done?1:aligned?.53+.13*Math.floor(step/2):.26);
    gates.forEach(({arch,dial,halo},i)=>{
      gates[i].turn=-d.turns[i]*Math.PI/2;
      dial.setEnabled(!aligned);
      halo.setEnabled(aligned?step>=2*i+2:d.turns[i]%4===0);
      if(reset||reduced){
        arch.rotation.y=aligned?-1.04:0;
        dial.rotation.z=gates[i].turn;
      }
    });
    award.setEnabled(done);
    if(reset||step!==oldStep){
      origin.copyFrom(calf.position);
      // Leave a full body length before each gate. A low approach must
      // never put the calf's nose inside the tapered brass pedestal.
      const stop=X-6.2+1.8*step-(step%2)*.74;
      dest.copyFrom(P(stop,front,altitude(f.height)));
      move=reset||reduced||Math.abs(step-oldStep)>1?1:0;
      reunion=0;
    }
    draw(0);
  }
  function draw(dt){
    if(!active)return;
    time+=dt;
    move=Math.min(1,move+dt*.81);
    const easing=smooth(move),sway=Math.sin(time*1.17);
    const crossing=step>oldStep?step%2===0:oldStep%2===0;
    // Reach the exact gate altitude at its plane, before clearing the rim.
    const vertical=crossing?(step>oldStep?smooth(Math.min(1,move*2.2)):smooth(Math.max(0,move*2.2-1.2))):easing;
    gates.forEach(({dial,arch,turn,pulse,halo},i)=>{
      dial.rotation.z+=(turn-dial.rotation.z)*(1-Math.exp(-10*dt));
      arch.rotation.y+=((aligned?-1.04:0)-arch.rotation.y)*(1-Math.exp(-5*dt));
      halo.rotation.z=time*(.18+.06*i);
      const u=Math.max(0,2*move-1);
      pulse.setEnabled(!reduced&&step===2*i+2&&step>oldStep&&u>0&&u<1);
      pulse.scaling.setAll(1+u*.69);pulse.visibility=1-u;
    });
    if(done&&move===1)reunion+=dt;
    const lap=.36*reunion;
    const x=dest.x+2.08*Math.sin(lap),y=front-1.9*(1-Math.cos(lap));
    const heading=Math.atan2(-1.9*Math.sin(lap),2.08*Math.cos(lap));
    calf.position.copyFrom(P(origin.x+(x-origin.x)*easing,y,
      origin.y+(dest.y-origin.y)*vertical+.075*sway+.25*Math.sin(2*lap)));
    calf.rotation.y=heading;
    calf.rotation.z=.063*Math.cos(time*1.17)+.32*(dest.y-origin.y)*Math.sin(move*Math.PI);
    calf.material.setFloat('stroke',time*2.22+.41*Math.sin(1.51*time));
    const approach=done?(reduced?1:smooth(Math.min(1,(move+reunion)*.58))):0;
    mother.position.copyFrom(P(X+7.82+.42*Math.sin(.71*time)+(x-X-6.98)*approach,
      front+2.23+(y-front-2.23)*approach,4.93+.19*Math.sin(time*.97)-.45*approach));
    mother.rotation.y=Math.PI+(heading-Math.PI)*approach;
    mother.rotation.z=.071*Math.cos(time*.97);
    mother.material.setFloat('stroke',time*1.16+.23*Math.cos(time));
    award.rotation.y=.45*Math.sin(1.82*time);
    for(const [j,{ray}] of cradles.entries()){
      const phase=time*(.98+j*.16)+2.09*j;
      const lead=j===last?Math.sin(Math.PI*move):0;
      const rx=1.03*Math.cos(phase)+lead*1.02-.98*approach,ry=1.42+.54*Math.sin(phase);
      ray.position.copyFrom(P(calf.position.x+rx,y-ry,calf.position.y+.77+.19*j+.19*Math.sin(phase*1.52)+lead*.26-.63*approach));
      ray.rotation.y=heading+.43*Math.cos(phase);
      ray.rotation.z=.15*Math.cos(phase*1.48);ray.rotation.x=.2*Math.sin(phase);
      ray.scaling.setAll(.30-.024*j+.12*lead);
    }
    if(mode==='wide')aim.set(X,2.67,9);
    else if(done||mode==='calf')aim.copyFrom(calf.position).addInPlaceFromFloats(.29,.53,0);
    else if(aligned||!started)aim.copyFrom(calf.position).addInPlaceFromFloats(1.32,.46,0);
    else aim.set(X,3.16,-front);
  }
  return {show,draw,aim,look(m){mode=m},get active(){return active},
    get span(){return mode==='wide'?8.5:mode==='calf'?1.99:done?3.73:aligned||!started?3.16:5.95},
    get pitch(){return mode==='wide'?.31:aligned||!started?.118:.164}};
}
