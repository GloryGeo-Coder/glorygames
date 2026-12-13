/* Distances are measured along the race axis, as in the original three-lane game.
   The road, barriers, cars, gates and camera sample the same continuous centreline. */
(() => {
  const TAU = Math.PI * 2,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function line(r, s) {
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
        beam(x,0,x-side,9,z,.48,"664338");
        for(let k=-2;k<=2;k++){
          const u=x-side+k*1.5;
          beam(x-side,9,u,10-Math.abs(k)*.45,z,.8,k%2?"56a443":"268263");
          beam(u,10-Math.abs(k)*.45,u+k*.45,8,z,.5,"297345");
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
          if (j % 4) break;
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
  function section(g, r, index) {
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
    const city = window.RacerCityArt?.supports(r.landmark);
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
      if (city) {
        const [left,top,right,bottom] = window.RacerCityArt.asphalt;
        const row=(k%16)/16, step=(bottom-top)/8;
        g.quad([x-6.4,0,z],[x+6.4,0,z],[X+6.4,0,z-2],[X-6.4,0,z-2],
          "ffffff","ffffff",[left,bottom-(bottom-top)*row-step,right,bottom-(bottom-top)*row]);
      } else strip(-6.4, 6.4, 0, tint(asphalt, 0.92 + rand() * 0.11));
      for (const side of [-1, 1]) {
        const band = (l, h, y, c) => strip(side * l, side * h, y, c);
        band(
          6.4,
          85,
          -0.09,
          (side === 1 && sea) || r.landmark === "bridge" ? "236b91" : r.ground,
        );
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
        if (k % 8 === 0) {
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
        if (k % 16 === 0) {
          const u = x + side * (14 + rand() * 2);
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
                const offset = 9.5 + rand() * 17,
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
          landmark(g, r, u, z, side, index * 3 + k / 16, rand, x);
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
  function create(app, root) {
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
    let sky, spray, cityAtlas;
    function update(s, car, slip = 0) {
      if (!route) return;
      if (spray && route.surface !== "asphalt") spray(route, s, car, slip);
      const first = Math.floor(s / span) - 1,
        base = line(route, s);
      for (let j = first; j < first + 8; j++) {
        const part = parts[(j + 8) % 8];
        if (part.index !== j) {
          const g = geometry(!!part.material.emissiveMap);
          section(g, route, j);
          part.refresh(g);
          part.index = j;
        }
        part.e.setLocalPosition(-base, 0, 8 + s - j * span);
      }
    }
    function theme(r) {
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
      sky.refresh(g);
      const city = window.RacerCityArt?.supports(r.landmark);
      if (city && !cityAtlas) cityAtlas = window.RacerCityArt.makeAtlas(pc, app.graphicsDevice);
      parts.forEach(p => {
        p.index = null;
        p.material.emissiveMap = city ? cityAtlas : null;
        p.material.update();
      });
      update(0);
    }
    group.enabled = false;
    return { theme, update };
  }
  window.RacerTour = { line, slope, turn, pace, create, section, geometry };
})();
