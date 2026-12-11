// Checkpoints alternate between a flight and the receiving deck for each basket.
export const decks = [2, 19, 39];
export const lanes = [-2, 2];
const fresh = () => ({active:true, step:0, missed:false, star:false});
export function validDelivery(a) {
  return !!a && Object.keys(a).length === 4 &&
    ["active","missed","star"].every(k => typeof a[k] === "boolean") &&
    Number.isInteger(a.step) && a.step >= 0 && a.step <= 4 && (!a.star || a.step === 4);
}
export function mergeDelivery(old,next) {
  if (!next) return {...old,active:false};
  if (!old) return next;
  return {...next,step:Math.max(old.step,next.step),missed:old.missed || next.missed,star:old.star || next.star};
}
export const deliveryDetail = a => [
  ["Hillside dispatch","Produce net ready","Fruit deck saved","Flower net ready","Lower market open"][a.step],
  Math.floor(a.step/2)+"/2 deliveries", a.step===4?"Woven wing trim":"", a.star?"★ First swing":""
].filter(Boolean).join(" · ");
const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
export class Delivery {
  constructor(p,emit,replay=false) {
    if (p.valley?.step !== 5 || (replay && p.delivery?.step !== 4)) throw Error("Earn Glide on the hillside first");
    this.delivery=true;
    this.p=p;
    this.emit=emit;
    this.replay=replay;
    p.valley.active=false;
    p.delivery ??= fresh();
    p.delivery.active=true;
    this.a=replay?fresh():p.delivery;
    this.t=0;
    this.assist=false;
    this.spawn();
  }
  get step(){return this.a.step}
  get won(){return this.step===4}
  get catching(){return this.step===1 || this.step===3}
  get station(){return Math.min(2,Math.ceil(this.step/2))}
  get destination(){return Math.min(2,1+Math.floor(this.step/2))}
  get mark(){return decks[this.destination]+lanes[this.destination-1]}
  get netX(){return clamp(this.x,decks[this.destination]-2.7,decks[this.destination]+2.7)}
  get aligned(){return Math.abs(this.netX-this.mark)<=0.83}
  get period(){return (this.destination===1?8:6)*60/110*(this.assist?1.65:1)}
  get swing(){return Math.min(1,this.clock/this.period)}
  get pose(){return this.won?2:-1}
  spawn(){
    this.x=decks[this.station];this.y=this.station;this.on=true;this.face=1;
    this.hp=3;this.failed=false;this.vx=0;this.vy=0;this.clock=0;
    this.gliding=false;this.lifted=false;this.pulseAge=0;this.until=0;this.msg="";
  }
  say(text){this.msg=text;this.until=this.t+1.8}
  jump(){
    if(!this.on || this.catching || this.won || this.failed)return;
    this.on=false;this.vy=9.5;this.emit("jump");
  }
  dash(){
    if(this.failed || this.catching || this.won)return;
    this.spawn();this.say("Back on the launch deck");
  }
  context(){return this.won?"Cheer":"Hint"}
  use(){
    this.pulseAge=.34;this.emit(this.won?"note":"talk");
    this.say(this.catching?"Steer the net onto the arrow and hold it there.":"Hold right + Jump into the current. Fold over the next deck.");
  }
  objective(){
    if(this.won)return "Lower market open · Woven trim earned";
    if(this.catching)return (this.aligned?"NET ALIGNED · Hold here":this.netX>this.mark?"← Tow net left":"Tow net right →")+" · "+Math.max(0,this.period-this.clock).toFixed(1)+"s";
    if(this.lifted && Math.abs(this.x-decks[this.destination])<=3)return "FOLD · Release Jump over the net deck";
    return this.on?"Hold right + Jump · Fly to the net":this.lifted?"Glide to the striped deck →":"Hold Jump through the current →";
  }
  advance(){
    this.a.step++;
    if(this.won){
      this.a.star=!this.a.missed;
      this.p.delivery.star ||= this.a.star;
    }
    this.clock=0;this.emit("note");this.emit("save");
    if(this.won)this.emit("win");
  }
  update(dt,dir,holding){
    if(this.failed)return;
    this.t+=dt;this.pulseAge=Math.max(0,this.pulseAge-dt);
    if(dir)this.face=dir;
    const station=this.station,origin=decks[station],target=decks[this.destination];
    if(this.catching || this.won){
      this.vx=dir*4.4;
      this.x=clamp(this.x+this.vx*dt,origin-3.1,origin+(this.won?6:3.1));
      if(this.won)return;
      this.clock+=dt;
      if(this.clock>=this.period){
        if(this.aligned){
          this.say(this.step===1?"Produce delivered! Next, the flower net.":"Both stalls open!");
          this.advance();
        }else{
          this.a.missed=true;this.clock=0;this.say("Basket returned · Follow the marked line");
          this.emit("warn");this.emit("save");
        }
      }
      return;
    }
    this.gliding=!this.on && !!holding;
    this.vx=dir*(this.gliding?7:5.8);
    this.x=clamp(this.x+this.vx*dt,origin-3.1,target+3.1);
    if(this.on && this.x<=origin+3.4)return;
    this.on=false;
    const oldY=this.y;
    if(this.gliding && this.x>=origin+3 && this.x<=origin+9.7){
      this.lifted=true;
      this.vy=clamp((station+4.65-this.y)*5,-1,6);
    }else this.vy=this.gliding?Math.max(-.85,this.vy-18*dt):this.vy-23*dt;
    this.y+=this.vy*dt;
    if(this.vy<=0 && this.x<=origin+3.4 && oldY>=station && this.y<=station){
      this.y=station;this.vy=0;this.on=true;this.lifted=this.gliding=false;
    }else if(this.lifted && !holding && Math.abs(this.x-target)<=3.35 && oldY>=station+1 && this.y<=station+1){
      this.y=station+1;this.vy=0;this.on=true;this.lifted=this.gliding=false;this.advance();
    }else if(this.y<station-3){
      const hp=this.hp-1;this.spawn();this.hp=hp;this.say("Try again · Hold Glide through the updraft");this.emit("warn");
      if(!hp){this.failed=true;this.emit("retry")}
    }
  }
}
