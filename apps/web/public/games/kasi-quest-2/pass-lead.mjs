export const master={name:"Master",x:3.4};
export const desks=[
  {name:"Drum",x:6.7,hz:65.41,colour:0xf3a54c},
  {name:"Bass",x:10.7,hz:110,colour:0x45c8bb},
  {name:"Keys",x:14.7,hz:329.63,colour:0xec718c},
  {name:"Horn",x:20.5,hz:440,colour:0xa889ee}
];
// First pass teaches the desk order. Solo Shadow calls the second pass across the courtyard.
export const score=[[0,2],[1,1],[2,3],[3,2],[2,1],[0,3],[3,1],[1,2]];
const mixing=step=>step>=1&&step<=8;
const stops=n=>Number.isInteger(n)&&n>=0&&n<=3;
function banked(step,id){
  for(let i=Math.min(8,step-1)-1;i>=0;i--)if(score[i][0]===id)return score[i][1];
  return 0;
}
export function leadDetail(a){
  if(a.step===0)return "Meet the mix engineer";
  if(a.step>=9)return (a.step===9?"Choose opening lead":"Relay Mix earned")+" · "+desks[a.opening].name+(a.star?" · Clean handoff":"");
  const [id,target]=score[a.step-1],prev=a.step===1?master.name:desks[score[a.step-2][0]].name;
  return "Sequence "+(a.step<=4?"I":"II")+" · "+((a.step-1)%4+1)+"/4 · "+
    (a.displaced?"Counter Solo at "+prev:a.held?prev+" held · "+desks[id].name+" "+a.level+"/"+target:"Echo Hold at "+prev);
}
export function validLead(a){
  if(!a||Object.keys(a).length!==8||!["active","held","displaced","miss","star"].every(k=>typeof a[k]==="boolean")||
    !Number.isInteger(a.step)||a.step<0||a.step>10||!stops(a.level)||!stops(a.opening))return false;
  if(a.star&&a.step!==10||a.displaced&&(!a.miss||a.held))return false;
  if(!mixing(a.step))return !a.held&&!a.displaced&&a.level===0&&(a.step>=9||a.opening===0);
  return a.opening===0&&(a.held||a.level===banked(a.step,score[a.step-1][0]));
}
export function mergeLead(old,next){
  const best=!next||old&&(old.step>next.step||old.step===next.step&&old.held&&!next.held)?old:next;
  return {...best,active:!!next?.active,miss:!!(old?.miss||next?.miss),star:!!(old?.star||next?.star)};
}
export class PassLead{
  constructor(p,emit,replay=false){
    if(p.soundcheck?.step!==13||replay&&p.passLead?.step!==10)throw Error("Connect channel eight first");
    this.p=p;this.emit=emit;this.passLead=true;this.replay=replay;p.soundcheck.active=false;
    const fresh=()=>({active:true,step:0,held:false,displaced:false,level:0,opening:0,miss:false,star:false});
    p.passLead??=fresh();p.passLead.active=true;this.a=replay?fresh():p.passLead;
    this.t=this.until=this.nextJam=0;this.msg="";this.face=1;
    this.x=this.mixing?(this.a.held?this.receiver.x:this.source.x):this.step===0?1.4:master.x;
    this.y=this.vx=this.vy=0;this.on=true;
  }
  get step(){return this.a.step}
  get won(){return this.step===10}
  get mixing(){return mixing(this.step)}
  get sourceId(){return this.step<=1?-1:score[Math.min(this.step-2,7)][0]}
  get source(){return desks[this.sourceId]??master}
  get receiverId(){return this.mixing?score[this.step-1][0]:-1}
  get receiver(){return desks[this.receiverId]??master}
  get target(){return this.mixing?score[this.step-1][1]:0}
  get phase(){return this.t*115/120%1}
  get clear(){return this.assist||this.phase>=.42}
  get ready(){return this.mixing?(this.a.held?this.near(this.receiver.x)&&this.a.level===this.target&&(this.step<=4||this.clear):this.near(this.source.x)&&!this.a.displaced):this.near(master.x)}
  near(x){return this.on&&Math.abs(this.x-x)<1.28}
  levelAt(id){
    if(this.mixing&&id===this.sourceId&&this.a.displaced)return (banked(this.step,id)+1)%4;
    if(this.mixing&&id===this.receiverId)return this.a.level;
    return id<0?0:banked(this.step,id);
  }
  context(){return this.won?"Play mix":this.step===0?"Join":this.step===9?"Disconnect":this.a.held?"Pass lead":"Echo Hold"}
  secondary(){return this.step>=9?"Opener":this.a.displaced?"Counter":"Fader +"}
  objective(){
    if(!this.mixing){
      if(!this.near(master.x))return (this.x<master.x?"→ ":"← ")+"Return to the master desk";
      if(this.won)return "PLAY MIX · "+desks[this.a.opening].name+" leads";
      if(this.step===9)return "DISCONNECT SOLO · Opening lead: "+desks[this.a.opening].name;
      return "JOIN · Hear the first four-channel call";
    }
    const desk=this.a.held?this.receiver:this.source;
    if(!this.near(desk.x))return (this.x<desk.x?"→ ":"← ")+desk.name+" desk · "+(this.a.held?"Set notch "+this.target:this.a.displaced?"Counter the copied move":"Leave an Echo Hold");
    if(this.a.displaced)return "COUNTER · Restore "+desk.name+" before holding it";
    if(!this.a.held)return "ECHO HOLD · Pin "+desk.name+" here";
    if(this.a.level!==this.target)return "FADER + · "+desk.name+" at "+this.a.level+" · need "+this.target;
    return this.ready?"PASS NOW · "+desk.name+" takes the lead":"WAIT · Pass when the shadow hand lifts";
  }
  say(m){this.msg=m;this.until=this.t+1.8}
  save(){this.emit("save")}
  advance(){
    this.a.step++;this.a.held=this.a.displaced=false;this.a.level=this.mixing?banked(this.step,this.receiverId):0;
    if(this.step===5)this.say("Sequence II · Keys → Drum → Horn → Bass");
    if(this.won)this.p.passLead.opening=this.a.opening;
    if(this.won&&!this.a.miss)this.a.star=this.p.passLead.star=true;
    this.save();if(this.won)this.emit("win");
  }
  copyUnprotected(){
    // The shadow moves the last live fader. A pinned echo absorbs the copy.
    if(this.a.displaced)return;
    this.a.displaced=this.a.miss=true;this.emit("warn");this.save();this.say("Solo copied the last move · Counter it at "+this.source.name);
  }
  dash(){
    if(this.step>=9&&this.near(master.x)){
      this.a.opening=(this.a.opening+1)%4;if(this.won)this.p.passLead.opening=this.a.opening;this.emit("leadOpening");this.save();return;
    }
    if(!this.mixing)return;
    if(!this.a.held&&this.a.displaced&&this.near(this.source.x)){
      this.a.displaced=false;this.emit("note");this.save();return;
    }
    if(!this.near(this.receiver.x))return;
    if(!this.a.held){this.copyUnprotected();return}
    this.a.level=(this.a.level+1)%4;this.emit("leadFader");this.save();
  }
  use(){
    if(this.mixing&&!this.a.held&&this.near(this.receiver.x)){this.copyUnprotected();return}
    if(!this.ready)return;
    if(this.won){
      if(this.t>=this.nextJam){this.emit("relayMix");this.say(desks[this.a.opening].name+" opens the relay mix");this.nextJam=this.t+2.2}return;
    }
    if(this.mixing&&!this.a.held){this.a.held=true;this.emit("echoChimeLead");this.save();this.say("Echo holding "+this.source.name);return}
    this.emit(this.mixing?"leadPass":"note");this.advance();
  }
  jump(){if(this.on){this.on=false;this.vy=7;this.emit("jump")}}
  update(dt,dir){
    this.t+=dt;if(dir)this.face=dir;this.vx=dir*6.8;
    this.x=Math.max(.4,Math.min(22.3,this.x+this.vx*dt));
    if(this.mixing&&this.step>=5&&!this.a.held&&!this.a.displaced&&Math.abs(this.x-this.source.x)>2&&this.phase<.22)this.copyUnprotected();
    if(!this.on){this.vy-=16*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=this.vy=0;this.on=true}}
  }
}
