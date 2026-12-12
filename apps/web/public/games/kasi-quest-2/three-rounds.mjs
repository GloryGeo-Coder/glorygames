export const roundsCourse = [
  {x:6, type:"rope", beats:4, name:"Warm-up sweep"},
  {x:11,type:"lane", lane:1, beats:4,name:"Outside weave"},
  {x:17,type:"bell",name:"Copper corner"},
  {x:13,type:"rope",beats:3,name:"Return sweep"},
  {x:9,type:"lane",lane:0,beats:3,name:"Inside weave"},
  {x:4,type:"bell",name:"Blue corner"},
  {x:10,type:"rope",beats:2.75,name:"Quick sweep"},
  {x:17,type:"lane",lane:1,beats:2.75,name:"Pendulum gate"},
  {x:23,type:"bell",name:"Gold corner"},
  {x:28,type:"duo",lane:0,beats:3.5,name:"Duo · inside turn"},
  {x:28,type:"duo",lane:1,beats:2.5,name:"Duo · outside turn"},
];
export const cornerBpm=118;
const fresh=()=>({active:true,step:0,miss:false,clean:false});
const end=roundsCourse.length;
export function validRounds(a){
  return !!a && Object.keys(a).length===4 && ["active","miss","clean"].every(k=>typeof a[k]==="boolean") &&
    Number.isInteger(a.step) && a.step>=0 && a.step<=end && (!a.clean || a.step===end);
}
export function mergeRounds(old,next){
  return {active:!!next?.active,step:Math.max(old?.step??0,next?.step??0),miss:!!(old?.miss||next?.miss),clean:!!(old?.clean||next?.clean)};
}
export function roundsDetail(a){
  return a.step===end?"Corner Bell earned"+(a.clean?" · Clean circuit":""):roundsCourse[a.step].name+" · "+a.step+"/"+end+" marks";
}
export class ThreeRounds {
  constructor(p,emit,replay=false,course=roundsCourse,key="rounds",prior="rebound",required=5){
    if(p[prior]?.step!==required || (replay && p[key]?.step!==course.length))throw Error(key==="rounds" ? "Earn Rebound first" : "Open the exhibition ring first");
    this.course=course;this.key=key;this[key]=true;this.p=p;this.emit=emit;this.replay=replay;
    p[prior].active=false;p[key]??=fresh();p[key].active=true;
    this.a=replay?fresh():p[key];
    this.x=this.step?course[this.step-1].x:1;
    this.lane=course.slice(0,this.step).filter(s=>s.lane!==undefined).at(-1)?.lane??0;
    this.t=this.y=this.vy=this.vx=this.glow=this.clock=this.until=0;
    this.face=this.step>=3&&this.step<6?-1:1;this.on=true;this.boost=false;this.assist=false;this.coach=false;this.msg="";
  }
  get step(){return this.a.step}
  get won(){return this.step===this.course.length}
  get target(){return this.course[this.step]}
  get near(){return !!this.target && Math.abs(this.x-this.target.x)<1.1}
  get period(){return (this.target?.beats??3)*(60/cornerBpm)*(this.assist||this.coach?1.5:1)}
  get cue(){return this.clock/this.period>0 && this.period-this.clock<(this.assist ? .43 : .34)}
  get ready(){return this.near && this.target.type==="bell" && this.boost && this.y>2.85}
  get roundName(){return this.won?"OPEN REHEARSAL":this.step>=9?"DOUBLE DUTCH DUO":"ROUND "+(1+Math.floor(this.step/3))}
  say(msg){this.msg=msg;this.until=this.t+1.8}
  jump(){
    if(!this.on)return;
    this.boost=this.near && this.target.type==="bell" && this.glow>0;
    this.vy=this.boost?12.6:7.1;this.on=false;this.glow=0;this.emit(this.boost?"spring":"jump");
  }
  dash(){
    if(!this.on)return;
    this.lane=1-this.lane;this.emit("dash");
    if(this.target?.type==="duo")this.clock=0;
  }
  context(){return this.won?"Play bell":this.ready?"Ring":"Hint"}
  use(){
    if(this.won){this.emit("clubBell");return}
    if(!this.ready){this.say(this.objective());return}
    this.emit("clubBell");this.advance();
  }
  advance(){
    this.a.step++;this.coach=false;this.clock=this.until=this.glow=0;this.boost=false;
    if(this.won && !this.a.miss){this.a.clean=true;this.p[this.key].clean=true}
    this.emit("note");this.emit("save");if(this.won)this.emit("win");
  }
  objective(){
    if(this.won)return "Corner Bell earned · Play along with the crew";
    const s=this.target;
    if(!this.near)return (this.x<s.x?"→ ":"← ")+"Move to "+s.name;
    if(s.type==="bell")return this.ready?"RING NOW · Corner bell":this.glow>0?"REBOUND · Jump again":this.boost?"Rise to the ring":"Jump and land on the mat";
    if(s.lane!==undefined && this.lane!==s.lane)return "SWITCH · "+(s.lane?"Outside":"Inside")+" footprints";
    if(s.type==="lane")return "HOLD · Let the arm pass";
    return this.cue?"JUMP NOW · Clear the rope":"WATCH · Wait for the rope";
  }
  update(dt,dir){
    this.t+=dt;if(dir)this.face=dir;
    this.vx=dir*6;this.x=Math.max(0,Math.min(35,this.x+this.vx*dt));
    this.glow=Math.max(0,this.glow-dt);
    if(!this.near)this.glow=0;
    if(!this.on){
      this.vy-=18*dt;this.y+=this.vy*dt;
      if(this.y<=0){this.y=this.vy=0;this.on=true;this.boost=false;this.emit("land");
        if(this.near && this.target.type==="bell"){this.glow=.9;if(this.assist)this.jump()}
      }
    }
    if(!this.near || this.target.type==="bell"){this.clock=0;return}
    // Each half of the duet starts only once the runner has taken the marked lane.
    if(this.target.type==="duo" && this.target.lane!==this.lane){this.clock=0;return}
    this.clock+=dt;if(this.clock<this.period)return;
    this.clock=0;
    const s=this.target;
    if(s.type==="lock")return;
    if((s.lane===undefined||s.lane===this.lane) && (s.type==="lane" || this.y>.32)){this.advance();return}
    this.coach=true;this.a.miss=true;this.emit("warn");this.emit("save");
    this.say("Luvo slows the turn. Try the same mark again.");
  }
}
