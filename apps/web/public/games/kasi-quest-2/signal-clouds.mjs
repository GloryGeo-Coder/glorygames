import {decks} from "./above-roofs.mjs";

export const frames=[
  {name:"Diamond",mat:6.3,x:11.4,height:2.48,post:16,turns:1},
  {name:"Twin stripe",mat:20.2,x:25.7,height:2.38,post:31,turns:2},
  {name:"Swallowtail",mat:36.1,x:41.6,height:2.32,post:47,turns:1}
];
export const locks=[50.8,54.1,57.5];
const end=10;
const aligned=step=>Math.min(3,Math.floor(step/2));
const crossings=step=>Math.min(3,Math.ceil(step/2));
const headingHint=n=>n+(n===1?" click":" clicks")+" toward the lookout";
export function signalDetail(a){
  if(a.step===end)return "Launch ramp open"+(a.star?" · Three centres":"");
  if(a.step===6)return "Ride the updraft past Ribbon Racer";
  if(a.step>6)return (a.step-7)+"/3 lookout locks";
  const f=frames[aligned(a.step)];
  return a.step%2?"Turn the "+f.name+" frame · "+headingHint(f.turns-a.turns):"Glide through "+f.name;
}
export function validSignal(a){
  if(!a||Object.keys(a).length!==5||typeof a.active!=="boolean"||typeof a.star!=="boolean"||
     !Number.isInteger(a.step)||a.step<0||a.step>end||!Number.isInteger(a.marks)||a.marks<0||a.marks>=(1<<crossings(a.step)))return false;
  const max=a.step<6&&a.step%2?frames[aligned(a.step)].turns-1:0;
  return Number.isInteger(a.turns)&&a.turns>=0&&a.turns<=max&&(!a.star||a.step===end);
}
export function mergeSignal(old,next){
  const best=!next||old&&(old.step>next.step||old.step===next.step&&old.turns>next.turns)?old:next;
  return {...best,active:!!next?.active,star:!!(old?.star||next?.star)};
}
export class SignalClouds{
  constructor(p,emit,replay=false){
    if(p.workshop?.step!==10||replay&&p.signalClouds?.step!==end)throw Error("Finish Tailwind Workshop first");
    const fresh=()=>({active:true,step:0,marks:0,turns:0,star:false});
    this.p=p;this.emit=emit;this.replay=replay;this.signalClouds=true;p.workshop.active=false;
    p.signalClouds??=fresh();p.signalClouds.active=true;this.a=replay?fresh():p.signalClouds;
    this.t=this.until=this.clock=0;this.msg="";this.face=1;this.place();
  }
  get step(){return this.a.step}
  get won(){return this.step===end}
  get frame(){return frames[aligned(this.step)]}
  get racerX(){
    if(this.step===6)return this.racing?this.raceStart+this.clock*3.3:48.6;
    return 54.1-4.15*Math.cos(this.clock*1.28);
  }
  place(){
    this.x=this.step<6?(this.step%2?this.frame.post:this.frame.mat-2):this.step===6?46.5:this.won?57.5:locks[this.step-7]-.8;
    this.y=this.vx=this.vy=0;this.on=true;this.gliding=this.tucked=this.racing=false;
  }
  say(message){this.msg=message;this.until=this.t+2}
  advance(){
    this.a.step++;this.a.turns=0;
    if(this.won&&this.a.marks===7)this.a.star=this.p.signalClouds.star=true;
    this.emit("note");this.emit("save");if(this.won)this.emit("win");
  }
  get ready(){
    if(this.step<6)return !!(this.step%2&&this.on&&Math.abs(this.x-this.frame.post)<1.55);
    if(this.step===6)return this.on&&Math.abs(this.x-47.5)<1.55;
    if(this.won)return this.on&&this.x>=56;
    const x=locks[this.step-7];
    return this.on&&Math.abs(this.x-x)<1.35&&Math.abs(this.racerX-x)<(this.assist?2.15:1.35);
  }
  context(){return this.step<6?"Turn":this.step===6?"Lift":this.won?"Launch":"Lock"}
  objective(){
    if(this.won)return "LAUNCH · Visit the open ramp at the east lookout";
    if(this.step<6){
      const f=this.frame;
      if(this.step%2)return this.ready?"TURN · "+headingHint(f.turns-this.a.turns):"→ Land at the "+f.name+" turning wheel";
      if(this.on&&this.x>f.mat+1.25)return "← Return to the striped takeoff mat";
      if(this.on)return this.x<f.mat-1.25?"→ Find the striped takeoff mat":"JUMP → Fly through "+f.name;
      return this.tucked?"SPREAD · Glide through the frame":"GLIDE → Line up with the small centre pennant";
    }
    if(this.step===6)return this.racing?"FLY RIGHT · Overtake Ribbon Racer":this.ready?"LIFT · Fly right past Ribbon Racer":(this.x>47.5?"← ":"→ ")+"Find the spiral updraft";
    if(this.ready)return "LOCK NOW · Racer is passing";
    return Math.abs(this.x-locks[this.step-7])<1.35?"WAIT · Watch the racer’s ribbon":(this.x<locks[this.step-7]?"→ ":"← ")+"Reach relay lock "+(this.step-6);
  }
  use(){
    if(!this.ready)return;
    if(this.won){this.launch(9.5);this.say("Clear skies over the lookout");return}
    if(this.step===6){this.clock=0;this.raceStart=this.x+1.45;this.racing=true;this.launch(9.6);this.emit("spring");return}
    if(this.step<6&&++this.a.turns<this.frame.turns){this.emit("note");this.emit("save");return}
    this.advance();
  }
  launch(speed){this.on=this.tucked=false;this.vy=speed}
  jump(){if(this.on){this.launch(9.2);this.emit("jump")}}
  dash(){if(!this.on)this.tucked=!this.tucked}
  update(dt,dir){
    this.t+=dt;const oldRacer=this.racerX;this.clock+=dt;
    const before=this.x,lastY=this.y;this.vx=dir*6.8;if(dir)this.face=dir;
    this.x=Math.max(.2,Math.min(58.8,this.x+this.vx*dt));
    const deck=decks.find(([l,r])=>this.x>=l&&this.x<=r);
    if(!deck)this.on=false;
    if(this.on)return;
    this.vy-=16*dt;this.gliding=this.vy<=0&&!this.tucked;
    if(this.gliding)this.vy=Math.max(this.vy,-1.48);this.y+=this.vy*dt;
    if(this.step<6&&this.step%2===0&&before<this.frame.x&&this.x>=this.frame.x){
      const offset=Math.abs(this.y-this.frame.height);
      if(this.gliding&&offset<(this.assist?1.4:1.05)){
        if(offset<.40)this.a.marks|=1<<aligned(this.step);
        this.advance();this.say(offset<.40?"Centre pennant caught":"Frame crossed");
      }else this.say("Aim for the pennant with your wing open");
    }
    if(this.step===6&&this.racing&&this.y>.8&&before<=oldRacer&&this.x>=this.racerX){
      this.racing=false;this.clock=0;this.advance();this.say("Ahead! Lock each relay as the racer passes");
    }
    if(deck&&lastY>=0&&this.y<=0&&this.vy<0){
      this.y=this.vy=0;this.on=true;this.gliding=this.racing=false;
      if(this.step<6&&this.step%2===0&&this.x>this.frame.x){this.place();this.say("Try the takeoff mat again")}
    }else if(this.y< -2.4){this.place();this.say("Back on the roof · your last signal is safe")}
  }
}
