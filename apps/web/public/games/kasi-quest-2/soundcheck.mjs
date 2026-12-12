export const plugs=[{stripe:16.5,x:14.5},{stripe:12.6,x:10.5},{stripe:7.9,x:5.7}];
export const rig={wall:23.65,height:3.25,end:29.4};
const checkpoints=[1.3,4,9.5,17,21.5,26.4,17,17,17,17.8,14.5,10.5,5.7,3.4];
const names=["Meet the eight crews","Collect the resonator shell","Slide beneath the set","Tune the drum voice","Wall-kick to the patch bay","Glide the lead to the cradle","Seat the shell","Fit the low voice","Crimp the lead","Reconnect socket I","Reconnect socket II","Reconnect socket III","Connect channel eight","Full mixing desk · Backstage"];
const pitches=["High","Middle","Low"];
export function soundcheckDetail(a){return names[a.step]+(a.step===3?" · "+pitches[a.dial]+" selected":"")+(a.star?" · Clean soundcheck":"")}
export function validSoundcheck(a){
  return !!a&&Object.keys(a).length===5&&["active","miss","star"].every(k=>typeof a[k]==="boolean")&&
    Number.isInteger(a.step)&&a.step>=0&&a.step<=13&&Number.isInteger(a.dial)&&a.dial>=0&&a.dial<3&&
    (a.step===3||a.dial===0)&&(!a.star||a.step===13);
}
export function mergeSoundcheck(old,next){
  const best=!next||old&&old.step>next.step?old:next;
  return {...best,active:!!next?.active,miss:!!(old?.miss||next?.miss),star:!!(old?.star||next?.star)};
}
export class Soundcheck{
  constructor(p,emit,replay=false){
    if(p.kiteChoir?.step!==12||replay&&p.soundcheck?.step!==13)throw Error("Earn the Langa route pass");
    this.p=p;this.emit=emit;this.soundcheck=true;this.replay=replay;p.kiteChoir.active=false;
    const fresh=()=>({active:true,step:0,dial:0,miss:false,star:false});
    p.soundcheck??=fresh();p.soundcheck.active=true;this.a=replay?fresh():p.soundcheck;
    this.t=this.until=this.lastJam=0;this.msg="";this.place();
  }
  get step(){return this.a.step}
  get won(){return this.step===13}
  get boss(){return this.step>=9&&this.step<=11}
  get plug(){return plugs[this.step-9]}
  get sliding(){return this.slide>0}
  get reelX(){return 10.9+5.35*Math.sin(this.t*1.32)}
  get slack(){return this.assist||Math.cos(this.t*1.32)<.35}
  get beat(){return this.assist||Math.cos(this.t*2*Math.PI*111/60)>.06}
  get atWall(){return this.step===4&&!this.on&&!this.kicked&&this.x>rig.wall-1.2&&this.x<=rig.wall&&this.y>.25}
  place(){
    this.x=checkpoints[this.step];this.y=this.step===5?rig.height:0;this.face=this.step===5||this.boss?-1:1;
    this.on=true;this.vx=this.vy=this.slide=0;this.gliding=this.kicked=this.passed=false;
  }
  say(msg){this.msg=msg;this.until=this.t+1.8}
  advance(){
    this.a.step++;this.a.dial=0;this.passed=false;
    if(this.won&&!this.a.miss)this.a.star=this.p.soundcheck.star=true;
    this.emit("save");if(this.won)this.emit("win");
  }
  near(x,r=1.35){return Math.abs(this.x-x)<r}
  get ready(){
    if(!this.on)return false;
    switch(this.step){
      case 0:case 12:case 13:return this.near(3.4);
      case 1:return this.near(8);
      case 3:case 6:case 8:return this.near(17);
      case 7:return this.near(17)&&this.beat;
      case 4:return this.y===rig.height&&this.near(26.4);
      default:return this.boss&&this.passed&&this.near(this.plug.x)&&this.slack;
    }
  }
  context(){return ["Meet","Lift shell","Slide","Tune","Take lead","Glide","Seat shell","Fit voice","Crimp","Plug I","Plug II","Plug III","Connect 8","Soundcheck"][this.step]}
  objective(){
    if(this.step===2)return this.x<10?"→ Find the low set":"SLIDE → Keep moving under the set";
    if(this.step===3&&this.ready)return "TUNE · Need LOW / Dial "+pitches[this.a.dial].toUpperCase();
    if(this.step===4&&!this.ready)return this.y>=rig.height?"→ Reach the patch bay":this.atWall?"KICK NOW · Jump again and move right":this.x<22.4?"→ Walk to the striped rig wall":"JUMP · Press Jump again beside the wall";
    if(this.step===5)return this.on?"← Step off the rig and glide left":"GLIDE ← Land on the striped cradle mat";
    if(this.step===7&&this.near(17))return this.beat?"FIT NOW · Seat the voice on the gold beat":"WAIT · Watch the cradle light";
    if(this.boss){
      if(!this.passed)return this.x<this.plug.stripe-.25?"→ Get behind the striped cable":"SLIDE ← Cross the striped cable";
      return this.ready?"PLUG NOW · Cable is slack":this.near(this.plug.x)?"WAIT · Reel is winding":"← Reach the marked socket";
    }
    if(this.ready)return this.context().toUpperCase()+" · "+names[this.step];
    const target=this.step===1?8:this.step>=3&&this.step<=8?17:3.4;
    return (this.x<target?"→ ":"← ")+names[this.step];
  }
  use(){
    if(this.step===2){this.dash();return}
    if(!this.ready)return;
    if(this.won){if(this.t>=this.lastJam){this.emit("langaJam");this.lastJam=this.t+3;this.say("Eight channels playing together")}return}
    if(this.step===3&&this.a.dial!==2){this.a.miss=true;this.emit("warn");this.emit("save");this.say("Listen for the low drum · Change the dial");return}
    this.emit(this.boss||this.step>=6?"langaBass":"note");this.advance();
  }
  dash(){
    if(this.step===3&&this.on&&this.near(17)){this.a.dial=(this.a.dial+1)%3;this.emit("langaDial");this.emit("save");return}
    if(this.on)this.slide=.95;
  }
  jump(){
    if(this.atWall){this.vy=11.3;this.kicked=true;this.emit("spring");return}
    if(this.on){this.vy=7.4;this.slide=0;this.on=false;this.emit("jump")}
  }
  update(dt,dir){
    this.t+=dt;this.slide=Math.max(0,this.slide-dt);
    if(dir)this.face=dir;this.vx=dir*(this.sliding?8.1:6.65);
    const lastX=this.x,oldY=this.y;
    this.x=Math.max(.25,Math.min(29.1,this.x+this.vx*dt));
    if(this.step===2&&this.x>=11.2&&this.x<=14&&!this.sliding){this.x=10.95;this.y=this.vy=0;this.on=true}
    if(this.step===2&&this.sliding&&lastX<=14&&this.x>14){this.advance();this.say("Voice studio open")}
    if(this.x>=rig.wall&&this.y<rig.height-.005)this.x=rig.wall-.015;
    const floor=this.x>=rig.wall?rig.height:0;
    if(this.on&&this.y>floor+.01)this.on=false;
    if(!this.on){
      this.vy-=15.5*dt;this.gliding=this.step===5&&this.vy<=0;
      if(this.gliding)this.vy=Math.max(-2.25,this.vy);
      this.y+=this.vy*dt;
      if(this.y<=floor&&oldY>=floor-.01&&this.vy<=0){
        this.y=floor;this.vy=0;this.on=true;this.kicked=false;
        if(this.step===5&&floor===0){
          if(this.gliding&&this.near(17,2)){this.advance();this.say("All three parts at the cradle")}
          else{this.place();this.say("Try again · Aim for the striped cradle mat")}
        }this.gliding=false;
      }
    }
    if(this.boss&&lastX>=this.plug.stripe&&this.x<this.plug.stripe&&this.sliding)this.passed=true;
    if(this.boss&&!this.sliding&&Math.abs(this.x-this.reelX)<.66&&Math.abs(this.x-this.plug.stripe)<.80){
      this.place();this.a.miss=true;this.emit("warn");this.emit("save");this.say("Cable caught · Slide past the reel");
    }
  }
}
