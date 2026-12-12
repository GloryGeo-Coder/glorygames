import {ThreeRounds} from "./three-rounds.mjs";

// A centre strike starts each circuit. The last return combines the lane, low sweep and rebound.
export const exhibitionCourse=[
  {x:4,type:"lock",beats:5,name:"Copper downbeat"},
  {x:9,type:"lane",lane:1,beats:4,name:"Outside slip"},
  {x:14,type:"bell",name:"Copper corner"},
  {x:21,type:"lock",beats:4,name:"Silver downbeat"},
  {x:16,type:"rope",beats:3.5,name:"Return sweep"},
  {x:10,type:"bell",name:"Silver corner"},
  {x:18,type:"lock",beats:3,name:"Brass downbeat"},
  {x:23,type:"lane",lane:0,beats:3,name:"Inside slip"},
  {x:27,type:"rope",beats:2.75,name:"Final low sweep"},
  {x:32,type:"bell",name:"Championship corner"},
];
export function validMetronome(a){
  return !!a && Object.keys(a).length===4 && ["active","miss","clean"].every(k=>typeof a[k]==="boolean") &&
    Number.isInteger(a.step) && a.step>=0 && a.step<=exhibitionCourse.length && (!a.clean||a.step===exhibitionCourse.length);
}
export function exhibitionDetail(a){
  return exhibitionCourse[a.step]?.name ?? ("Mdantsane signal restored"+(a.clean?" · Perfect time":""));
}
export class Metronome extends ThreeRounds{
  constructor(p,emit,replay=false){
    super(p,emit,replay,exhibitionCourse,"metronome","echoBells",6);
    this.face=this.x>(this.target?.x??this.x)?-1:1;
    this.lastSound=0;this.rewardNote=0;
  }
  update(dt,dir){
    const before=this.clock,step=this.step;
    super.update(dt,dir);
    if(this.step!==step || !this.near)this.backSwing=false;
    else if(this.clock<before)this.backSwing=!this.backSwing;
  }
  get swing(){return (this.backSwing?-1:1)*Math.cos(Math.PI*this.clock/this.period)}
  get corner(){return this.step<3?0:this.step<6?1:2}
  get centered(){return Math.abs(this.clock/this.period-.5)<(this.assist||this.coach? .19 : .125)}
  context(){return this.won?"Play":this.target.type==="lock"?"Strike":super.context()}
  objective(){
    if(this.won)return "All three corners are live · Play the relay bells";
    if(this.target.type!=="lock" || !this.near)return super.objective();
    return this.centered?"STRIKE NOW · Pendulum centred":"WATCH · Strike when the weight crosses the stripe";
  }
  use(){
    if(this.won){this.lastSound=this.rewardNote;this.rewardNote=(this.rewardNote+1)%3;this.emit("echoChime");return}
    if(this.target.type!=="lock" || !this.near){super.use();return}
    if(this.centered && this.on){
      this.lastSound=this.corner;this.emit("echoChime");this.advance();return;
    }
    this.a.miss=true;this.coach=true;this.emit("warn");this.emit("save");this.say("Try again on the centre stripe");
  }
}
