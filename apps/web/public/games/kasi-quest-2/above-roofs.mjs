export const decks=[[-3,8],[13.8,22],[28.6,38],[45.6,59]];
export const flags=[
  {mat:6.3,mast:16.2,pattern:"One diamond"},
  {mat:20.3,mast:31.1,pattern:"Two stripes"},
  {mat:36.3,mast:48.1,pattern:"Three bows"},
];
export const knotPosts=[51.3,56.5];
const names=["Meet Aphiwe","One diamond","Two stripes","Three bows","West knot","East knot","Wind chart earned"];
export function roofsDetail(a){return names[a.step]+(a.clean?" · Clear skies":"")}
export function validRoofs(a){
  return !!a && Object.keys(a).length===4 && ["active","miss","clean"].every(k=>typeof a[k]==="boolean") &&
    Number.isInteger(a.step)&&a.step>=0&&a.step<=6&&(!a.clean||a.step===6);
}
export class AboveRoofs{
  constructor(p,emit,replay=false){
    if(p.metronome?.step!==10 || (replay && p.roofs?.step!==6))throw Error("Restore the Mdantsane relay first");
    this.roofs=true;this.p=p;this.emit=emit;this.replay=replay;p.metronome.active=false;
    const fresh=()=>({active:true,step:0,miss:false,clean:false});
    p.roofs??=fresh();p.roofs.active=true;this.a=replay?fresh():p.roofs;
    this.x=[0,3,16.2,31.1,48.1,...knotPosts][this.step];
    this.y=this.vy=this.vx=this.t=this.charge=this.until=this.clock=0;this.msg="";this.face=1;
    this.on=true;this.boost=false;this.gliding=false;this.flown=false;this.crossed=false;this.assist=false;
  }
  get step(){return this.a.step}
  get won(){return this.step===6}
  get flag(){return flags[this.step-1]}
  near(x,r=1.3){return Math.abs(this.x-x)<=r}
  get atMat(){return !!this.flag && this.near(this.flag.mat)}
  get knotOpen(){return this.assist||this.clock%2.1<1.25}
  get ready(){return this.step===0?this.on&&this.near(3):
    this.flag?this.on&&this.crossed&&this.near(this.flag.mast):
    !this.won&&this.on&&this.near(knotPosts[this.step-4])&&this.knotOpen}
  context(){return this.won?"Chart":this.step===0?"Meet":this.flag?"Tie":"Release"}
  say(msg){this.msg=msg;this.until=this.t+2}
  advance(){this.a.step++;this.clock=this.charge=0;this.crossed=false;this.flown=false;
    if(this.won&&!this.a.miss){this.a.clean=true;this.p.roofs.clean=true}
    this.emit("note");this.emit("save");if(this.won)this.emit("win");
  }
  use(){
    if(this.won){this.emit("clubBell");this.say("Wind chart · Diamond, stripes, bows");return}
    if(this.ready){this.advance();return}
    this.say(this.step>=4?"Watch the ribbon at the marked post":this.objective());
  }
  jump(){
    if(!this.on)return;
    this.boost=this.atMat&&this.charge>0;
    this.vy=this.boost?12.5:6.2;this.on=false;this.charge=0;
    this.emit(this.boost?"spring":"jump");
  }
  dash(){this.say(this.objective())}
  objective(){
    if(this.won)return "Lookout open · Play the wind chart";
    if(!this.step)return this.near(3)?"MEET · Aphiwe at the kite table":"→ Meet Aphiwe at the kite table";
    if(!this.flag){
      const x=knotPosts[this.step-4];
      if(!this.near(x))return (this.x<x?"→ ":"← ")+"Follow the "+(this.step===4?"single":"double")+" knot to its post";
      return this.knotOpen?"RELEASE · Tail slack":"WAIT · Let the ribbon uncoil";
    }
    if(this.crossed)return this.near(this.flag.mast)?"TIE · "+this.flag.pattern:(this.x<this.flag.mast?"→ ":"← ")+"Reach the "+this.flag.pattern+" flag";
    if(!this.on)return this.gliding?"GLIDE → Follow the tail to the next roof":this.boost?"HOLD JUMP + RIGHT · Open your wing":"Land on the launch mat";
    if(!this.atMat)return (this.x<this.flag.mat?"→ ":"← ")+"Reach the striped launch mat";
    return this.charge>0?"REBOUND · Jump again, hold and move right":"JUMP · Land back on the striped mat";
  }
  recover(){
    this.x=this.flag?.mat??[0,3,16.2,31.1,48.1,...knotPosts][this.step];
    this.vy=this.y=this.vx=0;this.on=true;this.gliding=this.boost=this.flown=this.crossed=false;
    this.a.miss=true;this.charge=this.atMat?1.4:0;this.emit("warn");this.emit("save");this.say("Back on deck · Hold jump as you fly right");
  }
  update(dt,dir,hold){
    this.t+=dt;this.clock+=dt;this.charge=Math.max(0,this.charge-dt);if(dir)this.face=dir;
    this.vx=dir*6.2;this.x=Math.max(-2,Math.min(58.5,this.x+this.vx*dt));
    const floor=decks.find(([l,r])=>this.x>=l&&this.x<=r);
    if(this.on&&!floor){this.on=false;this.boost=false;this.charge=0}
    if(this.on){if(!this.atMat)this.charge=0;this.gliding=false;return}
    const oldY=this.y;this.vy-=18*dt;
    this.gliding=this.boost&&(hold||this.assist)&&this.vy<=0;
    if(this.gliding){this.vy=Math.max(-1.7,this.vy);if(!floor)this.flown=true}
    this.y+=this.vy*dt;
    if(floor&&this.vy<0&&oldY>=0&&this.y<=0){
      if(this.flag&&floor===decks[this.step]&&!this.crossed){
        if(!this.flown){this.recover();return}
        this.crossed=true;
      }
      this.y=this.vy=0;this.on=true;this.boost=this.flown=this.gliding=false;this.emit("land");
      if(this.atMat){this.charge=1.15;if(this.assist)this.jump()}
    }else if(this.y< -3.5)this.recover();
  }
}
