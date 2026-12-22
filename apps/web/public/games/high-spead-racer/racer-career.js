/* Chapter One of City of Legends. Career data is additive to the existing garage save. */
(() => {
  'use strict';
  const KEY = 'high-spead-racer-city-legends-v1';
  const GARAGE_CARS = [
    { id: "veyra-starter", name: "Family Coupe", model: "audi", price: 0, speed: 0, handling: 3, nitro: 2, label: "Worn RWD starter" },
    { id: "mclaren-senna", name: "Crimson Apex", model: "mclaren", price: 0, speed: 7, handling: 5, nitro: 4, label: "Hypercar" },
    { id: "dodge-challenger", name: "Golden Charger", model: "challenger", price: 850, speed: 4, handling: 1, nitro: 6, label: "Muscle" },
    { id: "porsche-911-gt2", name: "Silver GT", model: "porsche", price: 1500, speed: 6, handling: 5, nitro: 3, label: "Track Focused" },
    { id: "audi-r8", name: "Azure Coupe", model: "audi", price: 2200, speed: 5, handling: 4, nitro: 5, label: "Balanced Supercar" }
  ];

  const PROFILE_KEY = "high-spead-racer-profile-v1";

  const whole=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
  function garageSave(storage) {
    let p;
    try { p=JSON.parse(storage?.getItem(PROFILE_KEY)); } catch {}
    const aliases={'red-viper':'mclaren-senna','blue-bolt':'dodge-challenger','cargo-blast':'porsche-911-gt2','purple-phantom':'audi-r8'};
    const owned={};
    for(const car of GARAGE_CARS) {
      if(!car.price || p?.owned?.[car.id]===true || Object.keys(aliases).some(k=>aliases[k]===car.id&&p?.owned?.[k]===true)) owned[car.id]=true;
    }
    const id=aliases[p?.selectedCar] || p?.selectedCar;
    const selectedCar=GARAGE_CARS.find(car=>car.id===id&&owned[id])?.id || GARAGE_CARS[0].id;
    const upgrades={};
    for(const k of ['speed','handling','nitro']) upgrades[k]=whole(p?.upgrades?.[k],5);
    return {coins:whole(p?.coins,9999999),bestScore:whole(p?.bestScore,999999999),owned,selectedCar,upgrades,receipt:whole(p?.receipt,Number.MAX_SAFE_INTEGER)};
  }

  // Compare both snapshots before writing so a stale game tab cannot silently
  // spend the balance another tab already used.
  function session(storage,warn) {
    const keys=[KEY,PROFILE_KEY], snapshot=new Map();
    let blocked=false;
    const fail=()=>{blocked=true;warn();};
    try { for(const k of keys) snapshot.set(k,storage.getItem(k)); } catch {fail();}
    function current(){
      if(blocked)return false;
      try {
        if(keys.every(key=>storage.getItem(key)===snapshot.get(key)))return true;
      } catch {}
      fail();
      return false;
    }
    return {
      current,
      getItem:k=>snapshot.get(k),
      setItem(k,v){
        if(!current())return;
        try {
          storage.setItem(k,v);
          snapshot.set(k,v);
        } catch {fail();}
      }
    };
  }
  const JOBS = Object.freeze([
    {id:'first-green',title:'First Green',district:'Under the highway',route:9,distance:1650,baseSpeed:27,maxSpeed:43,rivals:1,weather:'rain',goal:'duel',limit:1,pace:1.025,reward:180,rep:45,
      brief:'Back in Veyra Bay, you have one worn family coupe and a garage facing closure. Your sibling’s championship crash still hangs over its name. Ivo’s immaculate car waits beneath the highway. Win your first duel.',
      radio:'Mara · His car is faster. Watch how early he brakes. Follow his line until CHANGE LANE appears. Pull out into a clear lane for a slingshot, then hold Nitro.',
      outro:'Ivo · That old coupe still has something. Tell Mara I remember your sibling’s last race.'},
    {id:'precious-cargo',title:'Precious Cargo',district:'Old Town → workshop',route:7,distance:2250,baseSpeed:27,maxSpeed:42,rivals:0,weather:'dry',goal:'delivery',limit:55,pace:1,reward:340,rep:55,loaner:true,
      brief:'A client’s restored Silver GT must reach the showcase. Bring it home with at least 55% condition. Scrapes reduce your payment. The loan car returns to its owner after the job.',
      radio:'Mara · This one belongs to a customer. Read the gaps. A clean delivery pays for our first workbench.',
      outro:'Mara · Paid in full enough to keep the doors open. Our first customer left a photograph on the wall.'},
    {id:'engine-proof',title:'Engine Proof',district:'Coastal road',route:0,distance:2100,baseSpeed:28,maxSpeed:43,rivals:0,weather:'dry',goal:'test',limit:8,pace:1,reward:280,rep:60,
      brief:'Test the new engine tune in your family coupe. Hold Nitro for a total of 8 seconds and reach the workshop. Pickups refill your bottle.',
      radio:'Mara · Listen for the shift. Give me eight seconds under load, then bring our car home.',
      outro:'Mara · Good readings. A well-built starter can still earn its place. The parts shelf is finally stocked.'},
    {id:'local-clock',title:'Against the Clock',district:'Downtown avenues',route:2,distance:2250,baseSpeed:30,maxSpeed:46,rivals:0,weather:'dry',goal:'time',limit:66,pace:1,reward:380,rep:80,
      brief:'Beat the local driver’s 66-second downtown time. Every bump costs momentum. Clean lane changes and carefully timed Nitro matter.',
      radio:'Mara · There’s no prize for the biggest dent. Keep your speed and beat that clock.',
      outro:'Lena · Word is the family garage is racing again. Come to the harbour. Bring that coupe.'},
    {id:'harbour-names',title:'Names at the Harbour',district:'Harbour Afterdark',route:6,distance:2850,baseSpeed:32,maxSpeed:48,rivals:5,weather:'rain',goal:'race',limit:3,pace:1.005,reward:500,rep:110,
      brief:'Finish in the top three to earn an invitation from the local crews. Rain reduces grip and makes bumps more costly. Keep the car composed.',
      radio:'Lena · The champion’s sponsors own the big grids. Out here, you earn your place. Top three gets you noticed.',
      outro:'Lena · The Precision crew wants a mountain run. Your sibling raced them before the crash. They may know more.'},
    {id:'precision-invite',title:'The Precision Invitation',district:'Mountain pass',route:3,distance:3150,baseSpeed:30,maxSpeed:45,rivals:3,weather:'fog',goal:'race',limit:2,pace:1.02,reward:650,rep:150,
      brief:'Finish in the top two against the Precision crew. Fog shortens your view. Save Nitro for a clear lane and keep contact to a minimum.',
      radio:'Sora · Anyone can push a straight. Show me you can read a road and recover when it goes wrong.',
      outro:'Sora · You have your sibling’s patience. Keep the garage alive. When the championship opens, we will talk.'}
  ].map(Object.freeze));
  const cleanName = value => String(value || '').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,20) || 'Rookie';
  function create(storage) {
    let data = {driver:null,reputation:0,completed:{},courseVersion:2,shortCourseBest:{},best:{},acceptedJob:null,earnings:0,lastPayment:0,pending:false};
    try {
      const p=JSON.parse(storage?.getItem(KEY)||'null');
      if(p&&typeof p==='object'){
        if(typeof p.driver?.name==="string" && p.driver.name.trim()) data.driver={body:p.driver.body==='female'?'female':'male',name:cleanName(p.driver.name),look:['ember','ocean','graphite'].includes(p.driver.look)?p.driver.look:'ember',identity:['precision','bold','balanced'].includes(p.driver.identity)?p.driver.identity:'balanced'};
        for(const job of JOBS) {
          if(p.completed?.[job.id]!==true) break;
          data.completed[job.id]=true;
        }
        data.earnings=whole(p.earnings,Number.MAX_SAFE_INTEGER);
        data.lastPayment=whole(p.lastPayment,650);
        data.pending=p.pending===true && data.lastPayment>0 && data.lastPayment<=data.earnings;
        const accepted=JOBS.findIndex(job=>job.id===p.acceptedJob);
        if(data.driver && unlocked(accepted)) data.acceptedJob=p.acceptedJob;
        data.reputation=JOBS.filter(j=>data.completed[j.id]).reduce((sum,j)=>sum+j.rep,0);
        // Preserve legacy records, but start the extended course clock fresh.
        for(const job of JOBS){
          for(const [source,target] of [[p.shortCourseBest,data.shortCourseBest],[p.best,p.courseVersion===2?data.best:data.shortCourseBest]]){
            const b=source?.[job.id];
            if(b&&Number.isFinite(b.time)&&b.time>0)target[job.id]={time:b.time,condition:Math.max(0,Math.min(100,Number(b.condition)||0))};
          }
        }
      }
    } catch {}
    function save(){try{storage?.setItem(KEY,JSON.stringify(data));}catch{}}
    function unlocked(index){return Number.isInteger(index)&&index>=0&&index<JOBS.length&&JOBS.slice(0,index).every(j=>data.completed[j.id]);}
    function next(){return JOBS.findIndex(j=>!data.completed[j.id]);}
    function garageJob(){
      const accepted=JOBS.findIndex(j=>j.id===data.acceptedJob);
      if(unlocked(accepted))return accepted;
      const upcoming=next();
      return upcoming>=0?upcoming:JOBS.length-1;
    }
    function accept(index){
      if(!data.driver||!unlocked(index)||data.acceptedJob===JOBS[index].id)return;
      data.acceptedJob=JOBS[index].id;
      save();
    }
    function result(job,run){
      const success=job.goal==='delivery'?run.condition>=job.limit:job.goal==='test'?run.boostSeconds>=job.limit:job.goal==='time'?run.time<=job.limit:run.position<=job.limit;
      const first=success&&!data.completed[job.id];
      const payment=success?Math.floor(job.reward*(job.goal==='delivery'?.4+.6*run.condition/100:1)):0;
      if(success){
        if(data.acceptedJob===job.id)data.acceptedJob=null;
        data.completed[job.id]=true;
        if(first)data.reputation+=job.rep;
        data.earnings+=payment;
        data.lastPayment=payment;
        data.pending=true;
        if(!data.best[job.id]||run.time<data.best[job.id].time)data.best[job.id]={time:run.time,condition:run.condition};
        save();
      }
      return {success,first,payment,reputation:first?job.rep:0};
    }
    function setDriver(driver){data.driver={body:driver.body==='female'?'female':'male',name:cleanName(driver.name),look:['ember','ocean','graphite'].includes(driver.look)?driver.look:'ember',identity:['precision','bold','balanced'].includes(driver.identity)?driver.identity:'balanced'};save();return data.driver;}
    function garage(){const n=JOBS.filter(j=>data.completed[j.id]).length;return n===0?'Family workshop · empty bays':n<3?'Working garage · first customer photographs':n<5?'Tuned workshop · stocked parts and local trophies':'Crew garage · team wall and Precision invitation';}
    // A career payout and wallet share a receipt. If closing interrupts either
    // write, reopening settles the exact reduced delivery payout only once.
    function settle(wallet,write) {
      if(!data.pending)return;
      if(wallet.receipt!==data.earnings){
        wallet.coins=Math.min(9999999,wallet.coins+data.lastPayment);
        wallet.receipt=data.earnings;
        write();
      }
      data.pending=false;
      save();
    }
    return {data,JOBS,unlocked,result,setDriver,garage,next,accept,garageJob,settle};
  }
  function destination(storage) {
    const career=create(storage), d=career.data, wallet=garageSave(storage);
    const coins=wallet.coins+(d.pending&&wallet.receipt!==d.earnings?d.lastPayment:0);
    const balance=coins+' coins · '+d.reputation+' reputation';
    if(d.driver && (d.acceptedJob || (career.next()>0))) {
      const i=career.garageJob();
      return {panel:'career',title:'Job '+(i+1)+' · '+JOBS[i].title,detail:balance+' · '+(d.acceptedJob?'Restart from grid':'Next briefing')};
    }
    const levels=Object.values(wallet.upgrades).reduce((a,b)=>a+b,0);
    if(coins || levels || Object.keys(wallet.owned).length>2 || wallet.selectedCar!==GARAGE_CARS[0].id || career.next()===-1){
      const car=GARAGE_CARS.find(x=>x.id===wallet.selectedCar);
      return {panel:'garage',title:(career.next()===-1?'Chapter complete':'Garage')+' · '+car.name,detail:balance+' · '+levels+'/15 upgrades'};
    }
  }
  const api=Object.freeze({create,JOBS,KEY,PROFILE_KEY,GARAGE_CARS,garageSave,session,destination});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.RacerCareer=api;
})();
