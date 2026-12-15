'use strict';
// Paint at high resolution once per car. All four silhouettes share the same
// axle origin, so the projected contact point stays fixed during body roll.
const liveries = new Map();
function buildCar(role, paint) {
  const tile = document.createElement('canvas');
  tile.width = 720;
  tile.height = 432;
  const c = tile.getContext('2d');
  c.translate(360, 402);
  c.scale(3, 3);
  const traffic = role === 'traffic',
    mine = role === 'player',
    violet = paint === '#934ad7';
  const [hi, mid, low] = mine
    ? ['#fff492', '#ffad06', '#963400']
    : traffic
      ? ['#faffff', '#a8c8da', '#405475']
      : violet
        ? ['#f8afff', '#9a47ff', '#3c187f']
        : ['#ffaf7e', '#ff313a', '#7c091c'];
  const shape = (d, fill, stroke, w = 1) => {
    const path = new Path2D(d);
    c.fillStyle = fill;
    c.fill(path);
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke(path);
    }
  };
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const grad = (x, y, X, Y, ...colors) => {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const metal = grad(-101, 0, 101, 0, low, mid, hi, mid, low, mid, hi, mid, low);
  const glass = grad(0, -110, 0, -50, '#759bbc', '#102039', '#050c1b');
  const black = '#0a0e1b';
  const both = (fn) => {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      fn();
      c.restore();
    }
  };
  both(() => {
    shape('M63 -40H98V-7Q98 0 91 0H69Q63 0 63 -6Z', black);
    for (let i = 68; i < 97; i += 6) rect(i, -12, 2, 10, '#1b2130');
    shape('M67 -72L91 -78Q110 -85 108 -72L103 -67H72Z', metal, black, 2);
  });
  c.save();
  c.translate(0, traffic ? -12 : 0);
  shape('M-80 -65L-55 -102Q-48 -112 0 -113Q48 -112 55 -102L80 -65Z', metal, black, 2);
  shape('M-66 -66L-48 -99Q0 -110 48 -99L66 -66Z', glass, black, 3);
  shape('M-48 -98Q0 -109 48 -98L51 -93Q0 -102 -51 -92Z', '#b6f8ff66');
  shape('M-47 -92L-6 -99L-42 -70H-60Z', '#a0e3ff26');
  if (!traffic)
    for (let i = 0; i < 4; i++)
      shape('M-51 ' + (-88 + 6 * i) + 'h102l4 3h-110Z', '#050b15cc', '#647c94', 0.6);
  c.restore();
  shape(
    'M-98 -15L-99 -56Q-101 -76 -78 -79L-57 -73Q0 -67 57 -73L78 -79Q101 -76 99 -56L98 -15L78 -8H-78Z',
    grad(0, -79, 0, -8, hi, mid, low, mid, low),
    black,
    2,
  );
  if (traffic) shape('M-65 -71L-55 -98Q0 -109 55 -98L65 -71Z', glass, black, 3);
  shape('M-95 -57Q0 -48 95 -57L86 -29L51 -31L37 -22H-37L-51 -31L-86 -29Z', black);
  shape('M-97 -22L-57 -26L-41 -18H41L57 -26L97 -22L91 -9L49 -4H-49L-91 -9Z', '#070d19', '#536076', 1.5);
  both(() => {
    shape('M50 -68L82 -77L95 -69L82 -70L64 -59L28 -57Z', metal);
    shape('M63 -72L83 -76L91 -73L80 -73L57 -64Z', '#fff9d9b8');
    shape('M95 -56L91 -27L64 -27L87 -34Z', hi);
    shape('M94 -55L31 -50L16 -39L78 -41Z', '#690929', '#ff3a50', 2);
    c.shadowColor = '#ff1643';
    c.shadowBlur = 14;
    if (violet || traffic) {
      for (const x of [47, 72]) {
        c.strokeStyle = '#ff4159';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(x, -46, 7, 0, Math.PI * 2);
        c.stroke();
      }
    } else {
      shape(
        mine
          ? 'M89 -53L33 -49L22 -42L74 -46L61 -42L80 -43Z'
          : 'M86 -52L76 -42H68L76 -51M68 -50L59 -41H51L59 -50M50 -49L41 -40H33L41 -49',
        '#ff4054',
      );
      shape('M86 -53L33 -49L29 -46L80 -50Z', '#fff1be');
    }
    c.shadowBlur = 0;
    for (let i = 0; i < 4; i++) rect(13 + i * 9, -17, 3, 12, '#323b51');
    for (const x of [57, 74]) {
      c.fillStyle = '#8594a6';
      c.beginPath();
      c.arc(x, -16, 7, 0, 7);
      c.fill();
      c.fillStyle = black;
      c.beginPath();
      c.arc(x, -16, 5, 0, 7);
      c.fill();
    }
    if (!traffic) shape('M48 -62L56 -82H63L57 -61Z', black, '#6f7a8b');
  });
  if (!traffic) {
    shape(
      mine ? 'M-105 -88L-58 -84H58L105 -88L99 -76L49 -78H-49L-99 -76Z' : 'M-98 -82H98L94 -75H-94Z',
      grad(0, -87, 0, -76, hi, black, '#252d43'),
      black,
      2,
    );
    rect(-47, -84, 94, 1.4, hi);
  }
  if (mine) {
    rect(-11, -70, 9, 16, black);
    rect(2, -70, 9, 16, black);
  }
  rect(-20, -37, 40, 12, '#d3e7ef');
  c.textAlign = 'center';
  c.font = 'bold 10px system-ui';
  c.fillStyle = black;
  c.fillText(mine ? 'WGA' : traffic ? 'CITY' : violet ? 'MARA' : 'KAI', 0, -27);
  return tile;
}
function car(x, y, w, body, role, lean = 0) {
  const key = role + body;
  if (!liveries.has(key)) liveries.set(key, buildCar(role, body));
  const quiet = motionPreference?.matches,
    player = role === 'player';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 200, w / 200);
  ctx.fillStyle = '#050c1f80';
  ctx.beginPath();
  ctx.ellipse(0, -2, 107, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!quiet) ctx.rotate(lean);
  if (player && race.slow > 0) ctx.globalAlpha = 0.88;
  ctx.drawImage(liveries.get(key), -120, -134, 240, 144);
  if (player) {
    // A narrow reflection moves across the glass as the car turns.
    const x = 29*Math.sin(centreAt(race.dist)*.025)+lean*56;
    poly(courseId==='harbour'?'#ffe6ac88':'#c2f2ff99',[x-14,-101,x+4,-101,x+18,-91,x,-91]);
    const tint=courseId==='harbour'?'#fff6c0':'#affaff';
    for(const side of [-1,1]) {
      for(let k=0;k<4;k++) {
        const y=-11+((race.dist*6+k*3)%12);
        line('#66758d99',side*68,y,side*94,y-1,1);
      }
      line(tint,side*62,-69,side*84,-74,1.4);
    }
  }
  for (const s of [-1, 1]) {
    const a = s * 66;
    const glow = ctx.createLinearGradient(0, 0, 0, 53);
    glow.addColorStop(0, '#ff345873');
    glow.addColorStop(1, '#ff234400');
    poly(glow, [a - 19, 0, a + 19, 0, a + 31, 54, a - 31, 54]);
    if (player && race.boost > 0) {
      const h = quiet ? 55 : 65 + 13 * Math.sin(race.time * 43 + s);
      poly('#08bcff99', [a - 17, -16, a + 17, -16, a, h]);
      poly('#bdffff', [a - 10, -16, a + 10, -16, a, h * 0.55]);
    }
    if (player && race.slow > 0 && !quiet)
      for (let i = 0; i < 7; i++) {
        const t = (race.time * 2 + i / 7) % 1;
        line('#ffca67', s * (92 + t * 45), t * 63, s * (89 + t * 45), t * 63 - 8, 2);
      }
  }
  ctx.restore();
}
function roadLight() {
  const snow = courseId === 'frostline';
  const glow = ctx.createLinearGradient(0, horizon, 0, height);
  glow.addColorStop(0, snow ? '#c3edff8c' : '#ffbf7a92');
  glow.addColorStop(0.32, snow ? '#659ac624' : '#fa89652a');
  glow.addColorStop(1, '#09132933');
  ctx.fillStyle = glow;
  ctx.fillRect(0, horizon, width, height - horizon);
  if (motionPreference?.matches) return;
  if (snow)
    for (let i = 0; i < 64; i++) {
      const t = (i * 0.618 + ambience * .061 + race.dist * 0.0008) % 1;
      ctx.fillStyle = '#ffffffab';
      ctx.fillRect((i * 137 + t * 61) % width, t * height, 1 + t * 1.6, 1 + t * 1.6);
    }
  if (race.boost > 0)
    for (let i = 0; i < 16; i++) {
      const p = (race.dist * 0.013 + i * 0.137) % 1,
        s = i % 2 ? 1 : -1;
      const x = width * (0.5 + s * (0.31 + p * 0.23)),
        y = height * (0.38 + 0.65 * p);
      line('#bfffff80', x, y, x + s * width * 0.026, y + height * 0.07, 1 + p * 2);
    }
}

function addLandmarks(objects) {
  const snow = courseId === 'frostline';
  const add = (at, l, kind, n) => objects.push({ d: at - race.dist, l, type: 'landmark', kind, n });
  for (let i = 1; i <= 3; i++) add((finish * i) / 3, 0, 'arch', i);
  for (let n = Math.floor(race.dist / 57); n * 57 < race.dist + 420; n++) {
    const at = n * 57,
      zone = Math.floor((3 * at) / finish),
      side = n % 2 ? 1 : -1;
    if (at >= finish) break;
    add(at, side * 1.27, 'lamp', n);
    if (snow) {
      if (zone === 1) add(at + 19, -side * 1.22, 'bend', n);
      if (zone === 2 && n % 2 === 0) add(at + 30, (n % 4 ? 1 : -1) * 2.1, 'lodge', n);
      if (zone === 0 && n % 3 === 1) add(at + 11, -side * 2, 'lodge', n);
    } else if (zone === 0) {
      add(at + 17, -side * 2, 'sail', n);
      if (n === 2 || n === 7) add(at, side * 1.85, 'tower', n);
    } else if (zone === 1) {
      add(at + 16, -side * 1.8, 'cargo', n);
      if (n % 2 === 0) add(at, side * 2.1, 'crane', n);
    } else if (n % 3 === 0) add(at, side * 3.44, 'ferry', n);
    else add(at + 12, -side * 1.85, 'cargo', n);
  }
}
function drawLandmark(o) {
  const p = project(o.d, o.l),
    s = o.l < 0 ? -1 : 1,
    n = o.n;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.w / 100, p.w / 100);
  const box = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const dark = '#17283e',
    gold = '#ffbc44',
    white = '#fff2cd',
    red = '#cb493a';
  if (o.kind === 'tower') {
    poly('#324257', [-46, 0, -24, -9, 21, -8, 46, 0, 32, 4, -40, 4]);
    box(-38, 4, 72, 1, '#ffe699');
  }
  if (['lodge', 'cargo', 'crane', 'lamp', 'sail', 'ferry'].includes(o.kind)) {
    const radius = { lodge: 54, cargo: 42, crane: 44, lamp: 6, sail: 21, ferry: 98 }[o.kind];
    ctx.fillStyle = '#14233d52';
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, Math.max(1, radius * 0.11), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  switch (o.kind) {
    case 'lamp':
      box(-1, -58, 2, 58, dark);
      box(-2, -9, 4, 9, '#586578');
      line(dark, 0, -58, -s * 10, -64, 2);
      box(-s * 11 - 4, -65, 8, 2, dark);
      box(-s * 11 - 3, -63, 6, 1.6, white);
      box(-s * 11 - 6, -64, 12, 5, '#ffca5738');
      box(s < 0 ? -9 : 1, -51, 8, 17, courseId === 'harbour' ? '#ef5e3b' : '#149ab4');
      for (let j = 0; j < 2; j++) line(white, s * 2, -46 + j * 4, s * 8, -49 + j * 4, 1.6);
      break;
    case 'tower':
      poly(white, [-15, 0, 15, 0, 8, -76, -8, -76]);
      for (let y = 14; y < 66; y += 29) {
        const a = 15 - y * 0.092;
        poly(red, [-a, -y, a, -y, a - 1.3, -y - 14, 1.3 - a, -y - 14]);
      }
      poly('#38174155',[3,0,15,0,8,-76,4,-76]);
      for(let j=0;j<3;j++) box(-5,-62+j*23,3,6,dark);
      box(-13, -79, 26, 5, dark);
      box(-8, -95, 16, 16, gold);
      box(-6, -93, 12, 12, white);
      poly(dark, [-13, -95, 0, -108, 13, -95]);
      box(-1, -115, 2, 9, dark);
      break;
    case 'sail':
      ctx.translate(0, 1.3*Math.sin(ambience*2+n));
      ctx.rotate(.048*Math.sin(ambience*1.6+n));
      for(let j=1;j<=6;j++){
        const drift = 3*Math.sin(j*1.3+ambience*3);
        box(-15+j+drift,j*1.6,30-j*2,.8,j%2?'#fff7cda1':'#42345152');
      }
      poly(dark, [-22, -6, 22, -6, 15, 0, -15, 0]);
      box(-1, -56, 1, 50, dark);
      poly(n % 3 ? white : gold, [-3, -51, -3, -9, -21, -9]);
      poly('#dca16888',[-3,-51,-3,-9,-10,-9]);
      poly('#e68c57', [2, -40, 18, -10, 2, -10]);
      break;
    case 'cargo':
      for (let j = 0; j < 2; j++) {
        const x = j * 7 - 34,
          y = -24 * (j + 1);
        box(x, y, 60, 24, [red, '#236f89', '#d67f29'][(((n + j) % 3) + 3) % 3]);
        for (let k = 3; k < 59; k += 5) box(x + k, y + 2, 2, 20, '#0004');
        box(x, y, 60, 1, white);
        box(x, y + 22, 60, 2, dark);
      }
      break;
    case 'crane':
      for (const k of [-1, 1]) {
        line(dark, k * 29, 0, k * 14, -95, 7);
        line(gold, k * 29 - 1, 0, k * 14 - 1, -95, 3);
      }
      line(dark, -53, -96, 58, -96, 8);
      line(gold, -53, -98, 58, -98, 4);
      line(dark, -48, -100, 4, -130, 2);
      line(dark, 4, -130, 50, -100, 2);
      box(1, -131, 5, 33, gold);
      box(-14, -94, 28, 12, red);
      box(-10, -92, 17, 6, dark);
      line(dark, 42, -94, 42, -43, 1);
      box(38, -43, 8, 6, gold);
      break;
    case 'ferry':
      poly(dark, [-107, -24, 104, -24, 83, 0, -81, 0]);
      box(-80, -54, 161, 30, white);
      box(-49, -67, 98, 13, white);
      box(-26, -86, 21, 19, red);
      box(-26, -87, 21, 6, dark);
      for (let j = -72; j <= 72; j += 12) {
        box(j, -48, 7, 6, dark);
        box(j, -36, 7, 4, gold);
      }
      box(-44, -64, 88, 6, dark);
      box(-78, -8, 156, 3, red);
      break;
    case 'lodge':
      box(-38, -44, 76, 44, '#693939');
      box(17, -77, 9, 32, dark);
      poly('#542b36', [-46, -42, 0, -84, 46, -42]);
      line(white, -49, -39, 0, -84, 8);
      line(white, 0, -84, 49, -39, 8);
      for (let j = -29; j <= 29; j += 21) {
        box(j, -35, 14, 24, dark);
        box(j + 2, -33, 10, 14, gold);
        box(j + 6, -33, 1, 14, dark);
      }
      box(-33, -8, 66, 3, dark);
      box(-33, -10, 66, 2, white);
      break;
    case 'bend': {
      // Point into the upcoming curve, independent of which verge carries the sign.
      const at = race.dist + o.d;
      const bend = centreAt(at + 65) - 2 * centreAt(at + 30) + centreAt(at - 5);
      ctx.scale(bend > 0 ? -s : s, 1);
      box(-1, -29, 2, 29, dark);
      box(-11, -41, 22, 17, gold);
      poly(dark, [s * 7, -40, -s * 1, -40, -s * 8, -32, -s * 1, -25, s * 7, -25, -s * 1, -32]);
      break;
    }
    case 'arch':
      for (const side of [-1, 1]) {
        box(side * 107 - 3, -92, 6, 92, dark);
        box(side * 107 - 2, -54, 4, 48, gold);
      }
      box(-110, -109, 220, 21, dark);
      box(-110, -90, 220, 2, gold);
      for (const side of [-1, 1])
        for (let j = 0; j < 10; j++)
          if (j % 2 === 0) box(side * 91 - 12 + (j % 5) * 5, -104 + Math.floor(j / 5) * 5, 5, 5, white);
      ctx.font = 'italic 900 12px system-ui';
      ctx.textAlign = 'center';
      ctx.fillStyle = white;
      ctx.fillText(n === 3 ? 'FINISH' : course.sectors[n].toUpperCase(), 0, -94, 142);
      break;
  }
  ctx.restore();
}

// Distant motion stays above or behind the road. The same clock freezes
// during pause and stays still for reduced-motion players.
function animateVista() {
  const t = ambience;
  if (courseId === 'frostline') {
    const cable = u => horizon * (.33 + .27*u + .077*Math.sin(Math.PI*u));
    for(let i=0;i<24;i++)
      line('#283952ad',width*i/24,cable(i/24),width*(i+1)/24,cable((i+1)/24),1.5);
    for(let j=0;j<3;j++){
      const u=((t*.033+j/3+.17)%1)*1.14-.07;
      ctx.save();
      ctx.translate(u*width,cable(u));
      const scale=Math.min(1.4,horizon/235);
      ctx.scale(scale,scale);
      ctx.rotate(.045*Math.sin(2*t+j));
      line('#15263c',0,0,0,11,2);
      poly('#132842',[-12,10,12,10,15,24,10,32,-10,32,-15,24]);
      poly('#ec4135',[-13,24,13,24,9,30,-9,30]);
      poly('#b6edff',[-10,12,-2,12,-2,21,-12,21]);
      poly('#5896c3',[0,12,9,12,11,21,0,21]);
      ctx.restore();
    }
    for(let layer=0;layer<2;layer++){
      for(let n=0;n<68;n++){
        const u=(n+.34*Math.sin(n*31))/68, x=u*width-centreAt(race.dist)*(.1+layer*.2);
        if(Math.abs(u-.5)<.085) continue;
        const y=horizon+height*(.01+layer*.024+.006*Math.cos(n*3));
        const h=height*(.013+.067*Math.abs(u-.5))*(.85+.4*Math.sin(n*75+layer));
        for(let tier=0;tier<3;tier++){
          const b=y-h*tier*.23, w=h*(.29-tier*.067);
          poly(layer?'#42638aa6':'#6c89ab99',[x-w,b,x,b-h*.55,x+w,b,x,b-h*.06]);
          poly('#d4ecffcc',[x-w,b-h*.04,x,b-h*.55,x+w*.5,b-h*.18,x,b-h*.23]);
        }
      }
    }
    return;
  }
  // Reflect the harbour in broken strips, including the near container walls.
  ctx.save();
  const panorama=Math.max(width*1.13,horizon*2.2);
  const left=(width-panorama)/2-centreAt(race.dist)*width*.00055;
  for(let i=0;i<56;i++){
    const u=i/56, y=horizon+u*u*height*.4;
    const sway=Math.sin(i*8+t*2.7)*(.8+u*8);
    ctx.globalAlpha=(1-u)*.47;
    if(backdrop.naturalWidth) ctx.drawImage(backdrop,0,
      Math.max(0,backdrop.height*.424-(y-horizon)*.76*backdrop.width/panorama),
      backdrop.width,2,left+sway,y,panorama,1+u*height*.8/56);
    ctx.globalAlpha=(1-u)*.72;
    const x=width*(.48-centreAt(race.dist)*.00055)+sway*3;
    line('#fff7b2',x-width*.027,y,x+width*(.025+.02*Math.cos(i+t)),y,1.4);
  }
  ctx.restore();
  for(let j=0;j<6;j++){
    const x=width*((t*.034+.24+j*.043)%1), y=horizon*(.49+.067*Math.sin(j*8+t*.68));
    const wing=Math.min(10,width*.015)*(1-.08*j);
    const lift=wing*(.24+.46*Math.sin(4*t+j));
    for(const side of [-1,1]){
      line('#392f40',x,y,x+side*wing*.55,y-lift,1.6);
      line('#392f40',x+side*wing*.55,y-lift,x+side*wing,y-lift+1,1);
    }
  }
}
