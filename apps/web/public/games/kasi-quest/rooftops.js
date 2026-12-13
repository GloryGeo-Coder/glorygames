/* Draw in world units. Roof depth stays inside the original solid, including at gaps. */
(function (root) {
  "use strict";
  function create(ctx) {
    const ink = "#100c32";
    const metal = ["#fff", "#d5d9ff", "#8579cc", "#413e92"];
    const cobalt = ["#93fbff", "#268ffa", "#2840bc", "#18135e"];
    function stops(g, colours) {
      colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
      return g;
    }
    function wash(y, h, colours) { return stops(ctx.createLinearGradient(0,y,0,y+h), colours); }
    function gleam(x,y,r,colours) { return stops(ctx.createRadialGradient(x,y,0,x,y,r),colours); }
    function fill(colour, edge, width = 1) {
      ctx.fillStyle = colour; ctx.fill();
      if (edge) { ctx.lineWidth = width; ctx.strokeStyle = edge; ctx.stroke(); }
    }
    function oval(x,y,w,h,colour,edge,width) {
      ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,Math.PI*2); fill(colour,edge,width);
    }
    function box(x,y,w,h,r,colour,edge,width) {
      ctx.beginPath(); ctx.roundRect(x,y,w,h,r); fill(colour,edge,width);
    }
    function line(x,y,a,b,colour,width = 1) {
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(a,b);
      ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
    }
    function halo(x,y,r,colour) {
      ctx.fillStyle = gleam(x,y,r,[colour,colour.slice(0,7)+"00"]);
      ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    // A second skyline moves between the distant panorama and the playable edge.
    function skyline(camX, floor, width, height, clock) {
      ctx.save();
      const bottom = Math.max(floor+120, height);
      ctx.fillStyle = wash(floor-245,265,["#38106b00","#a44ff039","#22094383"]);
      ctx.fillRect(0,floor-245,width,265);
      const scroll = camX*.46, step=358;
      for (let i=Math.floor(scroll/step);i*step-scroll<width;i++) {
        const x=i*step-scroll+88, y=floor-36-((i*73+36)%88);
        const w=140+(i%3)*23;
        ctx.fillStyle=wash(y,bottom-y,["#412066","#180f3b","#0e1036"]);
        ctx.fillRect(x,y,w,bottom-y);
        ctx.fillStyle="#16103590";ctx.fillRect(x+w-23,y,23,bottom-y);
        box(x-4,y,w+8,8,2,wash(y,8,["#ae75d3","#422967","#170e30"]));
        box(x+10,y-10,41,10,2,"#302152","#684687");
        for(let v=0;v<6;v++)line(x+16+v*5,y-7,x+16+v*5,y-2,"#110e2a",2);
        line(x+33,y-10,x+33,y-37,"#312056",2);
        line(x+19,y-24,x+44,y-30,"#38275c",2);
        line(x+36,y-10,x+49,y-16,"#271837");
        ctx.beginPath();ctx.moveTo(x+33,y-13);
        ctx.quadraticCurveTo(x+95,y+24,x+w-12,y);ctx.strokeStyle="#1c102d";ctx.stroke();
        const lamp = Math.sin(clock*2+i)>.3;
        oval(x+33,y-37,2,2,lamp?"#ff95e2":"#dd4d95");
        if(lamp) halo(x+33,y-37,10,"#ff528ac0");
        for(let row=0;row<7;row++) for(let col=0;col<4;col++){
          const lit = (i*7+row*5+col*3)%11;
          const wx=x+12+col*25,wy=y+17+row*22;
          ctx.fillStyle="#190f38";
          ctx.fillRect(wx-2,wy-2,18,14);
          ctx.fillStyle=lit<2?"#ffbc7796":lit<4?"#8e90ff62":"#4d377556";
          ctx.fillRect(wx,wy,6,10);ctx.fillRect(wx+8,wy,6,10);
          if(lit<2) halo(wx+6,wy+5,21,"#ff915831");
        }
      }
      for(let j=0;j<24;j++){
        const x=((j*277-camX*.32)%(width+38)+width+38)%(width+38)-19;
        const y=(j*67)%(height*.25)+10;
        const r=1.1+.7*Math.sin(j+clock*2);
        halo(x,y,r*6,"#df97ff70");
        oval(x,y,r*.73,r,"#fff7ffca");
      }
      ctx.restore();
    }

    function roof(x,y,w,h,type,width,foundation=0) {
      const moving=type==="movingplatform"||type==="platform";
      const warning=type==="collapse"||type==="crate";
      const rim=warning?"#ffad50":moving?"#a3ffad":"#91faff";
      const deck=Math.min(h*.32,12), lip=Math.min(h-deck,19);
      ctx.save(); ctx.translate(x,y);
      if(foundation>0){
        const inset=8;
        ctx.fillStyle=wash(h,foundation,["#21163f","#120e32","#070823"]);
        ctx.fillRect(inset,h,w-2*inset,foundation);
        ctx.fillStyle="#0d0a23";
        ctx.fillRect(4,h,w-8,7);
        for(let u=32;u<w-54;u+=144) {
          if(x+u < -100 || x+u>width) continue;
          ctx.fillStyle="#080722";ctx.fillRect(u+65,h+7,14,foundation);
          line(u+67,h+8,u+67,h+foundation,"#56326c",2);
          for(let v=22;v<foundation;v+=57){
            box(u,h+v,50,37,2,"#0e0925","#453063",2);
            const lit=(v+u)%7<3;
            ctx.fillStyle=lit?wash(h+v,33,["#97456c","#ffc579"]):"#272050";
            for(let i=0;i<3;i++)ctx.fillRect(u+4+i*15,h+v+4,12,27);
            line(u,h+v+13,u+50,h+v+13,ink,3);
            if(lit)halo(u+24,h+v+19,49,"#ff843430");
          }
        }
      }
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
      ctx.fillStyle=wash(0,h,["#312858","#0c0a25","#291453","#100e2a"]);ctx.fillRect(0,0,w,h);
      const start=Math.max(0,Math.floor(-x/48)),end=Math.min(Math.ceil(w/48),Math.ceil((width-x)/48));
      const top=wash(0,deck,warning?["#ffde89","#c06535"]:moving?["#d5ffe8","#51b593"]:["#fff2c4","#dac5ee","#9b97db"]);
      const face=wash(deck,lip,["#695eae","#303267","#17183c","#0a0c24"]);
      for(let i=start;i<end;i++){
        const u=i*48;
        if(h>40){
          for(let v=deck+lip+5,row=0;v<h;v+=17,row++){
            const left=u-(row%2)*24;
            ctx.fillStyle=(row+i)%3?"#5949914a":"#7f5eaf48";
            ctx.fillRect(left,v,47,15);
            line(left,v+1,left+44,v+1,"#9989cf28");
          }
          if(i%5===1&&h>=79) {
            const v=deck+lip+13;
            box(u,v,33,29,3,"#13102e","#54457c",2);
            for(let m=0;m<4;m++){
              ctx.fillStyle=(i+m)%5===0?"#3d345f":m%2?"#ff9f68":"#ffe4a7";
              ctx.fillRect(u+4+(m%2)*14,v+4+Math.floor(m/2)*12,11,9);
            }
            halo(u+16,v+15,35,"#ff81413c");
          }
        }
        box(u+.8,deck,46.4,lip-1,3,face,"#110d2f",1.3);
        line(u+3,deck+2,u+3,deck+lip-4,"#57d9f079",1.6);
        line(u+44,deck+3,u+44,deck+lip-4,"#0e0a28",2);
        line(u+17,deck+lip-4,u+42,deck+lip-4,"#6663a962");
        if(i%3===0||moving||warning){
          ctx.fillStyle=rim;ctx.fillRect(u+16,deck+4,15,2);
          halo(u+23,deck+5,14,rim+"57");
        }
        ctx.fillStyle=top;ctx.fillRect(u,0,48,deck);
        for (let k=0;k<2;k++) {
          const a=u+k*24;
          line(a+6,0,a,deck,"#443468",1.2);
          line(a+8,0,a+2,deck,"#fff6cf");
        }
        line(u,deck*.48,u+48,deck*.48,"#524173a3");
        if(i%5===1) halo(u+18,deck*.5,28,"#fff5a385");
        if(warning||moving){
          line(u+10,deck+lip-4,u+15,deck+3,rim,3);
          line(u+33,deck+lip-4,u+38,deck+3,rim,3);
        }
      }
      line(0,1,w,1,"#fffbcd",2);line(0,deck,w,deck,rim,1.6);
      for(const edge of [0,w]){
        line(edge,0,edge,h,"#070622",4);
        line(edge===0?3:w-3,1,edge===0?3:w-3,deck+lip-4,rim,2);
      }
      ctx.restore();
    }

    function runner(body,pose,clock,reduced,protectedRun,actor){
      const {x,y,w,h}=body;
      const clip=pose.clip, hurt=clip==="hurt", down=clip==="defeat";
      // Firing changes the glove pose without stopping a stride or cutting off a jump.
      const air=!actor.onGround && !down && !hurt;
      const running=!air && (clip==="run" || (clip==="shoot" && Math.abs(actor.vx)>45));
      const phase=running?clock*14*Math.PI/4:0;
      const stride=running?Math.sin(phase):air?(actor.vy<0?1:-.8):0;
      const bob=reduced?0:running?Math.abs(Math.cos(phase))*2:Math.sin(clock*4)*.55;
      ctx.save();ctx.translate(x+w/2,y+h);ctx.scale(pose.face*h/60,h/60);
      ctx.lineJoin="round";ctx.lineCap="round";
      if(actor.onGround)oval(0,1,21,3,"#10083099");
      if(protectedRun) {
        halo(0,-30,44,"#75e7ff88");
        oval(0,-30,26,32,"#50dfff16","#adf9ffbb",1.5);
      }
      if(down){ctx.translate(0,-15);ctx.rotate(-Math.min(1,pose.time*2.5)*1.45);ctx.translate(0,15)}
      else if(hurt)ctx.rotate(-.18);
      else if(clip==="land")ctx.scale(1.08,.89);
      function leg(side){
        const step=side*stride;
        const foot=side*7+step*12, lift=air?(step>0?6:12):running?Math.max(0,side*Math.cos(phase))*10:0;
        const knee=side*5+step*8+3;
        line(side*4,-22,knee,-13-lift*.5,ink,13);
        line(side*4,-22,knee,-13-lift*.5,"#bdc2ff",9);
        line(knee,-13-lift*.5,foot,-6-lift,ink,11);
        line(knee,-13-lift*.5,foot,-6-lift,"#7777ca",8);
        ctx.save();ctx.translate(foot,-6-lift);ctx.rotate(step*-.42);
        if(air&&!reduced){
          halo(-4,4,15,"#41edffbd");
          line(-4,3,-17,12+side*3,"#13dfff69",6);line(-4,3,-15,11+side*3,"#bcffff",2);
        }
        box(-6,-6,15,11,4,wash(-6,10,cobalt),ink,1.8);
        line(-4,3,7,3,"#0e1550",2);line(-3,-4,3,-4,"#e6ffff",1.5);
        ctx.restore();
      }
      leg(-1);leg(1);
      ctx.translate(running||air?2:0,-bob);
      const tail=running||air?45:30, ripple=reduced?0:Math.sin(clock*10)*3;
      ctx.beginPath();ctx.moveTo(-3,-35);
      ctx.bezierCurveTo(-20,-31,-21,-46+ripple,-tail,-44+ripple);
      ctx.quadraticCurveTo(-tail+7,-33+ripple,-26,-34+ripple);
      ctx.quadraticCurveTo(-11,-23,1,-27);ctx.closePath();
      fill(wash(-44,17,["#ffd1ff","#d724ff","#6e0a97"]),ink,1.7);
      function arm(side){
        const punch=side===1&&clip==="shoot";
        const reach=punch?25:side*(air?19:16-stride*4);
        const lift=punch?-25:air?-23+side*3:running?-22+side*stride*5:-19;
        line(side*7,-29,reach,lift,ink,12);line(side*7,-29,reach,lift,"#dadfff",8);
        oval(reach,lift,6.6,6.3,gleam(reach-2,lift-3,10,cobalt),ink,1.7);
        line(reach-2,lift-3,reach+1,lift-4,"#b2faff",1.4);
      }
      arm(1);
      oval(0,-24,11,11,gleam(4,-30,17,metal),ink,2);
      box(-2,-27,8,6,2,"#172054",ink);line(0,-24,4,-24,"#59fcff",2);
      arm(-1);
      oval(-1,-32,14,6,wash(-37,10,["#ffbafa","#a922e1","#590784"]),ink,1.5);
      line(-10,-32,-2,-30,"#f56aff",1.5);
      ctx.translate(2, -46);ctx.rotate(hurt ? -.25 : (running||air) ? .13 : 0);
      oval(0,0,17.5,15,gleam(5,-10,24,metal),ink,2);
      oval(-14,0,4.6,8.3,wash(-8,16,cobalt),ink,1.5);
      line(-15,-5,-15,2,"#b9ffff",1.5);
      box(-10,-8,27,18,8,wash(-8,18,["#353580","#050631","#111353"]),"#625cb1",1.3);
      line(-5,-6,10,-6,"#807dda",1);
      for(const eye of [-2,10]){
        const colour=hurt?"#ff6378":"#14edff";
        halo(eye,1,7,colour+"bd");
        const blink = !reduced && clip==="idle" && clock%3.4<.09;
        oval(eye,1,2.3,down||blink ? .6 : 5,"#dcffff",colour,1);
      }
      line(-6,-11,3,-13,"#fff",2);
      ctx.restore();
    }
    function gate(p,w,h,open,clock){
      const light=open?"#9aff92":"#ffa855";
      ctx.save();ctx.translate(p.x,p.y);
      box(-5,-5,w+10,h+5,5,wash(-5,h,metal),ink,3);
      box(0,0,w,h,4,wash(0,h,open?["#094645","#2bbd6d","#eaffa6"]:["#301537","#45213a","#901e52"]),ink,3);
      box(2,2,w-4,h-4,3,"#ffffff08",light,2);
      const mid=w/2;
      halo(mid,h*.65,w,light+"6b");
      if(open){
        for(let j=0;j<3;j++){
          const a=h*.55+j*9-((clock*14)%9);
          line(mid-6,a,mid,a-5,"#fffecb",2);line(mid,a-5,mid+6,a,"#fffecb",2);
        }
      }else{
        box(mid-4,h*.48-8,8,13,4,ink,light,2);
        box(mid-8,h*.48,16,12,2,light,ink);oval(mid,h*.48+5,2,2,ink);
      }
      ctx.restore();
    }
    return {skyline,roof,runner,gate,halo};
  }
  root.KasiRooftops = { create };
})(typeof window!=="undefined"?window:module.exports);
