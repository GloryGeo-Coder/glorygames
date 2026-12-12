export const ledges=[
  {left:0,right:8.7,h:0},{left:17.4,right:22,h:2.25},
  {left:30.5,right:35.9,h:4},{left:53.3,right:59,h:7.1},
];
export const currents=[
  {x:10.8,low:-.65,high:4.3,color:0x49e0ce},
  {x:24.7,low:1.5,high:7,color:0xf9bc62},
  {x:39.3,low:2.9,high:9,color:0x49e0ce},
  {x:47.5,low:4.8,high:15,color:0xf9bc62},
];
const starts=[[2,0],[6,0],[19,2.25],[33,4],[39.3,6.1],[47.5,8.4],[55.5,7.1]];
const names=["Meet the spotter","Turquoise current","Amber current","Fly with Cloud Skater","First race ribbon passed","High ring approach","Lift earned"];
export function crosswindDetail(a){return names[a.step]+(a.clean?" · Unbroken flight":"")}
export function validCrosswind(a){
  return !!a&&Object.keys(a).length===4&&["active","miss","clean"].every(k=>typeof a[k]==="boolean")&&
    Number.isInteger(a.step)&&a.step>=0&&a.step<=6&&(!a.clean||a.step===6);
}
export class Crosswind{
  constructor(p,emit,replay=false){
    if(p.roofs?.step!==6 || (replay&&p.crosswind?.step!==6))throw Error("Earn the lookout wind chart first");
    this.p=p;this.emit=emit;this.crosswind=true;this.replay=replay;p.roofs.active=false;
    const fresh=()=>({active:true,step:0,miss:false,clean:false});
    p.crosswind??=fresh();p.crosswind.active=true;this.a=replay?fresh():p.crosswind;
    this.t=this.until=this.flare=0;this.msg="";this.face=1;this.assist=false;
    this.place();this.skaterX=this.step>=3?this.x+1.1:33;this.skaterY=this.step>=3?this.y:4;
  }
  get step(){return this.a.step}
  get won(){return this.step===6}
  place(){
    [this.x,this.y]=starts[this.step];this.on=true;this.vx=this.vy=0;
    this.charged=false;this.gliding=false;this.tucked=false;
    this.rescue=this.step===4||this.step===5;
  }
  get target(){return currents[this.step-1]}
  get ready(){
    if(this.step===0)return this.on&&Math.abs(this.x-4)<1.5;
    const c=this.target;if(!c||this.on||this.charged)return false;
    const width=this.assist?2.3:1.65;
    return Math.abs(this.x-c.x)<width&&this.y>=c.low&&this.y<=c.high;
  }
  get beside(){return Math.abs(this.x-this.skaterX)<2.4&&Math.abs(this.y-this.skaterY)<1.65}
  context(){return this.won?"Call":this.step===0?"Meet":"Lift"}
  say(h){this.msg=h;this.until=this.t+1.6}
  advance(){
    this.a.step++;this.charged=false;this.rescue=false;
    if(this.won&&!this.a.miss){this.a.clean=true;this.p.crosswind.clean=true}
    this.emit("note");this.emit("save");if(this.won)this.emit("win");
  }
  use(){
    if(this.won){this.emit("clubBell");this.say("The high route is charted");return}
    if(!this.ready){this.say(this.step===0?"Meet Aphiwe at the chart":"Pulse once inside a rising ribbon");return}
    if(this.step===0){this.advance();return}
    this.until=0;this.vy=10.4;this.tucked=false;this.flare=.65;this.charged=true;this.emit("spring");
    if(this.step>=3)this.advance();
  }
  jump(){if(this.on){this.on=false;this.vy=8.7;this.tucked=false;this.emit("jump")}}
  dash(){if(!this.on){this.tucked=!this.tucked;this.say(this.tucked?"Wing folded · descend":"Wing spread")}}
  objective(){
    if(this.won)return "High ring reached · Play the lookout call";
    if(!this.step)return this.ready?"MEET · Read Aphiwe’s wind chart":"→ Meet Aphiwe at the wind chart";
    if(this.ready)return "LIFT NOW · Pulse inside the ribbon";
    if(this.step===5){
      if(this.on&&Math.abs(this.x-55.5)<1.6)return "HOLD · Land alongside Cloud Skater";
      return this.x<54?"→ Glide to the high landing ring":this.x>57?"← Return to the ring":"LAND · Fold the wing or float down";
    }
    if(this.charged)return "→ Land on the striped relay deck";
    if(this.on)return "JUMP → Follow the rising ribbon";
    return (this.x>this.target.x+1.5?"← ":"→ ")+(this.step>=3?"Track Cloud Skater’s ribbon":"Glide into the marked updraft");
  }
  recover(){
    this.place();this.a.miss=true;this.flare=0;this.emit("warn");this.emit("save");this.say("Back on the last perch · Try again");
  }
  update(dt,dir){
    this.t+=dt;this.flare=Math.max(0,this.flare-dt);if(dir)this.face=dir;
    this.vx=dir*6.6;this.x=Math.max(.3,Math.min(58.7,this.x+this.vx*dt));
    const x=this.x,lastY=this.y;
    const ledge=ledges.find(p=>x>=p.left&&x<=p.right);
    const rescuePos=starts[this.step];
    const rescueFloor=this.rescue&&Math.abs(x-rescuePos[0])<1.3?rescuePos[1]:null;
    const floor=rescueFloor??ledge?.h;
    if(this.on&&(floor==null||Math.abs(floor-this.y)>.03))this.on=false;
    if(!this.on){
      this.vy-=16*dt;this.gliding=this.vy<=0&&!this.tucked;
      if(this.gliding)this.vy=Math.max(-1.7,this.vy);this.y+=this.vy*dt;
      if(floor!=null&&this.vy<0&&lastY>=floor-.0001&&this.y<=floor){
        this.y=floor;this.vy=0;this.on=true;this.gliding=false;
        const reached=ledges.indexOf(ledge);
        if((this.step===1||this.step===2)&&reached===this.step){
          if(!this.charged){this.recover();return}this.advance();
        }
      }
      if(this.y<(rescuePos[1]-3.3)){this.recover();return}
    }else this.gliding=false;
    // The rival reads the same ribbons, crests at each current and circles down to the arrival mark.
    const lead=this.step>=5&&this.on ? .9 : 3.25;
    const goalX=this.step<3?33:Math.max(33,Math.min(56.55,x+lead));
    const raceHeight=this.step>=5&&x>52?7.1+Math.max(0,this.y-7.1)*.79:4+Math.max(0,goalX-34)*.18+
      2*Math.exp(-((goalX-40)**2)/7)+2.6*Math.exp(-((goalX-48)**2)/9);
    const goalY=this.step<3?4:raceHeight;
    this.skaterX+=(goalX-this.skaterX)*(1-Math.exp(-4*dt));
    this.skaterY+=(goalY-this.skaterY)*(1-Math.exp(-4*dt));
    if(this.step===5&&this.on&&ledge===ledges[3]&&Math.abs(x-55.5)<1.65&&this.beside)this.advance();
  }
}
