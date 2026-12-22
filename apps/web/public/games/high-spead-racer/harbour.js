window.BayHarbour=(()=>{
 const {min,max,sin,cos,abs,floor}=Math;
 const clip=x=>max(0,min(1,x));
 function ease(x){x=clip(x);return x*x*(3-2*x)}
 const glyphs={
   A:'25775',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',
   I:'72227',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',R:'65655',
   S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',
   0:'75557',1:'26227',2:'71247',3:'71217',4:'55711',5:'74617',6:'74757',7:'71122',8:'75757',9:'75717'
 };
 function schedule(t,index){
   const phase=((t+7+(index-3)*2.75)%44+44)%44;
   const away=1-ease(phase/8)+ease((phase-32)/8);
   const ropes=ease((phase-8)/.8)-ease((phase-31.2)/.8);
   const gangway=ease(phase-9)-ease(phase-30);
   const unloading=phase>=10&&phase<19,boarding=phase>=19&&phase<30;
   const status=unloading?'EXIT':boarding?'BOARD':phase<8?'DOCK':phase<32?'HOLD':'SAILED';
   const seconds=Math.ceil(phase<32?32-phase:76-phase);
   return {phase,away,ropes,gangway,boarding,unloading,status,seconds};
 }
 const destinations={0:'BEACON SOUND',6:'PRISM MILE',12:'MARINA',20:'CAPE RIBBON',33:'BAYLINE',35:'NORTH PIER'};
 function channel(r,line,berth,hub,away){
   const u=berth+away*20;
   let bank=line(r,u);
   for(let j=-10;j<=10;j+=2)bank=max(bank,line(r,u+j));
   return [bank+hub+11.6+away*11,-u];
 }
 function wake(g,r,line,berth,hub,t,i,compact){
   const {phase}=schedule(t,i);
   const arrival=phase<10;
   if(!arrival&&(phase<=32||phase>=42))return;
   const travel=arrival?phase:phase-32;
   const power=clip(travel/2)*clip((10-travel)/3);
   const steps=compact?9:18;
   for(const side of [-1,1]){
     let prev;
     for(let j=0;j<=steps;j++){
       const f=j/steps;
       const [x,z]=channel(r,line,berth,hub,schedule(t-2.6*f,i).away);
       const v=z+(arrival?-1:1)*(f*12-5.3);
       const a=x+side*(3.94+f*4.5+.26*sin(j*2.1-t*5));
       const width=(1-f*.94)*power*(.86+.26*cos(j*4+t*7));
       const point=d=>[max(line(r,-v)+hub+5.18,a+side*d),.43+.05*sin(j+t*4),v];
       const next=[point(0),point(width),point(width*1.95)];
       if(prev){
         g.quad(prev[0],prev[1],next[1],next[0],j%3?'e8ffff':'9cdeed','87b4c6');
         g.quad(prev[1],prev[2],next[2],next[1],'62b5c8','376e85');
       }
       prev=next;
     }
   }
 }
 function marker(r,p,k){
   const m=k*48+18;
   if((r.veyra&&m*.92<1350)||BayShore.terminal(r,p,k)||r.crossings?.some(c=>abs(c.at-m*.92)<18))return;
   return {m,red:k%2===0};
 }
 function buoys(g,r,s,t,line,compact,model){
   for(let k=floor((s-20)/48);k*48<s+(compact?125:222);k++){
     const buoy=marker(r,BayScenery.profile(r),k);
     if(!buoy)continue;
     const {m,red}=buoy,light=red?'ff523c':'32ffd5';
     const x=line(r,m)+(red?17:21),angle=.105*sin(t*2.2+k*4);
     const h=.25+.125*sin(t*1.86+k);
     const pt=(a,b,z)=>[x+a*cos(angle)-b*sin(angle),h+b*cos(angle)+a*sin(angle),z-m];
     model('ChannelBuoy',pt,c=>!red&&c==='ed4a37'?'18ae87':c);
     const on=(t+(red?0:1.1))%2.2<.76;
     g.box(...pt(0,2.67,0),.42,.23,.42,on?light:'364f57');
     if(on){
       g.box(...pt(0,2.74,0),.94,.058,.083,'fff6be');
       for(let j=0;j<5;j++)g.box(x+.14*cos(t*4+j),.456,-m+j*.62,.32+.15*sin(j+t),.015,.19,light);
     }
   }
 }
 function service(g,r,s,t,line,compact){
   if(!window.BayKit)return;
   for(let i=floor((s-42)/48);i*48<s+(compact?70:114);i++){
     if(i%4!==3)continue;
     const m=i*48+24;
     const pt=(d,z)=>[line(r,m-z)+d,.16,z-m];
     passenger(g,...pt(18.88,2.88),0,t,0,-Math.PI/2,'repair');
     const pace=sin(t*.88);
     passenger(g,...pt(15.12,pace*4.72),2,t,abs(cos(t*.88)),Math.PI/2+Math.PI*ease((.12-cos(t*.88))/.24),'patrol');
     if(!compact)passenger(g,...pt(17.62,-4.94),1,t,0,0,'repair');
   }
 }

 function display(g,pt,state,destination){
   const {status,seconds,phase}=state;
   const point=(x,y)=>pt(x,y,-.35);
   const panel=(a,b,y,h,c)=>g.quad(point(a,y),point(b,y),point(b,y+h),point(a,y+h),c);
   g.box(...pt(.44,4.49,-.56),5.36,1.47,.26,'142336');
   for(const a of [-1.73,2.61]){
     g.box(...pt(a,3.83,-.56),.12,.72,.17,'394e5e');
     g.box(...pt(a,4.42,-.56),.28,.11,.25,'76848c');
   }
   g.box(...pt(-2.92,1.1,-1.24),1.25,2.51,.16,'1d3343');
   for(const a of [-3.55,-2.29])g.box(...pt(a,1.09,-1.2),.11,2.7,.24,'586973');
   g.box(...pt(-2.92,3.63,-1.16),1.38,.14,.21,'ffd898');
   const light=state.boarding?'60f8ad':state.unloading?'6ceafa':'ffbb52';
   function text(word,left,y,pixel,color){
     for(const letter of word){
       const rows=glyphs[letter];
       if(rows)for(let j=0;j<5;j++)for(let k=0;k<3;k++)
         if(Number(rows[j])&(4>>k))panel(left+pixel*k,left+pixel*(k+.91),y+(4-j)*pixel,pixel*.91,color);
       left+=pixel*4;
     }
   }
   text('TO '+destination,-2.01,5.43,.072,'a6cee6');
   text(status,-2.01,4.72,.103,light);
   text(String(seconds).padStart(2,'0')+'S',1.54,4.76,.108,'ffe699');
   panel(-2.02,-2.02+4.84*(1-seconds/44),4.59,.052,light);
   if(phase%1<.62)panel(2.73,2.87,5.57,.13,light);
 }
 function moor(g,pt,x,z,bob,amount){
   if(amount<=0)return;
   for(const [offset,end] of [[1.6,5.95],[-13.4,-6.8]]){
     const a=pt(4.83,offset>0?1.71:1.37,offset),b=[x-3.58,1.87+bob,z+end];
     if(offset<0)g.box(a[0],1.08,a[2],.24,.39,.22,'364f61');
     g.box(b[0],b[1]-.1,b[2],.26,.19,.34,'997b51');
     const path=k=>{
       const t=k/12*amount;
       return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-(.58-.22*amount)*sin(t*Math.PI),a[2]+(b[2]-a[2])*t];
     };
     for(let j=0;j<12;j++){
       const l=path(j),h=path(j+1);
       for(const [dx,dy] of [[0,.084],[.079,0]]){
         const edge=v=>[v[0]+dx,v[1]+dy,v[2]];
         g.quad(l,h,edge(h),edge(l),j%2?'95683e':'b2824a','f5d69b');
       }
     }
   }
 }

 function passenger(g,x,y,z,n,t,speed,heading,job){
   const coat=job?'fa7924':['d8583b','0d8989','f6ab27','8256ae','3875b8'][n%5];
   const skin=['945637','e0a27c','683d31'][n%3];
   const phase=t*7+n,hip=.96+.033*speed*abs(sin(phase))+.009*sin(t*2+n);
   const c=cos(heading),s=sin(heading);
   const at=(a,h,b)=>[x+c*a-s*b,y+h,z+s*a+c*b];
   function piece(name,pose){
     const [v,f]=BayKit[name],pts=v.map(([a,h,b])=>pose(a,h,b));
     for(const [color,i,j,k,l] of f)g.quad(pts[i],pts[j],pts[k],pts[l],
       color==='266377'||color==='24828a'?coat:color==='bb7956'?skin:color);
   }
   piece('Walker',(a,h,b)=>at(a,h+hip,b));
   if(job){
     g.box(...at(0,hip+.803,0),.285,.11,.29,'ffb72e');
     g.box(...at(.048,hip+.797,0),.34,.033,.31,'ffdc66');
     for(const h of [.14,.27])g.box(...at(0,hip+h,0),.32,.041,.39,'e4fca4');
     g.box(x,y+.004,z,.56,.007,.54,'455769');
   }
   for(const side of [-1,1]){
     const swing=side*.22*sin(phase)*speed,lift=.09+.1*speed*max(0,side*cos(phase));
     piece('Leg',(a,h,b)=>at(a+swing*(1-h),lift+(hip-lift)*h,b+side*.105));
     g.box(...at(swing+.04,lift-.09,side*.105),.19,.09,.15,'203142');
     const repair=job==='repair';
     const hand=repair?.36+.089*cos(t*4+n+side):-.72*swing+.045*cos(t*2+n);
     const reach=repair?.18+.145*sin(t*4+n+side):-.05;
     piece('Sleeve',(a,h,b)=>at(a+hand*h,hip+.45+(reach-.45)*h,b+side*.23));
     g.box(...at(hand,hip+reach,side*.23),.11,.13,.11,job?'203344':skin);
     if(repair&&side===1){
       g.box(...at(hand,hip+reach,side*.23),.052,.33,.046,'94aebd');
       g.box(...at(hand,hip+reach+.15,side*.23),.12,.07,.11,'dbe5eb');
     }
     if(!job&&side===1&&n%2)piece('CarryBag',(a,h,b)=>at(a+hand,h+hip-.05,b+.26));
   }
 }
 function render(g,r,p,s,t,line,compact,model){
   for(let i=floor((s-50)/48);i*48<s+(compact?125:218);i++){
     if(!BayShore.terminal(r,p,i))continue;
     const m=i*48+24,hub=r.city||r.veyra?17.2:14.35;
     const state=schedule(t,i),{away,phase,gangway,boarding,unloading}=state;
     const berth=m-9.38,u=berth+away*20;
     const bob=.07*sin(2.4*t+i);
     // Clear the outside edge along the entire hull, even on a tight bend.
     const [x]=channel(r,line,berth,hub,away);
     wake(g,r,line,berth,hub,t,i,compact);
     const reach=x-line(r,berth)-hub-3.49;
     model('Ferry',(a,h,z)=>[x+a,h+bob,z-u]);
     for(const side of [-1,1]){
       for(let j=0;j<3;j++){
         const w=3.53-j*.5,h=3.1+j*1.8;
         g.box(x+side*w,h,-u,.08,.094,16.92-j*3,'70838c');
         for(let k=-2;k<=2;k++){
           const dx=side*(w+.025),z=k*(2.96-.5*j)-u;
           g.box(x+dx,h-.22,z,.045,.19,.057,'8b9ca2');
           g.box(x+dx,h-.23,z,.05,.055,.088,'566e7b');
         }
         g.box(x,h,8.53-j*1.5-u,w*2,.095,.09,'718794');
       }
       g.box(x+side*3.52,1.58+bob,-u,.09,.15,16.92,'13687a');
       for(const z of [-7,-4.6,4.6,7]){
         g.box(x+side*3.63,1.04+bob,z-u,.26,.91,.4,'1b3346');
         g.box(x+side*3.64,3.22+bob,z-u,.09,.073,.54,'ffbb63');
       }
     }
     for(const z of [-1,1]){
       g.box(x+z*2.94,2.85+bob,8.56-u,.41,.23,.11,z>0?'ff4541':'42ffae');
       g.box(x+z*2.94,2.95+bob,8.59-u,.76,.048,.1,'fff5dc');
     }
     g.box(x,9.23+bob,-u,.33,.38,.33,'ffe99d');
     g.box(x-3.61,4+bob,5-u,.38,.38,.38,'46ffba');
     g.box(x-3.57,1.52+bob,-u,.14,2,1.58,'142536');
     g.box(x-3.67,3.48+bob,-u,.15,.19,1.62,boarding?'53ffac':unloading?'62dcff':'ff9a3a');
     const pt=(a,h,z)=>[line(r,berth-z)+hub+a,h,z-berth];
     display(g,pt,state,destinations[p.id]);
     moor(g,pt,x,-u,bob,state.ropes);
     const top=1.53+bob;
     // Keep the gangway straight at the ship door.
     const bridge=(a,h,z)=>[line(r,berth)+hub+a,h,z-berth];
     if(gangway>0){
       const end=5+(reach-5)*gangway;
       g.quad(pt(4.97,1.11,-.68),bridge(end,top,-.68),bridge(end,top,.68),pt(4.97,1.11,.68),'978669','d2c7ae');
       for(const z of [-.68,.68]){
         g.quad(pt(5,1.92,z),bridge(end,top+.81,z),bridge(end,top+.9,z),pt(5,2.01,z),'ffcb57');
         g.box(...bridge(end,top,z),.07,.88,.07,'e8a540');
       }
     }
     // Brushed alloy gangway tread strips.
     if(gangway===1&&!compact)for(let j=1;j<14;j++){
       const v=j/14,a=5+(reach-5)*v,h=1.12+(top-1.11)*v;
       g.box(...bridge(a,h,0),.042,.021,1.27,'64737b');
     }
     // Amber spill beneath the canopy and broken light on the water.
     for(const side of [-1,1]){
       const a=-3.6+side*1.22;
       g.quad(pt(-3.6,1.108,-16),pt(-3.6,1.108,.9),pt(a,1.108,.9),pt(a,1.108,-16),'ffd68b','997354');
     }
     if(p.type==='harbor')for(let k=0;k<9;k++){
       const q=10+k*.61;
       g.box(...pt(7+.26*sin(t*3+k),.46,q),1.25+.9*sin(k*3+t),.016,.23,k%2?'b98653':'f6c47b');
     }
     // Warm terminal panes facing the approach.
     for(let pane=0;pane<5;pane++){
       const a=pane-1.97;
       g.quad(pt(a,2.26,-.74),pt(a+.85,2.26,-.74),pt(a+.85,3.76,-.74),pt(a,3.76,-.74),'34748b','ffc878');
       g.box(...pt(a+.43,3.65,-.68),.72,.062,.06,'fff4bd');
     }
     if(abs(m-s)>(compact?69:108)||!window.BayKit)continue;
     for(let n=0;n<(compact?2:4);n++){
       const elapsed=unloading?phase-10:phase-19;
       const v=clip((elapsed-n*.86)/(unloading?6.32:8.15));
       // The last traveller clears the gangway before the direction changes.
       if(v===0||v===1)continue;
       const distance=(unloading?1-v:v)*(reach+4.57);
       const a=-2.92+max(0,distance-1.38);
       const z=min(0,distance-1.38);
       passenger(g,...pt(a,1.11+clip((a-5)/(reach-5))*(top-1.11),z),n+(unloading?2:0),t,1,(z<0?Math.PI/2:0)+(unloading?Math.PI:0));
     }
     for(let n=0;n<(compact?2:4);n++){
       const z=-3-n*3.2+.83*sin(t*.93+n);
       passenger(g,...pt(-3.45,1.11,z),n+1,t,.65*abs(cos(t*.93+n)),cos(t*.93+n)>0?Math.PI/2:-Math.PI/2);
     }
   }
 }
 return {marker,channel,schedule,render,destinations,service,buoys,wake};
})();
