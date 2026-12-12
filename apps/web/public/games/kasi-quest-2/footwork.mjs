// The last three stations send the runner back across the same ring.
export const drills = [
  {x:6, move:"jump", name:"First rope"},
  {x:11, move:"jump", name:"Second rope"},
  {x:16, move:"jump", name:"Third rope"},
  {x:21, move:"slide", name:"Practice bag"},
  {x:25, move:"bell", name:"Corner bell"},
  {x:30, move:"jump", name:"Rocket’s low rope"},
  {x:35, move:"slide", name:"Rocket’s padded arm"},
  {x:40, move:"bell", name:"Far bell"},
  {x:35, move:"jump", name:"Return rope"},
  {x:30, move:"slide", name:"Return arm"},
  {x:25, move:"bell", name:"Home bell"},
];
const beat = 60 / 110;
const fresh = () => ({active:true, step:0});
export const validClub = a => !!a && Object.keys(a).length === 2 && typeof a.active === "boolean" &&
  Number.isInteger(a.step) && a.step >= 0 && a.step <= drills.length;
export const clubDetail = a => a.step === drills.length ? "Gym shortcut and bell recorder earned" :
  drills[a.step].name+" · "+a.step+"/"+drills.length+" checkpoints";
export const mergeClub = (old,next) => ({active:next?.active ?? false, step:Math.max(old?.step ?? 0,next?.step ?? 0)});

export class FootworkClub {
  constructor(p,emit,replay=false) {
    if(p.wind?.tuned !== 7 || (replay && p.club?.step !== drills.length)) throw Error("Finish Wind Organ first");
    this.club=true; this.p=p; this.emit=emit; this.replay=replay;
    p.wind.active=false; p.club ??=fresh(); p.club.active=true;
    this.a=replay?fresh():p.club;
    this.x=this.step?drills[this.step-1].x:2;
    this.y=this.vx=this.vy=this.t=this.clock=this.slideTime=this.until=this.pulseAge=0;
    this.msg=""; this.face=this.step>=8?-1:1;
    this.on=true; this.assist=false; this.coaching=false; this.record=[]; this.hp=3;
  }
  get step(){return this.a.step}
  get won(){return this.step===drills.length}
  get fight(){return this.step>=5 && !this.won}
  get target(){return drills[this.step]}
  get near(){return !this.won && Math.abs(this.x-this.target.x)<=1.12}
  get sliding(){return this.slideTime>0}
  get period(){return beat*(this.assist || this.coaching?4:this.fight?2.5:3)}
  get remaining(){return this.period-this.clock}
  get ready(){return this.remaining<=(this.assist||this.coaching?0.52:0.39)}
  say(text){this.msg=text;this.until=this.t+1.7}
  jump(){
    if(!this.on||this.sliding)return;
    this.on=false;this.vy=6.8;this.emit("jump");
  }
  dash(){
    if(!this.on)return;
    this.slideTime=.82;this.emit("dash");
  }
  advance(){
    this.a.step++;this.clock=0;this.coaching=false;
    this.emit("note");this.emit("save");
    if(this.won)this.emit("win");
  }
  context(){
    if(this.won)return Math.min(Math.abs(this.x-25),Math.abs(this.x-40))<1.8?"Shortcut":"Record";
    return this.target.move==="bell"?"Ring":"Hint";
  }
  use(){
    if(this.won){
      if(Math.abs(this.x-25)<1.8||Math.abs(this.x-40)<1.8){
        this.x=this.x<32?40:25;this.say("Shortcut gate crossed");this.emit("land");
      }else{
        this.record.push(this.t);this.record=this.record.slice(-4);
        this.emit("clubBell");this.say(this.record.length===4?"Four taps · playing your rhythm back":"Recorded "+this.record.length+" / 4");
        if(this.record.length===4){this.emit("clubPlayback");this.record=[]}
      }
      return;
    }
    if(this.target.move==="bell" && this.near){this.emit("clubBell");this.advance();return}
    this.say(this.objective());
  }
  objective(){
    if(this.won)return Math.min(Math.abs(this.x-25),Math.abs(this.x-40))<1.8?"Open gym shortcut · E":"Bell recorder · tap four beats";
    if(!this.near)return (this.x<this.target.x?"→ ":"← ")+"Move to "+this.target.name;
    if(this.target.move==="bell")return "RING · Tap the bell";
    return (this.ready?(this.target.move==="jump"?"JUMP NOW":"SLIDE NOW"):"WATCH")+" · "+this.target.name;
  }
  update(dt,dir){
    this.t+=dt;this.slideTime=Math.max(0,this.slideTime-dt);
    if(dir)this.face=dir;
    this.vx=dir*(this.sliding?7.4:6);
    this.x=Math.max(1,Math.min(42,this.x+dt*this.vx));
    if(!this.won)this.x=this.step>=8?Math.max(this.x,this.target.x):Math.min(this.x,this.target.x);
    if(!this.on){
      this.vy-=16*dt;this.y+=this.vy*dt;
      if(this.y<=0){this.y=this.vy=0;this.on=true;this.emit("land")}
    }
    if(!this.near || this.target.move==="bell"){this.clock=0;return}
    this.clock+=dt;
    if(this.clock<this.period)return;
    this.clock=0;
    if(this.target.move==="jump"?this.y>.32:this.sliding){this.advance();return}
    this.coaching=true;this.emit("warn");this.say("Luvo slows the next sweep. Watch the floor mark.");
  }
}
