// One mipmapped atlas for the curved night streets. Pixel rectangles are in
// canvas coordinates; the tour mesh converts them to texture UVs.
(() => {
  const asphalt = [2, 2, 1022, 510];

  const signs = [[514, 514, 1022, 758], [514, 770, 1022, 1014]];
  function makeAtlas(pc, device) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const p = canvas.getContext("2d");
    let seed = 2107;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    p.fillStyle = "#fff";
    p.fillRect(0, 0, 1024, 1024);
    // Pre-bake roughness, rubber, patched tarmac and broken pools of sky light.
    // Wrap the lengthwise frequencies so the wet surface joins across sectors.
    const pixels=p.createImageData(1024,512), data=pixels.data;
    const noise=Float32Array.from({length:65536},()=>rand());
    const sq=v=>v*v, bell=x=>Math.exp(-x*x);
    for(let y=0;y<512;y++){
      const phase=y*Math.PI/256;
      const scan=(noise[y]*.6+noise[y>>1]*.4)-.5;
      for(let x=0;x<1024;x++){
        const i=4*(1024*y+x),u=x/1024;
        const grit=noise[(x+y*1009)&65535]-.5;
        const ripple=scan*.024+grit*.009+Math.sin(x*.09+phase*5)*.005;
        const v=u+ripple;
        const wet=.5+.22*Math.sin(x*.035+phase*2)+.17*Math.cos(x*.057-phase*3)+.11*Math.sin(x*.18+phase*9);
        const lamp=(bell((v-.267)*35)+bell((v-.737)*35)+.48*bell((v-.51)*62))*
          (18+155*sq(Math.cos(phase*.5)))*(.16+wet+grit*.35);
        const spill=(.2+wet)*(.7+.29*Math.sin(phase))*(1+grit*.72);
        const red=bell((v-.1)*9)*spill,blue=bell((v-.9)*9)*spill;
        const rubber=bell((Math.abs(Math.abs(u-.5)-.30)-.064)*56)+bell((Math.abs(u-.5)-.064)*56);
        const base=29+grit*22+scan*5+wet*13-rubber*11+lamp;
        data[i]=base+134*red+blue*9;
        data[i+1]=base+6+red*17+blue*90;
        data[i+2]=base*1.06+15+red*61+blue*133;data[i+3]=255;
      }
    }
    p.putImageData(pixels,0,0);
    for(const x of [77,367,668,946]){
      p.fillStyle="#02071277";p.fillRect(x,0,2,512);
      p.fillStyle="#a0bdce33";p.fillRect(x+2,0,1,512);
    }
    for(let i=0;i<80;i++){
      const x=rand()*1024,y=rand()*512;
      p.fillStyle="rgba(220,235,255,.19)";p.fillRect(x,y,2+rand()*27,.8);
    }
    const facade = p.createLinearGradient(0,512,512,1024);
    facade.addColorStop(0,"#131c32"); facade.addColorStop(.55,"#273953"); facade.addColorStop(1,"#141528");
    p.fillStyle = facade; p.fillRect(0,512,512,512);
    const panes = ["#24374e","#394860","#55879f","#8bc2db","#e2ad77","#facb87","#6a6291"];
    for (let row=0; row<26; row++) {
      const y = 516+row*19;
      p.fillStyle="#101a29"; p.fillRect(0,y+13,512,3);
      const office=rand()>.53, warm=rand()>.5;
      for(let x=5; x<508; x+=23) {
        p.fillStyle=panes[office&&rand()>.26?(warm?4:2)+Math.floor(rand()*2):Math.floor(rand()*2)];
        p.globalAlpha=.35+rand()*.65; p.fillRect(x,y,17,11);
        p.fillStyle="#101a29";p.fillRect(x,y,17,rand()*6);p.fillRect(x,y+9,5,2);
        p.globalAlpha=1; p.fillStyle="#172231"; p.fillRect(x+8,y,1,11);
      }
    }
    for(let x=0;x<512;x+=92){
      p.fillStyle="#0b1223";p.fillRect(x,512,5,512);
      p.fillStyle="#557083";p.fillRect(x+5,512,1,512);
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
    const rows=Math.min(496,Math.round(height*12));
    const panel=[3,518,Math.min(507,Math.round(width*40)),518+rows];
    const edge=lit==="df438e"?"fca567":"82dfff";
    g.box(near,0,front,.16,height,.18,"263a4f");
    g.box(near-side*.09,2,front,.07,height*.74,.09,edge);
    g.box(x,2.65,z,width+.44,.32,depth+.3,"34425a");
    g.box(x,2.93,z,width+.46,.06,depth+.31,edge);
    g.quad([near,0,front],[far,0,front],[far,height,front],[near,height,front],"868ea5","edeeff",panel);
    g.quad([near,0,back],[near,0,front],[near,height,front],[near,height,back],"717f92","c5d9e8",[3,518,506,518+rows]);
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
