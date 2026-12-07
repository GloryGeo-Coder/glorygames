/* Geography fieldbook. The campaign owns its own checkpoints and scores. */
(function(root){
 'use strict';
 const KEY='wga.map-master.regions.v1';
 // Map windows use longitude and inverted latitude, like AtlasGeometry.path.
 // Each stop names its evidence, so the route is playable with the text key too.
 const routes=[
  {id:'south',name:'Southern Africa',badge:'Cape Compass',colour:'#17604e',box:'9 15 29 22',
   icon:'M12 32L24 10l12 22-12-6z M24 13v13',
   places:[['NAM','Atlantic coast, west of Botswana'],['BWA','Inland, north of South Africa'],['ZAF','Coast around the southern tip'],['LSO','Small inland country surrounded by South Africa']],
   stops:[
    ['Start at the southern tip. Which country has shores on both the Atlantic and Indian oceans?','ZAF','Trace the coastline around the bottom of the map.','South Africa wraps around the tip. Its west coast faces the Atlantic.'],
    ['Find the country completely enclosed by your first stop.','LSO','Look for a small outline inside South Africa.','Lesotho is an enclave. Its entire land border is with South Africa.'],
    ['Return to South Africa and head north into the large inland neighbour east of Namibia.','BWA','Inland means there is no ocean coast.','Botswana lies between Namibia and Zimbabwe and has no coastline.'],
    ['From Botswana, cross the western border to reach the Atlantic. Where are you?','NAM','West is left on this map.','Namibia lies west of Botswana. Walvis Bay is on its Atlantic coast.']],
   field:'Sketch South Africa and its neighbours. Draw a continuous line around Lesotho and explain what makes that border unusual.'},
  {id:'east',name:'East Africa',badge:'Equator Tracker',colour:'#74438a',box:'26 -13 21 27',
   icon:'M38 24a14 14 0 1 1-28 0 14 14 0 1 1 28 0M8 24h32M24 10q-13 14 0 28 13-14 0-28',
   places:[['ETH','North of Kenya, inland'],['KEN','Equator and Indian Ocean'],['UGA','Equator, inland west of Kenya'],['TZA','Indian Ocean south of Kenya']],
   stops:[
    ['The dashed line marks the Equator. Which highlighted country crosses it and reaches the Indian Ocean?','KEN','Look where the line runs out to sea.','The Equator crosses Kenya north of Nairobi before reaching the Indian Ocean.'],
    ['Follow the Equator west into the next highlighted inland country.','UGA','Trace the dashed line to the left.','Uganda also straddles the Equator. Latitude alone cannot tell these two countries apart.'],
    ['Which coastal neighbour of Kenya lies entirely south of the Equator?','TZA','Trace the coast downwards.','Tanzania lies south of Kenya. Both have Indian Ocean ports.'],
    ['Head back through Kenya. Which highlighted inland country borders it to the north?','ETH','Look above the dashed line.','Ethiopia lies north of Kenya. Its neighbours separate it from the sea.']],
   field:'Draw a compass and an Equator line. Place Kenya and Uganda across the line. Explain why you also need an east–west position.'},
  {id:'central',name:'Central Africa',badge:'Basin Scout',colour:'#85501a',box:'6 -12 27 26',
   icon:'M17 10q16 6 4 14T30 38M24 10q17 7 4 16t10 11M11 18l4-5 4 5',
   places:[['CMR','North of Gabon, short coast'],['GAB','Atlantic coast, west of the Republic of the Congo'],['COG','Between Gabon and the larger Congo'],['COD','Largest highlight, east of the smaller Congo']],
   stops:[
    ['Two neighbours have Congo in their names. Find the larger, eastern one.','COD','Compare the highlighted areas beside each other.','The Democratic Republic of the Congo covers much of the Congo Basin. Its capital is Kinshasa.'],
    ['Cross to the smaller Congo, immediately west.','COG','Find the long country between Gabon and your first stop.','The Republic of the Congo has a different capital, Brazzaville, across the Congo River from Kinshasa.'],
    ['Find its western neighbour with an Atlantic coastline crossed by the Equator.','GAB','Follow the dashed line to the west coast.','The Equator meets the Atlantic in Gabon. The ocean lies to the west here.'],
    ['Travel directly north from Gabon into another coastal country.','CMR','Look for the northernmost highlighted marker.','Cameroon borders Gabon to the north and reaches the Gulf of Guinea.']],
   field:'Make two atlas entries, one for each Congo. Add the capital and a relative direction so another explorer can tell them apart.'},
  {id:'west',name:'West Africa',badge:'Atlantic Pathfinder',colour:'#1d5482',box:'-20 -26 37 25',
   icon:'M10 27h28l-6 7H17z M23 26V11L12 24h11m4-11 7 10h-7z M16 38h16',
   places:[['SEN','Westernmost marker, Atlantic coast'],['MLI','Inland, east of Senegal'],['GHA','Gulf coast south of Burkina Faso'],['NGA','Easternmost marker, east of Benin']],
   stops:[
    ['Land at the westernmost of the four highlighted countries.','SEN','Find the marker furthest left.','Senegal reaches far into the Atlantic. Dakar is near the western tip.'],
    ['Cross Senegal’s eastern land border into the large inland highlight.','MLI','Look for a country with no coastline.','Mali borders Senegal but has no ocean coast. A trading route to a seaport crosses a border.'],
    ['Find the easternmost highlighted country on the Gulf of Guinea.','NGA','Follow the southern coast to the right.','Nigeria lies east of Benin. The Niger River reaches the gulf in Nigeria.'],
    ['Move west along the gulf past Benin and Togo. Which other highlighted country do you reach?','GHA','Look for the smaller gulf highlight west of Nigeria.','Ghana and Nigeria share a gulf coastline but have no common land border.']],
   field:'Draw a route from inland Mali to a seaport in Senegal. Mark the border crossing and explain why a port might matter to a trader.'},
  {id:'north',name:'North Africa',badge:'Sahara Navigator',colour:'#943d32',box:'-13 -40 51 22',
   icon:'M9 31l12-11 9 9 5-4 5 6M13 36h22M32 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
   places:[['DZA','Between Morocco and Libya'],['EGY','Eastern end, Mediterranean and Red Sea'],['MAR','Western end, Atlantic and Mediterranean'],['LBY','Immediately west of Egypt']],
   stops:[
    ['Start where the Atlantic meets the Mediterranean. Which highlighted country faces both?','MAR','Start at the western end of the route.','Morocco faces the Atlantic to the west and the Mediterranean to the north.'],
    ['Cross Morocco’s eastern land border. Which highlighted country comes next?','DZA','Look for the large highlight between Morocco and Libya.','Algeria stretches south from the Mediterranean into the Sahara.'],
    ['Jump to the eastern end. Which stop has a Mediterranean coast and a Red Sea coast?','EGY','Look for the furthest right marker.','Egypt reaches both seas. The Suez Canal links the Mediterranean and the Red Sea.'],
    ['Now retrace one land border west from Egypt.','LBY','Find the highlight between Algeria and Egypt.','Libya borders Egypt to the east and Algeria to the west. Tunisia also sits on this coast.']],
   field:'Trace the Mediterranean coast on a world atlas. Find Tunisia between Algeria and Libya. Why did our four stops miss it?'}
 ];
 function count(route,answers){
  if(!Array.isArray(answers))return 0;
  const mismatch=route.stops.findIndex((s,i)=>answers[i]!==s[1]);
  return mismatch<0?route.stops.length:mismatch;
 }
 function book(storage){
  const record={};
  let saved=true;
  function sync(){
   try{
    const raw=JSON.parse(storage.getItem(KEY)||'{}');
    for(const r of routes)if(count(r,raw?.[r.id])>count(r,record[r.id]))
     record[r.id]=raw[r.id].slice(0,count(r,raw[r.id]));
   }catch{saved=false;}
  }
  sync();
  const done=r=>count(r,record[r.id]);
  return {done,sync,get saved(){return saved;},answer(r,i,id){
   sync();
   if(!Number.isInteger(i)||i<0||i>=r.stops.length||i>done(r)||r.stops[i]?.[1]!==id||!id)return false;
   if(i===done(r)){
    record[r.id]=r.stops.slice(0,i+1).map(s=>s[1]);
    try{storage.setItem(KEY,JSON.stringify(record));saved=true;}catch{saved=false;}
   }
   return true;
  }};
 }
 function awards(log,missions,best){
  const list=routes.filter(r=>log.done(r)===r.stops.length).map(r=>({
   id:r.id,title:r.badge,detail:'Completed all four '+r.name+' map challenges',icons:[r]
  }));
  if(list.length===routes.length)list.unshift({id:'atlas',title:'Africa Atlas Explorer',detail:'Completed 20 map challenges across five African regions, using direction, borders, coastlines and latitude',icons:routes});
  for(const grade of new Set(missions.map(m=>m.grade))){
   const path=missions.map((m,i)=>({...m,i})).filter(m=>m.grade===grade);
   const n=path.filter(m=>m.questions.length>0&&m.questions.every((_,j)=>best[m.i]?.scores?.[j]>0)).length;
   list.push({id:'grade'+grade,title:'Grade '+grade+' explorer',detail:'Completed all '+path.length+' Grade '+grade+' geography missions in Map Master Africa',locked:n!==path.length,n,total:path.length,icons:[]});
  }
  return list;
 }
 if(typeof module==='object'&&module.exports){module.exports={KEY,routes,count,book,awards};return;}
 root.GeoPathway={mount(storage,missions,engine){
  const $=id=>document.getElementById(id),log=book(storage),panel=$('geoBook'),body=$('geoContent'),paper=$('geoPaper'),award=$('geoAward'),printed=$('geoPrint');
  const all=root.MapAtlasData.countries,by=id=>all.find(c=>c.id===id);
  const earned=()=>awards(log,missions,engine.progress.best);
  const seal=(r,locked=false)=>'<svg class="geoSeal" aria-hidden="true" viewBox="0 0 48 48" style="color:'+(locked?'#657775':r.colour)+'"><circle cx="24" cy="24" r="22" fill="currentColor"/><circle cx="24" cy="24" r="19" fill="none" stroke="#ffdf88" stroke-dasharray="2 2"/><path d="'+r.icon+'" stroke="white" fill="none" stroke-width="2" stroke-linejoin="round"/></svg>';
  const cert=id=>'<button data-award="'+id+'">View certificate</button>';
  const ready=()=>routes.filter(r=>log.done(r)===4).length;
  function status(){
   $('geoSave').textContent=log.saved?'Route answers and stamps stay in this browser. Clearing site data removes them. Campaign stars and Atlas XP are separate.':'This browser could not read or save progress. Print earned certificates before leaving.';
   $('geoCount').textContent=ready()+' / 5 stamps · '+routes.reduce((n,r)=>n+log.done(r),0)+' / 20 stops';
  }
  function show(html){
   body.innerHTML=html;
   status();panel.scrollTop=0;body.querySelector('h2').focus({preventScroll:true});
  }
  function home(){
   log.sync();
   const n=ready(),a=earned();
   show('<div class="geoHero"><small>AFRICA FIELD ATLAS</small><h2 tabindex="-1">My geography pathway</h2><p>Choose any route. Read the clues and find four countries to collect a stamp and a printable certificate.</p><strong>'+n+' of 5 stamps</strong><progress aria-label="Regional stamps" max="5" value="'+n+'"></progress>'+
    (n===5?'<b>Africa Atlas Explorer earned</b> '+cert('atlas'):'<span>Collect all five for the Africa Atlas Explorer certificate.</span>')+'</div><div class="geoGrid">'+routes.map(r=>{
     const k=log.done(r);
     return '<section>'+seal(r,k<4)+'<h3>'+r.name+'</h3><p>'+r.badge+' · '+(k===4?'Collected':k+' / 4 stops')+'</p><button class="primary" data-route="'+r.id+'">'+(k===4?'Explore again':k?'Continue at stop '+(k+1):'Start route')+'</button> '+(k===4?cert(r.id)+'<details><summary>Paper challenge</summary>'+r.field+'</details>':'')+'</section>';
    }).join('')+'</div><h3>Grade expedition certificates</h3><p>Your existing campaign missions count here. Finish every mission in one grade to earn its certificate. Return to the atlas menu to choose a grade.</p>'+a.filter(x=>x.total).map(x=>'<div class="geoGrade"><span><b>'+x.title+'</b> · '+x.n+' / '+x.total+' missions</span>'+(x.locked?'':cert(x.id))+'</div>').join('')+
    '<details><summary>For families and teachers</summary><p>Ask the explorer to explain a choice using a border, coast or compass direction. Try the drawing task after each route. The maps show selected places with simplified Natural Earth boundaries. These routes are examples, not a complete list of countries. Certificates record game practice on this device.</p></details>');
  }
  // Cache projected outlines once. Only include shapes intersecting this regional window.
  const shapes=new Map(),maps=new Map();
  function outline(c){
   if(!shapes.has(c))shapes.set(c,root.AtlasGeometry.path(c));
   return shapes.get(c);
  }
  // A continent locator keeps the close-up in context. Simplify only this tiny
  // inset. The selectable map below still uses the original overview rings.
  let continent;
  function locator(r){
   if(!continent){
    continent=all.filter(c=>c.region==='Africa').flatMap(c=>c.polygons.map(poly=>{
     const points=poly[0].filter((_,i)=>i%6===0);
     return points.length<3?'':'M'+points.map(([a,b])=>a.toFixed(1)+','+(-b).toFixed(1)).join('L')+'Z';
    })).join('');
   }
   const [x,y,w,h]=r.box.split(' ').map(Number);
   return '<svg class="geoLocator" viewBox="-28 -43 84 84" role="img" aria-label="'+r.name+' map window on the African continent"><path fill="#226556" d="'+continent+'"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#ffd36a" fill-opacity=".55" stroke="#512c11" stroke-width="2"/></svg>';
  }
  function map(r){
   if(maps.has(r.id))return maps.get(r.id);
   const [x,y,w,h]=r.box.split(' ').map(Number),ids=r.places.map(p=>p[0]),size=Math.max(w/30,h/21);
   const land=all.filter(c=>c.polygons.some(poly=>poly[0].some(([a,b])=>a>=x&&a<=x+w&&-b>=y&&-b<=y+h)));
   const marker=(id,i)=>{
    const [a,b]=by(id).label;
    const offset=id==='LSO'?3.2:0;
    return '<g data-place="'+id+'" transform="translate('+a+' '+(-b)+')">'+(offset?'<path class="geoLeader" d="M0 0l3.2 3.2"/>':'')+'<g transform="translate('+offset+' '+offset+')"><circle r="'+size+'" stroke="white" stroke-width=".14" fill="#113b40"/><text y="'+size*.41+'" text-anchor="middle" fill="white" font-size="'+size*1.32+'" font-weight="800">'+('ABCD'[i])+'</text></g></g>';
   };
   const svg='<svg class="geoMap" aria-hidden="true" viewBox="'+r.box+'">'+land.map(c=>'<path '+(ids.includes(c.id)?'data-place="'+c.id+'"':'')+' fill-rule="evenodd" d="'+outline(c)+'"/>').join('')+
    (y<0&&y+h>0?'<path class="geoEq" d="M'+x+' 0h'+w+'"/>':'')+ids.map(marker).join('')+'</svg>';
   maps.set(r.id,svg);return svg;
  }
  const back='<button data-home>← All routes</button>';
  function finish(r){
   show(back+'<section class="geoFinish">'+seal(r)+'<small>REGIONAL STAMP COLLECTED</small><h2 tabindex="-1">'+r.badge+'</h2><p>'+r.name+' complete · '+ready()+' of 5 stamps</p>'+cert(r.id)+'<h3>Try it on paper</h3><p>'+r.field+'</p>'+(ready()===5?'<h3>Africa Atlas Explorer earned</h3>'+cert('atlas'):'<button class="primary" data-home>Choose another route</button>')+'</section>');
  }
  function visit(r,i){
   if(i===4){finish(r);return;}
   const [question,correct,hint,why]=r.stops[i];
   show(back+'<small class="geoStep">'+r.name+' · Stop '+(i+1)+' of 4</small><h2 tabindex="-1">'+question+'</h2><div class="geoWork"><div><div class="geoLegend">'+locator(r)+'<span>↑ North · Blue is water<br>Choose a gold country or its matching button.'+(['east','central'].includes(r.id)?'<br>Dashed line = Equator':'')+'</span></div>'+map(r)+'<details><summary>Text map key</summary>'+r.places.map(([id,note],k)=>'<p>'+('ABCD'[k])+' · '+by(id).name+' — '+note+'</p>').join('')+'</details></div><div><div class="geoChoices">'+r.places.map(([id],k)=>'<button data-place="'+id+'"><b>'+('ABCD'[k])+'</b> '+by(id).name+'</button>').join('')+'</div><div id="geoFeedback" role="status"></div><button id="geoNext" class="primary" hidden>'+(i===3?'See stamp':'Next stop →')+'</button><details><summary>Need a clue?</summary>'+hint+'</details></div></div>');
   let answered=false;
   body.onclick=event=>{
    const choice=event.target.closest('[data-place]');
    if(!choice||answered)return;
    const id=choice.dataset.place,feedback=$('geoFeedback');
    if(!log.answer(r,i,id)){
     feedback.textContent=by(id).name+' — '+r.places.find(p=>p[0]===id)[1]+'. Try again. '+hint;
     feedback.scrollIntoView({block:'nearest'});return;
    }
    answered=true;status();
    body.querySelectorAll('[data-place]').forEach(el=>{
     if(el.dataset.place===correct)el.classList.add('geoRight');
     if(el.tagName==='BUTTON')el.disabled=true;
    });
    feedback.textContent='Correct! '+why+(i===3?' Stamp collected.':'');
    $('geoNext').hidden=false;$('geoNext').onclick=()=>visit(r,i+1);$('geoNext').focus();
    feedback.scrollIntoView({block:'nearest'});
   };
  }
  function clear(){
   $('geoName').value='';paper.replaceChildren();printed.replaceChildren();
  }
  function certificate(id){
   const a=earned().find(x=>x.id===id&&!x.locked);if(!a)return;
   clear();
   paper.innerHTML='<small>WEBGAMEARENA &nbsp; / &nbsp; MAP MASTER AFRICA</small><h2>Certificate of exploration</h2><div>'+a.icons.map(r=>seal(r)).join('')+'</div><p>Presented to</p><strong id="geoRecipient"></strong><h3>'+a.title+'</h3><p>'+a.detail+'.</p><small>Game achievement recorded on this browser · Printed '+new Date().toLocaleDateString('en-ZA',{year:'numeric',month:'long',day:'numeric'})+'</small>';
   paper.lastElementChild.before(root.WgaFounder.element());
   award.showModal();award.scrollTop=0;
  }
  $('geoName').oninput=()=>$('geoRecipient').textContent=$('geoName').value;
  $('geoPrintBtn').onclick=()=>root.print();
  root.addEventListener('beforeprint',()=>{if(award.open)printed.replaceChildren(...Array.from(paper.children,n=>{const copy=n.cloneNode(true);copy.removeAttribute('id');return copy;}));});
  root.addEventListener('afterprint',()=>printed.replaceChildren());
  $('geoAwardClose').onclick=()=>{award.close();clear();};
  award.onclose=()=>{if(!award.open)clear();};
  root.addEventListener('pagehide',()=>{award.close();clear();});
  $('geoClose').onclick=()=>panel.close();
  for(const id of ['geoOpen','geoSummary']){
   $(id).hidden=false;$(id).onclick=()=>{panel.showModal();home();};
  }
  body.addEventListener('click',event=>{
   const btn=event.target.closest('button');if(!btn)return;
   if(btn.hasAttribute('data-home')){body.onclick=null;home();}
   if(btn.dataset.award)certificate(btn.dataset.award);
   if(btn.dataset.route){
    const r=routes.find(item=>item.id===btn.dataset.route);
    visit(r,log.done(r)%4);
   }
  });
  status();
 }};
})(typeof window==='undefined'?globalThis:window);
