// A mat charges on landing. The next jump spends the charge; an ordinary jump cannot reach a bell.
export const bellCourse = [
  {x:5, height:2.9, name:"Luvo’s practice chime"},
  {x:11, height:3.5, name:"Copper bell"},
  {x:18, height:4.0, name:"Brass bell"},
  {x:26, height:3.7, name:"Spring Jack · left bell"},
  {x:32, height:4.1, name:"Spring Jack · right bell"},
];
export const upperCourse = [
  {x:6, height:3.3, name:"Terrace chime"},
  {x:15, height:4.1, name:"Roof chime"},
];
const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const fresh=()=>({active:true,step:0,terrace:false,upper:0});
export function validRebound(a){
  return !!a && Object.keys(a).length===4 && typeof a.active==="boolean" &&
    typeof a.terrace==="boolean" && bounded(a.step,bellCourse.length) &&
    bounded(a.upper,upperCourse.length) && (a.step===bellCourse.length || (!a.terrace && a.upper===0));
}
export function mergeRebound(old,next){
  return {...(next??old),active:!!next?.active,step:Math.max(old?.step??0,next?.step??0),
    upper:Math.max(old?.upper??0,next?.upper??0)};
}
export function reboundDetail(a){
  if(a.terrace)return a.upper===upperCourse.length?"Roof terrace reached":upperCourse[a.upper].name+" · Upper route";
  return a.step===bellCourse.length?"Rebound earned · Mamelodi upper route open":bellCourse[a.step].name+" · "+a.step+"/5";
}
export class Rebound {
  constructor(p,emit,replay=false){
    if(p.club?.step!==11 || (replay && p.rebound?.step!==5))throw Error("Finish the Footwork Club relay first");
    this.rebound=true;this.p=p;this.emit=emit;this.replay=replay;
    p.club.active=false;p.rebound??=fresh();p.rebound.active=true;
    this.a=replay?fresh():p.rebound;
    this.x=this.step?this.course[this.step-1].x:1;
    this.vx=this.vy=this.t=this.clock=this.glow=this.until=0;
    this.y=this.floorHeight();
    this.face=1;this.on=true;this.boost=false;this.assist=false;this.msg="";
  }
  get course(){return this.a.terrace?upperCourse:bellCourse}
  get step(){return this.a.terrace?this.a.upper:this.a.step}
  get won(){return this.step===this.course.length}
  floorHeight(){
    if(!this.a.terrace)return 0;
    return upperCourse.filter((station,i)=>i<this.step && this.x>=station.x-1.1).length*1.55;
  }
  get fight(){return !this.a.terrace && this.step>=3 && !this.won}
  get target(){return this.course[this.step]}
  get near(){return !!this.target && Math.abs(this.x-this.target.x)<1.05}
  get open(){return !this.fight || this.assist || this.clock%2.4<1.65}
  get ready(){return this.near && this.boost && this.y>=this.floorHeight()+this.target.height-.65 && this.open}
  say(msg){this.msg=msg;this.until=this.t+1.8}
  jump(){
    if(!this.on)return;
    this.boost=this.near && this.glow>0;
    this.vy=this.boost?12.8:6.6;this.glow=0;this.on=false;
    this.emit(this.boost?"spring":"jump");
  }
  dash(){this.say(this.objective())}
  context(){return this.ready?"Ring":this.won?"Cheer":"Hint"}
  use(){
    if(!this.ready){if(this.won)this.emit("duet");else this.say(this.objective());return}
    if(this.a.terrace)this.a.upper++;else this.a.step++;
    this.until=0;this.glow=0;this.boost=false;this.emit("clubBell");this.emit("save");
    if(this.won)this.emit("win");
  }
  objective(){
    if(this.won)return this.a.terrace?"The roof terrace answers":"Rebound earned · Mamelodi upper route open";
    if(!this.near)return (this.x<this.target.x?"→ ":"← ")+"Reach "+this.target.name;
    if(this.ready)return "RING NOW · "+this.target.name;
    if(this.boost)return this.open?"Rise to the bell":"Wait for the gold ring";
    if(this.glow>0)return "REBOUND · Tap Jump again";
    return this.on?"Jump and land on the striped mat":"Land on the mat";
  }
  update(dt,dir){
    this.t+=dt;this.clock+=dt;this.glow=Math.max(0,this.glow-dt);
    if(dir)this.face=dir;
    const tilt=this.fight && this.boost && !this.open ? (this.step===3?.9:-.9) : 0;
    this.vx=dir*6+tilt;this.x=Math.max(0,Math.min(this.course.at(-1).x+3,this.x+this.vx*dt));
    if(!this.near)this.glow=0;
    const floor=this.floorHeight();
    if(this.on && this.y>floor+.01)this.on=false;
    if(this.on){this.y=floor;return}
    this.vy-=18*dt;this.y+=this.vy*dt;
    if(this.y>floor)return;
    this.y=floor;this.vy=0;this.on=true;this.boost=false;this.emit("land");
    if(this.near){this.glow=.85;if(this.assist)this.jump()}
  }
}
