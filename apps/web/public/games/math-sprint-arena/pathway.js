// Certificates recognise completed Adventure practice. Derive them from the
// existing save so older players qualify and replay never duplicates rewards.
(function(root){
  'use strict';
  const awards=[
    [1,'Trail Starter','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z'],
    [5,'Pattern Scout','M3 14h5v7H3z M10 9h5v12h-5z M17 3h4v18h-4z'],
    [10,'Puzzle Navigator','M12 1l10 11-10 11L2 12z M12 6l-4 10 5-3 3-5z'],
    [15,'Master Builder','M2 19h20v3H2z M4 9h3v9H4z M10 9h4v9h-4z M17 9h3v9h-3z M1 7l11-6 11 6z'],
    [20,'Maths Champion','M2 5l6 5 4-8 4 8 6-5-3 13H5z M5 20h14v2H5z']
  ];
  const city=[
    ['Build a number','A school library has 3 245 books. What does the 2 represent? What changes if the library gets another 100 books?', 'The 2 means 200. One more hundred makes 3 345. Draw four place-value columns to show which digit changed.'],
    ['Calculate in groups','Six school teams each need 14 orange slices. Can you find the total two ways?', 'Six groups of 10 give 60 and six groups of 4 give 24. That makes 84. Check by doubling the total for three teams.'],
    ['Share a market budget','At a market, four friends share R80 equally. Each buys fruit for R12. How much money do they have left altogether?', 'Each gets R20 and keeps R8. Four lots of R8 make R32. Check by subtracting R48 from R80.'],
    ['Measure and compare','A community garden packs 3 kg of beans into 250 g bags. How many bags can it fill?', '3 kg is 3 000 g. Four bags make 1 kg, so three groups of four fill 12 bags.'],
    ['Read and explain data','Seven learners walk to school, five take a taxi and three cycle. Draw a bar chart. How many more walk than cycle?', 'Start the scale at zero and use equal steps. The bars end at 7, 5 and 3. The difference is 7 minus 3, or 4 learners.']
  ];
  // These short conversations are optional. No learner responses are collected.
  const challenges={
    4:city,
    5:[
      ['Read large numbers','A stadium turnstile shows 246 518 visits. What is the value of the 4?','It represents 40 000. Ask which digit would change after 10 000 more visits.'],
      ['Pack equal groups','A school packs 864 seedlings into trays of 24. How many full trays are there?','36 trays. Check that 30 trays hold 720 and six more hold the remaining 144.'],
      ['Find a share','A reading club has 120 books. Three fifths are storybooks. How many is that?','One fifth is 24 books, so three fifths is 72. Draw five equal groups.'],
      ['Switch units','A relay route is 2 km 350 m. How many metres must the team cover?','2 350 m. Each kilometre adds 1 000 m. Ask how much farther makes 3 km.'],
      ['Read a timetable','A bus leaves at 14:45 and arrives at 16:10. How long is the trip?','85 minutes. Count 15 minutes to 15:00, another hour and then 10 minutes.']
    ],
    6:[
      ['Compare place values','In 305 030 000, how many times larger is the value of the first 3 than the second?','300 000 000 divided by 30 000 gives 10 000. Count the four places between them.'],
      ['Break down a number','Can you write 84 as a product of primes? Draw two different factor trees.','Start with 7 × 12 or 4 × 21. Both finish with 2 × 2 × 3 × 7.'],
      ['Connect three forms','A rain tank is three quarters full. Express that as a decimal and a percentage.','Divide 3 by 4 to get 0.75, or 75 out of 100.'],
      ['Fence a garden','A garden measures 8 m by 5 m. How much fence surrounds it and how much soil surface is inside?','The perimeter is 26 m. The area is 40 m². Ask why the units differ.'],
      ['Compare chances','A bag has three blue and two gold counters. Predict the chance of blue, then draw and replace a counter ten times.','The chance is 3/5 each time. Six blues is a prediction. Small samples can vary.']
    ],
    7:[
      ['Order temperatures','Sutherland records −4 °C, 2 °C and −1 °C. Put the temperatures in order from coldest to warmest.','−4, −1, 2. Mark zero on a number line and place the readings around it.'],
      ['Combine fractions','A walker covers half a route before lunch and a third after lunch. What fraction remains?','Three sixths plus two sixths leaves one sixth. Draw six equal sections.'],
      ['Find a rule','A club charges R10 to join and R4 per visit. Write a rule and find the cost of six visits.','For n visits the cost in rand is 10 + 4n. Six visits cost R34.'],
      ['Describe a circle','A round garden has radius 3 m. Draw its diameter and explain where it must pass.','The diameter spans 6 m through the centre. Compare it with a chord that misses the centre.'],
      ['Compare averages','Four reading times are 8, 10, 10 and 24 minutes. Compare the mean and median.','The mean is 52 ÷ 4 = 13 minutes. The median is 10. Discuss how the long session affects each.']
    ],
    8:[
      ['Reason about signs','A score drops by 6 points each round for four rounds. Write the signed total change.','4 × (−6) = −24. Reverse the change and describe the sign.'],
      ['Calculate a price','A market sells 2.5 kg of oranges at R14.40 per kilogram. What is the cost?','Two kilograms cost R28.80 and half a kilogram costs R7.20. The total is R36.'],
      ['Expand a rule','Three teams each bring x bottles and two spare bottles. Express the total in two ways.','3(x + 2) = 3x + 6. Check with x = 4.'],
      ['Find an angle','A triangular sign has two angles of 48° and 67°. What is the third angle?','180° − 48° − 67° = 65°. Check the sum.'],
      ['Summarise a sample','A team scores 2, 3, 3, 4 and 8 goals across five games. Find the mean and the range.','The total is 20, giving a mean of 4. The range is 8 − 2 = 6.']
    ],
    9:[
      ['Compare powers','Explain why (−3)² and −3² have different values.','Squaring the bracket gives 9. Without brackets, apply the minus after squaring to get −9.'],
      ['Model growth','A nursery starts with 200 seedlings. Its stock grows by 10% each month for two months. How many seedlings are there?','200 × 1.1 × 1.1 = 242. The second increase is 22.'],
      ['Find both solutions','Solve (x − 4)(x + 2) = 0 and verify each answer.','Either factor can be zero. Substitute 4 and −2 separately.'],
      ['Measure a shortcut','A rectangular field measures 30 m by 40 m. How long is its diagonal?','The square of the diagonal is 900 + 1 600 = 2 500. The length is 50 m.'],
      ['Count outcomes','Two fair coins are tossed independently. What is the chance of exactly one head?','List HH, HT, TH and TT. Two of four equally likely outcomes qualify.']
    ],
    10:[
      ['Reason about accuracy','A trail is reported as 4.6 km to the nearest tenth. What lengths could round to this reading using half-up rounding?','From 4.55 km inclusive to 4.65 km exclusive. Test both endpoints.'],
      ['Solve a quadratic','A garden has area 48 m² and is 2 m longer than it is wide. Find the dimensions.','Factor x² + 2x − 48 as (x + 8)(x − 6). Only the positive width fits, giving 6 m by 8 m.'],
      ['Interpret a turning point','Find the minimum and range of y = (x − 3)² + 2 for real x.','The square is smallest at x = 3. The minimum is 2 and the range is y ≥ 2.'],
      ['Estimate a height','On level ground a mast casts a 12 m shadow when the sun is 30° above the horizon. Estimate its height.','Use tan 30° = height ÷ 12. The height is about 6.93 m. Check that the calculator uses degrees.'],
      ['Reason about overlap','Of 30 learners, 18 play football, 14 play netball and 7 play both. How many play neither?','The union has 18 + 14 − 7 = 25 learners. Five play neither. Draw the overlapping sets.']
    ]
  };
  function pathway(L,profile,grade){
    const missions=L.pathMissions(grade);
    const first=missions.findIndex(m=>{
      const r=profile.results[m.id];
      return !r||!Number.isInteger(r.independent)||r.independent<0||r.independent>5||r.assisted!==5-r.independent;
    });
    const done=first<0?missions.length:first;
    const stages=awards.map(([end,title,icon],i)=>{
      const begin=i?awards[i-1][0]:0, group=missions.slice(begin,end);
      const [topic,question,answer]=challenges[grade][i];
      return {end,begin,title,icon,topic,question,answer,earned:done>=end,
        skills:group.map(m=>m.skill),last:group.at(-1).title};
    });
    return {grade,world:L.pathFor(grade).title,done,stages,next:stages.find(s=>!s.earned),mission:missions[done]};
  }
  if(typeof module==='object'&&module.exports){module.exports={pathway};return;}
  const $=id=>document.getElementById(id);
  function el(tag,text,cls){
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  }
  function button(text,fn){
    const b=el('button',text);b.type='button';b.onclick=fn;return b;
  }
  function seal(stage){
    const span=el('span',undefined,'seal'+(stage.earned?' earned':''));
    span.setAttribute('aria-hidden','true');
    // The only interpolated SVG data is the fixed award artwork above.
    span.innerHTML='<svg viewBox="0 0 64 74" width="64" height="74"><path fill="#187573" d="M16 43h32l7 30-15-7-8 6-8-6-15 7z"/><circle cx="32" cy="30" r="28" fill="#ffe39a" stroke="#ad7118" stroke-width="2"/><circle cx="32" cy="30" r="23" fill="#113951" stroke="#755019"/><path fill="#ffe39a" fill-rule="evenodd" transform="translate(16 14) scale(1.33)" d="'+stage.icon+'"/></svg>';
    return span;
  }
  const map=$('pathMap'),paper=$('awardDialog'),name=$('awardName');
  let active=null,play;
  function renderHome(L,profile,onPlay){
    active=pathway(L,profile,profile.activeGrade);play=onPlay;
    const {done,stages,next}=active;
    $('pathStatus').textContent=next?next.title+' in '+(next.end-done)+' more mission'+(next.end-done===1?'':'s'):'All five badges earned';
    $('pathCount').textContent=stages.filter(s=>s.earned).length+' / 5';
    $('pathMeter').value=done;
    $('pathIcons').replaceChildren(...stages.map(seal));
    $('pathOpen').disabled=false;
    $('pathOpen').onclick=()=>openMap();
  }
  function openMap(){
    const {grade,world,done,stages,mission}=active;
    $('mapHeading').textContent=world+' · Grade '+grade;
    $('mapIntro').textContent=done+' of 20 Adventure missions complete. Finish all five activities in a mission. Hints and retries count. Learn, Review and Sprint are separate practice.';
    $('pathPlay').textContent=mission?(done?'Continue Adventure':'Start or resume Adventure'):'Revisit the mission list';
    if(mission)$('mapIntro').textContent+=' Your next unfinished mission is '+mission.title+'.';
    $('pathPlay').onclick=()=>{map.close();play(Boolean(mission));};
    $('pathSteps').replaceChildren(...stages.map(stage=>{
      const current=stage===active.next;
      const card=el('li',undefined,current?'step current':'step');
      if(current)card.setAttribute('aria-current','step');
      const body=el('div');
      body.append(el('small',stage.earned?'Earned':current?'Next badge':'Ahead'),
        el('h3',stage.title),el('strong',stage.topic),
        el('p',(stage.end===1?'Mission 1':'Missions '+(stage.begin+1)+'–'+stage.end)+' · Finish '+stage.last+'.'),
        el('p',stage.skills.join(' · '),'skillList'));
      if(stage.earned)body.append(button('Certificate · '+stage.title,()=>certificate(stage)));
      const task=el('details'),note=el('details');
      task.append(el('summary','Try together at home or in class'),el('p',stage.question));
      note.append(el('summary','Parent or teacher check'),el('p',stage.answer));
      task.append(note);body.append(task);card.append(seal(stage),body);return card;
    }));
    map.showModal();map.scrollTop=0;
  }
  function summary(L,profile,session){
    const box=$('pathReward');box.replaceChildren();box.hidden=session.mode!=='adventure';
    if(box.hidden)return;
    active=pathway(L,profile,profile.activeGrade);
    const {stages,next,done}=active;
    const number=session.mission-L.pathFor(active.grade).start+1;
    const earned=stages.find(s=>s.earned&&s.end===number);
    if(earned){
      box.append(seal(earned),el('strong',earned.title+' badge earned'),
        button('View printable certificate',()=>certificate(earned)));
    }
    box.append(el('p',next?'Next badge · '+next.title+' at mission '+next.end+' ('+done+' complete).':'All five Adventure badges earned. Find your certificates on the pathway.'));
  }
  function certificate(stage){
    if(!active.stages.includes(stage)||!stage.earned)return;
    name.value='';
    const sheet=$('awardSheet');
    sheet.replaceChildren(el('p','WebGameArena   /   Math Sprint Arena','issuer'),seal(stage),
      el('h2','Certificate of achievement'),el('p',stage.title,'awardTitle'),
      el('p','Presented to'),el('div','','recipient'),el('strong',active.world+' · Grade '+active.grade+' Adventure'),
      el('p','Completed '+stage.end+' of 20 missions ('+stage.end*5+' activities) through '+stage.last+'.'),
      el('p','Skills in this milestone','issuer'),el('p',stage.skills.join(' · ')),
      el('p','Printed '+new Date().toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})),
      el('p','Parent or teacher signature (optional)','signature'),
      el('small','A record of game practice on this device. Hints and retries are allowed. This is not a school qualification.'));
    updateName();paper.showModal();paper.scrollTop=0;
  }
  function updateName(){
    $('awardSheet').querySelector('.recipient').textContent=name.value.trim();
  }
  function clearPaper(){
    name.value='';$('awardSheet').replaceChildren();$('awardPrint').replaceChildren();
  }
  name.oninput=updateName;
  $('closeMap').onclick=()=>map.close();
  $('closeAward').onclick=()=>{clearPaper();paper.close();};
  paper.addEventListener('cancel',clearPaper);
  // A queued close from the previous preview must not clear a newly opened one.
  paper.addEventListener('close',()=>{if(!paper.open)clearPaper();});
  window.addEventListener('pagehide',()=>{if(paper.open)paper.close();clearPaper();});
  // Print a normal-flow copy outside the scrolling modal for mobile print engines.
  window.addEventListener('beforeprint',()=>{
    if(paper.open)$('awardPrint').replaceChildren(...Array.from($('awardSheet').children,n=>n.cloneNode(true)));
  });
  window.addEventListener('afterprint',()=>$('awardPrint').replaceChildren());
  $('printAward').onclick=()=>window.print();
  root.MathPath={renderHome,summary};
})(globalThis);
