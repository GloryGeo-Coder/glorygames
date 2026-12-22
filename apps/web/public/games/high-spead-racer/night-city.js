// Build the city once. The street recycles fixed geometry and shared textures.
(() => {
  window.RacerNight = function (pc, app, root, quality) {
    let seed = 173;
    const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const cyan = "#21dfff",
      pink = "#ff168e",
      ice = "#c5f4ff",
      amber = "#ffab57";
    const city = new pc.Entity("Veyra after dark");
    root.addChild(city);
    function texture(w, h, draw) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      const t = new pc.Texture(app.graphicsDevice, {
        width: w,
        height: h,
        mipmaps: true,
      });
      t.setSource(c);
      return t;
    }
    function material(map, add = false) {
      const m = new pc.StandardMaterial();
      m.useLighting = false;
      m.useFog = false;
      m.cull = pc.CULLFACE_NONE;
      m.diffuse.set(0, 0, 0);
      m.emissive.set(1, 1, 1);
      m.emissiveMap = map;
      if (add) {
        m.blendType = pc.BLEND_ADDITIVE;
        m.depthWrite = false;
      }
      m.update();
      return m;
    }
    function panel(parent, name, mat, w, h, x, y, z, pitch = 0, yaw = 0) {
      const e = new pc.Entity(name);
      e.addComponent("render", {
        type: "plane",
        material: mat,
        castShadows: false,
        receiveShadows: false,
      });
      e.setLocalScale(w, 1, h);
      e.setLocalPosition(x, y, z);
      e.setLocalEulerAngles(pitch, yaw, 0);
      parent.addChild(e);
      return e;
    }
    function glow(p, x, y, w, h, color, alpha) {
      p.save();
      p.translate(x, y);
      p.scale(w, h);
      p.globalAlpha = alpha;
      const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      p.fillStyle = g;
      p.fillRect(-1, -1, 2, 2);
      p.restore();
    }
    function line(p, color, width, ...points) {
      p.strokeStyle = color;
      p.lineWidth = width;
      p.beginPath();
      p.moveTo(...points[0]);
      points.slice(1).forEach((q) => p.lineTo(...q));
      p.stroke();
    }
    const skyline = material(
      texture(2048, 1024, (p, w, h) => {
        const sky = p.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#040916");
        sky.addColorStop(0.7, "#132e59");
        sky.addColorStop(1, "#ff5584");
        p.fillStyle = sky;
        p.fillRect(0, 0, w, h);
        glow(p, w / 2, 800, 590, 500, "#379cff", 0.8);
        for (let layer = 0; layer < 3; layer++) {
          for (let x = -40; x < w; ) {
            const width = 30 + Math.floor(rand() * 85),
              y = 290 + layer * 160 + Math.floor(rand() * 345),
              accent = rand() < 0.5 ? pink : cyan;
            p.fillStyle = ["#1c3357", "#10203e", "#071124"][layer];
            p.fillRect(x, y, width, h - y);
            p.fillRect(x + width * 0.3, y - 18, width * 0.4, 18);
            line(
              p,
              accent,
              1,
              [x + width / 2, y - 15],
              [x + width / 2, y - 72],
            );
            glow(p, x + width / 2, y - 72, 6, 6, pink, 1);
            for (let j = y + 9; j < h; j += 9)
              for (let k = x + 5; k < x + width - 6; k += 8) {
                if (rand() < 0.41) continue;
                p.globalAlpha = 0.15 + rand() * 0.74;
                p.fillStyle = rand() < 0.19 ? amber : ice;
                p.fillRect(k, j, 4, 3);
              }
            p.globalAlpha = 1;
            if (rand() < 0.6) {
              p.shadowColor = accent;
              p.shadowBlur = 9;
              line(p, accent, 2, [x, y + 180], [x, y], [x + width, y]);
              p.shadowBlur = 0;
            }
            x += width + Math.floor(rand() * 29);
          }
        }
        glow(p, w / 2, h, 340, 185, "#519fff", 0.6);
      }),
    );
    panel(city, "Harbour skyline", skyline, 690, 345, 0, 146, -229, 90);
    for (const s of [-1, 1])
      panel(
        city,
        "City blocks",
        skyline,
        360,
        180,
        s * 45,
        78,
        -111,
        90,
        -s * 90,
      );
    const signs = ["VEYRA", "BOOST", "APEX", "NIGHT RUN"].map((title, i) =>
      material(
        texture(512, 256, (p, w, h) => {
          const color = i % 2 ? pink : cyan;
          p.fillStyle = "#08091e";
          p.fillRect(0, 0, w, h);
          glow(p, 260, 130, 270, 135, color, 0.27);
          p.shadowBlur = 12;
          p.shadowColor = color;
          p.strokeStyle = color;
          p.lineWidth = 5;
          p.strokeRect(9, 9, w - 18, h - 18);
          p.fillStyle = ice;
          p.textAlign = "center";
          p.font = "italic 1000 86px Arial";
          p.fillText(title, 256, 118, 440);
          for (let x = 72; x < 455; x += 57)
            line(p, color, 19, [x - 17, 150], [x + 10, 181], [x - 17, 212]);
        }),
      ),
    );
    const boards = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const e = panel(
        city,
        "Trackside neon",
        signs[i % 4],
        6,
        3,
        side * 10,
        3.15 + (i % 3) * 1.6,
        5 - i * 23,
        90,
        -side * 37,
      );
      boards.push(e);
    }
    // Broken horizontal highlights give a long reflection a rippled surface.
    const wet = material(
      texture(512, 2048, (p, w, h) => {
        p.fillStyle = "#000";
        p.fillRect(0, 0, w, h);
        for (let i = 0; i < 100; i++) {
          const left = i % 2 === 0,
            edge = rand() < 0.7,
            x = left ? (edge ? 40 : 142) : edge ? 472 : 370,
            y = rand() * h;
          const color = rand() < 0.22 ? ice : left ? cyan : pink;
          for (const wrap of [-h, 0, h]) {
            glow(p, x, y + wrap, 54, 164, color, 0.11);
            p.fillStyle = color;
            for (let k = 0; k < 280; k++) {
              const dx = (rand() + rand() - 1) * 46,
                dy = (rand() + rand() - 1) * 150;
              p.globalAlpha = rand() * 0.36 * (1 - Math.abs(dx) / 48);
              p.fillRect(x + dx, y + dy, 1 + rand() * 16, 0.5 + rand() * 2.5);
            }
            p.globalAlpha = 1;
          }
        }
        for (let i = 0; i < 31000; i++) {
          p.fillStyle = rand() < 0.7 ? "#030407" : "#101222";
          p.fillRect(rand() * w, rand() * h, rand() * 4, 1);
        }
      }),
      true,
    );
    const glowMap = (color) =>
      material(
        texture(128, 128, (p) => {
          p.fillStyle = "#000";
          p.fillRect(0, 0, 128, 128);
          glow(p, 64, 64, 64, 64, color, 1);
        }),
        true,
      );
    const red = glowMap("#ff0631"),
      blue = glowMap("#00bbff");
    const jet = material(
      texture(128, 256, (p, w, h) => {
        p.fillStyle = "#000";
        p.fillRect(0, 0, w, h);
        glow(p, 64, 35, 63, 217, "#005cff", 1);
        glow(p, 64, 28, 37, 185, cyan, 1);
        glow(p, 64, 18, 19, 158, "#ffffff", 1);
        for (let i = 0; i < 20; i++) {
          const x = 40 + rand() * 48;
          line(
            p,
            i % 3 ? cyan : ice,
            1,
            [x, 16],
            [x + (x - 64) * 0.6, 55 + rand() * 175],
          );
        }
      }),
      true,
    );
    const paint = texture(512, 512, (p, w, h) => {
      const g = p.createLinearGradient(0, 0, 0, h);
      for (const [stop, col] of [
        [0, "#040719"],
        [0.26, "#183054"],
        [0.48, "#030619"],
        [0.51, "#5578aa"],
        [0.56, "#14152b"],
        [1, "#06091b"],
      ])
        g.addColorStop(stop, col);
      p.fillStyle = g;
      p.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        const x = rand() * w,
          c = i % 3 === 0 ? ice : x < 256 ? cyan : pink;
        p.shadowColor = c;
        p.shadowBlur = 14;
        line(p, c, 1 + rand() * 5, [x, 40], [x + 42, 205], [x + 45, 260]);
      }
      line(p, ice, 7, [34, 161], [238, 115], [431, 149]);
    });
    let active = true,
      car,
      exhaust = [],
      tails = [];
    const roads = [];
    const travel=app.graphicsDevice.scope?.resolve?.("racerTravel");
    travel?.setValue(0);
    let wetStreet=false,trim;
    const mist=[];
    function attach(player) {
      // Soft tyre-contact occlusion, shared by all four body selections.
      const contact=material(texture(128,256,(p,w,h)=>{
        const fade=p.createRadialGradient(64,128,25,64,128,64);
        fade.addColorStop(0,"#000000");fade.addColorStop(.7,"#050508de");fade.addColorStop(1,"#00000000");
        p.scale(1,2);p.translate(0,-64);p.fillStyle=fade;p.fillRect(0,64,w,h/2);
      }));
      contact.opacityMap=contact.emissiveMap;contact.opacityMapChannel="a";
      contact.blendType=pc.BLEND_NORMAL;contact.depthWrite=false;contact.update();
      panel(player,"Tyre contact",contact,3.45,6.6,0,.009,0);
      // All four GLBs share the same rear light and exhaust mounting positions.
      const fascia=material(texture(512,128,(p)=>{
        const face=p.createLinearGradient(0,0,0,128);
        for(const [v,col] of [[0,"#657181"],[.06,"#101420"],[.42,"#080c14"],[.5,"#303640"],[1,"#020407"]])face.addColorStop(v,col);
        p.fillStyle=face;p.fillRect(0,0,512,128);
        for(let j=0;j<10;j++)for(let i=0;i<54;i++){
          p.fillStyle="#323849";p.fillRect(i*10+5*(j%2),50+j*8,8,2);
        }
        for(const d of [-1,1]){
          p.save();p.translate(256,0);p.scale(d,1);
          p.shadowColor="#ff0033";p.shadowBlur=13;
          line(p,"#ff0026",10,[34,33],[200,33],[241,15]);
          line(p,"#ffede2",3,[34,32],[200,32],[241,14]);
          for(let i=0;i<10;i++)line(p,"#ff263e",6,[98+i*12,40],[106+i*12,40],[100+i*12,53]);
          p.restore();
          const x=256+109*d;
          const ring=p.createRadialGradient(x,92,0,x,92,34);
          for(const [v,col] of [[0,"#060613"],[.68,"#060710"],[.78,"#7e412b"],[.86,"#262937"],[.92,"#cfe8ff"],[1,"#090e15"]])ring.addColorStop(v,col);
          p.fillStyle=ring;p.beginPath();p.arc(x,92,34,0,Math.PI*2);p.fill();
        }
        line(p,"#ebf6ff",6,[237,22],[256,42],[275,22]);
        p.fillStyle="#bac3d0";p.fillRect(201,68,110,39);
        p.fillStyle="#091427";p.fillRect(204,71,104,33);
        p.font="bold 24px sans-serif";p.textAlign="center";p.fillStyle="#f4faff";p.fillText("WGA 01",256,96);
      }));
      trim=panel(player,"Circuit rear fascia",fascia,2.18,.55,0,.625,2.462,90);
      const haze=material(texture(128,128,p=>{
        p.fillStyle="#000";p.fillRect(0,0,128,128);
        glow(p,64,70,56,58,"#6e97cc",.32);
        for(let i=0;i<260;i++){
          const x=24+rand()*80,y=rand()*110;
          line(p,"#293d58",.8,[x,y],[x+(x-64)*.18,y+8]);
        }
      }),true);
      for(const side of [-1,1])mist.push(panel(player,"Wet tyre spray",haze,1.1,2.5,side*1.08,.29,3.18,-12));
      car = player;
      for (const s of [-1, 1]) {
        tails.push(
          panel(
            car,
            "Rear lamp spill",
            red,
            1.32,
            0.32,
            s * 0.76,
            0.79,
            2.39,
            90,
          ),
        );
        tails.push(
          panel(
            car,
            "Rear lamp reflection",
            red,
            1.15,
            3,
            s * 0.76,
            0.035,
            3.06,
          ),
        );
        const group = new pc.Entity("Ion exhaust");
        car.addChild(group);
        group.setLocalPosition(s * 0.48, 0.48, 2.44);
        panel(group, "Plume", jet, 0.65, 2.5, 0, 0, 1.12);
        panel(group, "Exhaust glow", blue, 1.15, 1.15, 0, 0, 0.05, 90);
        panel(group, "Boost reflection", blue, 1, 3.6, 0, -0.42, 1.36);
        group.enabled = false;
        exhaust.push(group);
      }
    }
    // Camera-relative strips follow curved normals, like overhead light bars
    // sliding across clear coat. Only the local car pays this shading cost.
    function finish(m) {
      if (!m.getShaderChunks || app.graphicsDevice.isWebGPU) return;
      m.getShaderChunks().set(
        "emissivePS",
        `
        uniform float racerTravel;
        void getEmission(){
          dEmission=vec3(0.0);
          #ifdef LIT_NEEDS_NORMAL
            vec3 r=reflect(-normalize(view_position-vPositionW),normalize(dNormalW));
            vec3 viewDir=normalize(view_position-vPositionW);
            float rim=pow(1.-clamp(dot(viewDir,normalize(dNormalW)),0.,1.),4.);
            float lamp=abs(fract((vPositionW.z-racerTravel+r.z*4.)/16.)-.5);
            float glint=(1.-smoothstep(.008,.046,lamp))*smoothstep(.04,.65,r.y);
            dEmission+=vec3(.72,.86,1.)*(glint*.38+rim*.11);
            float a=abs(r.x+.61*r.y-.54);
            float b=abs(r.z-.42*r.y+.56);
            float c=abs(r.y+.19*r.x-.76);
            dEmission+=vec3(.04,.54,1.)*(1.-smoothstep(.0,.038,a)+.18*(1.-smoothstep(.0,.19,a)));
            dEmission+=vec3(1.,.01,.24)*(1.-smoothstep(.0,.05,b)+.16*(1.-smoothstep(.0,.17,b)));
            dEmission+=vec3(.74,.88,1.)*(1.-smoothstep(.0,.022,c)+.12*(1.-smoothstep(.0,.11,c)));
          #endif
        }`,
      );
    }
    return {
      paint,
      attach,
      finish,
      road(segment) {
        const e = panel(
          segment,
          "Wet road highlights",
          wet,
          13.72,
          128,
          0,
          0.008,
          -64,
        );
        e.enabled = active;
        roads.push(e);
      },
      theme(env, curvedCity = false) {
        active = [
          "coast",
          "metro",
          "final",
          "harbour",
          "tunnel",
          "skyway",
          "airport",
        ].includes(env);
        wetStreet=curvedCity;
        city.enabled = active;
        for (const e of roads) e.enabled = active;
        for (const e of tails) e.enabled = active || curvedCity;
      },
      update(dt, state) {
        trim.enabled=!!car.importedModel && !car.stopLamp;
        for(const plume of mist){
          plume.enabled=wetStreet&&!quality.reducedMotion&&state.roadSpeed>17;
          if(plume.enabled){
            const speed=Math.min(1,state.roadSpeed/70);
            plume.setLocalScale(.75+speed*.64,1,1+speed*2.5+.16*Math.sin(state.elapsed*21));
          }
        }
        if(!quality.reducedMotion)travel?.setValue((state.roadS||0)%16);
        for(let i=0;i<tails.length;i+=2){
          tails[i].setLocalScale(state.brakeHeld?1.85:1.25,1,state.brakeHeld?.62:.29);
          tails[i+1].setLocalScale(state.brakeHeld?1.55:1,1,state.brakeHeld?4.8:3.4);
        }
        if (active && state.mode === "running")
          for (const e of boards) {
            const p = e.getLocalPosition();
            p.z += state.roadSpeed * dt;
            if (p.z > 26) p.z -= 276;
            e.setLocalPosition(p);
          }
        const boost = state.mode === "running" && state.boostFactor > 1;
        for (const e of exhaust) {
          const left=e===exhaust[0];
          e.enabled=boost && (!car.stopLamp || left);
          if(boost)e.setLocalPosition(car.stopLamp?-.772:left?-.48:.48,car.stopLamp?.25:.48,2.44);
          if (boost)
            e.setLocalScale(
              1,
              1,
              quality.reducedMotion
                ? 1
                : 1 + 0.095 * Math.sin(state.elapsed * 29),
            );
        }
      },
    };
  };
})();
