import {decks} from "./above-roofs.mjs";

// Each rooftop receiver has a distinct silhouette, note and prevailing wind.
export const voices=[
  {name:"Diamond",pitch:293.66,shape:1,x:11.3,post:16,mat:6.35,returnMat:15.7,wind:.70},
  {name:"Fork",pitch:369.99,shape:2,x:25.55,post:31,mat:20.35,returnMat:30.7,wind:-.85},
  {name:"Ring",pitch:440,shape:0,x:41.6,post:49,mat:36.25,returnMat:47.15,wind:1.05}
];
export const symbols=["Ring","Diamond","Fork"];
const tuning=step=>step===2||step===4||step===6;
const outbound=step=>step===1||step===3||step===5;
const returning=step=>step>=8&&step<=10;
export function choirDetail(a){
  if(!a.step)return "Meet Aphiwe at the conductor’s stand";
  if(outbound(a.step))return "Fly to receiver "+((a.step+1)/2);
  if(tuning(a.step))return "Receiver "+a.step/2+" · "+symbols[a.dial]+" selected";
  if(a.step===7)return "Third receiver tuned · Leave an echo";
  if(returning(a.step))return "Echo on switch · "+(a.step-8)+"/3 choir voices answered";
  if(a.step===11)return "All voices answered · Bring the high melody home";
  return "Langa route pass · Seven-track rehearsal"+(a.star?" · Perfect ear":"");
}
export function validChoir(a){
  return !!a&&Object.keys(a).length===5&&["active","miss","star"].every(k=>typeof a[k]==="boolean")&&
    Number.isInteger(a.step)&&a.step>=0&&a.step<=12&&Number.isInteger(a.dial)&&
    a.dial>=0&&a.dial<3&&(tuning(a.step)||a.dial===0)&&(!a.star||a.step===12);
}
export function mergeChoir(old,next){
  const best=!next||old&&old.step>next.step?old:next;
  return {...best,active:!!next?.active,miss:!!(old?.miss||next?.miss),star:!!(old?.star||next?.star)};
}
export class KiteChoir{
  constructor(p,emit,replay=false){
    if(p.signalClouds?.step!==10||replay&&p.kiteChoir?.step!==12)throw Error("Open the lookout launch ramp first");
    this.p=p;this.emit=emit;this.kiteChoir=true;this.replay=replay;p.signalClouds.active=false;
    const fresh=()=>({active:true,step:0,dial:0,miss:false,star:false});
    p.kiteChoir??=fresh();p.kiteChoir.active=true;this.a=replay?fresh():p.kiteChoir;
    this.t=this.until=this.lastRehearsal=0;this.msg="";this.face=this.returning?-1:1;this.place();
  }
  get step(){return this.a.step}
  get won(){return this.step===12}
  get tuning(){return tuning(this.step)}
  get returning(){return returning(this.step)}
  get echo(){return this.step>=8}
  get voiceIndex(){return this.returning?10-this.step:Math.max(0,Math.min(2,Math.floor((this.step-1)/2)))}
  get voice(){return voices[this.voiceIndex]}
  get wind(){return (this.returning?-1:1)*this.voice.wind*(this.assist?.45:1)}
  // The call window follows the same moving kite the player can see.
  get callerX(){return this.voice.x+(this.returning?.67*Math.sin(this.t*1.8+this.voiceIndex):0)}
  get callerY(){return 3.52+(this.returning?.30:.16)*Math.sin(this.t*2+this.voiceIndex)}
  place(){
    const step=this.step,v=this.voice;
    this.x=step===0?2:step>=11?4:step===7?49:this.returning?v.returnMat:this.tuning?v.post:v.mat-1.25;
    this.vx=this.vy=this.y=0;this.on=true;this.gliding=this.tucked=false;
  }
  get ready(){
    if(this.returning)return this.gliding&&Math.abs(this.x-this.callerX)<(this.assist?2.8:1.8)&&Math.abs(this.y+1.1-this.callerY)<(this.assist?2:1.4);
    if(!this.on||outbound(this.step))return false;
    return Math.abs(this.x-(this.tuning?this.voice.post:this.step===7?49:4))<1.55;
  }
  context(){return this.won?"Rehearse":this.step===0?"Meet":this.tuning?"Tune":this.step===7?"Echo Hold":this.step===11?"Conduct":"Sing"}
  objective(){
    if(this.tuning)return this.ready?"TUNE · Call "+this.voice.name+" / Dial "+symbols[this.a.dial]:"→ Land by the "+this.voice.name+" receiver";
    if(this.step===7)return this.ready?"ECHO HOLD · Leave your double on the last switch":"→ Stand on the gold switch";
    if(this.step===0)return this.ready?"MEET · Hear Aphiwe’s three voices":"→ Meet Aphiwe at the conductor’s stand";
    if(this.step>=11)return this.ready?(this.won?"REHEARSE · Play seven parts together":"CONDUCT · Answer the Choir of Kites"):"← Return to Aphiwe’s stand";
    if(this.ready)return "SING NOW · Answer "+this.voice.name;
    if(!this.on&&this.tucked)return "SPREAD · Open the wing to sing";
    const mat=this.returning?this.voice.returnMat:this.voice.mat,arrow=this.returning?"←":"→";
    if(this.on&&Math.abs(this.x-mat)>1.35)return (this.x<mat?"→":"←")+" Find the striped mat";
    if(this.on)return "JUMP "+arrow+" toward "+this.voice.name;
    return this.returning?"GLIDE ← Press Sing beside the lead kite":"GLIDE → Through the "+this.voice.name+" pennant";
  }
  say(msg){this.msg=msg;this.until=this.t+1.8}
  advance(){
    this.a.step++;this.a.dial=0;
    // Start each tuner one or two detents away from its call.
    if(this.tuning)this.a.dial=this.voiceIndex===2?2:0;
    if(this.won&&!this.a.miss)this.a.star=this.p.kiteChoir.star=true;
    this.emit("save");if(this.won)this.emit("win");
  }
  use(){
    if(!this.ready)return;
    if(this.won){if(this.t>=this.lastRehearsal){this.emit("choirRehearsal");this.lastRehearsal=this.t+4;this.say("Seven crews in rehearsal · Langa answers")}return}
    if(this.tuning&&this.a.dial!==this.voice.shape){
      this.a.miss=true;this.emit("warn");this.emit("save");this.say("Change the dial to "+this.voice.name);return;
    }
    this.emit(this.tuning||this.returning?"choirVoice":"note");this.advance();
  }
  jump(){if(this.on){this.on=false;this.vy=9.25;this.tucked=false;this.emit("jump")}}
  dash(){
    if(this.tuning&&this.ready){this.a.dial=(this.a.dial+1)%3;this.emit("choirDial");this.emit("save");return}
    if(!this.on)this.tucked=!this.tucked;
  }
  recover(){this.place();this.say("Back on your roof · Follow the lead kite")}
  update(dt,dir){
    this.t+=dt;const x=this.x,y=this.y;
    if(dir)this.face=dir;
    this.vx=dir*6.8+(this.on?0:this.wind);
    this.x=Math.max(.3,Math.min(58.7,x+this.vx*dt));
    const deck=decks.find(([l,r])=>this.x>=l&&this.x<=r);
    if(!deck)this.on=false;
    if(this.on)return;
    this.vy-=16*dt;this.gliding=this.vy<=0&&!this.tucked;
    if(this.gliding)this.vy=Math.max(this.vy,-1.36);this.y+=this.vy*dt;
    if(outbound(this.step)&&x<this.voice.x&&this.x>=this.voice.x&&this.gliding&&this.y>.55){
      this.emit("choirVoice");this.advance();this.say("Signal caught · Land by its dial");
    }
    if(deck&&y>=0&&this.y<=0&&this.vy<0){
      this.y=this.vy=0;this.on=true;this.gliding=false;
      if(outbound(this.step)&&this.x>this.voice.x||this.returning&&this.x<this.voice.x)this.recover();
    }else if(this.y< -2.4)this.recover();
  }
}
