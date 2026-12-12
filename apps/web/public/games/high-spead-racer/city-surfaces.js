// One mipmapped atlas for the curved night streets. Pixel rectangles are in
// canvas coordinates; the tour mesh converts them to texture UVs.
(() => {
  const asphalt = [2, 2, 1022, 510];
  const glass = [2, 514, 510, 1022];
  const signs = [[514, 514, 1022, 758], [514, 770, 1022, 1014]];
  function makeAtlas(pc, device) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const p = canvas.getContext("2d");
    let seed = 2107;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    p.fillStyle = "#fff";
    p.fillRect(0, 0, 1024, 1024);
    const road = p.createLinearGradient(0, 0, 1024, 0);
    for (const [at, color] of [[0,"#51435c"],[.12,"#382a4b"],[.34,"#202739"],[.5,"#343645"],[.69,"#242d40"],[.89,"#18495f"],[1,"#3e6176"]])
      road.addColorStop(at, color);
    p.fillStyle = road;
    p.fillRect(0, 0, 1024, 512);
    // Broken reflection streaks follow the road. Leave the tyre lines dark.
    for (let i=0; i<3400; i++) {
      const left = rand() < .5;
      const x = (left ? 154 : 860) + (rand()+rand()+rand()-1.5)*175;
      p.globalAlpha = .04 + rand()*.26;
      p.fillStyle = rand()<.2 ? "#eaf1ff" : left ? "#fa469f" : "#46daff";
      p.fillRect(x, rand()*512, 1+rand()*8, 2+rand()*41);
    }
    for (let i=0; i<24000; i++) {
      p.globalAlpha = rand()*.23;
      p.fillStyle = i%2 ? "#c1b5b7" : "#020514";
      p.fillRect(rand()*1024, rand()*512, 1+rand()*4, 1);
    }
    p.globalAlpha = 1;
    const facade = p.createLinearGradient(0,512,512,1024);
    facade.addColorStop(0,"#131c32"); facade.addColorStop(.55,"#273953"); facade.addColorStop(1,"#141528");
    p.fillStyle = facade; p.fillRect(0,512,512,512);
    const panes = ["#24374e","#394860","#55879f","#8bc2db","#e2ad77","#facb87","#6a6291"];
    for (let row=0; row<26; row++) {
      const y = 516+row*19;
      p.fillStyle="#101a29"; p.fillRect(0,y+13,512,3);
      for(let x=5; x<508; x+=23) {
        p.fillStyle=panes[Math.floor(rand()*panes.length)];
        p.globalAlpha=.35+rand()*.65; p.fillRect(x,y,17,11);
        p.globalAlpha=1; p.fillStyle="#172231"; p.fillRect(x+8,y,1,11);
      }
    }
    ["VEYRA","NITRO"].forEach((word,i)=>{
      const y=i?768:512, color=i?"#ff3287":"#3be3ff";
      p.fillStyle="#0e1930"; p.fillRect(512,y,512,248);
      p.save(); p.shadowColor=color; p.shadowBlur=13;
      p.strokeStyle=color; p.lineWidth=5; p.strokeRect(524,y+12,487,221);
      p.fillStyle=color; p.fillRect(543,y+41,68,6);
      p.font="bold 104px sans-serif"; p.fillStyle="#eff9ff"; p.fillText(word,540,y+155,447);
      p.restore();
      for(let j=0;j<7;j++){
        p.fillStyle=color; p.beginPath();p.moveTo(548+j*54,y+177);
        p.lineTo(575+j*54,y+177);p.lineTo(563+j*54,y+195);
        p.lineTo(536+j*54,y+195);p.fill();
      }
    });
    const texture = new pc.Texture(device,{name:"Veyra street surfaces",width:1024,height:1024,mipmaps:true});
    texture.setSource(canvas);
    return texture;
  }
  function tower(g, x, z, side, height, width, depth, lit, sign) {
    const near = x-side*width/2, far = x+side*width/2, front=z+depth/2, back=z-depth/2;
    g.quad([near,0,front],[far,0,front],[far,height,front],[near,height,front],"b8c5dc","edeeff",glass);
    g.quad([near,0,back],[near,0,front],[near,height,front],[near,height,back],"8a96a9","c5d9e8",glass);
    g.box(x,height,z,width+.12,.18,depth+.12,lit);
    g.box(x,height+.18,z,width*.55,1.6,depth*.55,"29364e");
    if(sign !== null) {
      const sx=near-side*.18, left=side>0?back:front, right=side>0?front:back;
      g.quad([sx,3,left],[sx,3,right],[sx,7.5,right],[sx,7.5,left],"ffffff","ffffff",signs[sign]);
      const edge=x-width*.48;
      g.quad([edge,9,front+.06],[edge+width*.96,9,front+.06],
        [edge+width*.96,12,front+.06],[edge,12,front+.06],"ffffff","ffffff",signs[sign]);
      g.box(x,height+1.8,z,.14,height*.16,.14,lit);
    }
  }
  window.RacerCityArt = {
    supports: landmark => ["metro","tunnel","rain","crown","final"].includes(landmark),
    asphalt, makeAtlas, tower,
  };
})();
