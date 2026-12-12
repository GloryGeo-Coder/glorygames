import {desks, master} from "./pass-lead.mjs";

// Warm up both circuits, then the Twins cross the sends and call alternate returns.
export const duets=[
  {send:0,returnTo:2,twin:0}, {send:1,returnTo:3,twin:1},
  {send:2,returnTo:1,twin:1}, {send:3,returnTo:0,twin:0}
];
export const twins=["Downbeat","Offbeat"];
const fresh=()=>({active:true,step:0,misses:0,star:false});
export function validRehearsal(a){
  return !!a&&Object.keys(a).length===4&&typeof a.active==="boolean"&&
    Number.isInteger(a.step)&&a.step>=0&&a.step<=10&&Number.isInteger(a.misses)&&
    a.misses>=0&&a.misses<=99&&typeof a.star==="boolean"&&(!a.star||a.step===10)&&
    (a.misses===0||a.step>=2);
}
export function mergeRehearsal(previous,current){
  const best=!current||previous&&previous.step>current.step?previous:current;
  return {...best,active:!!current?.active,misses:Math.max(previous?.misses||0,current?.misses||0),star:!!(previous?.star||current?.star)};
}
export function rehearsalDetail(a){
  if(!a.step)return "Meet the Relay Twins at Master";
  if(a.step===10)return "Rehearsal mix saved · finale entrance open"+(a.star?" · Clean Duet star":"");
  if(a.step===9)return "Four pairs ready · conduct at Master";
  const pair=duets[Math.floor((a.step-1)/2)];
  return desks[pair.send].name+" → "+desks[pair.returnTo].name+(a.step%2?" · pick up the call":" · echo held");
}
export class LastRehearsal{
  constructor(p,emit,replay=false){
    if(p.lightCourt?.step!==7||replay&&p.rehearsal?.step!==10)throw Error("Light the courtyard first");
    this.p=p;this.emit=emit;this.rehearsal=true;this.replay=replay;p.lightCourt.active=false;
    p.rehearsal??=fresh();p.rehearsal.active=true;this.a=replay?fresh():p.rehearsal;
    this.x=this.carrying?this.source.x:this.station.x;this.y=this.vx=this.vy=this.t=this.until=0;
    this.face=1;this.on=true;this.msg="";
  }
  get step(){return this.a.step}
  get won(){return this.step===10}
  get pair(){return duets[Math.floor((this.step-1)/2)]}
  get source(){return this.pair?desks[this.pair.send]:master}
  get receiver(){return this.pair?desks[this.pair.returnTo]:master}
  get carrying(){return !!this.pair&&this.step%2===0}
  get station(){return this.carrying?this.receiver:this.source}
  get near(){return this.on&&Math.abs(this.x-this.station.x)<1.25}
  get boss(){return this.step>=5&&this.step<=8}
  get phase(){return (this.t*118/240)%1}
  get windowOpen(){
    if(!this.boss||this.assist)return true;
    const phase=(this.phase+(this.pair.twin===1?.5:0))%1;
    return phase>=.10&&phase<.49;
  }
  get ready(){return this.near&&(!this.carrying||this.windowOpen)}
  context(){return this.won?"Encore":this.step===0?"Count in":this.step===9?"Conduct":this.carrying?"Downbeat":"Echo Hold"}
  objective(){
    if(!this.near)return (this.x<this.station.x?"→ ":"← ")+this.station.name+" desk · "+(this.carrying?"carry the call":"take position");
    if(!this.pair)return this.won?"ENCORE · Play the full ensemble":this.step===9?"CONDUCT · Bring in all four channels":"COUNT IN · Meet the Relay Twins";
    if(!this.carrying)return  "ECHO HOLD · "+this.source.name+" calls "+this.receiver.name;
    return this.windowOpen?"ANSWER · "+twins[this.pair.twin]+" at "+this.receiver.name:"WAIT · Watch "+twins[this.pair.twin]+" raise the baton";
  }
  message(text){this.msg=text;this.until=this.t+2}
  advance(){this.a.step++;if(this.won&&!this.a.misses)this.p.rehearsal.star=this.a.star=true;
    this.emit("note");this.emit("save");if(this.won)this.emit("win")}
  answer(twin){
    if(!this.carrying||!this.near)return;
    if(twin!==this.pair.twin||!this.windowOpen){
      this.a.misses=Math.min(99,this.a.misses+1);this.message("Call held · wait for "+twins[this.pair.twin]+" and answer again");this.emit("save");return;
    }
    this.message(this.source.name+" + "+this.receiver.name+" locked");this.advance();
  }
  dash(){this.answer(1)}
  use(){
    if(!this.near)return;
    if(this.won){this.message("All four channels together!");this.emit("note");return}
    if(this.carrying)this.answer(0);else this.advance();
  }
  jump(){if(this.on){this.on=false;this.vy=7;this.emit("jump")}}
  update(dt,dir){
    this.t+=dt;if(dir)this.face=dir;this.vx=dir*7;this.x=Math.max(.4,Math.min(23,this.x+this.vx*dt));
    if(!this.on){this.vy-=16*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=this.vy=0;this.on=true}}
  }
}
