export const lantern={x:3.4,y:2.55}, heart={x:21.8,y:3.85};
export const panels=[
  {name:"Sunburst",x:7,y:2.45,target:1,colour:0xffad54},
  {name:"Chevron",x:12.4,y:3.65,target:3,colour:0x61ded2},
  {name:"Diamond",x:17.6,y:2.55,target:1,colour:0xcb90ef}
];
const route=[lantern,...panels,heart];
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export function mirrorAngle(i,pose){
  const [a,b,c]=route.slice(i,i+3);
  return (angle(a,b)+angle(b,c))/2-(pose-panels[i].target)*Math.PI/4;
}
// Trace the ray from each mirror to the next aperture or to the edge of its stand.
export function traceLight(poses){
  return traceAngles(poses.map((pose,i)=>mirrorAngle(i,pose)));
}
export function traceAngles(angles){
  const points=[lantern,panels[0]];
  for(let i=0;i<3;i++){
    const tile=panels[i],next=route[i+2],ray=2*angles[i]-angle(route[i],tile);
    const dx=Math.cos(ray),dy=Math.sin(ray),vx=next.x-tile.x,vy=next.y-tile.y;
    if(vx*dx+vy*dy<=0||Math.abs(vx*dy-vy*dx)>.24){
      const length=Math.min(3,dy<0?(tile.y-.23)/-dy:3);
      points.push({x:tile.x+dx*length,y:tile.y+dy*length});break;
    }
    points.push(next);
  }
  return points;
}
const fresh=()=>({active:true,step:0,poses:[0,0,0],moves:0,star:false});
export function validLight(a){
  if(!a||Object.keys(a).length!==5||typeof a.active!=="boolean"||typeof a.star!=="boolean"||
    !Number.isInteger(a.step)||a.step<0||a.step>7||!Number.isInteger(a.moves)||a.moves<0||a.moves>999||
    !Array.isArray(a.poses)||a.poses.length!==3||!a.poses.every(n=>Number.isInteger(n)&&n>=0&&n<4))return false;
  const locked=Math.min(3,Math.max(0,a.step-1));
  return a.poses.every((v,i)=>i<locked?v===panels[i].target:i===locked&&a.step>0?v!==panels[i].target:v===0)&&
    a.moves>=locked+(locked<3?Math.min(a.poses[locked],4-a.poses[locked]):0)&&(a.step!==0||a.moves===0)&&(!a.star||a.step===7);
}
export function mergeLight(old,next){
  const best=!next||old&&(old.step>next.step||old.step===next.step&&old.moves>next.moves)?old:next;
  return {...best,poses:[...best.poses],active:!!next?.active,star:!!(old?.star||next?.star)};
}
export function lightDetail(a){
  if(!a.step)return "Meet the lighting crew";
  if(a.step<4)return panels[a.step-1].name+" panel · stop "+(a.poses[a.step-1]+1)+"/4 · "+(a.step-1)+"/3 lit";
  if(a.step<7)return "Prism Keeper · "+(a.step-4)+"/3 facets lit";
  return "Festival trim earned"+(a.star?" · Three-turn star":"");
}
export class CourtyardLight{
  constructor(p,emit,replay=false){
    if(p.passLead?.step!==10||replay&&p.lightCourt?.step!==7)throw Error("Finish Pass the Lead first");
    this.p=p;this.emit=emit;this.lightCourt=true;this.replay=replay;p.passLead.active=false;
    p.lightCourt??=fresh();p.lightCourt.active=true;this.a=replay?fresh():p.lightCourt;
    this.t=this.until=0;this.msg="";this.face=1;this.x=this.step?this.station.x:1.4;
    this.y=this.vx=this.vy=0;this.on=true;
  }
  get step(){return this.a.step}
  get won(){return this.step===7}
  get aligning(){return this.step>=1&&this.step<=3}
  get boss(){return this.step>=4&&!this.won}
  get station(){return this.aligning?panels[this.step-1]:this.boss?panels[6-this.step]:this.won?heart:lantern}
  get phase(){return (this.t*115/240+.17*(this.step-4)+2)%1}
  get openFacet(){return this.assist||this.phase>=.34&&this.phase<=.77}
  get near(){return this.on&&Math.abs(this.x-this.station.x)<1.3}
  get ready(){return this.near&&(!this.boss||this.openFacet)}
  context(){return this.won?"Encore":this.boss?"Pulse":this.aligning?"Turn left":"Light lamp"}
  objective(){
    if(!this.near)return (this.x<this.station.x?"→ ":"← ")+(this.aligning||this.boss?this.station.name+" panel":this.won?"Prism Keeper":"Meet the lighting crew");
    if(this.aligning)return "TURN "+((this.station.target-this.a.poses[this.step-1]+4)%4===3?"LEFT":"RIGHT")+" · Reflect into the next aperture";
    if(this.boss)return this.openFacet?"PULSE NOW · The facet is open":"WAIT · Watch the shutters at "+this.station.name;
    return this.won?"ENCORE · Light the finished courtyard":"LIGHT LAMP · Send the beam to Sunburst";
  }
  message(s){this.msg=s;this.until=this.t+2}
  advance(){this.a.step++;if(this.won&&this.a.moves===3)this.a.star=this.p.lightCourt.star=true;
    this.emit("save");if(this.won)this.emit("win")}
  rotate(dir){
    if(!this.aligning||!this.near)return;
    const i=this.step-1;this.a.poses[i]=(this.a.poses[i]+dir+4)%4;
    this.a.moves=Math.min(999,this.a.moves+1);this.emit("note");
    if(traceLight(this.a.poses)[i+2]===route[i+2]){
      this.message(this.station.name+" locked · light received");this.advance();
    }else{this.message("Beam missed · turn the panel again");this.emit("save")}
  }
  dash(){this.rotate(1)}
  use(){
    if(this.aligning){this.rotate(-1);return}
    if(!this.near)return;
    if(this.boss&&!this.openFacet){this.message("Shutters closed · wait for the opening");return}
    this.emit("note");
    if(this.won){this.message("Festival lights across Langa!");return}
    this.advance();
  }
  jump(){if(this.on){this.on=false;this.vy=7;this.emit("jump")}}
  update(dt,dir){
    this.t+=dt;if(dir)this.face=dir;this.vx=dir*6.8;this.x=Math.max(.4,Math.min(23,this.x+this.vx*dt));
    if(!this.on){this.vy-=16*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=this.vy=0;this.on=true}}
  }
}
