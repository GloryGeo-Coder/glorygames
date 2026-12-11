// Each recorded low bell and matched upper bell is a durable checkpoint.
export const echoPairs=[
  {low:4, upper:[9,14], match:0, notes:[0,1], bars:4},
  {low:19,upper:[24,16],match:1, notes:[2,1], bars:3.5},
  {low:23,upper:[29,34],match:1, notes:[0,2], bars:3},
];
export const bellNames=["I · Copper","II · Silver","III · Brass"];
export const secondsOutBpm=117;
const end=echoPairs.length*2;
const fresh=()=>({active:true,step:0,hinted:false,star:false});
export function validEchoBells(a){
  return !!a && Object.keys(a).length===4 && ["active","hinted","star"].every(k=>typeof a[k]==="boolean") &&
    Number.isInteger(a.step) && a.step>=0 && a.step<=end && (!a.star||a.step===end);
}
export function mergeEchoBells(old,next){
  return {active:!!next?.active,step:Math.max(old?.step??0,next?.step??0),
    hinted:!!(old?.hinted||next?.hinted),star:!!(old?.star||next?.star)};
}
export function echoBellDetail(a){
  if(a.step===end)return "Exhibition ring open"+(a.star?" · Unaided match":"");
  const p=echoPairs[Math.floor(a.step/2)];
  return "Pair "+(1+Math.floor(a.step/2))+" · "+bellNames[p.notes[p.match]]+(a.step%2?" echo recorded":" low bell");
}
export class TrainEcho {
  constructor(p,emit,replay=false){
    if(p.rounds?.step!==11 || (replay && p.echoBells?.step!==end))throw Error("Finish Three Rounds first");
    this.echoBells=true;this.p=p;this.emit=emit;this.replay=replay;
    p.rounds.active=false;p.echoBells??=fresh();p.echoBells.active=true;
    this.a=replay?fresh():p.echoBells;
    const previous=echoPairs[Math.max(0,Math.floor((this.step-1)/2))];
    this.x=this.step?(this.recorded?this.pair.low:previous.upper[previous.match]):1;
    this.y=this.vx=this.vy=this.glow=this.t=this.clock=this.until=this.ringAge=0;
    this.on=true;this.boost=false;this.assist=false;this.face=1;this.msg="";this.lastSound=0;
  }
  get step(){return this.a.step}
  get won(){return this.step===end}
  get pairIndex(){return Math.min(echoPairs.length-1,Math.floor(this.step/2))}
  get pair(){return echoPairs[this.pairIndex]}
  get recorded(){return this.step%2===1}
  get note(){return this.pair.notes[this.pair.match]}
  get socket(){return this.pair.upper.findIndex(x=>Math.abs(this.x-x)<1.08)}
  get nearLow(){return Math.abs(this.x-this.pair.low)<1.12}
  get period(){return this.pair.bars*60/secondsOutBpm*(this.assist?1.5:1)}
  get phase(){return (this.clock%this.period)/this.period}
  get open(){return this.assist || this.phase>(.22+.055*this.pairIndex)}
  get airborneAtBell(){return this.boost && this.y>2.85 && this.y<4.75 && this.socket>=0}
  get ready(){return this.recorded && this.airborneAtBell && this.socket===this.pair.match && this.open}
  sound(note){this.lastSound=note;this.emit("echoChime")}
  say(text){this.msg=text;this.until=this.t+1.9}
  advance(){
    this.a.step++;this.clock=this.glow=0;this.boost=false;
    if(this.won && !this.a.hinted){this.a.star=true;this.p.echoBells.star=true}
    this.emit("save");if(this.won)this.emit("win");
  }
  jump(){
    if(!this.on)return;
    this.boost=this.recorded && this.socket>=0 && this.glow>0;
    this.vy=this.boost?12.6:7;this.glow=0;this.on=false;this.emit(this.boost?"spring":"jump");
  }
  dash(){
    if(this.won)return;
    this.a.hinted=true;this.emit("save");
    const x=this.recorded?this.pair.upper[this.pair.match]:this.pair.low;
    this.say((this.x<x-1?"→ ":this.x>x+1?"← ":"Here · ")+(this.recorded?"Use the mat under ":"Record ")+bellNames[this.note]);
  }
  context(){return this.won?"Play":!this.recorded && this.nearLow?"Echo":this.airborneAtBell?"Ring":"Listen"}
  use(){
    if(this.won){this.sound((this.lastSound+1)%3);this.ringAge=.7;return}
    if(!this.recorded && this.nearLow && this.on){
      this.sound(this.note);this.advance();this.say("Your echo holds "+bellNames[this.note]);return;
    }
    if(this.recorded && this.airborneAtBell){
      if(this.socket!==this.pair.match){this.sound(this.pair.notes[this.socket]);this.say("Different bell · Your echo is still holding");return}
      if(!this.open){this.emit("warn");this.say("Muffled · Ring when the hood lifts");return}
      this.sound(this.note);this.ringAge=.7;this.advance();this.say(this.won?"All three pairs answered":"Pair joined · Follow Luvo to the next low bell");return;
    }
    this.sound(this.note);this.say(this.objective());
  }
  objective(){
    if(this.won)return "Exhibition ring open · Play the three bells";
    if(!this.recorded)return this.nearLow?"ECHO · Leave your copy at the low bell":(this.x<this.pair.low?"→ ":"← ")+"Find the low bell · "+bellNames[this.note];
    if(this.socket<0)return (this.x<Math.min(...this.pair.upper)?"→ ":this.x>Math.max(...this.pair.upper)?"← ":"")+"Find the matching high bell · "+bellNames[this.note];
    if(this.airborneAtBell)return this.socket===this.pair.match&&!this.open?"WAIT · Hood down":"RING · Test this bell";
    if(this.glow>0)return "REBOUND · Jump again";
    return this.boost?"Rise to the bell":"Jump and land on the striped mat";
  }
  update(dt,dir){
    const oldPhase=this.phase;
    this.t+=dt;this.clock+=dt;this.glow=Math.max(0,this.glow-dt);this.ringAge=Math.max(0,this.ringAge-dt);
    if(this.recorded && this.phase<oldPhase)this.sound(this.note);
    if(dir)this.face=dir;this.vx=dir*6;this.x=Math.min(37,Math.max(0,this.x+this.vx*dt));
    if(this.socket<0)this.glow=0;
    if(this.on)return;
    this.vy-=18*dt;this.y+=dt*this.vy;
    if(this.y>0)return;
    this.vy=this.y=0;this.on=true;this.boost=false;this.emit("land");
    if(this.recorded && this.socket>=0){this.glow=.9;if(this.assist)this.jump()}
  }
}
