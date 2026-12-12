export const tails=["Short pennant","Twin bows","Long streamer"];
export const stations=[4,10,10,32,18,25,25,32,38,44,44];
const tasks=["Fit the broad Sunbird","Launch the Sunbird","Trim the Sunbird","Deliver the Sunbird","Fit the slim Swift","Launch the Swift","Trim the Swift","Deliver the Swift","Free the western loop","Free the eastern loop","Patchwork glider trim earned"];
export function workshopDetail(a){
  return tasks[a.step]+([2,6].includes(a.step)?" · "+a.stitch+"/2 gusts":"")+(a.clean?" · First Flight":"");
}
export function validWorkshop(a){
  return !!a&&Object.keys(a).length===6&&["active","clean","miss"].every(k=>typeof a[k]==="boolean")&&
    Number.isInteger(a.step)&&a.step>=0&&a.step<=10&&Number.isInteger(a.tail)&&a.tail>=0&&a.tail<3&&
    (a.stitch===0||a.stitch===1&&[2,6].includes(a.step))&&(!a.clean||a.step===10)&&
    (![2,3,6,7].includes(a.step)||a.tail===(a.step<4?2:0));
}
export function mergeWorkshop(old,next){
  const best=!next||old&&(old.step>next.step||old.step===next.step&&old.stitch>next.stitch)?old:next;
  return {...best,active:!!next?.active,miss:!!(old?.miss||next?.miss),clean:!!(old?.clean||next?.clean)};
}
export class Tailwind{
  constructor(p,emit,replay=false){
    if(p.crosswind?.step!==6||replay&&p.workshop?.step!==10)throw Error("Earn Lift first");
    const fresh=()=>({active:true,step:0,tail:1,stitch:0,clean:false,miss:false});
    this.p=p;this.emit=emit;this.replay=replay;this.workshop=true;p.crosswind.active=false;
    p.workshop??=fresh();p.workshop.active=true;this.a=replay?fresh():p.workshop;
    this.x=this.step===0?2:stations[this.balancing?this.step:Math.max(0,this.step-1)];
    this.face=1;this.t=this.until=this.y=this.vy=this.vx=this.hold=0;this.on=true;this.msg="";this.resetGust();
  }
  get step(){return this.a.step}
  get won(){return this.step===10}
  get balancing(){return this.step===2||this.step===6}
  get fitting(){return this.step===0||this.step===4}
  get correct(){return this.step<4?2:0}
  get target(){return this.won&&this.x<20?stations[0]:stations[this.step]}
  get ready(){return Math.abs(this.x-this.target)<1.65&&(this.step===8||this.step===9?this.y>.58:this.on)}
  resetGust(){this.tilt=(this.step<4?1:-1)*(this.a.stitch?-1:1)*.76;this.hold=0}
  get centered(){return Math.abs(this.tilt)<(this.assist?.31:.22)}
  say(msg){this.msg=msg;this.until=this.t+2.1}
  advance(){
    this.a.step++;this.a.stitch=0;if(this.step===4)this.a.tail=1;
    if(this.balancing)this.resetGust();
    if(this.won&&!this.a.miss)this.a.clean=this.p.workshop.clean=true;
    this.emit("note");this.emit("save");if(this.won)this.emit("win");
  }
  context(){return this.won?"Shortcut":this.fitting?"Attach":this.balancing?"Hint":this.step>=8?"Release":this.step%4===1?"Launch":"Deliver"}
  dash(){
    if(!(this.fitting||this.step%4===1&&this.step<8)||!this.ready)return;
    this.a.tail=(this.a.tail+1)%3;this.say(tails[this.a.tail]);this.emit("save");
  }
  use(){
    if(this.balancing){this.say(this.objective());return}
    if(!this.ready)return;
    if(this.won){this.x=this.x<20?44:4;this.say("Workshop shortcut");return}
    if(this.step%4===1&&this.step<8&&this.a.tail!==this.correct){
      this.a.miss=true;this.emit("warn");this.emit("save");this.say("Refit here · try the "+tails[this.correct].toLowerCase());return;
    }
    this.advance();
  }
  jump(){if(this.on&&!this.balancing){this.on=false;this.vy=8.3;this.emit("jump")}}
  objective(){
    if(this.balancing)return this.centered?"HOLD STEADY · Release both arrows":this.tilt>0?"LEAN LEFT · Centre the sail":"LEAN RIGHT · Centre the sail";
    const toward=this.x<this.target?"→ ":"← ";
    if(!this.ready){
      if(this.step>=8&&!this.won&&Math.abs(this.x-this.target)<1.65)return "JUMP · Release the raised loop";
      return toward+tasks[this.step];
    }
    if(this.fitting||this.step===1||this.step===5)return this.context().toUpperCase()+" · "+tails[this.a.tail]+" · "+(this.correct?"Wide sail needs the longest tail":"Slim sail needs the shortest tail");
    return this.context().toUpperCase()+" · "+tasks[this.step];
  }
  update(dt,dir){
    this.t+=dt;if(this.balancing){
      this.vx=0;this.tilt=Math.max(-1,Math.min(1,this.tilt+dir*dt*1.55));
      this.hold=!dir&&this.centered?this.hold+dt:0;
      if(this.hold>=.68){
        if(this.a.stitch===1)this.advance();
        else{this.a.stitch=1;this.resetGust();this.emit("note");this.emit("save")}
      }return;
    }
    this.vx=dir*6.6;if(dir)this.face=dir;this.x=Math.max(.4,Math.min(47,this.x+this.vx*dt));
    if(!this.on){this.vy-=17*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=this.vy=0;this.on=true}}
  }
}
