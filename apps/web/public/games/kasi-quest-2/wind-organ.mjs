export const beatLength = 60 / 114;
export const pipes = [
  {mouth:3, valve:9, height:3.6, name:"Reed", colour:0x119e9b},
  {mouth:20, valve:27.2, height:4.5, name:"Crosswind", colour:0xba4e76},
  {mouth:38, valve:45, height:5.4, name:"Bellows", colour:0x505cbb},
];
const fresh = () => ({active:true, reached:0, tuned:0, anchor:-1});
const bit = index => 1 << index;
const count = mask => pipes.filter((_, i) => mask & bit(i)).length;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export function validWind(a) {
  if (!a || Object.keys(a).length !== 4 || typeof a.active !== "boolean") return false;
  if (![a.reached,a.tuned,a.anchor].every(Number.isInteger)) return false;
  return a.reached >= 0 && a.reached <= 7 && a.tuned >= 0 && a.tuned <= 7 &&
    (a.tuned & a.reached) === a.tuned && a.anchor >= -1 && a.anchor <= 5 &&
    (a.anchor < 0 || !!(a.reached & bit(a.anchor % 3)));
}
export function mergeWind(old, next) {
  if (!next) return {...old, active:false};
  if (!old) return next;
  return {...next, reached:old.reached | next.reached, tuned:old.tuned | next.tuned};
}
export const windDetail = a => a.tuned === 7 ? "Flute earned · Umlazi finale complete" :
  count(a.tuned)+"/3 pipes tuned · "+(a.anchor < 0 ? "Ridge promenade" :
    pipes[a.anchor%3].name+(a.anchor<3?" valve balcony":" launch arch"));
export class WindOrgan {
  constructor(p,emit,replay=false) {
    if (p.ridge?.step !== 9 || (replay && p.wind?.tuned !== 7)) throw Error("Power the ridge organ first");
    this.windOrgan = true; this.p = p; this.emit = emit; this.replay = replay;
    p.ridge.active = false;
    p.wind ??= fresh(); p.wind.active = true;
    this.a = replay ? fresh() : p.wind;
    this.t = 0; this.assist = false; this.hp = 3; this.pose = -1;
    this.spawn();
  }
  get won() { return this.a.tuned === 7; }
  get count() { return count(this.a.tuned); }
  get lane() {
    if (this.rail >= 0) return this.rail;
    if (!this.on && this.flight >= 0) return this.flight;
    return pipes.reduce((best,p,i)=>Math.abs(p.mouth-this.x)<Math.abs(pipes[best].mouth-this.x)?i:best,0);
  }
  get inMouth() { return Math.abs(this.x-pipes[this.lane].mouth)<=1.85; }
  get phase() { return (this.clock / beatLength) % 8; }
  get suction() { return this.phase < (this.assist ? 1 : 2.5); }
  get rest() {
    const offsets=[2,4,6], start=offsets[this.lane];
    return this.phase >= start && this.phase < start+(this.assist?2:1.35);
  }
  get nearValve() { return this.rail>=0 && Math.abs(this.x-pipes[this.rail].valve)<=1.4; }
  get tunedHere() { return !!(this.a.tuned & bit(this.lane)); }
  spawn() {
    const a=this.a.anchor;
    this.rail=a>=0 && a<3?a:-1;
    this.x=a<0?pipes[0].mouth:this.rail>=0?pipes[a].valve:pipes[a%3].mouth;
    this.y=this.rail>=0?pipes[this.rail].height:0;
    this.flight=-1; this.on=true; this.gliding=false; this.face=1;
    this.clock=this.vx=this.vy=this.pulseAge=this.until=0; this.msg="";
  }
  say(message){this.msg=message;this.until=this.t+1.65}
  bank(){this.emit("save")}
  jump(){
    if(!this.on || this.rail>=0 || this.won)return;
    this.flight=this.inMouth?this.lane:-1;
    this.vy=6;this.on=false;this.emit("jump");
  }
  dash(){
    const i=this.lane;
    if(this.won || (this.on && this.rail<0))return;
    if(this.rail>=0){this.a.anchor=i+3;this.bank()}
    this.x=pipes[i].mouth;this.y=0;this.vx=this.vy=0;
    this.gliding=false;this.on=true;this.rail=this.flight=-1;
    this.say("Back at the launch arch");
  }
  context(){return this.won?"Flute":this.rail>=0?"Pulse":"Hint"}
  use(){
    if(this.won){this.pulseAge=.34;this.emit("windFlute");return}
    if(this.rail<0 || !this.nearValve){
      this.say(this.rail<0?"Hold Jump in the arrows. Steer right when they lift you above the balcony.":"Stand beside the valve wheel.");return;
    }
    if(this.tunedHere){this.say("Pipe tuned · Drop to choose another");return}
    if(!this.rest){this.emit("warn");this.say("Too early · Watch for REST");return}
    this.a.tuned |= bit(this.rail);this.a.anchor=this.rail;
    this.pulseAge=.34;this.say("Pipe tuned");this.emit("windChord");this.bank();
    if(this.won){this.emit("windFlute");this.emit("win")}
  }
  objective(){
    if(this.won)return "Umlazi restored · Play the flute";
    if(this.rail>=0){
      if(this.tunedHere)return "Pipe tuned · Drop to the promenade";
      if(!this.nearValve)return "Stand at the valve wheel";
      return this.rest?"REST · Pulse now":"LISTEN · Wait for the marked rest";
    }
    const i=this.lane,pipe=pipes[i];
    if(!this.on && this.flight>=0){
      if(Math.abs(this.x-pipe.valve)<1.45)return "FOLD · Release Jump over the valve";
      if(this.y>=pipe.height+1.45 || this.x>pipe.mouth+1.85)return "GLIDE RIGHT → Valve balcony";
      return i===2 && this.suction?"SUCTION ↓ · Wait for LIFT":"RISE ↑ · Hold Jump in the column";
    }
    if(this.tunedHere || !this.inMouth){
      const next=pipes.reduce((best,p,j)=>(this.a.tuned & bit(j))?best:
        best<0 || Math.abs(p.mouth-this.x)<Math.abs(pipes[best].mouth-this.x)?j:best,-1);
      return (pipes[next].mouth<this.x?"← ":"→ ")+"Walk to the "+pipes[next].name+" current";
    }
    return i===2 && this.suction?"SUCTION ↓ · Wait for LIFT":"LIFT ↑ · Hold Jump here";
  }
  update(dt,dir,held){
    const previousBeat=Math.floor(this.clock/beatLength);
    this.t+=dt;this.clock+=dt;
    if(this.rail>=0 && !this.tunedHere && !this.rest && Math.floor(this.clock/beatLength)!==previousBeat)this.emit("windBeat");
    this.pulseAge=Math.max(0,this.pulseAge-dt);
    if(dir)this.face=dir;
    this.gliding=!this.on && !!held;
    this.vx=dir*(this.gliding?6.8:6);
    if(this.rail>=0){
      const p=pipes[this.rail];
      this.x=clamp(this.x+this.vx*dt,p.valve-1.45,p.valve+1.45);return;
    }
    const i=this.flight, p=pipes[i];
    const inJet=p && Math.abs(this.x-p.mouth)<=1.85;
    if(inJet && this.gliding){
      if(i===2 && this.suction)this.vy=Math.max(-7,this.vy-32*dt);
      else{
        const strength=i===0?6.3:i===1?6.7+2*Math.sin(this.phase*Math.PI/2):8.1;
        this.vy=clamp((p.height+2.5-this.y)*4,-1,strength);
        if(i===1)this.vx+=.85*Math.sin(this.phase*Math.PI/2);
      }
    }else if(!this.on){
      this.vy-=22*dt;
      if(this.gliding)this.vy=Math.max(-.93,this.vy);
    }
    this.x=clamp(this.x+dt*this.vx,-1,49);
    if(this.on)return;
    const oldY=this.y;this.y+=dt*this.vy;
    if(p && this.vy<=0 && oldY>=p.height && this.y<=p.height && Math.abs(this.x-p.valve)<1.55){
      this.on=true;this.gliding=false;this.y=p.height;this.vy=0;
      this.rail=i;this.a.reached|=bit(i);this.a.anchor=i;this.clock=0;
      this.say("Valve reached · Listen for the rest");this.emit("land");this.bank();
    }else if(this.y<=0){
      this.y=this.vy=0;this.on=true;this.gliding=false;this.flight=-1;
      this.say("Feet down · Launch again from the arrows");
    }
  }
}
