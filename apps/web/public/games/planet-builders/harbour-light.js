// Shared GLSL for the Sky Islands. Material coordinates follow the original
// mesh, including the unbent position of a whale's tail and fins.
const harbourLighting=`
#ifdef HARBOUR
  varying vec3 objectPoint;
  uniform sampler2D detail;
  uniform float beacon;
  #ifdef CLOUDS
    uniform float curtain;
  #endif
  uniform vec3 airship;
  #if defined(EGG) || defined(THERMAL) || defined(TRACK)
    uniform float stroke;
  #endif
  #ifdef THAW
    uniform vec3 leadSip,calfSip;
    float sip(vec3 source){
      float radius=length(pos.xz-source.xy);
      return source.z*(1.-smoothstep(.04,.58,radius))*smoothstep(.52,.96,cos(46.*radius-clock*6.));
    }
  #endif
  vec3 cloudSea(vec3 ray){
    vec3 skyLight=atmosphere(ray);
    #ifdef CLOUDS
      // A pleated, wind-driven curtain. Elevation is measured from the
      // horizon so the ribbon holds its place when the camera follows a calf.
      if(curtain>0. && ray.y>-.07){
        float bearing=atan(ray.x,-ray.z);
        float phase=bearing*5.+clock*.24;
        float foot=.125+.064*sin(phase)+.035*sin(phase*2.-clock*.41)+.011*sin(phase*6.);
        float h=ray.y-foot;
        float band=smoothstep(-.044,.019,h)*exp(-max(h,0.)*6.9);
        float thread=texture2D(detail,vec2(.23*phase-.03*clock+.035*h,.49+.061*h)).r;
        vec3 silk=mix(vec3(.015,1.,.77),vec3(.57,.20,1.),smoothstep(.02,.21,h+.053*sin(phase)));
        skyLight*=1.-.47*curtain*(1.-dusk)*smoothstep(.0,.23,ray.y);
        skyLight+=silk*band*(.55+.79*dusk)*curtain*(.28+thread*thread+.16*sin(phase*18.+h));
      }
    #endif
    float sunward=pow(max(0.,dot(ray,normalize(vec3(-.61,.16,-.81)))),9.);
    if(ray.y>.09)return skyLight;
    vec2 wind=vec2(.0018,.00054)*clock;
    float slope=max(.065,.097-ray.y);
    vec2 basis=ray.xz/slope;
    vec2 uv=(eye.xz+vec2(410.,0.)+basis*(eye.y+7.))*.023+wind;
    // Step down through a wind-sheared cloud bank. The sun-side sample
    // gives each crest a bright lip and leaves a cool shadow beneath it.
    float density=0.,lit=0.;
    for(int i=0;i<6;i++){
      float layer=float(i)/5.;
      vec2 p=uv+basis*((layer-.5)*.10);
      float body=texture2D(detail,p).r;
      float billow=texture2D(detail,p*3.6-wind*1.3).r;
      float a=smoothstep(.81,.99,body*.79+billow*.21+.72*layer);
      float amount=(1.-density)*a;
      density+=amount;
      lit+=amount*clamp(1.-.68*layer+(body-texture2D(detail,p-vec2(.012,.016)).r)*1.23+.24*(billow-.5),.05,1.);
    }
    vec3 clouds=mix(vec3(.20,.40,.64),vec3(1.,.958,.891),lit);
    clouds=mix(clouds,mix(vec3(.091,.115,.264),vec3(.72,.51,.68),lit),dusk);
    clouds+=vec3(.25,.129,.044)*sunward;
    return mix(skyLight,clouds,smoothstep(-.076,.24,-ray.y));
  }

  vec4 harbourSurface(vec3 view){
    vec3 n=normalize(N);
    vec3 q=objectPoint;
    vec3 base=sqrt(max(tint,vec3(0.)));
    float distanceToEye=length(eye-pos);
    vec2 uv=vec2(q.x+.46*q.z,q.y-.58*q.z);
    vec3 tex=texture2D(detail,uv*.97).rgb;
    float opacity=1.,rough=.72,ambient=1.,fresnel=.055;
    vec3 emission=vec3(0.);
    #ifdef AUREOLE
      float spread=max(0.,1.-length(q.xy)*1.08);
      return vec4(vec3(1.,.69,.16),pow(spread,2.7)*(.39+.4*dusk));
    #endif
    #ifdef SEARCHLIGHT
      float falloff=1.-smoothstep(.51,8.41,abs(q.x));
      float soft=pow(abs(dot(view,n)),.76);
      return vec4(vec3(.54,.92,1.),.26*soft*falloff*falloff);
    #endif
    #ifdef BRONZE
      if(base.r>.94 && base.g>.645 && base.b<.145){
        emission=vec3(1.,.52,.13)*(.41+.48*dusk);
      }else if(base.r>.83 && base.g>.48 && base.b<.21){
        rough=.23;fresnel=.53;
        base*=vec3(.95,.79,.7)*(.87+tex.r*.21);
      }
    #endif
    #ifdef POLARLENS
      emission=vec3(.12,.69,.88)*(.76+.24*cos(q.y*64.+clock*3.));
    #endif
    #if defined(TIDE) || defined(SUN)
      if(base.r>1.6*base.g && base.r>.64){
        #ifdef TIDE
          base=vec3(.03,.79,.97);
        #else
          base=vec3(1.,.78,.074);
        #endif
      }
    #endif
    #ifdef WICK
      if(base.r>.86&&base.g>.56&&base.b<.21)emission=vec3(1.,.71,.21)*(.74+.44*dusk+.054*sin(clock*4.));
    #endif
    #ifdef DECK
      float cedar=texture2D(detail,vec2(q.x*10.+tex.g*.36,q.z*.61)).r;
      if(base.r>1.52*base.g)base*=.63+.69*cedar+.084*tex.b;
    #endif
    #ifdef FALLS
      vec2 sheet=vec2(q.x*2.8,q.y*.27+clock*.86);
      vec3 streak=texture2D(detail,sheet).rgb;
      float foam=smoothstep(.41,.79,streak.r+.11*tex.g);
      foam+=smoothstep(2.89,3.37,q.y)+1.-smoothstep(-1.29,-.46,q.y);
      base=mix(vec3(.048,.42,.65),vec3(.78,.98,1.),clamp(foam,0.,1.));
      n=normalize(n+.34*(streak-.5));rough=.29;
      emission+=base*vec3(.18,.35,.44);
    #endif
    #ifdef RUNOFF
      vec2 current=vec2(local.x*.72,(local.y-clock*1.17)*.36);
      vec3 a=texture2D(detail,current).rgb;
      vec3 b=texture2D(detail,current*1.8+vec2(.016,.092)*clock).rgb;
      float edge=smoothstep(1.55,2.66,abs(q.x)+a.g*.48);
      float foam=smoothstep(.68,.95,.45*a.r+.55*b.g+.42*edge+.48*smoothstep(3.4,5.19,-q.z));
      n=normalize(n+.56*(a+b-1.));
      base=mix(vec3(.014,.29,.39),vec3(.52,.87,.91),foam);
      emission+=vec3(.018,.22,.28)*(.38+a.g+.48*edge)+vec3(.31,.46,.49)*foam;
      emission+=atmosphere(reflect(-view,n))*.28;
      rough=.16;fresnel=.39;
    #endif
    #ifdef TRACK
      float toe=length(vec2(tint.x,(abs(tint.y)-.35)*2.6));
      float fade=1.-smoothstep(1.,7.,stroke-tint.z);
      return vec4(mix(vec3(.09,.14,.26),vec3(.79,.89,.98),smoothstep(.51,.78,toe)),
                  fade*.47*(1.-smoothstep(.64,1.,toe)));
    #endif
    #ifdef FLAKE
      return vec4(.95,.99,1.,.83*smoothstep(.12,.59,pos.y)*(1.-smoothstep(6.,7.95,pos.y)));
    #endif
    #ifdef POWDER
      float grain=texture2D(detail,uv*3.6).b;
      vec3 facets=texture2D(detail,uv*1.52).rgb;
      vec2 wind=vec2(q.x+.28*q.z,q.z*5.+tex.r*.73);
      float drifts=texture2D(detail,wind*.62).r;
      n=normalize(n+.115*(facets-.5)+vec3(.026,0.,.17)*(drifts-.5));
      base*=.88+.21*drifts;
      base*=vec3(.86,.936,1.)*(.78+.19*grain+.071*tex.r);
      rough=.23;
      emission+=vec3(.32,.65,1.)*smoothstep(.85,.99,grain)*max(0.,dot(n,sun));
      #ifdef TARN
      vec2 gallery=pos.xz-vec2(-814.65,-3.53);
      vec2 tower=pos.xz-vec2(-805.35,-3.);
      emission+=dusk*vec3(1.,.49,.13)*1.18/(1.+dot(gallery,gallery));
      float sweep=abs(dot(normalize(tower+vec2(.001)),vec2(cos(clock*.73),-sin(clock*.73))));
      emission+=dusk*vec3(.03,.47,.62)*stroke*(.27+pow(sweep,38.))/(1.+dot(tower,tower)*.21);
      #elif defined(RIDGE)
      // Compacted blue snow, paired crawler treads and amber edge markers.
      float across=abs(pos.x+810.);
      float lane=abs(across-2.8*min(1.,floor(across/2.8+.5)));
      float groom=(1.-smoothstep(.86,1.03,lane+.14*(drifts-.5)))*
        (1.-smoothstep(1.3,2.1,pos.z))*smoothstep(-7.7,-3.4,pos.z);
      float cleat=smoothstep(-.6,.3,cos(pos.z*29.+lane*3.));
      float tread=(1.-smoothstep(.118,.176,abs(lane-.52)))*(.37+.63*cleat);
      base*=mix(vec3(1.),vec3(.54,.7,.83)*(1.-tread*.32),groom);
      float studs=(1.-smoothstep(.018,.044,abs(lane-.83)))*smoothstep(.35,.65,cos(pos.z*7.));
      emission+=groom*studs*vec3(1.,.49,.045);
      vec2 cabin=pos.xz-vec2(-805.14,-1.41);
      emission+=dusk*vec3(1.,.38,.074)*.97/(1.+dot(cabin,cabin));
      #elif defined(RIVERBANK)
      vec2 lamp=vec2(abs(pos.x+810.)-2.97,pos.z+1.21);
      emission+=dusk*vec3(1.,.52,.098)*.79/(1.+dot(lamp,lamp)*1.65);
      emission+=vec3(.02,.17,.26)*smoothstep(.12,1.24,-pos.y);
      #else
      vec3 fire=pos-vec3(-805.5,1.,.44);
      emission+=dusk*vec3(1.,.43,.095)*1.31/(1.+dot(fire,fire));
      vec2 shore=(pos.xz-vec2(-813.29,2.7))*vec2(.625,.94);
      emission+=vec3(.01,.52,.74)*.4*stroke*exp(-3.7*abs(length(shore)-1.));
      vec2 apron=pos.xz-vec2(-814.22,0.);
      base*=1.-.32*exp(-2.*abs(length(apron)-1.05));
      #endif
      float spark=smoothstep(.8,.93,grain)*pow(max(0.,dot(view,reflect(-sun,n))),36.);
      emission+=vec3(.64,.87,1.)*spark;
    #endif
    #ifdef SERAC
      // Layered blue ice, darker at the foot and brightest along fractures.
      float bands=texture2D(detail,vec2(uv.x*.48,q.y*2.6+q.x*.63+.1*tex.g)).g;
      float frost=smoothstep(.28,.97,base.g);
      float vein=1.-smoothstep(.0,.042,abs(bands-.66));
      float scatter=smoothstep(-.24,2.45,q.y+.34*tex.g);
      base=mix(vec3(.064,.29,.42),vec3(.63,.91,.99),.42*frost+.52*scatter);
      base*=.69+.39*bands+.18*tex.r;
      emission+=vec3(.16,.63,.88)*(.09+.20*scatter+.17*vein);
      emission+=atmosphere(reflect(-view,n))*(.13+.21*scatter);
      rough=.19;fresnel=.46;
    #endif
    #ifdef ALPINE
      float dust=smoothstep(.1,.72,n.y+tex.g*.4-.16);
      base=mix(vec3(.13,.21,.35)*(.55+tex.r*1.2),base,dust);
      base*=.66+.36*tex.b+.26*texture2D(detail,uv*6.7).r;
      ambient=.73+.31*dust;
      float strata=texture2D(detail,vec2(uv.x*.86,q.y*18.+tex.b*.71)).g;
      base*=.77+.27*strata;
      n=normalize(n+(tex-.5)*.21*(1.-dust));
    #endif
    #ifdef LODGE
      if(base.b>base.r*2. && base.b>.55 && base.g<.78){
        vec3 pane=atmosphere(reflect(-view,n));
        float shadeLine=.81+.17*step(.55,fract(q.x*5.+q.y*.47));
        emission+=mix(.4*pane,vec3(1.,.46,.095)*shadeLine*(1.1+.36*dusk),stroke);
        base*=.23;rough=.14;
      }else if(base.r>1.4*base.g){
        base*=.73+.49*texture2D(detail,vec2(q.x*.55+q.z*.71,q.y*14.+tex.g*.32)).g;
      }else if(base.r>.83&&base.b>.92){
        float drift=texture2D(detail,uv*2.9).g;
        n=normalize(n+(tex-.5)*.17);
        base*=.66+.31*drift;
        rough=.41;
      }
      vec3 lantern=vec3(abs(q.x)-1.23,q.y-1.12,q.z-1.29);
      emission+=vec3(1.,.45,.09)*stroke*.61/(1.+dot(lantern,lantern)*8.);
    #endif
    #ifdef FUR
      float hairs=texture2D(detail,uv*vec2(13.,3.)+.06*tex.rb).r;
      #ifdef FLANK
        // Two staggered rows of markings embedded in the flowing coat.
        vec2 spots=vec2(q.x*9.,(q.y-.923+.026*sin(q.x*13.))*13.);
        spots.x+=floor(spots.y)*.43;
        float mark=length(fract(spots)-.5)+.14*(hairs-.5);
        float mask=step(0.,spots.y)*step(spots.y,2.)*step(abs(q.x+.097),.423);
        base=mix(base,vec3(1.,.86,.61),mask*(1.-smoothstep(.156,.31,mark)));
      #endif
      base*=.65+.53*hairs+.21*tex.b;
      float velvet=pow(1.-clamp(dot(view,n),0.,1.),3.);
      emission+=base*(vec3(.18,.123,.078)+vec3(.41,.29,.21)*velvet);
      if(base.r<.13&&base.b<.22)rough=.16;
      if(base.b>.75&&base.b>base.r*1.25)emission+=vec3(.13,.83,1.)*(.49+.28*dusk);
    #endif
    #ifdef THAW
      vec2 w=vec2(clock*.037,-clock*.018);
      vec2 ripple=texture2D(detail,local*.7+w).rg+texture2D(detail,local*1.4-w).br-1.;
      float edge=length(local)*.61;
      float liquid=1.-smoothstep(stroke-.075,stroke+.05,edge+.15*(tex.r-.5));
      vec2 fromVent=local-vec2(-.39,.26);
      float rings=sin(length(fromVent)*29.-clock*4.6+1.4*ripple.x);
      ripple+=.18*fromVent*rings;
      n=normalize(n+vec3(ripple.x,0.,ripple.y)*liquid*.49);
      float veins=1.-smoothstep(.0,.019,abs(texture2D(detail,local*.37).r-.48));
      base=mix(vec3(.42,.76,.92)+.31*veins,vec3(.015,.31,.42),liquid);
      base+=vec3(.05,.63,.62)*liquid*edge;
      float lace=1.-smoothstep(.0,.11,abs(ripple.x+ripple.y*.67));
      emission+=vec3(.36,.91,1.)*liquid*(.15*lace+.21*smoothstep(.83,.98,edge)+.052*rings);
      emission+=vec3(.55,.92,1.)*.46*liquid*(1.-liquid);
      emission+=vec3(.66,.98,1.)*liquid*(sip(leadSip)+sip(calfSip));
      emission+=liquid*(.15+.14*dusk)*vec3(.02,.9,.97)+atmosphere(reflect(-view,n))*(.16+.19*liquid);
      rough=.1;fresnel=.47;
    #endif
    #ifdef SCATTER
      float r=length(q.xy)*2.;
      float halo=pow(max(0.,1.-r),3.);
      return vec4(vec3(.39,.93,1.),halo*(.29+.53*dusk));
    #endif
    #ifdef BEAM
      float along=clamp(q.y*.5+.5,0.,1.);
      float side=1.-abs(dot(view,n));
      return vec4(vec3(.57,.92,1.),(.035+.125*dusk)*pow(1.-along,1.7)*(.42+.58*side));
    #endif
    #ifdef SPRAY
      vec2 coord=q.xy*vec2(.51,.31);
      float vapor=texture2D(detail,coord+vec2(clock*.033,clock*.056)).r;
      return vec4(mix(vec3(.94,1.,1.),vec3(.6,.69,.95),dusk),
        pow(max(0.,1.-length(q.xy)*2.),2.)*(vapor+.04)*.77);
    #endif
    #ifdef CRAG
      vec3 weights=pow(abs(n),vec3(4.));
      weights/=max(.001,dot(weights,vec3(1.)));
      vec3 rock=texture2D(detail,q.zy*.91).rgb*weights.x
               +texture2D(detail,q.xz*.91).rgb*weights.y
               +texture2D(detail,q.xy*.91).rgb*weights.z;
      vec2 bed=vec2((q.x+q.z)*.18,q.y*2.6+.09*rock.r);
      float layers=texture2D(detail,bed).g;
      float moss=smoothstep(.04,.26,n.y*.34+q.y+.21*(rock.r-.5));
      n=normalize(n+(rock-vec3(.5,.535,.5))*.51);
      base*=.51+.46*layers+.46*rock.g+.13*(rock.b-.5);
      base=mix(base,vec3(.33,.49,.185)*(.35+1.28*rock.r+.18*rock.b),moss*.82);
      ambient=.64+.36*smoothstep(-1.27,.05,q.y);
    #endif
    #ifdef GROVE
      if(dot(n,view)<0.)n=-n;
      float leaf=texture2D(detail,uv*2.).b;
      n=normalize(n+vec3(.12,.48,.09));
      if(base.r>base.g*1.27)base=mix(base,vec3(.45,.61,.175)*base.r,.30+.28*sin((pos.x-q.x)*2.39));
      float fleck=texture2D(detail,uv*4.8).r;
      base*=.43+.27*tex.r+.42*leaf+.56*fleck;
      ambient=.61+.46*smoothstep(.01,.7,q.y);
      emission+=vec3(.33,.26,.061)*base*pow(max(0.,dot(-view,sun)),3.);
    #endif
    #ifdef DOCK
      float grain=texture2D(detail,vec2(q.x*.31,q.z*8.+tex.r*.42+q.y*1.41)).g;
      if(base.r>base.g*1.32)base*=.52+grain*.81+tex.b*.18;
      if(base.b>.8&&base.g>.8)emission+=vec3(.18,.76,.84);
      ambient=.78+.22*smoothstep(.045,.27,q.y);
    #endif
    #ifdef VESSEL
      bool gold=base.r>base.b*1.8&&base.g>.32;
      bool glass=base.b>base.r*1.6&&base.g>.12;
      rough=gold?.23:glass?.18:.44;
      fresnel=gold?.58:glass?.27:.12;
      base*=.85+tex.b*.24+tex.g*.045;
      if(gold)base*=vec3(.89,.83,.72);
      #ifdef CONDUIT
        float pulse=pow(.5+.5*cos(4.425*q.x-clock*4.3),5.);
        if(base.b>.77&&base.g>.78)emission+=vec3(.63,1.,1.)*pulse*stroke;
        if(gold)emission+=vec3(.73,.24,.052)*pulse*stroke;
      #endif
      #ifdef MILL
        if(glass&&base.b>.72)emission+=vec3(.22,.81,.94)*(.24+.76*dusk);
      #else
        if(base.b>.8&&base.g>.8)emission+=vec3(.22,.81,.94)*(.24+.76*dusk);
      #endif
      #ifdef RAIL
        if(glass&&base.b<.55&&base.g>.19&&base.g<.86*base.b&&base.r<.11){
          vec3 sky=atmosphere(reflect(-view,n));
          float streak=smoothstep(.28,.53,fract(dot(q,vec3(.68,.42,.63))));
          emission+=mix(sky*.31*(.43+.48*streak),vec3(.97,.50,.106)*(.77+.19*streak),dusk);
          rough=.13;
        }
      #else
        if(glass&&abs(q.y+.49)<.059&&abs(q.z)>.212)emission+=vec3(1.,.52,.13)*dusk;
      #endif
    #endif
    #ifdef CANVAS
      float weave=texture2D(detail,uv*2.14).b;
      float seam=abs(sin(8.*atan(q.z,q.y-.29)));
      base*=.69+.22*weave+.26*tex.g+.13*seam;
      ambient=.76+.25*smoothstep(-.24,.35,q.y);
      emission=vec3(1.,.29,.067)*base.r*(.08+.23*dusk);
      rough=.82;
    #endif
    #ifdef WHALE
      float mottling=texture2D(detail,uv*.62).r;
      #ifdef CALF
        if(base.b>base.r*1.2)base=mix(base,vec3(.23,.31,.72),.5);
        float freckles=smoothstep(.73,.82,texture2D(detail,uv*2.4).r);
        emission+=vec3(.22,.86,1.)*freckles*smoothstep(-.15,.18,q.y);
      #endif
      float spots=smoothstep(.71,.89,texture2D(detail,uv*1.74).r+.14*(tex.b-.5));
      base*=.57+.42*mottling+.29*tex.g+.13*tex.b;
      if(base.b>base.r*1.15){
        base=mix(base,vec3(.78,.96,.90),spots*.78);
        emission+=vec3(.01,.77,.88)*spots*(.24+dusk);
      }
      if(base.b>.65&&base.g>.72&&base.b>base.r*1.2)emission+=base*vec3(.12,.52,.79)*(.14+.4*dusk);
      rough=.37;fresnel=.165;
      ambient=.86+.14*smoothstep(-.4,.31,q.y);
    #endif
    #if defined(MANTA) || defined(EGG)
      #ifdef AMBER
        vec3 glowTint=vec3(1.,.53,.06),coat=vec3(.71,.15,.12);
      #elif defined(IRIS)
        vec3 glowTint=vec3(.95,.45,1.),coat=vec3(.37,.14,.72);
      #else
        vec3 glowTint=vec3(.02,.84,.94),coat=vec3(.015,.31,.47);
      #endif
    #endif
    #ifdef EGG
      if(base.b>base.r*1.2)base=coat;
      base*=.74+.35*tex.b+.15*tex.g;
      float heat=stroke*(.91+.09*sin(3.*clock+pos.x));
      emission=heat*vec3(1.,.48,.08)*(.95-.92*smoothstep(-.23,.34,q.y));
      rough=.41;
    #endif
    #ifdef MANTA
      float flecks=smoothstep(.72,.86,tex.r+.09*tex.b);
      base*=.64+.41*tex.g+.34*tex.b;
      if(base.b>base.r*1.2){
        float dots=smoothstep(.42,.86,base.g);
        base=mix(coat*(.63+.37*tex.g),glowTint,dots);
        emission+=glowTint*(.41*flecks+.54*dots)*(1.+dusk);
      }
      rough=.41;fresnel=.22;
    #endif
    #ifdef LENS
      float stripe=.76+.24*cos(q.y*44.);
      emission=vec3(.45,1.,1.)*stripe*(.59+beacon*.67);
      base*=.28;
    #endif
    #ifdef CASCADE
      vec2 flow=vec2(q.x*1.63,q.y*.13+clock*.36);
      vec3 water=texture2D(detail,flow).rgb;
      float streams=texture2D(detail,flow*vec2(3.6,1.3)+vec2(0.,clock*.12)).g;
      float foam=smoothstep(.41,.75,streams*.64+water.r*.36-.046*q.y);
      foam+=.28*smoothstep(.54,.77,water.b);
      base=mix(vec3(.075,.56,.67),vec3(.83,.96,1.),foam);
      opacity=smoothstep(-3.82,-1.,q.y)*(.44+.55*foam)*(1.-smoothstep(.078,.181,abs(q.x)+.054*(water.r-.5)));
      emission=base*(.36+.16*streams);
    #endif
    float rim=pow(1.-clamp(dot(view,n),0.,1.),3.);
    float shadow=1.;
    #if !defined(WHALE) && !defined(CASCADE)
      if((abs(pos.x+410.)<8.&&abs(pos.z)<11.)||abs(pos.x+810.)<10.)shadow=direct(pos+n*.014);
    #endif
    #if defined(DOCK) || defined(CRAG) || defined(GROVE)
      vec3 delta=airship-pos;
      vec2 footprint=(delta.xz-sun.xz*delta.y/sun.y)/vec2(1.42,.83);
      shadow*=1.-.73*(1.-smoothstep(.14,1.,length(footprint)))*step(.0,delta.y);
    #endif
    vec3 ambientLight=mix(vec3(.43,.52,.64),vec3(.205,.275,.49),dusk);
    vec3 directLight=mix(vec3(.99,.78,.51),vec3(.89,.34,.16),dusk);
    vec3 light=ambientLight*(.87+.24*n.y)*ambient+directLight*shadow*max(0.,dot(n,sun));
    light+=vec3(.25,.158,.09)*max(0.,dot(n,normalize(vec3(.33,.32,.77))))*(1.-.67*dusk);
    vec3 result=base*light+emission;
    float spec=pow(max(0.,dot(n,normalize(view+sun))),mix(155.,8.,rough));
    result+=shadow*directLight*spec*(1.-rough)*.91;
    result+=rim*vec3(.31,.47,.66)*(.31+fresnel);
    #if defined(VESSEL) || defined(WHALE)
      vec3 reflected=atmosphere(reflect(-view,n));
      result+=reflected*fresnel*(.29+.67*rim)*(.65+.35*shadow);
    #endif
    vec3 toCore=vec3(-410.,1.61,2.1)-pos;
    result+=vec3(.04,.86,1.)*beacon*max(0.,dot(n,normalize(toCore)))*(.27+.84*dusk)/(1.+dot(toCore,toCore)*2.);
    #if defined(DOCK) || defined(CRAG)
      vec3 lamp=airship-vec3(0.,.55,0.)-pos;
      result+=vec3(1.,.51,.14)*dusk*max(0.,n.y)/(1.+7.*dot(lamp,lamp));
    #endif
    float fog=1.-exp(-.038*max(0.,distanceToEye-11.));
    if(pos.x < -700.)fog=1.-exp(-.021*max(0.,distanceToEye-12.));
    fog=max(fog,.78*smoothstep(2.,6.4,-pos.y));
    vec3 mist=mix(vec3(.59,.78,.91),vec3(.42,.33,.535),dusk);
    result=mix(result,mist,fog);
    result+=vec3(.21,.13,.048)*pow(max(0.,dot(-view,normalize(vec3(-.61,.16,-.81)))),12.);
    return vec4(result,opacity);
  }
#endif
`;
