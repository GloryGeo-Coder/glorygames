/* Distances are measured along the race axis, as in the original three-lane game.
   The road, barriers, cars, gates and camera sample the same continuous centreline. */
(() => {
  const TAU = Math.PI * 2,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function line(r, s) {
    if(r.city)return window.CityRun.line(r,s);
    const t = (s * TAU) / r.period,
      phase = r.seed * 1.73;
    if (r.waves) {
      const lap=t/r.waves;
      return r.amplitude*(Math.sin(t+phase)+0.25*Math.sin(lap*Math.round(r.waves*1.65)+phase*.6)
        +0.58*Math.sin(lap*Math.round(r.waves*.41)+phase));
    }
    return (
      r.amplitude *
      (Math.sin(t + phase) +
        0.26 * Math.sin(t * 1.76 + phase * 0.6) +
        0.48 * Math.sin(t * 0.43 + phase))
    );
  }
  const slope = (r, s) => (line(r, s + 1) - line(r, s - 1)) / 2;
  const turn = (r, s) =>
    clamp((slope(r, s + 14) - slope(r, s - 5)) * 1.75, -1, 1);
  const grip = {
    asphalt: 1,
    gravel: 0.71,
    dirt: 0.77,
    snow: 0.61,
    wet: 0.78,
    sand: 0.65,
  };
  function pace(r, s, lane, speed) {
    const bend = turn(r, s + 8),
      inside = (lane - 1) * Math.sign(bend),
      load = Math.abs(bend);
    const traction = grip[r.surface],
      limit = 56 * traction + 8 * inside;
    const slip = load * clamp((speed - limit) / 21, 0, 1);
    return {
      bend,
      traction,
      slip,
      factor: 1 - load * (0.055 - 0.045 * inside) - slip * 0.21,
    };
  }
  const linear = Array.from({ length: 256 }, (_, i) =>
    Math.round(255 * (i / 255) ** 2.2),
  );
  const palette = new Map();
  function color(hex) {
    if (Array.isArray(hex)) return hex;
    if (!palette.has(hex))
      palette.set(
        hex,
        [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)),
      );
    return palette.get(hex);
  }
  const tint = (c, f) => color(c).map((x) => clamp(Math.round(x * f), 0, 255));
  function random(seed) {
    return () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  // Batch an entire roadside section into a single vertex-coloured mesh.
  function geometry(textured = false) {
    const pos = [],
      col = [],
      uv = [],
      idx = [];
    function vertex(p, c) {
      pos.push(...p);
      col.push(...color(c).map((v) => linear[v]), 255);
    }
    function quad(a, b, c, d, base, top = base, tile) {
      const n = pos.length / 3;
      vertex(a, base);
      vertex(b, base);
      vertex(c, top);
      vertex(d, top);
      if (textured) {
        const [left, upper, right, lower] = tile || [768,1020,768,1020];
        uv.push(left/1024,lower/1024, right/1024,lower/1024,
          right/1024,upper/1024, left/1024,upper/1024);
      }
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    function box(x, y, z, w, h, d, c) {
      const l = x - w / 2,
        r = x + w / 2,
        b = z - d / 2,
        f = z + d / 2,
        t = y + h;
      quad([l, y, f], [r, y, f], [r, t, f], [l, t, f], tint(c, 0.86), c);
      quad([l, y, b], [l, y, f], [l, t, f], [l, t, b], tint(c, 0.6));
      quad([r, y, f], [r, y, b], [r, t, b], [r, t, f], tint(c, 0.78));
      quad([l, t, b], [r, t, b], [r, t, f], [l, t, f], tint(c, 1.14));
    }
    function cone(x, y, z, r, h, c, n = 7, cap = 0) {
      for (let i = 0; i < n; i++) {
        const at = (j, w, v) => [
          x + w * Math.cos((j * TAU) / n),
          v,
          z + w * Math.sin((j * TAU) / n),
        ];
        const k = 0.74 + 0.24 * Math.cos((i * TAU) / n);
        quad(
          at(i, r, y),
          at(i + 1, r, y),
          at(i + 1, cap, y + h),
          at(i, cap, y + h),
          tint(c, k),
          tint(c, k + 0.23),
        );
        if (cap)
          quad(
            at(i, cap, y + h),
            at(i + 1, cap, y + h),
            [x, y + h, z],
            [x, y + h, z],
            c,
          );
      }
    }
    function beam(x, y, X, Y, z, w, c) {
      const n = Math.hypot(X - x, Y - y) || 1,
        u = ((Y - y) * w) / n / 2,
        v = ((x - X) * w) / n / 2;
      quad(
        [x - u, y - v, z],
        [x + u, y + v, z],
        [X + u, Y + v, z],
        [X - u, Y - v, z],
        c,
      );
    }
    function upload(m) {
      m.setPositions(pos);
      m.setColors32(col);
      if (textured) m.setUvs(0, uv);
      m.setIndices(idx);
      m.update(pc.PRIMITIVE_TRIANGLES);
    }
    return { quad, box, cone, beam, upload };
  }
  function backdrop(g, r) {
    const { quad, cone } = g,
      rand = random(r.seed),
      h = r.horizon;
    for (let i = -24; i < 24; i++) {
      const pt = (j, y) => [
        390 * Math.sin(j * 0.09),
        y,
        -390 * Math.cos(j * 0.09),
      ];
      quad(pt(i, -90), pt(i + 1, -90), pt(i + 1, 155), pt(i, 155), h, r.skyHex);
      quad(pt(i, 155), pt(i + 1, 155), pt(i + 1, 460), pt(i, 460), r.skyHex);
    }
    const x = r.seed % 2 ? 75 : -70,
      y = 58;
    if (window.RacerCityArt?.supports(r.landmark)) {
      if(r.veyra){
        // Two ridgelines behind the port with scattered warm hill lights.
        for(let row=0;row<2;row++){
          const ridge=(a,h)=>[(278+row*34)*Math.sin(a),h,-(278+row*34)*Math.cos(a)];
          const height=a=>41+row*25+16*Math.cos(6*a+row)+11*Math.sin(14*a)+4*Math.cos(49*a)+2*Math.sin(103*a);
          for(let i=-148;i<148;i++){
            const a=i*.019,b=(i+1)*.019;
            quad(ridge(a,-3),ridge(b,-3),ridge(b,height(b)),ridge(a,height(a)),row?'283e55':'192942',row?'405776':'293f58');
            if(!row)for(let j=0;j<5;j++){
              const u=a+rand()*.018,h=height(u)*(.32+rand()*.6);
              const v=ridge(u,h);g.box(v[0]*.985,h,v[2]*.985,.54,.31,.46,rand()>.35?'eaac66':'a1bdcf');
            }
          }
        }
        return;
      }
      // Distant building silhouettes sit behind the fully modelled street.
      for (let i=-24; i<=24; i++) {
        const height=14+rand()*55, x=i*14;
        g.box(x,-3,-315,10+rand()*9,height,8,"19223b");
        for(let h=8;h<height-4;h+=6)
          g.box(x,h,-310.8,4+rand()*4,.43,.1,i%4?"567386":"b47c9b");
      }
      return;
    }
    for (let i = 0; i < 48; i++) {
      const p = (j) => [
        x + 32 * Math.cos((j * TAU) / 48),
        y + 32 * Math.sin((j * TAU) / 48),
        -350,
      ];
      quad(p(i), p(i + 1), [x, y, -350], [x, y, -350], "fff3bb");
    }
    if (r.landmark === "aurora")
      for (let i = -80; i < 80; i++) {
        const a = 83 + 24 * Math.sin(i * 0.11),
          b = 83 + 24 * Math.sin((i + 1) * 0.11);
        quad(
          [i * 6, a, -345],
          [i * 6 + 6, b, -345],
          [i * 6 + 6, b + 66, -345],
          [i * 6, a + 66, -345],
          "4dffb0",
          r.skyHex,
        );
      }
    for (let i = 0; i < 40; i++) {
      const a = i * 23 - 450,
        b = 28 + rand() * 46,
        k = ["ice", "alpine", "aurora"].includes(r.landmark);
      const height =
        (14 + rand() * b) * (k ? 1.6 : r.landmark === "salt" ? 0.26 : 0.85);
      cone(a, -6, -320 + (i % 4) * 5, 32, height, r.ridge, 6);
      if (k)
        cone(
          a,
          height * 0.68 - 6,
          -320 + (i % 4) * 5,
          10.6,
          height * 0.325,
          "e2f7ff",
          6,
        );
    }
  }
  function landmark(g, r, x, z, side, j, rand, center) {
    const { box, cone, beam } = g,
      a = r.accent,
      b = r.ridge,
      t = 6 + rand() * 7,
      w = "fff3dc",
      dark = "212331",
      red = "e34635";
    const pine = (x, z, t, c) => {
      box(x, 0, z, 0.56, t * 0.68, 0.56, "573626");
      for (let k = 0; k < 3; k++)
        cone(
          x,
          t * (0.19 + k * 0.18),
          z,
          t * (0.27 - 0.047 * k),
          t * 0.49,
          tint(c, 1 + k * 0.14),
        );
    };
    const tower = (x, z, h) => {
      box(x, 0, z, 6, h, 5, b);
      box(x, h, z, 6.2, 0.3, 5.2, a);
      for (let i = 2; i < h; i += 2)
        box(x, i, z + 2.52, 4.8, 0.3, 0.06, i % 6 ? a : w);
    };
    if (window.RacerCityArt?.supports(r.landmark)) {
      const block = Math.abs(j*5+side);
      const facade = (distance, height, width, depth, sign) =>
        window.RacerCityArt.tower(g, x+side*distance, z, side, height, width, depth,
          side<0?"df438e":"50baca", sign);
      facade(1,(block%4===0?4:10)+rand()*(block%4===0?2:19),6,11,block%3===0?block%2:null);
      facade(15,28+rand()*36,10,15,null);
      if (r.landmark === "tunnel" && side===1) {
        // Cut-and-cover sections alternate with open views of the towers.
        for(const d of [-1,1]){
            const pole=center+d*7.8;
            g.box(pole,0,z,.72,9,.82,"263347");
            g.box(pole,0,z+.42,.36,9,.06,"0a1421");
            g.box(pole,0,z+.46,.08,8.9,.04,d<0?"ff599e":"7ecfff");
            g.box(pole,0,z,1.05,1.2,1.09,"495267");
            g.beam(pole,6.95,pole-d*2,8.95,z,.23,"394354");
            g.box(center+d*3.35,8.55,z,2.4,.35,.84,"08142a");
            g.box(center+d*3.35,8.5,z+.44,2.18,.16,.06,"e0ffff");
          }

        g.box(center,8.9,z,18,.48,.9,"192739");
        g.box(center,8.83,z+.51,13,.12,.1,"a2f6ff");
        if (j%3===0) g.box(center,9.5,z,22,.65,7.5,"273149");
      }
      return;
    }
    switch (r.landmark) {
      case "palms":
      case "jungle":
        if (side>0 && r.landmark==="palms") break;
        if(!window.BayShore){
        beam(x,0,x-side,9,z,.48,"664338");
        for(let k=-2;k<=2;k++){
          const u=x-side+k*1.5;
          beam(x-side,9,u,10-Math.abs(k)*.45,z,.8,k%2?"56a443":"268263");
          beam(u,10-Math.abs(k)*.45,u+k*.45,8,z,.5,"297345");
        }
        }
        if(r.landmark==="jungle") cone(x+side*4,1,z,5,t,"24664a");
        else tower(x+side*12,z,t*1.6);
        break;
      case "cactus":
        box(x,0,z,.8,5,.8,"317452");
        for(const sign of [-1,1]){
          box(x+sign*.6,2,z,1.4,.5,.6,"428555");
          box(x+sign*1.25,2,z,.5,sign>0?2:1,.6,"428555");
        }
        cone(x+side*10,0,z,6,t,b,7,4);
        break;
      case "harbour":
        if(side>0)break;
        for(let k=0;k<3;k++)box(x,k*2,z,5,1.95,9,[red,"286894",a][(j+3+k)%3]);
        box(x,6,z,1,11,1,a);
        beam(x,17,center,13,z,.35,w);
        box((x+center)/2,13,z,Math.abs(x-center),.6,.6,a);
        break;
      case "oldtown":
        x+=side*4;
        box(x,0,z,9,t,13,b);
        cone(x,t,z,7,3,"a3432d",4);
        for(let k=-4;k<=4;k+=4){
          box(x-side*4.52,2,z+k,.1,3,2,a);
          box(x-side*4.52,6,z+k,.1,1.5,1,w);
        }
        break;
      case "tunnel":
      case "final":
        if(r.landmark==="final")tower(x,z,t*2);
        box(center+side*8,0,z,.55,9,.6,a);
        box(center+side*4,9,z,8.4,.45,.6,j%2?w:a);
        if(r.landmark==="tunnel"){
          box(center,9.5,z,36,1,16.02,b);
          box(x,0,z,1,10,12,dark);
        }
        break;
      case "airport":
        if(j%4===0){
          box(x,0,z,4,14,4,w);
          box(x,14,z,8,3,7,b);
          box(x,16,z,8.1,.7,7.1,a);
          box(x,17,z,.25,4,.25,red);
        } else {
          box(x,0,z,7,4,9,b);
          box(x,4,z,7.1,.35,9.1,w);
          box(center+side*7,0,z,.25,.6,.25,a);
        }
        break;
      case "forest":
      case "alpine":
        pine(x, z, t, "195538");
        pine(x + side * 5, z - 4, t * 1.45, "113e39");
        pine(x + side * 10, z + 2, t * 0.9, "477337");
        if (j % 5 === 0) {
          box(x, 0, z + 3, 3, 1.8, 2, red);
          cone(x, 1.8, z + 3, 2.4, 1.2, r.landmark === "alpine" ? w : dark, 4);
        }
        break;
      case "coast":
        if (side === 1) {
          if (j % 4 || window.BayShore?.terminal(r,BayScenery.profile(r),Math.floor(j/3))) break;
          cone(x, 0, z, 1.8, 11, w, 12, 1);
          cone(x, 5, z, 1.5, 2, red, 12, 1.29);
          box(x, 11, z, 2, 1.5, 2, "ffe35a");
          cone(x, 12.5, z, 2, 1.5, red);
        } else {
          box(x, 0, z, 0.44, t, 0.44, "794327");
          for (let i = -2; i <= 2; i++)
            beam(x, t, x + i * 1.8, t - 2 + Math.abs(i), z, 1, "45a442");
          box(x + side * 6, 0, z, 6, 4, 5, w);
          cone(x + side * 6, 4, z, 4.7, 2, red, 4);
        }
        break;
      case "mesa":
      case "trestle":
        cone(x + side * 5, 0, z, 8, t * 1.6, b, 7, 4);
        cone(x + side * 5, t, z, 5.9, 1.1, "ea834c", 7, 5.7);
        if (r.landmark === "trestle" && j % 3 === 0) {
          box(x, 0, z, 1, 12, 1, dark);
          beam(x, 4, center, 11, z, 0.7, dark);
          if (side > 0) {
            box(center, 11, z, 33, 1, 3, dark);
            for (let k = -12; k <= 12; k += 4)
              box(center + k, 12, z, 3.8, 2, 2, red);
          }
        }
        break;
      case "ice":
      case "lava":
      case "dunes":
        for (let k = 0; k < 3; k++)
          cone(
            x + side * (6 + k * 4),
            0,
            z + k * 2,
            4 + k,
            t * (r.landmark === "dunes" ? 0.62 : 1.7) * (0.5 + rand()),
            k % 2 ? b : r.landmark === "ice" ? "81e6ff" : r.ground,
            5,
          );
        if (r.landmark === "lava") beam(x, 0, x + side * 5, t, z, 0.45, a);
        if (r.landmark === "dunes") {
          box(x, 0, z, 0.15, 7, 0.15, dark);
          for (let k = 0; k < 4; k++)
            box(x + 0.62, 4 + k * 0.75, z, 1.25, 0.76, 0.1, k % 2 ? w : red);
        }
        break;
      case "blossom":
      case "acacia":
        box(x, 0, z, 0.64, 5, 0.7, "552c26");
        for (let k = -1; k <= 1; k++) {
          beam(x, 3, x + k * 2, 5, z, 0.36, "552c26");
          cone(
            x + k * 2,
            5 - Math.abs(k),
            z,
            3,
            r.landmark === "acacia" ? 1 : 3,
            r.landmark === "acacia" ? "728034" : k ? a : "ffd3dd",
            8,
            1.6,
          );
        }
        if (r.landmark === "blossom" && j % 4 === 0) {
          box(center + side * 8, 0, z, 0.6, 8, 0.6, red);
          if (side > 0) {
            box(center, 8, z, 21, 0.6, 1, dark);
            box(center, 6.9, z, 19, 0.5, 0.7, red);
          }
        }
        break;
      case "factory":
        tower(x + side * 4, z, t * 0.65);
        cone(x, 0, z, 1.3, 18, b, 8, 0.8);
        box(x, 17, z, 2, 1, 2, a);
        cone(x, 18, z, 0.65, 2 + rand() * 4, "ffbd46");
        break;
      case "marina":
        if (side < 0) tower(x, z, t * 1.4);
        else {
          const u = x + 6;
          box(u, 0, z, 5, 1, 2, w);
          beam(u, 1, u, 10, z, 0.15, dark);
          g.quad(
            [u, 1.4, z],
            [u + 4, 1.4, z],
            [u, 9, z],
            [u, 9, z],
            j % 2 ? w : a,
          );
        }
        break;
      case "wind":
      case "mill": {
        const small = r.landmark === "mill";
        if (j % 2) {
          pine(x, z, 5, "47664b");
          break;
        }
        const h = small ? 8 : 17,
          n = small ? 4 : 3;
        cone(x, 0, z, small ? 3 : 0.8, h, w, 10, small ? 1.8 : 0.4);
        if (small) cone(x, h, z, 2.6, 2, red);
        for (let k = 0; k < n; k++) {
          const ang = (k * TAU) / n + j * 0.4 + side;
          beam(
            x,
            h,
            x + Math.cos(ang) * h * 0.64,
            h + Math.sin(ang) * h * 0.64,
            z + 2,
            small ? 0.86 : 0.48,
            small ? dark : w,
          );
        }
        break;
      }
      case "bamboo":
        for (let k = 0; k < 9; k++) {
          const u = x + side * rand() * 6;
          beam(
            u,
            0,
            u + Math.sin(k),
            t + 2,
            z + k * 0.1,
            0.26,
            k % 2 ? "779834" : "2f6e3d",
          );
          cone(u, t, z, 2.2, 3, "4fa437");
        }
        break;
      case "salt":
        box(x, 0, z, 0.25, 6, 0.25, dark);
        box(x, 3, z, 1, 3, 0.22, j % 2 ? a : "1389cb");
        cone(x + side * 10, 0, z, 4, 2, w);
        break;
      case "bridge":
        box(x, 0, z, 1, 19, 1, a);
        if (side > 0) box(center, 17, z, 33, 0.8, 1, a);
        for (let i = 0; i < 5; i++)
          beam(x, 17, center + side * (8 + i * 2), 2, z - i * 0.1, 0.13, w);
        break;
      case "rain":
      case "crown":
        tower(x + side * 4, z, t * 2);
        tower(x + side * 11, z - 4, t * 3);
        box(x, 0, z, 0.4, 10, 0.4, dark);
        box(x, 8, z, 2, 4, 0.4, j % 2 ? a : "ff3996");
        break;
    }
  }

  const span = 48;
  function coneHill(g, x, z, r, rand) {
    const height = 5 + rand() * 17;
    g.cone(x, -1, z, 14, height, r.ridge, 8, 2);
    if (["alpine", "ice", "aurora"].includes(r.landmark))
      g.cone(x, height * 0.73 - 1, z, 5.35, height * 0.28, "effaff", 8, 2);
  }
  function section(g, r, index, compact=false) {
    window.BayScenery?.section(g,r,index,line,compact);
    const rand = random(1733 + r.seed * 619 + index * 97),
      loose = ["dirt", "gravel", "sand", "snow"].includes(r.surface);
    const asphalt =
      {
        gravel: "a26847",
        dirt: "aa7145",
        sand: "dc9950",
        snow: "b5d3dc",
        wet: "172440",
      }[r.surface] || "353848";
    const sea = ["marina", "coast", "palms","harbour"].includes(r.landmark);
    const city = window.RacerCityArt && (r.city||window.RacerCityArt.supports(r.landmark));
    for (let k = 0; k < span; k += 2) {
      const s = index * span + k,
        x = line(r, s),
        X = line(r, s + 2),
        z = -k;
      const strip = (l, h, y, c, H = y) =>
        g.quad(
          [x + l, y, z],
          [x + h, H, z],
          [X + h, H, z - 2],
          [X + l, y, z - 2],
          c,
        );
      const crossing=r.crossings?.find(o=>Math.abs((s+1)*.92-o.at)<5);
      if (city) {
        const [left,top,right,bottom] = window.RacerCityArt.asphalt;
        const row=(k%16)/16, step=(bottom-top)/8;
        g.quad([x-6.4,0,z],[x+6.4,0,z],[X+6.4,0,z-2],[X-6.4,0,z-2],
          "ffffff","ffffff",[left,bottom-(bottom-top)*row-step,right,bottom-(bottom-top)*row]);
      } else {
        const color=tint(asphalt,1.12+rand()*.074),v=4+(k%16)*61;
        g.quad([x-6.4,0,z],[x+6.4,0,z],[X+6.4,0,z-2],[X-6.4,0,z-2],color,color,[4,v,1020,v+122]);
      }
      for (const side of [-1, 1]) {
        const band = (l, h, y, c) => strip(side * l, side * h, y, c);
        band(
          6.4,
          85,
          side===1&&(sea||r.landmark==="bridge"||r.city?.id==="sound")?-.32:-.09,
          (side === 1 && sea) || r.landmark === "bridge" ? "236b91" : r.ground,
        );
        if(crossing){
          band(0,28,.033,"293442");
          if(Math.abs((s+1)*.92-crossing.at)>3){
            for(let j=0;j<7;j++){
              const a=7+3*j;
              g.box(x+side*a,.04,z,2.97,.51,.22,"324050");
              g.box(x+side*a,.55,z,2.96,.09,.22,j%2?"fff2be":"ff9836");
            }
          }
          for(let i=1;i<18;i+=3)band(i,i+1.45,.043,"e5ddbd");
          if(Math.abs(s*.92-crossing.at+4)<.93){
            g.box(x+side*6.76,0,z,.48,.13,1.2,"c9b48c");
            for(let i=0;i<6;i++)band(.22+i,.72+i,.051,"ffffed");
          }
          continue;
        }
        if(r.city?.id==="sound"&&side===1&&!window.BayMotion){
          band(7.1,85,-.055,"102e4b");
          for(let j=0;j<6;j++){
            const a=9+5*j+Math.sin(s*1.43+j)*.97;
            band(a,a+.6+Math.cos(j+s)*.42,-.035,tint(j%2?"edac67":"4acffe",.3+.25*Math.cos(s+j)));
          }
        }
        if(r.city){
          band(6.84,11.32,.105,k%6?'344151':'3a4754');
          promenade(g,x,X,z,side,s,.105);
          if(shopSite(r,s,side)){
            storefront(g.shops||g,r,s,z,side);
          }
          band(7.08,7.23,.119,'a9b3bf');band(8.81,8.94,.119,'e9a456');
          band(9.16,11.31,.116,'212e40');
          if(k%8===0){
            g.box(x+side*9.1,.117,z,.085,3.28,.085,'1e2836');
            g.box(x+side*8.85,3.39,z,.68,.073,.17,'ffdfa0');
            band(7.34,8.72,.123,'465260');
          }
          if(k%16===4)window.CityRun.stamp(g,'Planter',x+side*9.61,z);
          if(r.city.id==='sound'&&side===1){
            g.box(x+9.21,.1,z,.09,.85,.09,'738292');
            g.quad([x+9.21,.87,z],[X+9.21,.87,z-2],[X+9.21,.95,z-2],[x+9.21,.95,z],'b7b1a0');
          }
        }
        band(6, 6.45, 0.012, k % 4 ? r.accent : "fff5de");
        if (!loose && k % 8 < 4) band(1.92, 2.01, 0.013, "eef4ff");
        if (loose) {
          for (const n of [1.12, 2.85, 4.85])
            band(n, n + 0.32, 0.009, tint(asphalt, 0.78 + rand() * 0.15));
          for (let n = 0; n < 12; n++) {
            const u = x + side * rand() * 6,
              v = z - rand() * 2;
            g.quad(
              [u, 0.017, v],
              [u + 0.1, 0.017, v],
              [u + 0.1, 0.017, v - 0.22],
              [u, 0.017, v - 0.22],
              tint(asphalt, 0.5 + rand()),
            );
          }
        }
        if (!city && (r.surface === "wet" || r.landmark === "crown"))
          for (let n = 0; n < 4; n++) {
            const u = 3.7 + rand() * 2;
            band(
              u,
              u + 0.13,
              0.009,
              tint(side > 0 ? r.accent : "ff48ab", 0.18 + rand() * 0.48),
            );
          }
        const rail = side * 7;
        if(city){
          band(5.73,5.82,.016,"fff7dc");
          band(6.46,7.1,.008,"283044");
          const wall=(base,top,a,b)=>g.quad([x+rail,base,z],[X+rail,base,z-2],[X+rail,top,z-2],[x+rail,top,z],a,b);
          wall(0,.44,"222939","687585");wall(.44,.54,"18202d","313e4b");
          wall(.54,.63,side<0?"f6549a":"46c8ed","fbfaff");
          if(k%4===0)g.box(x+side*5.78,.017,z,.12,.02,.23,"ffe09c");
        }else if (!loose)
          g.quad(
            [x + rail, 0.25, z],
            [X + rail, 0.25, z - 2],
            [X + rail, 0.61, z - 2],
            [x + rail, 0.61, z],
            "343348",
            r.accent,
          );
        if (k % 8 === 0 && r.surface!=="snow") {
          g.box(x + rail, 0, z, 0.17, 1.04, 0.17, "30313b");
          g.box(x + rail, 0.82, z, 0.21, 0.18, 0.21, "fff0aa");
        }
        const bend = turn(r, s);
        if (k % 8 === 0 && bend * side < -0.38) {
          const u = x + rail;
          g.box(u, 1, z, 2, 1.5, 0.12, "191b26");
          for (const dy of [-0.53, 0.53])
            g.beam(
              u + side * 0.43,
              1.75 + dy,
              u - side * 0.43,
              1.75,
              z + 0.08,
              0.29,
              "ffcf26",
            );
        }
        if (!r.veyra && k % 16 === 0 && !(side>0&&r.surface==="snow"&&index%4===3)) {
          const u = x + side * (14 + rand() * 2 + (side>0&&r.surface==="snow"?6:0));
          if (!(side === 1 && sea) && r.landmark !== "bridge") {
            const shadow = tint(r.ground, 0.57);
            g.quad(
              [u - 4, 0.001, z + 2],
              [u + 3, 0.001, z + 1],
              [u + 1, 0.001, z - 2],
              [u - 5, 0.001, z - 1],
              shadow,
            );
            if (!["salt", "rain", "crown", "factory","airport","tunnel","oldtown","metro","final","harbour"].includes(r.landmark)) {
              coneHill(g, u + side * 24, z, r, rand);
              for (let n = 0; n < 12; n++) {
                // Sample the centre at the rock itself, even on a sharp switchback.
                const offset = (side>0&&r.surface==="snow"?14.7:9.5) + rand() * 17,
                  ahead = rand() * 14;
                g.cone(
                  line(r, s + ahead) + side * offset,
                  -0.1,
                  z - ahead,
                  0.28 + rand(),
                  0.24 + rand(),
                  n % 3 ? tint(r.ground, 1.22) : r.ridge,
                  5,
                );
              }
            }
          }
          const bayBlock=index*3+k/16;
          if(r.city&&side===-1&&bayBlock%4===1){
            window.CityRun.stamp(g,'Market',x-13.44,z);
          }
          else if(r.city&&((side===-1&&bayBlock%4===0)||(r.city.id==='prism'&&side===1&&bayBlock%4===2))){
            window.CityRun.stamp(g,r.city.id==='sound'?'QuayHall':'Arcade',u,z);
            if(r.city.id==='forge'&&bayBlock%8===0)window.CityRun.stamp(g,'FoundryBridge',x,z);
          }
          else if(r.city&&((index*3+k/16)%7===0)&&side===(index%2?1:-1))
            window.CityRun.stamp(g,r.city.kit,u,z);
          else if(r.city?.id==="sound"&&side===1){
            if((index*3+k/16)%3===0)window.CityRun.stamp(g,'Quay',u+9,z);
          }else if(r.city?.id==="forge"&&(index*3+k/16)%2===0)window.CityRun.stamp(g,'Mill',u,z);
          else landmark(g, r, u, z, side, index * 3 + k / 16, rand, x);
        }
      }
    }
  }
  // A single translucent batch trails both rear tyres. Retain the release
  // position in road coordinates, so the loose surface stays behind the car.
  function makeDust(app, group) {
    const mesh = new pc.Mesh(app.graphicsDevice),
      m = new pc.StandardMaterial(),
      e = new pc.Entity("Tyre spray");
    m.useLighting = false;
    m.diffuse.set(0, 0, 0);
    m.emissive.set(1, 1, 1);
    m.emissiveVertexColor = true;
    m.opacityVertexColor = true;
    m.blendType = pc.BLEND_NORMAL;
    m.depthWrite = false;
    m.cull = pc.CULLFACE_NONE;
    m.update();
    const g = geometry();
    g.box(0, -100, 0, 1, 1, 1, "000000");
    g.upload(mesh);
    const mi = new pc.MeshInstance(mesh, m);
    mi.cull = false;
    e.addComponent("render", { meshInstances: [mi], castShadows: false });
    group.addChild(e);
    let puffs = [],
      last = -20;
    return function spray(r, s, car, slip) {
      if (!r || !car) {
        puffs = [];
        last = -20;
        e.enabled = false;
        return;
      }
      const base = line(r, s);
      if (s - last > 1.35) {
        last = s;
        for (const side of [-1, 1])
          puffs.push({ x: base + car.x + side * 0.89, s, side, slip });
      }
      puffs = puffs.filter((p) => s - p.s < 12);
      const pos = [],
        col = [],
        idx = [],
        rgb = color(
          r.surface === "snow"
            ? "dcfaff"
            : r.surface === "wet"
              ? "829cca"
              : "dfb27c",
        ).map((v) => linear[v]);
      for (const p of puffs) {
        const age = (s - p.s) / 12,
          x = p.x - base + p.side * age * 1.5,
          y = 0.21 + age * 0.65,
          z = 10 + age * 12,
          size = 0.16 + age * (0.95 + p.slip);
        const n = pos.length / 3;
        pos.push(x, y, z);
        col.push(...rgb, Math.round((86 + 84 * p.slip) * (1 - age)));
        for (let i = 0; i < 9; i++) {
          const a = (i * TAU) / 8;
          pos.push(x + Math.cos(a) * size, y + Math.sin(a) * size * 0.64, z);
          col.push(...rgb, 0);
          if (i) idx.push(n, n + i, n + i + 1);
        }
      }
      e.enabled = !!idx.length;
      if (!e.enabled) return;
      mesh.setPositions(pos);
      mesh.setColors32(col);
      mesh.setIndices(idx);
      mesh.update(pc.PRIMITIVE_TRIANGLES);
    };
  }
  // All dimensions follow the same curved centreline as the racing surface.
  function bandDrain(g,x,X,k,side){
    const a=side*6.46,b=side*6.98;
    g.quad([x+a,.027,-k],[x+b,.041,-k],[X+b,.041,-k-2],[X+a,.027,-k-2],'ffffff');
  }
  function promenade(g,x,X,z,side,s,height){
    const point=(d,t,y)=>[x+(X-x)*t+side*d,height+y,z-2*t];
    function tile(a,b,t,u,h,color){
      g.quad(point(a,t,h),point(b,t,h),point(b,u,h),point(a,u,h),color);
    }
    tile(7.01,9.3,0,1,0,'1d2837');
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const a=7.22+i*.67,t=j*.5;
      tile(a,a+.651,t,t+.488,.006,['465262','404c5b','354456','4c5765'][Math.abs(s/2+3*i+j)%4]);
      tile(a,a+.016,t,t+.488,.008,'667384');
    }
    for(let j=0;j<2;j++)tile(7.018,7.195,j*.5,j*.5+.49,.019,'9aa6ad');
    g.quad(point(7.018,0,-height),point(7.018,1,-height),point(7.018,1,.019),point(7.018,0,.019),'525f6e');
    tile(6.48,6.96,0,1,.014-height,'1d2938');
    tile(6.86,6.94,0,1,.017-height,'0e1926');
    if(s%8===0){
      tile(6.475,6.96,.17,.82,.019-height,'75818d');
      tile(6.501,6.93,.19,.8,.021-height,'091521');
      for(let i=0;i<11;i++)tile(6.5,6.93,.2+i*.054,.216+i*.054,.025-height,'5e7181');
      tile(6.69,6.73,.19,.8,.026-height,'a0a9ae');
      for(let i=0;i<7;i++)tile(7.31,8.98,.1+i*.044,.122+i*.044,.013,'d6a255');
    }
  }

  function shopAtlas(device){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1024,1024);
    const names=['ORBIT','RAMEN','VINYL','LUMEN','PIER 8','FERRY','BAIT','SURF','ALLOY','TOOLS','MOTORS','STEEL'];
    names.forEach((name,i)=>{
      const x=i%4*256,y=Math.floor(i/4)*256;
      ctx.save();ctx.translate(x,y);
      const color=['#ff528d','#ff9c56','#59eaff','#daa1ff','#7dffdb','#ffa550'][i%6];
      ctx.fillStyle='#101729';ctx.fillRect(0,0,256,144);
      ctx.shadowColor=ctx.strokeStyle=color;ctx.shadowBlur=9;ctx.lineWidth=3;ctx.strokeRect(10,10,236,124);
      ctx.textAlign='center';ctx.font='italic 900 52px Arial';ctx.fillStyle='#fff6de';
      ctx.fillText(name,128,88,209);
      ctx.fillStyle=color;
      for(let k=0;k<3;k++)ctx.fillRect(91+k*28,108,18,4);
      ctx.restore();
    });
    // The bottom row leaves the white single-pixel swatch free for untextured props.
    for(let i=0;i<3;i++){
      const x=i*256;
      ctx.fillStyle=['#362733','#435260','#17212c'][i];ctx.fillRect(x,768,256,236);
      const h=[23,56,12][i],w=[68,109,256][i];
      for(let y=770;y<994;y+=h)for(let a=x-((y-770)/h%2)*w*.5;a<x+256;a+=w){
        const l=Math.max(x,a),size=Math.min(x+256,a+w)-l;
        ctx.fillStyle=['#99503d','#839195','#526174'][i];ctx.fillRect(l,y,size-2,h-2);
        ctx.fillStyle='rgba(255,238,213,.3)';ctx.fillRect(l,y,size-2,1);
        ctx.fillStyle='rgba(8,14,21,'+(.12+.12*Math.sin(a+y))+')';ctx.fillRect(l,y+1,size-2,h-4);
      }
      for(let j=0;j<3500;j++){
        ctx.fillStyle=j%2?'#181c2937':'#ffefca30';
        ctx.fillRect(x+(j*113.17)%255,770+(j*19.63)%221,1+(j%3),1);
      }
    }
    const t=new pc.Texture(device,{name:'Veyra shop signage',width:1024,height:1024,mipmaps:true});
    t.setSource(canvas);return t;
  }

  function shopSite(r,s,side){
    return !(r.city.id==='sound'&&side===1)&&s%8===0&&(s/8+side)%3!==0&&
      !r.crossings?.some(o=>Math.abs((s+4)*.92-o.at)<10);
  }

  // Shop and shopper anchors use the same eight-metre grid, including on bends.
  function visitors(g,r,s,time,compact){
    let count=0;
    const start=Math.floor(s/8)*8;
    for(let at=start;at<=start+(compact?32:64);at+=8)for(const side of [-1,1]){
      if(!shopSite(r,at,side))continue;
      const n=Math.abs(at/8+(side<0?1:0)), door=n%4,phase=time+n*2.73+side;
      const a=.26+door*1.5;
      const point=(d,t,h)=>[line(r,at+t)+side*d,h,-at-t];
      // A pair of hanging pennants moves with the breeze outside the canopy.
      if(n%2){
        const color=r.city.id==='forge'?'f5823f':r.city.id==='sound'?'38d2cb':'f54e91';
        for(let k=0;k<2;k++){
          const t=6.1+k*.55;
          function tip(v,u){return point(9.13+.136*v*Math.sin(phase*3+v*4),t+u+.086*v*Math.cos(phase*2+k),2.83-.58*v)}
          for(let j=0;j<4;j++)g.quad(tip(j/4,0),tip(j/4,.42),tip((j+1)/4,.42),tip((j+1)/4,0),j===2?'ffe8c0':color);
        }
      }
      if(count>=(compact?3:7)||at+7<s)continue;
      const wave=Math.sin(phase*.91),walk=Math.cos(phase*.91);
      const browse=n%3===1,reach=browse?Math.max(0,Math.sin(phase*2.1)):0;
      const along=a+.81+(browse?1.47+.51*wave:.075*wave);
      const offset=browse?9.71:10.09+.745*wave;
      const [x,,z]=point(offset,along,0);
      const height=.91+.036*(n%5), hip=.953+.022*Math.abs(walk*Math.sin(phase*6));
      const coat=['d9524c','43a7ae','e3a245','776ec3','76a450'][n%5];
      const direction=side*(browse?1:Math.tanh(walk*6));
      const angle=browse?side*.18:Math.acos(direction),cs=Math.cos(angle),sn=Math.sin(angle);
      const pos=(u,h,v)=>[x+(u*cs-v*sn)*height,.133+h*height,z+(u*sn+v*cs)*height];
      function piece(name,f){
        const [verts,faces]=BayKit[name],p=verts.map(([u,h,v])=>f(u,h,v));
        for(const [c,i,j,k,l] of faces)g.quad(p[i],p[j],p[k],p[l],c==='266377'||c==='24828a'?coat:c==='bb7956'?['a4664c','784739','d39a71'][n%3]:c);
      }
      piece('Walker',(u,h,v)=>pos(u+reach*.096*h,h+hip,v));
      for(const sign of [-1,1]){
        const step=sign*Math.sin(phase*6.3)*Math.abs(walk)*(browse?.06:.19);
        const lift=.094+Math.max(0,sign*Math.cos(phase*6.3))*.076*Math.abs(walk);
        piece('Leg',(u,h,v)=>pos(u+step*(1-h),lift+(hip-lift)*h,v+sign*.105));
        g.box(...pos(step+.035,lift-.089,sign*.105),.207,.093,.144,'202635');
        const hand=sign<0?reach*.42-step*.63:-step*.52;
        const y=hip-.069+(sign<0?reach*.45:0);
        piece('Sleeve',(u,h,v)=>pos(u+hand*h+.065*Math.sin(h*Math.PI),hip+.449+(y-hip-.449)*h,v+sign*.231));
        g.box(...pos(hand,y,sign*.231),.105,.119,.112,'b47457');
        if(sign===1)piece('CarryBag',(u,h,v)=>pos(hand+u+step*h,h+y,v+.254));
      }
      g.box(x,.137,z,.42,.009,.47,'223040');
      count++;
    }
    return count;
  }
  function upperFloors(g,r,s,z,side,n,point,face,slab,wall,tile,glow){
    const port=r.city.id==='sound',mill=r.city.id==='forge',compact=g.compact;
    const levels=compact?2:2+n%3;
    const frame=mill?'623d36':port?'b4d0ce':'47647a';
    for(let j=0;j<levels;j++){
      const y=4.78+j*3.02;
      for(let i=0;i<4;i++){
        const a=.04+i*1.98;
        face(10.43,a,a+1.98,y,y+3.02,'c1c7ce','787d8a',tile);
        const lit=(n*5+i+3*j)%7<4;
        face(10.35,a+.16,a+1.82,y+.38,y+2.62,frame);
        face(10.31,a+.24,a+1.74,y+.46,y+2.55,lit?'724638':'172436',lit?(port?'ffebaf':'ffd290'):'395678');
        face(10.28,a+.97,a+1.035,y+.44,y+2.56,'233044');
        face(10.27,a+.21,a+1.76,y+1.99,y+2.05,'253146');
        if(!compact){
          const blind=y+1.41+.18*((n+i+j)%6);
          face(10.26,a+.22,a+1.76,blind,y+2.54,'505661','9c9180');
          slab(a+.11,a+1.88,10.04,10.45,y+.4,'c2c6bd');
          if(j===0&&i===n%4&&window.BayKit){
            const [x,,Z]=point(10.01,a+1,y);
            const [v,f]=BayKit[mill?'Condenser':'WindowBox'];
            const pts=v.map(([u,h,w])=>[x+u,y+(mill?.86:.54)+h,Z+w]);
            for(const [c,A,B,C,D] of f)g.quad(pts[A],pts[B],pts[C],pts[D],c);
          }
        }
      }
      for(const t of [.04,7.96])wall(t,10.4,13.9,y,y+3.03,'29364c','4c5263');
      slab(.04,7.96,9.76,10.52,y+.16,frame,'232b34');
      face(9.77,.04,7.96,y+.07,y+.17,j===0?glow:frame);
      if(port||(!compact&&j%2===0)){
        for(let i=0;i<=12;i++)face(9.76,.08+i*.65,.13+i*.65,y+.14,y+1.04,frame);
        face(9.74,.04,7.96,y+.97,y+1.06,'c0c7c9');
      }
    }
  }


  function storefront(g,r,s,z,side){
    const n=Math.abs(s/8+(side<0?1:0)),industrial=r.city.id==='forge';
    const glow=industrial?'ff812e':r.city.id==='sound'?'43eddd':['ff4197','40dfff','ffb655'][n%3];
    const port=r.city.id==='sound';
    const metal=industrial?'683d37':'223248';
    const point=(d,t,h)=>[line(r,s+t)+side*d,h,z-t];
    function face(d,a,b,y,H,base,top=base,uv){
      if(side<0)[a,b]=[b,a];
      g.quad(point(d,a,y),point(d,b,y),point(d,b,H),point(d,a,H),base,top,uv);
    }
    upperFloors(g,r,s,z,side,n,point,face,slab,wall,
      [industrial?515:3,772,industrial?764:252,992],glow);
    const tx=(industrial?2:n%2)*256;
    const tile=[tx+3,772,tx+252,992];
    function slab(a,b,d,D,y,color,far=color){
      g.quad(point(d,a,y),point(d,b,y),point(D,b,y),point(D,a,y),color,far);
    }
    function wall(t,d,D,y,h,base,top=base){
      g.quad(point(d,t,y),point(D,t,y),point(D,t,h),point(d,t,h),base,top);
    }
    const warm=n%2?'ffcc86':'94e8ff';
    face(12.1,.08,7.92,.12,3.15,'473240',warm);
    slab(.08,7.92,10,12.1,.128,'4c4250',warm);
    slab(.08,7.92,10.3,12.1,2.99,warm,'473140');
    for(const t of [.08,7.92])wall(t,10.28,12.12,.13,3.08,'362b3d','996c57');
    for(let j=0;j<4;j++)face(10.37,.08+j*1.96,2.04+j*1.96,2.99,4.86,'fff3eb','a4afc1',tile);
    for(let j=0;j<5;j++){
      const a=.26+j*1.5,door=j===n%4;
      face(10.27,a,a+.098,.14,3.04,'394757','cddfe8');
      face(10.26,a,a+1.5,2.53,2.61,'15233b');
      slab(a+.19,a+1.28,10.58,11.19,2.87,'fff6ce');
      face(10.24,a+.09,a+1.31,2.83,2.88,'ffe5b0');
      if(door){
        // Recessed entry with a flush threshold, a partially open door and a light spill.
        for(const t of [a+.1,a+1.45])wall(t,10.23,11.41,.14,2.51,metal,glow);
        face(11.47,a+.12,a+1.45,.12,2.45,'282f43',warm);
        face(11.42,a+.2,a+1.32,1.12,1.24,metal);
        face(11.4,a+.18,a+.62,.15,2.38,'201e2c','475e6e');
        face(11.36,a+.51,a+.55,.89,1.57,'f5c793');
        slab(a+.11,a+1.43,9.34,11.41,.137,'393c46',warm);
        slab(a+.11,a+1.43,10.11,10.27,.14,'e3ccae');
        face(10.18,a+.12,a+1.44,2.46,2.56,glow);
      }else{
        face(10.32,a+.09,a+1.5,.13,.58,'ffffff','afafa9',tile);
        if(port&&j%2===0){
          // Marina outfitters hang life rings in the window.
          for(let i=0;i<16;i++){
            const p=(k,r)=>point(10.81,a+.76+r*Math.cos(k*TAU/16),1.55+r*Math.sin(k*TAU/16));
            g.quad(p(i,.31),p(i,.51),p(i+1,.51),p(i+1,.31),i%4===0?'fff7d5':'f95f26');
          }
          face(10.62,a+.12,a+1.4,.71,.81,'764337');
        }else if(industrial){
          for(let b=0;b<3;b++){
            const h=.68+b*.48;
            face(10.77,a+.19,a+1.32,h,h+.43,'492327','be5237');
            face(10.74,a+.36,a+1.15,h+.28,h+.315,'e3dfc5');
          }
          for(let i=0;i<6;i++)face(10.8,a+.21+.18*i,a+.265+.18*i,2.13,2.42-i*.023,'70838e','e3eaec');
        }else if(!port&&n%4===1){
          // Ramen counters, stools and hanging lanterns.
          face(10.81,a+.08,a+1.42,.56,1.16,'502b28','bc6c3d');
          slab(a+.05,a+1.46,10.43,11.71,1.18,'f6cf86');
          for(let i=0;i<2;i++){
            const t=a+.34+i*.68;
            face(10.66,t-.015,t+.015,2.26,2.81,'382938');
            face(10.66,t-.14,t+.14,1.88,2.28,'f84728','ffe382');
            face(10.52,t-.17,t+.17,1.33,1.43,'f3e1c0');
          }
        }else for(let h of g.compact?[.74,1.61]:[.68,1.31,1.96]){
          slab(a+.08,a+1.48,10.62,11.59,h,'886754');
          face(10.6,a+.08,a+1.49,h-.07,h,'392c32');
          for(let i=0;i<4;i++){
            const l=a+.14+i*.315,y=h+.15+.066*((i+j+n)%5);
            const c=['e3af70','29697c',glow,'ffdab1'][i];
            face(10.81,l,l+.225,h,y,tint(c,.63),c);
            wall(l,10.81,11.1,h,y,tint(c,.45));
          }
        }
        face(10.23,a+.12,a+1.45,2.31,2.34,warm);
      }
    }
    for(const t of [.11,7.87]){
      face(10.2,t-.085,t+.085,.12,4.77,metal,'637389');
      face(10.18,t-.019,t+.019,.4,2.75,glow);
    }
    // The pavement is vertex-lit. Keep light pools off the racing lanes.
    for(let j=0;j<8;j++){
      const color=(j>>1)%2?warm:glow;
      for(let i=0;i<4;i++){
        const offset=7.22+i*.67;
        const falloff=.038*i*i;
        const lit=v=>[52,65,82].map((base,k)=>Math.round(base*(1-v)+parseInt(color.slice(k*2,k*2+2),16)*v));
        slab(j+.018,j+.981,offset+.021,offset+.65,.124,lit(falloff),lit(.038*(i+1)**2));
      }
    }
    for(let j=0;j<12;j++){
      const a=.09+j*.65,c=j%2?metal:glow;
      g.quad(point(10.4,a,3.55),point(10.4,a+.65,3.55),point(9.02,a+.65,3.01),point(9.02,a,3.01),c,tint(c,.68));
      face(9.02,a,a+.65,2.83,3.02,c);
    }
    face(9.01,.09,7.89,2.79,2.84,'ffedc4');
    face(10.25,.06,7.94,4.53,4.62,glow);
    const u=(n%4)*256,v=(industrial?2:r.city.id==='sound'?1:0)*256;
    const sign=[u+3,v+3,u+253,v+141];
    // Projecting signs face approaching traffic.

    const a=point(9,.33,3.48),b=point(10.4,.33,3.48);
    if(side<0)g.quad(b,a,point(9,.33,4.18),point(10.4,.33,4.18),'ffffff','ffffff',sign);
    else g.quad(a,b,point(10.4,.33,4.18),point(9,.33,4.18),'ffffff','ffffff',sign);
  }

  function create(app, root, camera, quality, vehicles) {
    const parts = [],
      group = new pc.Entity("World Tour");
    root.addChild(group);
    let route = null;
    function layer(name, fog) {
      const m = new pc.StandardMaterial();
      m.diffuse.set(0, 0, 0);
      m.useLighting = false;
      m.useSkybox = false;
      m.useFog = fog;
      m.emissive.set(1, 1, 1);
      m.emissiveVertexColor = true;
      m.cull = pc.CULLFACE_NONE;
      m.update();
      const mesh = new pc.Mesh(app.graphicsDevice),
        e = new pc.Entity(name);
      // Populate the initial bounds before attaching the render instance.
      const g = geometry();
      g.box(0, -100, 0, 1, 1, 1, "000000");
      g.upload(mesh);
      const mi = new pc.MeshInstance(mesh, m);
      mi.cull = false;
      e.addComponent("render", {
        meshInstances: [mi],
        castShadows: false,
        receiveShadows: false,
      });
      group.addChild(e);
      return {
        e,
        material: m,
        mesh,
        index: null,
        refresh(g) {
          mesh.clear(true, false);
          g.upload(mesh);
          e.setLocalScale(1, 1, 1);
        },
      };
    }
    let packedSnow, motion, sky, spray, cityAtlas, district, cityWet, crowd, aggregate;
    function surfaceMap(snow=false){
      const size=quality?.compact?512:1024;
      const tex=new pc.Texture(app.graphicsDevice,{name:snow?'Packed snow':'Tour aggregate',width:size,height:size,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});
      const bytes=tex.lock(),noise=random(8237);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const u=x/size,track=Math.sin((u-.5)*Math.PI*6);
        const grain=(noise()+noise()-1)*52;
        const wear=24*Math.exp(-24*(Math.abs(track)-.91)**2);
        const v=y/size*Math.PI*2;
        const streak=snow?Math.sin(227*u+Math.sin(v*2))+Math.sin(501*u+Math.cos(v)):0;
        const patch=Math.sin(47*u+Math.sin(2*v))*Math.cos(5*v+Math.sin(81*u));
        const grit=noise()>.988?27:0;
        const value=y>size*.964?255:Math.min(255,Math.round(6*patch-grit+(snow?
          238+.62*grain-1.52*wear+6*streak:226+grain-wear+5*Math.sin(791*u+Math.sin(y*.033)))));
        const i=4*(y*size+x);
        bytes[i]=bytes[i+1]=bytes[i+2]=value;bytes[i+3]=255;
      }
      tex.unlock();return tex;
    }
    let seconds=0,lastPose=-1,anchor=-100;
    function animateShops(s,dt){
      if(!crowd)return;
      crowd.e.enabled=!!route.city;
      if(!route.city)return;
      seconds+=Math.max(0,dt);
      const pose=Math.floor(seconds*(quality.compact?15:30));
      if(pose!==lastPose||Math.abs(s-anchor)>5){
        const people=geometry();
        people.box(0,-100,0,1,1,1,'000000');
        crowd.e.shopperCount=visitors(people,route,s,quality.reducedMotion?0:seconds,quality.compact);
        crowd.refresh(people);lastPose=pose;anchor=s;
      }
      crowd.e.setLocalPosition(-line(route,s),0,8+s);
    }
    const lamps=[];
    function glowStreet(s,route,rain=0){
      const winter=route.surface==='snow',bay=window.BayScenery?.profile(route)?.type;
      const coast=bay==='harbor'||bay==='surf';
      if(!lamps.length&&(winter||coast||route.city))createLamps();
      for(let i=0;i<lamps.length;i++){
        const lamp=lamps[i];
        lamp.enabled=!!(route.city||winter||coast);
        if(winter||coast&&!route.city){
          const near=coast?Math.round((s-168)/192)*192+168:Math.round((s-13)/48)*48+13;
          const at=near+(i===0?0:i===1?6:-6);
          const side=coast?1:Math.round((near-13)/48)%2===0?-1:1;
          lamp.enabled=(!coast||window.BayShore?.terminal(route,BayScenery.profile(route),(near-24)/48))&&Math.abs(s-at)<15;
          if(lamp.enabled){
            lamp.setLocalPosition(line(route,at)-line(route,s)+side*6,3.36,8+s-at);
            lamp.light.color=i===1?new pc.Color(.34,.74,1):new pc.Color(1,.56,.22);
            lamp.light.intensity=(1.34+.55*rain)*Math.max(0,1-Math.abs(s-at)/14);
          }
          continue;
        }
        if(!lamp.enabled)continue;
        const k=Math.floor((s+8)/16)+i-1,at=k*16,side=k%2?1:-1;
        lamp.setLocalPosition(line(route,at)-line(route,s)+side*5.3,3.8,8+s-at);
        lamp.light.color=route.city.id==='forge'?new pc.Color(1,.44,.13):
          side>0?new pc.Color(.23,.76,1):new pc.Color(1,.28,.49);
        lamp.light.intensity=1.72*Math.max(0,1-Math.abs(s-at)/23);
      }
    }
    function createLamps(){
      for(let i=0;i<(quality.compact?2:3);i++){
        const light=new pc.Entity('Street spill');
        light.addComponent('light',{type:'omni',range:11,castShadows:false});
        group.addChild(light);lamps.push(light);
      }
    }
    function shoppingStreet(){
      if(!lamps.length)createLamps();
      crowd=layer("Shopping promenade",true);
      const signs=shopAtlas(app.graphicsDevice);
      const mirrorLayer=new pc.Layer({name:'Reflected shop lights'});
      app.scene.layers.push(mirrorLayer);
      cityWet=window.BayWetFilm(pc,app,group,camera,quality.compact,mirrorLayer,vehicles);
      for(const p of parts){
        const shops=p.shops=layer('Street retail',true);
        shops.material.emissiveMap=signs;shops.material.update();
        shops.e.render.layers=[pc.LAYERID_WORLD,mirrorLayer.id];
        p.wet=layer('Rain pools',true);
        p.wet.e.render.meshInstances[0].material=cityWet.film;
      }
    }
    function update(s, car, slip = 0, dt = 0, rain) {
      if (!route) return;
      if(route.veyra)district?.update(s,car,slip,dt,rain);
      const retail=route.city&&cityWet;
      glowStreet(s,route,rain);animateShops(s,dt);
      motion?.update(route,s,dt,rain);
      // Quantise cloud cover to avoid uploading unchanged material parameters.
      const cover=Math.round(Math.min(1,rain||0)*32)/32;
      if(sky.cover!==cover||sky.weatherRoute!==route){
        sky.cover=cover;sky.weatherRoute=route;
        const snow=route.surface==='snow',night=route.city||route.veyra;
        const warmth=!snow&&!night&&/sunset|dusk/i.test(route.title+' '+route.music);
        const dim=1-(snow?.14:.26)*cover;
        sky.material.emissive.set(dim*(snow?.91:1),dim*(warmth?.9:.98),warmth?.81:1-.09*cover);
        sky.material.update();
        for(const part of parts){
          part.material.emissive.set(1-cover*(snow?.09:.17), (warmth?.94:1)-cover*.1, warmth?.85:1-cover*.035);
          part.material.update();
        }
      }
      const glossy=retail&&cityWet.update(s,dt,rain)>.008;
      if(cityWet)cityWet.feed.enabled=!!glossy;
      if (spray && !route.veyra && route.surface !== "asphalt") spray(route, s, car, slip);
      const first = Math.floor(s / span) - 1,
        base = line(route, s);
      for (let j = first; j < first + 8; j++) {
        const part = parts[(j + 8) % 8];
        if (part.index !== j) {
          const g = geometry(!!part.material.emissiveMap);
          if(retail){g.shops=geometry(true);g.shops.compact=quality.compact;}
          section(g, route, j,quality?.compact);
          if(retail){
            // Keep valid bounds even on blocks with no retail frontage.
            g.shops.box(0,-100,0,1,1,1,'000000');
            part.shops.refresh(g.shops);
            const water=geometry();
            for(let k=0;k<span;k+=2){
              const x=line(route,j*span+k),X=line(route,j*span+k+2);
              if(!route.crossings?.some(o=>Math.abs((j*span+k+1)*.92-o.at)<5))
                for(const side of [-1,1])bandDrain(water,x,X,k,side);
              water.quad([x-6.4,.006,-k],[x+6.4,.006,-k],[X+6.4,.006,-k-2],[X-6.4,.006,-k-2],'ffffff');
            }
            part.wet.refresh(water);
          }
          part.refresh(g);
          part.index = j;
        }
        if(cityWet){
          part.wet.e.enabled=!!glossy&&(!quality.compact||j-first<4);
          part.shops.e.enabled=!!retail&&(!quality.compact||j-first<5);
          if(retail)for(const batch of [part.shops,part.wet])batch.e.setLocalPosition(-base,0,8+s-j*span);
        }
        part.e.setLocalPosition(-base, 0, 8 + s - j * span);
      }
    }
    function theme(r, bay) {
      if(bay && r?.period && window.VeyraDistricts && window.RacerCityArt?.supports(r.landmark)){
        cityAtlas ||= window.RacerCityArt.makeAtlas(pc, app.graphicsDevice);
        district ||= window.VeyraDistricts(pc,app,group,bay.camera,bay.quality,r,cityAtlas,bay.vehicles);
        r={...r,veyra:true,ground:'0d1c2b',accent:'5da2bb',skyHex:'071327',horizon:'365477'};
      }
      lastPose=-1;seconds=0;
      motion ||= window.BayMotion?.create(layer,geometry,line,quality,vehicles);
      motion?.reset();
      district?.show(!!r?.veyra);
      if(!r?.city)cityWet?.syncCars(false);
      route = r?.period ? r : null;
      group.enabled = !!route;
      if (!route) return;
      if (spray) spray(null);
      if (!sky) {
        if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
          spray = makeDust(app, group);
        sky = layer("Tour horizon", false);
        for (let i = 0; i < 8; i++) parts.push(layer("Tour road", true));
      }
      const g = geometry();
      backdrop(g, r);
      window.BayScenery?.horizon(g,r);
      sky.refresh(g);
      const city = window.RacerCityArt && (r.city||window.RacerCityArt.supports(r.landmark));
      if (city && !cityAtlas) cityAtlas = window.RacerCityArt.makeAtlas(pc, app.graphicsDevice);
      if(r.city&&!cityWet&&camera&&window.BayWetFilm)shoppingStreet();
      parts.forEach(p => {
        p.index = null;
        p.material.emissiveMap = city ? cityAtlas : r.surface==='snow'?
          (packedSnow ||= surfaceMap(true)):(aggregate ||= surfaceMap());
        p.material.update();
      });
      update(0);
    }
    group.enabled = false;
    return { theme, update, get scene(){return {route,time:motion?.time||0}} };
  }
  window.RacerTour = { visitors, shopSite, promenade, bandDrain, line, slope, turn, pace, create, section, geometry };
})();
