export const stages = [
  {name:"Orlando East", x:6, colour:0xffc24a, hz:261.63},
  {name:"Alexandra", x:11, colour:0x4fe5bc, hz:293.66},
  {name:"Mamelodi", x:16, colour:0xff7558, hz:329.63},
  {name:"Thembisa", x:21, colour:0xc99aff, hz:392},
  {name:"Umlazi", x:13.5, colour:0x62ccfc, hz:440},
  {name:"Mdantsane", x:7.9, colour:0xff91b5, hz:523.25},
  {name:"Khayelitsha", x:10, colour:0x94db62, hz:587.33},
  {name:"Langa", x:18.5, colour:0xffdd80, hz:659.25}
];
const master = {name:"Master",x:3.4};
const fresh = () => ({active:true,step:0,lead:0});
export function validLive(a){
  return !!a && Object.keys(a).length===3 && typeof a.active==="boolean" &&
    Number.isInteger(a.step) && a.step>=0 && a.step<=10 &&
    Number.isInteger(a.lead) && a.lead>=0 && a.lead<8 && (a.step>=9 || a.lead===0);
}
export function mergeLive(previous,current){
  const best=!current || previous && previous.step>current.step ? previous : current;
  return {...best,active:!!current?.active};
}
export function liveDetail(a){
  if(!a.step)return "Count in at the master desk";
  if(a.step===10)return "Signal Conductor · "+stages[a.lead].name+" leads the encore";
  if(a.step===9)return "Eight stages connected · choose an encore lead at Master";
  return (a.step<=3?"Jump the wave":a.step<=6?"Open your glider":a.step===7?"Leave an echo":"Answer the echo")+" · "+stages[a.step-1].name;
}
export class EightStages {
  constructor(p,emit,replay=false){
    if(p.rehearsal?.step!==10 || replay && p.eightLive?.step!==10)throw Error("A finale pass is required");
    this.p=p;this.emit=emit;this.eightLive=true;this.replay=replay;
    p.rehearsal.active=false;p.eightLive??=fresh();p.eightLive.active=true;
    this.a=replay?fresh():p.eightLive;
    this.x=this.flight?this.launchX:this.station.x;this.y=this.vy=this.vx=this.t=this.until=0;
    this.on=true;this.face=1;this.gliding=false;this.msg="";
    this.encoreStart=-10;this.voice=-1;this.encoreLead=0;
  }
  get step(){return this.a.step}
  get won(){return this.step===10}
  get station(){return stages[this.step-1]||master}
  get near(){return Math.abs(this.x-this.station.x)<1.25}
  get wave(){return this.step>=1&&this.step<=3}
  get flight(){return this.step>=4&&this.step<=6}
  get launchX(){return this.station.x-2.7}
  get phase(){return (this.t*118/240)%1}
  get crest(){return this.assist || this.phase>=.18 && this.phase<.86}
  get ready(){return this.near && (this.wave ? this.y>.35&&this.crest : this.flight ? this.gliding&&this.y>.35 : this.on)}
  get lit(){return this.step>=9?8:Math.max(0,Math.min(6,this.step-1))}
  context(){return !this.step?"Count in":this.step===7?"Echo Hold":this.step===8?"Pair":this.step>=9?"Conduct":"Sync"}
  guidance(){
    if(this.gliding)return "Wing open · "+this.station.name;
    if(this.step===7)return this.on?liveDetail(this.a):"Touch down at Khayelitsha";
    return this.t<this.until?this.msg:liveDetail(this.a);
  }
  objective(){
    if(this.step===7&&!this.on)return this.near?"LAND · Then tap Echo Hold":(this.x<this.station.x?"→ ":"← ")+"Land at Khayelitsha";
    if(this.flight&&!this.gliding)return (Math.abs(this.x-this.launchX)>1.25?(this.x<this.launchX?"→ ":"← ")+"Striped launch mat":this.on?"JUMP from the striped mat":"GLIDE · Open the wing")+" · "+this.station.name;
    if(!this.near)return (this.x<this.station.x?"→ ":"← ")+this.station.name+" · "+this.context();
    if(this.won && this.voice>=0)return "ON AIR · "+stages[this.voice].name;
    if(this.step>=9)return "Lead: "+stages[this.a.lead].name+" · switch lead or conduct";
    if(this.wave)return this.y<=.35?"JUMP · Clear the wave at "+this.station.name:this.crest?"SYNC · Pulse above the crest":"WAIT · Watch for the bright crest";
    if(this.flight)return this.ready?"SYNC · Send the airborne signal":"Too low · Jump again from the striped mat";
    if(this.step===7)return "ECHO HOLD · Keep Khayelitsha on air";
    if(this.step===8)return "PAIR · Langa answers the held echo";
    return "COUNT IN · Wake the eight stages";
  }
  say(text){this.msg=text;this.until=this.t+2}
  jump(){if(this.on){this.on=false;this.vy=7.5;this.emit("jump")}}
  dash(){
    if(this.flight&&!this.on&&Math.abs(this.x-this.launchX)<1.6){this.gliding=true;return}
    if(this.step>=9&&this.near){
      this.a.lead=(this.a.lead+1)%8;
      if(this.won)this.p.eightLive.lead=this.a.lead;
      this.emit("save");this.say(stages[this.a.lead].name+" will lead");
    }
  }
  conduct(){this.encoreStart=this.t;this.encoreLead=this.a.lead;this.voice=-1;this.playEncoreNote(0)}
  playEncoreNote(beat){
    this.voice=(this.encoreLead+beat)%8;this.emit("liveVoice");
  }
  use(){
    if(!this.ready){this.say(this.objective());return}
    this.until=0;
    if(this.won){this.conduct();return}
    this.gliding=false;
    this.a.step++;
    if(this.won){this.p.eightLive.lead=this.a.lead;this.emit("save");this.emit("win");return}
    this.emit("note");this.emit("save");
  }
  update(dt,dir){
    const before=this.phase;
    this.t+=dt;
    if(this.wave && !this.assist && before<.5 && this.phase>=.5 && this.near && this.y<.28){
      this.x-=.55;this.say("Wave touched down · jump before the next crest");this.emit("hit");
    }
    if(dir)this.face=dir;this.vx=dir*(this.gliding?8:7);
    this.x=Math.max(.4,Math.min(23,this.x+dt*this.vx));
    if(!this.on){
      this.vy-=dt*(this.gliding?7:16);if(this.gliding)this.vy=Math.max(-1.6,this.vy);
      this.y+=dt*this.vy;
      if(this.y<=0){this.y=this.vy=0;this.on=true;this.gliding=false}
    }
    if(this.voice>=0){
      const beat=Math.floor((this.t-this.encoreStart)*118/60);
      if(beat>=8){this.voice=-1;this.say("Orlando answers. The child who sent the first signal hears all eight towns.");this.until=this.t+7;}
      else if((this.encoreLead+beat)%8!==this.voice)this.playEncoreNote(beat);
    }
  }
}
