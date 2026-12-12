(function(){
  'use strict';
  const L=window.MathLearning,$=id=>document.getElementById(id);
  let profile=L.normalize(null),storageAvailable=true,mode='adventure',session=null,pausedByVisibility=false;
  try{profile=L.normalize(JSON.parse(localStorage.getItem(L.KEY)||'null'));}catch{storageAvailable=false;}
  const R=window.MathReturns,slot=window.ArcadeSaveSlot(L.KEY);
  function nextActivity(){
    let sprint=null;
    try{sprint=R.read(localStorage,R.sprintKey)}catch{}
    return R.pick(L,profile,sprint);
  }
  function resumeActivity(){
    const item=nextActivity();
    if(!item)return;
    if(item.mode==='sprint')return $('sprintStart').click();
    profile.activeGrade=item.grade;
    $('gradeSelect').value=String(item.grade);
    start(item.mode,item.mission);
  }
  const sessions=()=>L.sessionsFor(profile,profile.activeGrade);
  const path=()=>L.pathFor(profile.activeGrade);
  const audio=window.MathSound=window.MathArenaAudio.create(window,profile.settings);
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  function status(){ $('saveStatus').textContent=slot.conflict?'A newer save exists in another tab. Reopen this game to continue it.':storageAvailable?'Progress saves on this browser':'Saving unavailable · keep this tab open'; }
  function save(played=true){
    if(played&&session && document.body.dataset.view==='learn')session.updatedAt=Date.now();
    storageAvailable=slot.write(JSON.stringify(profile));status();
  }
  function view(name){document.body.dataset.view=name;for(const [id,v]of [['learningHome','home'],['learningPlay','learn'],['learningSummary','summary']])$(id).hidden=name!==v;$('arenaMenu').open=false;}
  function home(){window.MathSprintLegacy?.leave();audio.pause();view('home');renderHome();$('learningHome').scrollTop=0;}
  function renderHome(){
    const item=nextActivity(),button=$('resumeLearning');
    button.hidden=!item;
    button.textContent=item?'Continue '+item.title+' / '+item.detail:'';
    button.onclick=resumeActivity;
    const route=path(),done=L.pathMissions(route.grade).filter(m=>profile.results[m.id]).length,practice=$('practiceBrowse').checked;
    $('gradeSelect').value=String(route.grade);$('pathEyebrow').textContent=`Grade ${route.grade} · ${route.title}`;$('pathTitle').textContent=route.grade===4?'Restore Number City':route.grade===5?'Explore Discovery District':route.grade===6?'Launch Innovation Harbour':route.grade===7?'Open Research Ridge':route.grade===8?'Power Skyline Lab':route.grade===10?'Open Infinity Summit with Pi-Bot. Explore functions, solve equations, survey with trigonometry and prepare the learning festival.':route.grade===9?'Connect Horizon Station':'Open Infinity Summit';
    $('pathIntroduction').textContent=route.grade===4?'Join Pi-Bot to restore Number City. Build numbers, power engines and repair bridges through maths.':route.grade===5?'Join Pi-Bot in Discovery District. Connect signal towers, plan deliveries and build the discovery festival with maths.':route.grade===10?'Open Infinity Summit with Pi-Bot. Explore functions, solve equations, survey with trigonometry and prepare the learning festival.':route.grade===9?'Connect Horizon Station with Pi-Bot. Factorise airlock codes, calibrate gradients, scale structures and test compound chance.':route.grade===8?'Connect Skyline Lab with Pi-Bot. Decode algebraic signals, guide coordinate couriers and build the laboratory through maths.':route.grade===7?'Climb Research Ridge with Pi-Bot. Decode signed signals, balance equations and use data to open the observatory.':'Build a research harbour with Pi-Bot. Plan cargo, investigate fractions and decimals, transform designs and explain what the data shows.';
    $('curriculumScope').textContent=`This path practises selected Grade ${route.grade} CAPS skills: ${route.grade===4?'place value, whole-number calculations, patterns, money, common fractions, shapes, symmetry, length, area, mass, capacity, time, tallies and graphs':route.grade===5?'six-digit place value, rounding, five-digit calculations, multiplication and division, factors, patterns, common fractions, money and rates, angles, solid objects, symmetry, measurement, area, cubic units, time and scaled pictographs':route.grade===10?'real numbers and accuracy, rational exponents, cubic products and factorisation, algebraic fractions, quadratic and simultaneous equations, linear inequalities, sequences, analytical geometry, straight lines, parabolas, hyperbolas, exponential and trigonometric functions, special-angle and right-triangle ratios, simple and compound growth, midpoint geometry, cones, spheres, pyramids, quartiles, grouped data and Venn probability':route.grade===9?'real numbers, negative exponents, scientific notation, direct and inverse proportion, compound growth, geometric patterns, binomial products, factorisation, algebraic fractions, linear and zero-product equations, gradients and intercepts, similarity, polygons, Pythagoras, transformations, cylinder measurement, outliers, scatter plots, sampling and compound probability':route.grade===8?'integer products and quotients, HCF and LCM, ratio changes, exponent laws, scientific notation, rational powers and roots, decimal calculations, finance, geometric patterns, functions, algebraic expressions and equations, Cartesian coordinates, transformations, graphs, angle relationships, Pythagoras, circles, composite area, triangular prisms, data and probability':route.grade===7?'integers, exponents and roots, HCF and LCM, fraction operations, three-place decimals, percentages, simple interest, ratio and rate, geometric patterns, functions, variables, substitution, equations, global graphs, lines, angles, circle parts, enlargement, triangle area, surface area, volume, mean, median, range and sampling':'nine-digit place value, larger calculations, primes, ratio and rate, mixed fractions, decimals, percentages, rules, angles, transformations, nets, area, volume, units, time, data and chance'}. The twenty missions contain 100 Adventure activities and 100 alternate practice activities. Each set has five tasks with hints and worked explanations. It is a practice resource, rather than a complete Grade ${route.grade} course or a formal assessment.`;
    $('chapterProgress').textContent=`${done} / ${route.count}`;
    const checkpoint=sessions().adventure;
    window.MathPath.renderHome(L,profile,more=>{
      if(more)start('adventure');
      else $('missionList').querySelector('button')?.focus();
    });
    $('adventureStart').textContent=checkpoint&&checkpoint.index<5?'Continue Adventure':done===route.count?'Replay Adventure':'Start Adventure';
    $('reviewStart').textContent=sessions().revision&&sessions().revision.index<5?'Continue Review':'Review with Pi-Bot';
    const supported=L.reviewPlan(profile,profile.activeGrade).filter(r=>profile.review[L.taskAt(r).id]?.lastSupported).map(r=>L.missions[r.mission].skill);
    $('reviewFocus').textContent=supported.length?`Review focus: ${[...new Set(supported)].slice(0,3).join(', ')}.`:'Review mixes skills you have practised, with extra help whenever you need it.';
    $('missionList').replaceChildren();
    for(const m of L.pathMissions(route.grade)){
      const i=L.missions.indexOf(m);
      const b=el('button',undefined,'mission-choice');b.type='button';b.dataset.mission=i;b.disabled=!practice&&i>L.unlocked(profile,profile.activeGrade);
      const n=el('span',String(m.number).padStart(2,'0'),'mission-number'),label=el('span',undefined,'mission-label');label.append(el('strong',m.title),el('small',m.skill));
      const r=profile.results[m.id];b.append(n,label,el('span',r?`${L.stars(r)} ★`:b.disabled?'Locked':practice?'Practise':'Play','mission-result'));
      b.addEventListener('click',()=>start(practice?'learn':'adventure',i));$('missionList').append(b);
    }
  }
  function start(nextMode,index,force=false,bankOverride){
    window.MathSprintLegacy?.leave();mode=nextMode;profile.activeMode=mode;
    const old=sessions()[mode];
    if(mode==='revision')session=!force&&old&&old.index<5?old:L.freshReview(profile,profile.activeGrade);
    else{
      if(index===undefined)index=old&&old.index<5?old.mission:mode==='adventure'?L.unlocked(profile,profile.activeGrade):path().start;
      if(L.missions[index]?.grade!==profile.activeGrade||mode==='adventure'&&index>L.unlocked(profile,profile.activeGrade))return;
      if(!force&&old&&old.mission===index&&old.index<5)session=old;
      else{const id=L.missions[index].id,visits=profile.practiceVisits[id]||0,bank=mode==='learn'?(bankOverride===undefined?visits%2:bankOverride):0;session=L.fresh(mode,index,bank);if(mode==='learn')profile.practiceVisits[id]=Math.min(10000,visits+1);}
    }
    sessions()[mode]=session;view('learn');playMusic();save(false);renderTask();
  }
  function playMusic(){const index=L.music(session);audio.start(index);$('songTitle').textContent=`Music: ${audio.themes[index].title}`;}
  function feedback(){
    const t=L.current(session),p=session.steps[session.index];if(!t)return;
    $('learningHint').disabled=p.done||p.hints===3;
    $('learningHint').textContent=p.hints===3?'Worked example shown':p.hints?`Next hint (${p.hints}/3)`:'Show a hint';
    $('learningCheck').hidden=p.done;$('learningNext').hidden=!p.done;
    $('learningNext').textContent=session.index===4?mode==='revision'?'Finish review':'Finish mission':'Next activity';
    let message=window.MathLearningTools.essential(t)?'Read the display, then check your answer.':'Take your time. Build or enter your answer, then check it.';
    if(session.feedback==='hint')message=`Hint ${p.hints}/3: ${t.hints[p.hints-1]}`;
    if(session.feedback==='wrong')message=`Not quite yet. ${t.hints[Math.min(p.hints,1)]} Try again when you are ready.`;
    if(p.done)message=`${p.mistakes===0&&p.hints===0?'Solved independently!':'Solved with support. Good persistence!'} ${t.explanation}`;
    if(t.kind==='line'){
      const landing=$('visualContent').querySelector('[data-line-landing]');
      if(landing){
        landing.textContent=p.done?t.answer:'?';
        if(p.done)landing.ownerSVGElement.setAttribute('aria-label',t.prompt+' '+t.explanation);
      }
    }
    $('feedbackText').textContent=message;
    $('learningFeedback').dataset.result=p.done?'correct':session.feedback;
    $('coachSprite').src=`./assets/sprites/bot/bot-${p.done?'celebrate':session.feedback==='wrong'?'point':session.feedback==='hint'?'teach':'idle'}.png`;
    $('coachText').textContent=p.done?'Another part of the city is restored!':session.feedback==='wrong'?'Try a different strategy.':'Think, explore, then check.';
    $('problemGrid').classList.toggle('solved',p.done);
    $('responsePanel').querySelectorAll('button').forEach(b=>{b.disabled=p.done;});
  }
  function updateDraft(value){if(!session||session.index>=5||session.steps[session.index].done)return;session.draft=String(value).slice(0,24);const out=$('entryValue');if(out)out.textContent=session.draft||'…';save();}
  function numberKey(key){
    if(!session||document.body.dataset.view!=='learn'||session.index>=5)return;
    const t=L.current(session);if(['place','fraction','choice','mirror','tile','tally','coordinate','cartesian'].includes(t.kind)||session.steps[session.index].done)return;
    let value=session.draft;
    if(key==='-'&&t.signedEntry)value=value.startsWith('-')?value.slice(1):'-'+value;else if(key==='delete')value=value.slice(0,-1);else if(/^\d$/.test(key)&&value.length<12)value+=key;else if(key==='/'&&t.fractionEntry&&!value.includes('/')&&!value.includes('.')&&value)value+='/';else if(key==='.'&&!t.signedEntry&&!value.includes('.')&&!value.includes('/'))value=(value||'0')+'.';else return;
    updateDraft(value);audio.effect('tap');
  }
  function renderEntry(t){
    const panel=$('responsePanel');panel.className='response-panel';
    const label=el('span',t.kind==='money'?'Your answer in rands':t.fractionEntry?'Your fraction · use / between numbers':t.signedEntry?'Your integer · use − to change sign':'Your answer','entry-label');
    const out=el('output',session.draft||'…','entry-value');out.id='entryValue';out.setAttribute('aria-label','Your answer');
    const pad=el('div',undefined,'number-pad');
    for(const key of ['1','2','3','delete','4','5','6',t.fractionEntry?'/':t.signedEntry?'-':'.','7','8','9','0']){const b=el('button',key==='delete'?'⌫':key==='-'?'−':key);b.type='button';b.dataset.key=key;b.setAttribute('aria-label',key==='delete'?'Delete last digit':key==='.'?'Decimal point':key==='/'?'Fraction bar':key==='-'?'Change sign':key);b.addEventListener('click',()=>numberKey(key));pad.append(b);}
    panel.append(label,out,pad);
  }
  function renderPlace(){
    const panel=$('responsePanel');panel.className='response-panel place-panel';
    const digits=String(Math.max(0,Math.min(9999,Number(session.draft)||0))).padStart(4,'0').split('').map(Number);
    const grid=el('div',undefined,'place-grid'),out=el('output',String(Number(digits.join(''))),'entry-value');out.id='entryValue';out.setAttribute('aria-label','Number built');
    ['Thousands','Hundreds','Tens','Ones'].forEach((name,i)=>{
      const col=el('div',undefined,'place-column'),value=el('strong',String(digits[i]));value.id=`placeDigit${i}`;
      const plus=el('button','+'),minus=el('button','−');plus.setAttribute('aria-label',`Increase ${name.toLowerCase()} digit`);minus.setAttribute('aria-label',`Decrease ${name.toLowerCase()} digit`);
      for(const [b,delta]of [[plus,1],[minus,-1]])b.addEventListener('click',()=>{digits[i]=(digits[i]+delta+10)%10;value.textContent=digits[i];updateDraft(Number(digits.join('')));audio.effect('move');});
      col.append(el('small',name),plus,value,minus);grid.append(col);
    });
    panel.append(el('span','Build the four place-value columns','entry-label'),grid,out);
  }
  function renderFraction(t){
    const panel=$('responsePanel');panel.className='response-panel fraction-panel';
    const count=session.draft.includes('/')?Math.max(0,Math.min(t.parts,Number(session.draft.split('/')[0])||0)):0;
    const selected=new Set(Array.from({length:count},(_,i)=>i));const bridge=el('div',undefined,'fraction-parts');bridge.style.setProperty('--parts',String(t.parts));
    const out=el('output',`${selected.size}/${t.parts}`,'entry-value');out.id='entryValue';out.setAttribute('aria-label','Fraction selected');
    for(let i=0;i<t.parts;i++){const b=el('button',String(i+1));b.type='button';b.setAttribute('aria-label',`Bridge part ${i+1}`);b.setAttribute('aria-pressed',String(selected.has(i)));b.addEventListener('click',()=>{selected.has(i)?selected.delete(i):selected.add(i);b.setAttribute('aria-pressed',String(selected.has(i)));updateDraft(`${selected.size}/${t.parts}`);audio.effect('move');});bridge.append(b);}
    panel.append(el('p',`Each button is one of ${t.parts} equal parts. Tap ${t.take} parts.`),bridge,out);
  }
  function drawNumberLine(t,host){
    const distance=Math.abs(t.b),direction=Math.sign(t.b);
    const unit=[1,2,5,10,20,25,50,100,200,250,500,1000].find(n=>distance%n===0 && distance/n>=2 && distance/n<=7) || distance;
    const count=distance ? distance/unit : 0, start=direction<0?380:60, end=direction<0?60:380;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 440 120');
    svg.setAttribute('role','img');
    const way=direction<0?'backward':'forward';
    svg.setAttribute('aria-label',`Start at ${t.a}. Move ${count} ${count===1?'jump':'jumps'} of ${unit} ${way}.`);
    const step=(end-start)/(count||1),arcs=[];
    for(let i=0;i<count;i++){
      const x=start+i*step,next=x+step,mid=x+step/2;
      const angle=Math.atan2(34,step/2)*180/Math.PI;
      arcs.push(`<path d="M${x} 75 Q${mid} 41 ${next} 75" fill="none" stroke="#ffe38a" stroke-width="3"/><path d="M-8 -5L0 0L-8 5" transform="translate(${next} 75) rotate(${angle})" fill="none" stroke="#ffe38a" stroke-width="3"/><path d="M${next} 82v10" stroke="#9adfe9" stroke-width="2"/>`);
    }
    svg.innerHTML=`<path d="M30 85H410" stroke="#81e9ff" stroke-width="3"/>${arcs.join('')}<circle cx="${start}" cy="85" r="5" fill="#a3fff0"/><g fill="white" font-size="20" text-anchor="middle"><text x="${start}" y="115">${t.a}</text><text x="${end}" y="115" data-line-landing>?</text><text x="220" y="30" fill="#ffe38a">${count} ${count===1?'jump':'jumps'} of ${unit}</text></g>`;
    host.append(svg);
  }
  function drawVisual(t){
    const v=$('visualContent');v.replaceChildren();
    if(window.MathLearningTools.draw(t,v))return;
    if(t.kind==='place'){
      const value=t.value;const bands=el('div',undefined,'value-bands');
      for(const [name,n,unit]of [['Thousands',Math.floor(value/1000),1000],['Hundreds',Math.floor(value/100)%10,100],['Tens',Math.floor(value/10)%10,10],['Ones',value%10,1]]){const row=el('div');row.append(el('span',name),el('b',`${n} × ${unit}`));bands.append(row);}v.append(bands);
    } else if(t.kind==='line'){
      drawNumberLine(t,v);
    } else if(t.kind==='array'){
      const a=el('div',undefined,'array-diagram');a.style.setProperty('--columns',Math.min(t.each,12));a.setAttribute('aria-label',`${t.groups} equal groups of ${t.each}`);
      if(t.each<=12)for(let i=0;i<t.groups*t.each;i++)a.append(el('i'));else for(let i=0;i<t.groups;i++)a.append(el('span',`${t.each} cells`));v.append(a,el('p',`${t.groups} equal groups × ${t.each} in each group`));
    } else if(t.kind==='share'){
      const groups=el('div',undefined,'generator-groups');for(let i=0;i<t.groups;i++)groups.append(el('span','?'));v.append(el('b',`${t.total} energy cells`),groups,el('p',`${t.groups} generators · equal shares`));
    } else if(t.kind==='pattern'){
      const track=el('div',undefined,'pattern-diagram');for(const n of [...t.values,'?'])track.append(el('span',String(n)));v.append(track);
    } else if(t.kind==='perimeter'){
      const rectangle=el('div',undefined,'rectangle-diagram');rectangle.append(el('span',`${t.length} m`),el('b',`${t.width} m`));v.append(rectangle,el('p','Find the distance around all four sides.'));
    } else if(t.kind==='fraction'){
      const f=el('div',undefined,'fraction-target');f.append(el('span',String(t.take)),el('span',String(t.parts)));v.append(f,el('p','Equal parts make one whole.'));
    } else if(t.kind==='money'){
      v.append(el('div','R','money-symbol'),el('p','100 cents = R1.00'));
    } else {
      const calculation=el('div',undefined,'column-calculation');calculation.append(el('span',String(t.a)),el('span',`${t.op} ${t.b}`),el('strong','?'));v.append(calculation);
    }
  }
  function renderNumberTrack(){
    const completed = session.steps.filter(step => step.done).length;
    const track = $('numberTrack');
    const finished = completed === session.steps.length;
    $('taskProgress').value = completed;
    track.style.setProperty('--step', completed);
    track.dataset.complete = String(finished);
    Array.from(track.querySelectorAll('.track-tiles i')).forEach((tile, index) => {
      tile.classList.toggle('lit', index <= completed);
    });
    const pose = finished ? 'celebrate' : completed % 2 ? 'run-2' : 'run-1';
    track.querySelector('.track-runner').setAttribute('src', './assets/sprites/player/player-' + pose + '.png');
  }
  function renderTask(){
    if(session.index>=5){summary();return;}
    const m=L.origin(session),t=L.current(session);
    document.body.style.setProperty('--learning-backdrop',`url("./assets/backgrounds/bg-${m.background}.png")`);
    $('learningMode').textContent=`${mode==='revision'?'Review':mode==='learn'?'Learn':'Adventure'} · Untimed${mode==='learn'&&session.bank===1?' · Fresh set':''}`;$('learningTitle').textContent=m.title;$('taskCount').textContent=`${session.index+1} / 5`;renderNumberTrack();
    $('menuMissionStory').textContent=`${m.story} ${m.lesson}`;
    $('learningSkill').textContent=`Grade ${m.grade} · ${m.skill}`;$('learningPrompt').textContent=t.prompt;$('learningLesson').textContent=session.index===0?m.story:m.lesson;
    $('responsePanel').replaceChildren();drawVisual(t);
    const essential=window.MathLearningTools.essential(t);$('problemGrid').dataset.essential=String(essential);$('problemGrid').dataset.kind=t.kind;$('visualPanel').dataset.essential=String(essential);
    $('visualPanel').setAttribute('role',essential?'button':'group');$('visualPanel').tabIndex=essential?0:-1;$('visualPanel').setAttribute('aria-label',essential?'Enlarge the diagram for this activity':'Activity model');
    if(window.MathLearningTools.renderResponse(t,session,{panel:$('responsePanel'),onChange:updateDraft,effect:kind=>audio.effect(kind)})){}
    else if(t.kind==='place')renderPlace();else if(t.kind==='fraction')renderFraction(t);else renderEntry(t);
    feedback();$('learningPrompt').focus({preventScroll:true});
  }
  function summary(){
    view('summary');
    window.MathPath.summary(L,profile,session);
    $('learningSummary').scrollTop=0;
    const independent=session.steps.filter(p=>p.mistakes===0&&p.hints===0).length;
    const last=session.mission===path().start+path().count-1,review=mode==='revision',practice=mode==='learn';
    const title=L.missions[session.mission].title;
    $('summaryMode').textContent=review?'Review · Session complete':practice?'Learn · Practice complete':'Adventure · Mission complete';
    if(review){
      $('summaryTitle').textContent='Good work, maths explorer!';
      $('summaryMessage').textContent='Pi-Bot has recorded your practice. Revisit a strategy, try a fresh set, or return to your Adventure checkpoint.';
    }else if(practice){
      $('summaryTitle').textContent=`${title}: practice complete`;
      $('summaryMessage').textContent='Try a fresh set to practise with different questions, review familiar skills, or return to your saved Adventure.';
    }else{
      $('summaryTitle').textContent=last?profile.activeGrade===10?'Infinity Summit ready!':profile.activeGrade===9?'Horizon Station ready!':profile.activeGrade===8?'Skyline Lab connected!':profile.activeGrade===7?'Research Ridge observatory open!':profile.activeGrade===6?'Innovation Harbour launched!':profile.activeGrade===5?'Discovery Festival ready!':'Number City exhibition ready!':`${title} restored!`;
      $('summaryMessage').textContent=last?`The ${profile.activeGrade===10?'Infinity Summit festival':profile.activeGrade===9?'Horizon Station launch':profile.activeGrade===8?'Skyline Lab opening':profile.activeGrade===7?'observatory opening':profile.activeGrade===6?'harbour launch':profile.activeGrade===5?'discovery festival':'city exhibition'} celebrates everything you have practised. Revisit a topic, try Review, or play the timed Sprint when you feel ready.`:session.mission===9?'The first Number Gates are restored! The next district has shapes, measurements, timetables and surveys to explore.':'Your maths has brought another part of the city to life. Try a fresh practice set or continue your journey.';
    }
    $('summaryResult').textContent=`${independent} independent · ${5-independent} with support · 5 activities completed`;
    $('nextMission').hidden=!review&&last;
    $('nextMission').textContent=review?'Another review':practice?'Next practice topic':'Next mission';
    $('retryMission').textContent='Try a fresh practice set';
    $('summaryTitle').tabIndex=-1;$('summaryTitle').focus({preventScroll:true});
  }
  $('learningCheck').addEventListener('click',()=>{if(!session||session.index>=5)return;const t=L.current(session),value=session.draft||(['place','fraction','mirror','tile','tally'].includes(t.kind)?t.kind==='fraction'?`0/${t.parts}`:'0':'');const r=L.submit(session,value);if(r.ignored)return;if(r.empty){$('feedbackText').textContent=t.kind==='cartesian'?'Choose a labelled point, then check it.':t.kind==='coordinate'?'Choose a grid cell, then check it.':t.kind==='choice'?'Choose an answer, then check it.':'Enter a number using the keypad or your keyboard, then check it.';return;}audio.effect(r.ok?'correct':'wrong');save();feedback();if(r.ok){globalThis.WgaPassport?.award("math-sprint-arena"); renderNumberTrack();$('learningNext').focus({preventScroll:true});}});
  $('learningHint').addEventListener('click',()=>{if(L.hint(session)){audio.effect('hint');save();feedback();}});
  $('learningNext').addEventListener('click',()=>{if(L.advance(profile,session)){save();if(session.index===5){audio.effect('complete');summary();}else renderTask();}});
  $('adventureStart').addEventListener('click',()=>start('adventure'));$('learnStart').addEventListener('click',()=>start('learn'));$('reviewStart').addEventListener('click',()=>start('revision'));
  $('gradeSelect').addEventListener('change',()=>{profile.activeGrade=Number($('gradeSelect').value);$('practiceBrowse').checked=false;session=null;save();renderHome();});
  $('practiceBrowse').addEventListener('change',renderHome);
  $('nextMission').addEventListener('click',()=>mode==='revision'?start('revision',undefined,true):start(mode,session.mission+1,true));$('retryMission').addEventListener('click',()=>start('learn',L.reference(session).mission,true,(L.reference(session).bank||0)===0?1:0));
  for(const id of ['arenaHome','returnHome','summaryHome'])$(id).addEventListener('click',home);
  $('sprintStart').addEventListener('click',()=>{audio.pause();view('sprint');window.MathSprintLegacy?.enter();});
  for(const [id,kind]of [['musicVolume','music'],['effectsVolume','sfx']]){$(id).value=profile.settings[kind]*100;$(id).addEventListener('input',()=>{profile.settings[kind]=Number($(id).value)/100;audio.volume(kind,profile.settings[kind]);save();});}
  document.addEventListener('keydown',e=>{
    if($('diagramDialog').open)return;
    if(document.body.dataset.view!=='learn'||e.altKey||e.ctrlKey||e.metaKey||$('arenaMenu').open||e.target?.tagName==='INPUT')return;
    if(/^\d$/.test(e.key)||['Backspace','Delete','.',',','/','-','−'].includes(e.key)){playMusic();e.preventDefault();numberKey(['Backspace','Delete'].includes(e.key)?'delete':e.key===','?'.':e.key==='−'?'-':e.key);}
    if(e.key==='Enter'&&e.target?.tagName!=='BUTTON'){e.preventDefault();if(!$('learningNext').hidden)$('learningNext').click();else $('learningCheck').click();}
  });
  $('arenaMenu').addEventListener('toggle',()=>{if($('arenaMenu').open)window.MathSprintLegacy?.pauseForVisibility();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pausedByVisibility=true;audio.pause();window.MathSprintLegacy?.pauseForVisibility();}else if(pausedByVisibility){pausedByVisibility=false;/* Audio resumes only after the next user interaction. */}});
  document.addEventListener('pointerdown',()=>{if(document.body.dataset.view==='learn'&&session)playMusic();},{passive:true});
  function enlargeDiagram(){
    if(document.body.dataset.view!=='learn'||!session||session.index>=5||!window.MathLearningTools.essential(L.current(session)))return;
    const copy=$('visualContent').cloneNode(true);copy.removeAttribute('id');$('diagramContent').replaceChildren(copy);$('diagramTitle').textContent=L.current(session).prompt;
    if(typeof $('diagramDialog').showModal==='function')$('diagramDialog').showModal();else $('diagramDialog').setAttribute('open','');
  }
  $('visualPanel').addEventListener('click',enlargeDiagram);
  $('visualPanel').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&$('visualPanel').dataset.essential==='true'){e.preventDefault();e.stopPropagation();enlargeDiagram();}});
  $('closeDiagram').addEventListener('click',()=>{if(typeof $('diagramDialog').close==='function')$('diagramDialog').close();else $('diagramDialog').removeAttribute('open');$('visualPanel').focus({preventScroll:true});});
  const sizePrompt=()=>{$('learningPlay').style.setProperty('--prompt-height',`${document.querySelector('.learning-question').getBoundingClientRect().height}px`);};
  if(window.ResizeObserver)new ResizeObserver(sizePrompt).observe(document.querySelector('.learning-question'));window.addEventListener('resize',sizePrompt);
  window.addEventListener('pagehide',()=>audio.pause());
  // Reuse the platform's single fullscreen button in the shared, always-reachable menu.
  const moveFullscreen=()=>{const button=document.querySelector('.wga-tab-fullscreen');if(!button)return false;const status=document.querySelector('.wga-tab-status');$('arenaMenuBody').append(button);if(status)$('arenaMenuBody').append(status);return true;};
  if(!moveFullscreen()){const observer=new MutationObserver(()=>{if(moveFullscreen())observer.disconnect();});observer.observe(document.body,{subtree:true,childList:true});}
  window.MathArenaApp={home,start,get profile(){return JSON.parse(JSON.stringify(profile));}};
  status();renderHome();
  for(const id of ['adventureStart','learnStart','reviewStart','sprintStart','gradeSelect']) $(id).disabled=false;
  if(new URLSearchParams(location.search).get('resume')==='1')resumeActivity();
})();
