'use strict';
(() => {
  const paths = { 4: window.BIOQUEST_MISSIONS, 5: window.BIOQUEST_GRADE5, 6: window.BIOQUEST_GRADE6, 7: window.BIOQUEST_GRADE7, 8: window.BIOQUEST_GRADE8, 9: window.BIOQUEST_GRADE9, 10: window.BIOQUEST_GRADE10 };
  const allMissions = Object.values(paths).flat();
  let grade = 4, missions = paths[grade];
  const fieldwork = window.BioFieldwork;
  const R=window.BioReturns,KEY=R.key,slot=window.ArcadeSaveSlot(KEY);
  const app = document.getElementById('app');
  const soundButton = document.getElementById('sound');
  const fullscreen = document.getElementById('fullscreen');
  const initial = () => ({ completed: [], otherMissions: {}, observations: [], checkpoints: {}, selectedGrade: 4, sound: false });
  let state = initial();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      state.completed = Array.isArray(saved.completed) ? saved.completed.filter(id => allMissions.some(m => m.id === id)) : [];
      if (Array.isArray(saved.observations)) state.observations = [...new Set(saved.observations.filter(id => typeof id === 'string' && Object.hasOwn(fieldwork.entries,id)))];
      state.checkpoints = saved.checkpoints && typeof saved.checkpoints === 'object' && !Array.isArray(saved.checkpoints) ? saved.checkpoints : {};
      // Preserve checkpoints written by the original Grade 4 release.
      if (!state.checkpoints[4] && saved.checkpoint && typeof saved.checkpoint === 'object') state.checkpoints[4] = saved.checkpoint;
      grade = [4,5,6,7,8,9,10].includes(saved.selectedGrade) ? saved.selectedGrade : 4; missions = paths[grade]; state.selectedGrade = grade;
      state.lastGrade=paths[saved.lastGrade]?Number(saved.lastGrade):grade;
      for(const m of allMissions)if(saved.otherMissions?.[m.id]?.mission===m.id)state.otherMissions[m.id]=saved.otherMissions[m.id];
      state.sound = saved.sound === true;
    }
  } catch (_) { /* The game remains playable when storage is blocked. */ }
  function save() {
    if(slot.write(JSON.stringify(state)))return;
    const warning=document.getElementById('save-warning');
    if(warning){warning.hidden=false;warning.textContent=slot.conflict?'Another tab changed your journal. Reopen the game to use the newer save.':'Saving is unavailable. Keep this tab open to play.';}
  }
  let audio, musicTimer, tuneStep = 0, currentTheme = 0;
  const melodies = [[0,4,7,4,9,7,4,2],[0,3,7,10,7,3,5,7],[0,5,9,7,5,2,4,7],[0,3,7,5,10,7,3,2],[0,4,7,11,9,7,5,4],[0,5,7,10,7,5,3,2],[0,3,5,8,10,8,5,3],[0,4,9,7,4,2,5,7],[0,7,4,9,7,4,2,5],[0,5,9,12,9,7,5,2],[0,4,7,9,7,4,2,7],[0,5,7,9,12,9,5,4],[0,3,5,7,10,7,5,3],[0,5,8,7,3,5,7,10],[0,4,7,11,7,4,9,7],[0,7,9,4,12,9,7,2],[0,3,8,10,7,5,3,8],[0,5,7,2,9,12,7,5],[0,4,5,9,7,12,9,4],[0,7,11,9,4,7,12,9],[0,5,9,7,4,2,7,9],[0,3,7,10,8,5,3,7],[0,7,4,9,12,7,5,2],[0,5,8,10,7,5,3,2],[0,4,7,9,12,9,5,7],[0,4,9,12,7,5,2,4],[0,7,10,5,3,8,7,5],[0,5,9,12,7,9,4,2],[0,3,7,12,10,7,5,3],[0,4,7,12,9,5,7,4],[0,7,9,12,4,9,5,2],[0,2,7,10,5,9,7,3],[0,4,8,12,7,4,9,5],[0,5,9,14,12,7,4,2],[0,4,7,12,14,12,9,7]];
  function tone(freq, duration, volume, type = 'sine') {
    if (!state.sound || !audio) return;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
    osc.connect(gain); gain.connect(audio.destination); osc.start(); osc.stop(audio.currentTime + duration + .03);
  }
  function music() {
    clearInterval(musicTimer);
    if (!state.sound || !audio) return;
    musicTimer = setInterval(() => {
      if (document.hidden || !state.sound) return;
      const notes = melodies[currentTheme % melodies.length];
      tone(220 * Math.pow(2, notes[tuneStep++ % notes.length] / 12), .65, .035, 'sine');
    }, 450);
  }
  function soundLabel() { soundButton.innerHTML = `♪ <span>Sound ${state.sound ? 'on' : 'off'}</span>`; soundButton.setAttribute('aria-label', `Turn sound ${state.sound ? 'off' : 'on'}`); }
  soundButton.addEventListener('click', async () => {
    state.sound = !state.sound;
    if (state.sound) {
      try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); await audio.resume(); music(); tone(660,.14,.055); }
      catch (_) { state.sound = false; }
    } else clearInterval(musicTimer);
    save(); soundLabel();
  });
  // Browsers require a gesture before audio can resume, even when a preference was saved.
  document.addEventListener('pointerdown', () => { if (state.sound && !audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); music(); } catch (_) {} } }, {once:true});
  soundLabel();
  if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', () => { const request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); Promise.resolve(request).catch(() => {}); });
    document.addEventListener('fullscreenchange', () => { fullscreen.innerHTML = document.fullscreenElement ? ' <span>Exit fullscreen</span>' : ' <span>Fullscreen</span>'; fullscreen.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'); });
  }
  // Artwork is decorative. The learning flow and save schema never depend on image loading.
  const artPath = m => `assets/backgrounds/${m.id}.webp`;
  function habitat(id) {
    const garden = /^(living|plants|growth|habitats|shelters|g5-(?!skeletons)|g6-(photosynthesis|ecosystems|foodwebs)|g7-(animals|plants|reproduction)|g8-(photosynthesis|ecology|interactions))/.test(id);
    const layers = garden
      ? '<span class="sunshafts"></span><span class="monarch"><i></i><i></i></span><span class="canopy"></span>'
      : '<span class="scope"><i></i><i></i><i></i></span>';
    return '<span class="habitat" aria-hidden="true">'+layers+'<span class="motes"></span></span>';
  }
  function companion(name, interactive) {
    const art = `<span class="sprite ${name.toLowerCase()}" aria-hidden="true"></span>`;
    return interactive ? `<button type="button" class="partner ask-${name}" id="ask-${name}" aria-label="Ask ${name}" aria-controls="partner-reply" aria-expanded="false">${art}<span class="talk">${name}</span></button>` : art;
  }
  function scene(m, kind = 'mission-scene') {
    const interactive = kind === 'brief-art' || kind === 'field-scene';
    return `<div class="scene ${kind}" data-scene="${m.id}"><img class="scene-image" src="${artPath(m)}" alt="" decoding="async" width="960" height="640">${habitat(m.id)}${companion('Nala',interactive)}${companion('Pip',interactive)}<span class="scene-glow"></span>${interactive?'<div class="reply" id="partner-reply" role="status" hidden></div>':''}</div>`;
  }
  function meetPartners(m, token, investigation) {
    const reply = document.getElementById('partner-reply');
    const site = fieldwork.entries[m.id];
    const partners = ['Nala','Pip'].map(name => document.getElementById('ask-'+name));
    partners.forEach((button, i) => {
      button.onclick = () => {
        if (viewToken !== token) return;
        const close = button.getAttribute('aria-expanded') === 'true';
        partners.forEach(other => other.setAttribute('aria-expanded', String(!close && other === button)));
        reply.hidden = close;
        if (close) return;
        const recorded = state.observations.includes(m.id);
        if (i && investigation && !reviewPending && !document.getElementById('task-survey').disabled) {
          document.getElementById('hint').click();
        }
        const pip = investigation ? (reviewPending ? investigation.explain : investigation.hint)
          : recorded ? site.note : 'Choose Survey with Pip. Move the lens or use my guide, then press Scan here.';
        const nala = recorded && investigation ? site.note : site.clue;
        reply.textContent = i ? 'Pip: '+pip : 'Nala: '+nala;
        reply.scrollTop = 0;
        tone(i ? 784 : 523,.12,.04);
      };
    });
  }
  function survey(id, place, returnTo, doneLabel='Return with field note →') {
    ++viewToken;
    fieldwork.open({id, place, doneLabel, recorded:state.observations.includes(id), onExit:returnTo, onRecord(key) {
      if (!state.observations.includes(key)) { state.observations.push(key); if(missions.some(m=>m.id===key))state.lastGrade=grade; save(); }
      tone(784,.2,.05);
    }});
  }
  function journalTools(token) {
    const list = document.getElementById('kit-studies');
    for(const id of fieldwork.studies) {
      const e=fieldwork.entries[id], b=document.createElement('button');
      b.className='study-card'; b.type='button';
      b.innerHTML=`<img src="${e.image}" alt="" loading="lazy"><span>${e.label}</span><small>${state.observations.includes(id)?'Review note':'Open lens'} →</small>`;
      b.onclick=()=>{if(token===viewToken)survey(id,e.label,home);};
      list.append(b);
    }
    document.getElementById('notes-count').textContent='Collected field notes · '+state.observations.length+' / '+Object.keys(fieldwork.entries).length;
    const notes=document.getElementById('field-notes');
    if (!state.observations.length) notes.innerHTML='<li>Survey a mission location or a lens specimen to collect your first note.</li>';
    for(const id of state.observations) {
      const e=fieldwork.entries[id], li=document.createElement('li');
      li.innerHTML='<strong>'+e.label+'</strong><span>'+e.note+'</span>'; notes.append(li);
    }
  }
  function unlocked(index) { return index === 0 || missions.slice(0,index).every(m => state.completed.includes(m.id)); }
  let viewToken = 0;
  function home() {
    const token = ++viewToken;
    missions = paths[grade]; state.selectedGrade = grade; save();
    currentTheme = (grade - 4) * 5; tuneStep = 0;
    app.innerHTML = ''; app.append(document.getElementById('home-template').content.cloneNode(true));
    document.getElementById('hero-scene').innerHTML = '<img class="cover-image" src="thumb.webp" alt="" fetchpriority="high" width="1200" height="675">';
    document.getElementById('grade-title').textContent = ({4:'Grade 4: Life begins here',5:'Grade 5: The living reserve',6:'Grade 6: The web of life',7:'Grade 7: The biodiversity expedition',8:'Grade 8: Energy and ecosystems',9:'Grade 9: Cells and body systems',10:'Grade 10: The Living Archive'})[grade];
    for (const g of [4,5,6,7,8,9,10]) { const b = document.getElementById(`grade${g}`); b.setAttribute('aria-pressed', String(grade === g)); b.addEventListener('click', () => { if (token !== viewToken) return; grade = g; home(); document.getElementById(`grade${g}`).focus({preventScroll:true}); }); }
    const completed = missions.filter(m => state.completed.includes(m.id)).length;
    document.getElementById('progress').textContent = `${completed} / ${missions.length} restored`;
    const list = document.getElementById('missions');
    missions.forEach((m,i) => {
      const done = state.completed.includes(m.id), open = unlocked(i);
      const button = document.createElement('button'); button.type = 'button'; button.className = `mission-card ${m.theme}`; button.disabled = !open;
      button.innerHTML = `<span class="card-landscape" aria-hidden="true"><img src="${artPath(m)}" alt="" loading="lazy" decoding="async" width="960" height="640"></span><span class="card-number">${String(i+1).padStart(2,'0')}</span><span class="card-place">${m.place}</span><strong>${m.title}</strong><span class="card-status">${done ? '✓ Completed · Replay' : open ? 'Explore mission →' : 'Complete previous mission'}</span>`;
      button.addEventListener('click', () => { if (token === viewToken) begin(i, true); }); list.append(button);
    });
    const next = missions.findIndex((m,i) => unlocked(i) && !state.completed.includes(m.id));
    const checkpoint = state.checkpoints[grade];
    const resume = checkpoint && missions.findIndex((m,i) => m.id === checkpoint.mission && unlocked(i));
    const index = Number.isInteger(resume) && resume >= 0 ? resume : next >= 0 ? next : 0;
    document.getElementById('grade-dispatch').textContent=`Grade ${grade} · Expedition ${index+1} of ${missions.length}`;
    document.getElementById('dispatch-title').textContent=missions[index].title;
    document.getElementById('dispatch-brief').textContent=missions[index].intro;
    journalTools(token);
    const btn = document.getElementById('continue');
    if (checkpoint && index === resume) {
      btn.firstChild.textContent = checkpoint.reviewPending === true ? 'Review discovery ' : 'Continue mission ';
    } else btn.firstChild.textContent = completed ? 'Continue exploring ' : 'Start exploring ';
    btn.addEventListener('click', () => { if (token === viewToken) begin(index, true); });
  }
  let hintShown=false,index = 0, task = 0, item = 0, mistakes = 0, reviewPending = false;
  function begin(i, resume) {
    if (!unlocked(i)) return;
    index = i; task = 0; item = 0; mistakes = 0; reviewPending = false; currentTheme = i + (grade - 4) * 5; tuneStep = 0;
    hintShown=false;
    const cp = R.checkpoint(state,grade,missions[i].id);
    if (resume && cp && cp.mission === missions[i].id && Number.isInteger(cp.task) && cp.task >= 0 && cp.task < missions[i].tasks.length) {
      task = cp.task; item = Number.isInteger(cp.item) && cp.item >= 0 && cp.item < (missions[i].tasks[task].items?.length || missions[i].tasks[task].order?.length || 1) ? cp.item : 0;
      mistakes = Number.isInteger(cp.mistakes) && cp.mistakes >= 0 ? cp.mistakes : 0;
      const investigation = missions[i].tasks[task];
      const lastItem = (investigation.items?.length || investigation.order?.length || 1) - 1;
      hintShown=cp.hint===true;
      reviewPending = cp.reviewPending === true && item === lastItem;
      renderTask();
    } else intro();
  }
  function checkpoint() {
    const mission=missions[index].id,prior=state.checkpoints[grade];
    if(prior&&prior.mission!==mission&&missions.some(m=>m.id===prior.mission))state.otherMissions[prior.mission]=prior;
    delete state.otherMissions[mission];
    state.lastGrade=grade;
    state.checkpoints[grade]={mission,task,item,mistakes,reviewPending,...(hintShown?{hint:true}:{})};
    save();
  }
  function intro() {
    const token = ++viewToken;
    const m = missions[index];
    app.innerHTML = `<section class="mission-shell"><button class="back" id="back">← Field journal</button><div class="brief ${m.theme}">${scene(m, 'brief-art')}<div><p class="eyebrow">GRADE ${grade} · MISSION ${index+1} · ${m.place.toUpperCase()}</p><h1>${m.title}</h1><p>${m.intro}</p><div class="dialogue"><img src="assets/portraits/nala.webp" alt=""><p><strong>Nala says</strong><br>${m.learn}</p></div><div class="brief-actions"><button class="primary" id="survey-site">${state.observations.includes(m.id)?'Revisit survey':'Survey with Pip'} →</button><button class="secondary" id="start">Begin investigation →</button></div></div></div></section>`;
    document.getElementById('back').onclick = () => { if (token === viewToken) home(); };
    meetPartners(m, token);
    window.scrollTo?.(0,0);
    document.getElementById('survey-site').onclick=()=>{if(token===viewToken)survey(m.id,m.place,found=>found?renderTask():intro(),'Begin investigation →');};
    document.getElementById('start').onclick = () => { if (token !== viewToken) return; checkpoint(); renderTask(); };
    app.focus({preventScroll:true});
  }
  const specimenArt = {
    'Growing sunflower':'sunflower', Rock:'rock', Butterfly:'butterfly', 'Glass bottle':'bottle',
    Roots:'roots', Leaves:'leaf', Flowers:'flower', Stem:'stem', Frog:'frog', Fish:'fish',
    Earthworm:'earthworm', Ostrich:'ostrich', 'Rock beneath the path':'rock', 'Frog with moist skin':'frog'
  };
  function specimenCard(name) {
    const file = specimenArt[name];
    return `<div class="specimen${file?' illustrated':''}" id="specimen">
      ${file?`<img src="assets/specimens/${file}.webp" alt="" draggable="false">`:''}
      <small>Field sample ${item+1}</small><strong>${name}</strong></div>`;
  }
  function renderTask() {
    const token = ++viewToken;
    let answered = reviewPending;
    checkpoint();
    const m = missions[index], t = m.tasks[task], sorted = t.kind === 'sort', sequence = t.kind === 'sequence', current = sorted ? t.items[item] : null;
    app.innerHTML = `<section class="mission-shell"><div class="mission-nav"><button class="back" id="back">← Field journal</button><span>GRADE ${grade} · MISSION ${index+1} / ${missions.length}</span></div><div class="task-layout"><aside class="field-card ${m.theme}">${scene(m, 'field-scene')}<p class="eyebrow">${m.place}</p><h2>${m.title}</h2><p>${m.learn}</p><button class="secondary field-scan" id="task-survey">Open field scanner</button><div class="steps">${m.tasks.map((_,i)=>`<span class="${i<task?'done':i===task?'active':''}">${i<task?'✓':i+1}</span>`).join('')}</div></aside><div class="question-card"><div class="question-top"><span>INVESTIGATION ${task+1} / ${m.tasks.length}</span><span>${sorted ? `DISCOVERY ${item+1} / ${t.items.length}` : sequence ? `STEP ${item+1} / ${t.order.length}` : 'THINK IT THROUGH'}</span></div><h1>${t.prompt}</h1>${sorted ? `${specimenCard(current.name)}<p class="choose-label">Drag the sample to a group, or tap a group.</p>` : sequence ? `<div class="sequence-trail" aria-live="polite">${item ? t.order.slice(0,item).join(' → ') : 'Begin your sequence'}<div class="sequence-slots" aria-hidden="true">${t.order.map((_,i)=>'<i class="'+(i<item?'filled':i===item?'current':'')+'"></i>').join('')}</div></div><p class="choose-label">Choose the next step</p>` : ''}<div class="choices" id="choices"></div><button class="hint" id="hint"><img class="pip-badge" src="assets/portraits/pip.webp" alt="">Ask Pip for a hint</button><p class="hint-text" id="hint-text" hidden></p><div id="feedback" class="feedback" aria-live="polite"></div></div></div></section>`;
    document.getElementById('back').onclick = () => { if (token === viewToken) home(); };
    document.getElementById('task-survey').onclick=()=>{if(token===viewToken && !answered)survey(m.id,m.place,renderTask,'Return to investigation →');};
    meetPartners(m, token, t);
    if (!reviewPending && !task && !item) window.scrollTo?.(0,0);
    const choices = sorted ? t.groups : t.options;
    choices.forEach((label, n) => { const b = document.createElement('button'); b.className = 'choice'; b.type='button'; b.textContent=label; if(sequence && t.order.slice(0,item).includes(label) && !t.order.slice(item).includes(label)) b.disabled=true; b.onclick=()=>{ if (token !== viewToken || answered) return; const correct = sorted ? label === current.group : sequence ? label === t.order[item] : n === t.answer; if (correct) answered = true; answer(correct); }; document.getElementById('choices').append(b); });
    if (sorted && !answered) bindSample(document.getElementById('specimen'),token);
    document.getElementById('hint').onclick = () => { if (token !== viewToken) return; hintShown=true;checkpoint();document.getElementById('hint-text').textContent = `Pip: ${t.hint}`; document.getElementById('hint-text').hidden = false; };
    if(hintShown&&!reviewPending){document.getElementById('hint-text').textContent='Pip: '+t.hint;document.getElementById('hint-text').hidden=false;}
    if (reviewPending) {
      showRecordedDiscovery();
      const feedback = document.getElementById('feedback');
      feedback.tabIndex = -1;
      feedback.focus();
    } else app.focus({preventScroll:true});
  }
  function bindSample(sample, token) {
    let held=null, startX=0, startY=0, over=null;
    function release() {
      held=null; sample.style.transform=''; sample.classList.remove('moving');
      if(over) over.classList.remove('drop-target');
      over=null;
    }
    sample.onpointerdown=e=>{
      if(held!==null || e.button!==0 || token!==viewToken)return;
      held=e.pointerId; startX=e.clientX; startY=e.clientY;
      sample.setPointerCapture(held);sample.classList.add('moving');
    };
    sample.onpointermove=e=>{
      if(e.pointerId!==held)return;
      sample.style.transform=`translate(${e.clientX-startX}px,${e.clientY-startY}px)`;
      const box=document.getElementById('choices');
      const hit=[...box.children].find(b=>{const r=b.getBoundingClientRect();return !b.disabled && e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom;});
      if(over!==hit){if(over)over.classList.remove('drop-target');over=hit;if(over)over.classList.add('drop-target');}
    };
    sample.onpointerup=e=>{
      if(e.pointerId!==held)return;
      // Resolve on release as a final move event is not guaranteed on touch devices.
      sample.onpointermove(e);const target=over;release();
      if(target && token===viewToken)target.click();
    };
    sample.onpointercancel=sample.onlostpointercapture=()=>release();
  }
  function answer(correct) {
    const token = viewToken;
    let advanced = false;
    const once = fn => () => { if (token !== viewToken || advanced) return; advanced = true; fn(); };
    const t = missions[index].tasks[task], feedback = document.getElementById('feedback');
    document.getElementById('partner-reply').hidden = true;
    for (const name of ['Nala','Pip']) {
      const partner = document.getElementById('ask-'+name);
      partner.setAttribute('aria-expanded','false');
      partner.setAttribute('data-reaction',correct ? 'cheer' : 'clue');
    }
    if (!correct) { mistakes++; checkpoint(); tone(180,.16,.04,'triangle'); feedback.className='feedback retry'; feedback.textContent='Not quite. Pip’s clue: '+t.hint; return; }
    hintShown=false;
    tone(660,.16,.05); setTimeout(()=>tone(880,.22,.04),120);
    if ((t.kind === 'sort' && item < t.items.length-1) || (t.kind === 'sequence' && item < t.order.length-1)) { lockChoices(); item++; checkpoint(); feedback.className='feedback success'; feedback.innerHTML=`<strong>${t.kind === 'sort' ? 'Great match!' : 'Step recorded!'}</strong> <button class="next" id="next">${t.kind === 'sort' ? 'Next discovery' : 'Next step'} →</button>`; document.getElementById('next').onclick=once(renderTask); }
    else {
      globalThis.WgaPassport?.award("bioquest-guardians-of-life"); reviewPending = true;
      checkpoint();
      showRecordedDiscovery();
    }
  }
  function lockChoices() {
    document.getElementById('task-survey').disabled = true;
    for (const button of document.querySelectorAll('#choices button')) button.disabled = true;
  }
  function showRecordedDiscovery() {
    const token = viewToken, m = missions[index], t = m.tasks[task];
    lockChoices();
    const feedback = document.getElementById('feedback');
    feedback.className = 'feedback success';
    feedback.innerHTML = '<strong>Discovery recorded!</strong><p>'+t.explain+'</p><button class="next" id="next">'+(task < m.tasks.length-1 ? 'Next investigation' : 'Complete mission')+' →</button>';
    document.getElementById('next').onclick = () => {
      if (token !== viewToken || !reviewPending) return;
      reviewPending = false;
      task++;
      item = 0;
      if (task < m.tasks.length) renderTask(); else complete();
    };
  }
  function complete() {
    const token = ++viewToken;
    const m = missions[index];
    if (!state.completed.includes(m.id)) state.completed.push(m.id);
    delete state.checkpoints[grade];state.lastGrade=grade;
    const pending=missions.find(x=>!state.completed.includes(x.id)&&state.otherMissions[x.id]);
    if(pending){state.checkpoints[grade]=state.otherMissions[pending.id];delete state.otherMissions[pending.id];}
    save(); tone(523,.3,.05); setTimeout(()=>tone(784,.4,.05),180);
    const last = index === missions.length - 1;
    app.innerHTML = `<section class="complete">${scene(m, 'complete-scene')}<p class="eyebrow">MISSION COMPLETE</p><h1>${last?(grade === 4 ? 'The centre is coming to life!' : grade === 5 ? 'The reserve is thriving!' : grade === 6 ? 'The web of life is connected!' : grade === 7 ? 'The biodiversity atlas is ready!' : grade === 8 ? 'The reserve has a brighter future!' : grade === 9 ? 'The living systems exhibit is ready!' : 'The Living Archive is complete!'):'A new discovery!'}</h1><p>${last?(grade === 4 ? 'Nala and Pip have reopened the nature research centre. Your observations will help the team protect the living world.' : grade === 5 ? 'Nala and Pip have shared their discoveries with the community. Together, you have helped protect the living reserve.' : grade === 6 ? 'Nala and Pip have shared their findings about food, plants and ecosystems. Your discoveries help the community care for the living world.' : grade === 7 ? 'Nala and Pip have completed the community biodiversity atlas. Your evidence helps explain how living things are grouped and how flowering plants reproduce.' : grade === 8 ? 'Nala and Pip share their energy and ecosystem discoveries with the community, helping the team care for the reserve.' : grade === 9 ? 'Nala and Pip share their discoveries about cells, interacting body systems and human reproduction. Your evidence brings the community learning exhibit to life.' : 'From molecules to ancient life, your evidence has completed the Living Archive. Nala and Pip welcome the community back to the research centre. This is the final planned chapter: revisit any Grade 4–10 path, keep asking questions and help care for the living world.'):`You helped restore the ${m.place.toLowerCase()} and recorded three investigations in your field journal.`}</p><div class="reward"> ${mistakes === 0 ? 'Careful observer' : 'Persistent explorer'} · ${mistakes === 1 ? '1 retry' : `${mistakes} retries`}</div>${state.observations.includes(m.id)?'<p class="saved-observation"><strong>Field note · '+fieldwork.entries[m.id].label+'</strong><br>'+fieldwork.entries[m.id].note+'</p>':''}<div class="complete-actions">${last?'': '<button class="primary" id="next-mission">Next mission →</button>'}<button class="secondary" id="journal">Return to journal</button></div></section>`;
    document.getElementById('journal').onclick=()=>{ if (token === viewToken) home(); };
    if (!last) document.getElementById('next-mission').onclick=()=>{ if (token === viewToken) begin(index+1,true); };
    app.focus({preventScroll:true});
  }
  const returning=window.location?.search&&new URLSearchParams(window.location.search).get('resume')==='1'?R.pick(state,R.catalogue(paths)):null;
  if(returning)grade=returning.grade;
  home();
  if(returning)begin(returning.index,true);
})();
