// Views live inside the academy's modal stack so opening a notebook pauses play.
'use strict';
window.createSciencePath=function({A,profile,storage,open,launch}){
  const F=window.ScienceField,$=id=>document.getElementById(id);
  const grades=F.activities.map((_,i)=>i+4);
  const notes=Object.fromEntries(grades.map(g=>[g,F.load(storage,g)]));
  let grade=4,unsaved=false;
  function el(tag,text,cls){
    const n=document.createElement(tag);
    if(text!==undefined)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  }
  function button(text,fn,cls){
    const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;
  }
  const names=['Observer','Tester','Analyst','Inventor','Specialist'];
  const symbols=[
    '<path d="M3 16Q16 -2 29 16Q16 34 3 16Z"/><circle cx="16" cy="16" r="5"/>',
    '<path d="M11 3h10M13 3v10L5 27h22l-8-14V3M10 20h12"/>',
    '<path d="M5 27V6M5 27h23M10 22v-5M16 22V9M22 22V5"/>',
    '<path d="M12 23c0-6-6-6-6-12a10 10 0 0 1 20 0c0 6-6 7-6 12ZM13 27h6M15 30h2"/>',
    '<path d="M16 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/>',
    '<path d="M16 29V16M16 22Q2 22 3 9q14 1 13 13ZM16 17Q15 3 29 3q0 13-13 14Z"/>'
  ];
  function medal(i,earned,g){
    const n=el('span',undefined,'labSeal'+(earned?' lit':''));
    n.setAttribute('aria-hidden','true');
    const colour=['#096c72','#305197','#774889','#96531d','#225d45','#99394e','#473983'][g-4];
    n.innerHTML='<svg viewBox="0 0 72 82" width="64" height="74"><path fill="'+colour+'" d="M18 47h36l7 34-17-8-8 7-8-7-17 8z"/><path fill="#ffd675" stroke="#aa7726" stroke-width="2" d="M36 2l30 17v34L36 70 6 53V19Z"/><path fill="'+colour+'" d="M36 8l25 14v28L36 64 11 50V22Z"/><g transform="translate(20 19)" stroke="#fff6c2" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none">'+symbols[i]+'</g></svg>';
    return n;
  }
  function badge(m,i){return i===4?A.gradeTitle(m.grade):names[i];}
  function counts(){
    const {total}=F.progress(A,profile,4);
    return total+' / 35 badges · '+grades.filter(g=>notes[g].pin).length+' / 7 field pins';
  }
  function refresh(){
    $('fieldCount').textContent=counts();
    $('pathTotal').textContent=counts();
    $('fieldSave').textContent=unsaved?'Saving unavailable. Keep this tab open for your field notes.':'Field notes stay in this browser when storage is available.';
  }
  for(const g of grades)$('pathGrade').add(new Option('Grade '+g+' · '+A.gradeTitle(g),g));
  $('pathGrade').onchange=()=>{grade=Number($('pathGrade').value);render();};
  function show(g){
    grade=g;render();open('sciencePath');
  }
  function render(){
    refresh();$('pathGrade').value=String(grade);
    const {path,done,total}=F.progress(A,profile,grade);
    $('gradeCount').textContent=done+' of 5 rooms restored · '+(done*3)+' of 15 investigations in restored rooms';
    $('gradeMeter').value=done;
    $('fieldLaunch').textContent=(notes[grade].pin?'Field pin earned · ':'Try a practical · ')+F.activities[grade-4].title;
    $('pinIcon').replaceChildren(medal(5,notes[grade].pin,grade));
    const next=$('nextRoom');next.hidden=total===A.missions.length;
    if(!next.hidden){
      const m=A.missions[total];
      next.textContent='Continue story · Grade '+m.grade+' · '+m.title;
      next.onclick=()=>launch(total);
    }
    $('badgeList').replaceChildren(...path.map(({m,index,earned,available},i)=>{
      const row=el('li',undefined,'labStep'+(available&&!earned?' next':''));
      const body=el('div');
      body.append(el('small','Room '+(i+1)+' · '+(earned?'Earned':available?'Next badge':'Locked')),
        el('h3',badge(m,i)),el('strong',m.title),el('p',m.topic));
      if(earned)body.append(button('Print certificate · '+badge(m,i),()=>certificate(index)));
      else if(available)body.append(el('p','Apply all three discoveries and restore the archive relay.'));
      row.append(medal(i,earned,grade),body);return row;
    }));
  }
  for(const id of ['homePath','mapPath','menuPath'])$(id).onclick=()=>show(A.missions[A.resumeIndex(profile)].grade);
  function reward(index){
    const m=A.missions[index],i=index%5,box=$('roomReward');
    box.hidden=false;
    box.replaceChildren(medal(i,true,m.grade),el('strong',badge(m,i)+' badge earned'),
      el('p',i===4?'Grade '+m.grade+' complete · 15 investigations restored.':(i+1)+' of 5 Grade '+m.grade+' badges. Next up · '+A.missions[index+1].title),
      button('View printable certificate',()=>certificate(index)),button('My science pathway',()=>show(m.grade)));
    refresh();
  }

  // Fieldwork is optional and available to every grade, even before a room opens.
  // A prediction can be wrong. The pin recognises interpretation, not a particular reading.

  function persist(){
    if(!F.save(storage,grade,notes[grade]))unsaved=true;
    refresh();
  }
  function choices(host,options,selected,choose,disabled){
    host.replaceChildren(...options.map((label,i)=>{
      const b=button(label,()=>choose(i));
      b.disabled=disabled;b.setAttribute('aria-pressed',String(i===selected));return b;
    }));
  }
  // Side-by-side setup sketches. Values are illustrative, never prefilled as observations.
  function setupSketch(g){
    const dots=(points,colour)=>points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="'+colour+'"/>').join('');
    const water='<path fill="#38b6ca66" d="M-34 36h68l-5 44h-58z"/><path d="M-37 15l8 65h58l8-65M-34 36h68"/>';
    function scene(right){
      switch(g){
        case 4:return '<path fill="#307689" d="M-57 46h29v33h-29zM28 46h29v33H28z"/><path stroke="#ffd77e" stroke-width="4" d="'+(right?'M-48 46l8-9 8 9 8-9 8 9 8-9 8 9 8-9 8 9 8-9 8 9 8-9 8 9':'M-48 45h96')+'"/><rect x="-9" y="24" width="18" height="11" fill="#ffbc72"/>';
        case 5:return '<path fill="'+(right?'#9ab9c8':'#f0c878')+'" d="M-45 55l18-15h72L27 55z"/><path d="M-43 64h86M-35 70h70"/>'+dots([[-14,22],[0,14],[14,22]],'#6be5ff');
        case 6:return water+(right?'<path stroke="#ffe39c" stroke-width="5" d="M0 65L19 9"/><path d="M-20 49q18 10 40 0l-6 8"/>':'')+dots([[-8,75],[0,72],[8,75]],'#fff');
        case 7:return '<rect x="-20" y="6" width="40" height="66" fill="#ffeec2"/><path fill="#428bb455" d="M-38 57h76v23h-76z"/><path d="M-38 42v38h76V42M-38 57h76"/>'+dots([[0,42]],right?'#c23461':'#3e3280');
        case 8:return '<rect x="-37" y="12" width="74" height="66" rx="4"/>'+dots((right?[[0,25],[-15,45],[15,45],[0,64]]:[]).concat([[-22,26],[22,26],[-22,64],[22,64]]),'#ffcf6a');
        case 9:return (right?[[0,24],[0,62]]:[[-26,23],[26,23],[0,63]]).map(([x,y],i)=>'<g transform="translate('+x+' '+y+')">'+(right?dots([[-10,5],[10,5]],'#8af4e7')+dots([[0,-4]],'#ffac74'):dots([[-6,0],[6,0]],i===2?'#ffac74':'#8af4e7'))+'</g>').join('');
        case 10:return '<rect x="-32" y="'+(right?8:44)+'" width="64" height="'+(right?72:36)+'" fill="#18738a"/><path d="'+(right?'M-32 26h64M-32 44h64':'')+'M-32 62h64"/>'+dots(Array.from({length:12},(_,i)=>right?[-18+18*(i%3),17+18*Math.floor(i/3)]:[-25+10*(i%6),53+18*Math.floor(i/6)]),'#ffe49b');
      }
    }
    return '<svg aria-hidden="true" viewBox="0 0 320 120">'+[false,true].map((right,i)=>
      '<g transform="translate('+(i?240:80)+' 3)" fill="none" stroke="#a5e9ef" stroke-width="2" stroke-linejoin="round">'+scene(right)+
      '<text y="103" fill="#fff" stroke="none" font-size="13" text-anchor="middle">'+F.activities[g-4].labels[i]+'</text></g>').join('')+'</svg>';
  }
  function startField(){
    const a=F.activities[grade-4],n=notes[grade];
    $('fieldTitle').textContent=a.title;
    $('fieldSketch').innerHTML=setupSketch(grade);
    $('fieldKit').textContent=a.kit;
    $('predictPrompt').textContent=[
      'Which bridge will hold more weights before it bends to the table?',
      'Which tissue will show more wet patches after one minute?',
      'Which cup will take more seconds for the sugar grains to dissolve?',
      'Which pen will leave more visible bands of colour?',
      'Which equal box will contain more dots in your model?',
      'Will there be more groups before or after rearranging hydrogen and oxygen tiles into water groups?',
      'Which half-litre sample will contain more dots when the same 12 dots are spread evenly in each container?'
    ][grade-4];
    $('fieldSteps').replaceChildren(...a.steps.map(s=>el('li',s)));
    $('unitNote').textContent='Enter whole numbers from '+(a.min||0)+' to '+a.max+' · '+a.unit+'.';
    $('readings').replaceChildren(...a.labels.map((text,i)=>{
      const label=el('label',text),input=el('input');
      input.type='number';input.inputMode='numeric';input.min=a.min||0;input.max=a.max;input.step=1;
      input.value=n.values[i]??'';
      input.oninput=()=>{
        n.values[i]=F.valid(a,input.valueAsNumber)?input.valueAsNumber:null;
        n.example=false;persist();sync();
      };
      label.append(input);return label;
    }));
    sync();open('fieldDialog');
  }
  $('fieldLaunch').onclick=startField;
  function sync(){
    const a=F.activities[grade-4],n=notes[grade];
    const options=[a.labels[0],'Equal',a.labels[1]];
    const inputs=[...$('readings').querySelectorAll('input')];

    choices($('predictions'),options,n.prediction,i=>{
      n.prediction=i;persist();sync();$('predictions').children[i].focus();
    },n.recorded);
    $('observations').hidden=n.prediction===null;
    inputs.forEach(input=>input.disabled=n.recorded);
    $('useExample').hidden=n.recorded;
    $('readingSource').textContent=n.example?'Example data supplied by the game.':'Entered or edited readings · different results are welcome.';
    $('compareReadings').hidden=n.recorded;
    $('compareReadings').disabled=!n.values.every(v=>F.valid(a,v));
    $('interpretation').hidden=!n.recorded;
    $('repeatField').textContent=n.pin?'Try another comparison':'Reset this comparison';
    $('fieldPin').textContent=n.pin?'Field pin collected for Grade '+grade:'Explain the result to earn a field pin.';
    if(!n.recorded)return;
    const observed=F.compare(n.values);
    $('comparison').textContent=(observed===1?'The two readings match':options[observed]+' had the higher reading')+'. '+(observed===n.prediction?'That matches your prediction.':'That differs from your prediction. What might explain the difference?');
    $('bars').replaceChildren(...n.values.map((v,i)=>{
      const row=el('div',a.labels[i]+' · '+v),bar=el('span');
      bar.style.width=(100*v/Math.max(1,...n.values))+'%';row.append(bar);return row;
    }));
    if(grade===6&&n.values.includes(120))$('comparison').textContent+=' A stop at 120 seconds is a time limit. If grains remained, the true dissolving time is unknown.';
    $('fieldQuestion').textContent=a.question;
    choices($('claims'),a.choices,n.answer,i=>{
      n.answer=i;n.pin ||= i===a.correct;persist();sync();
      $('fieldFeedback').focus();render();
    },false);
    $('fieldFeedback').textContent=n.answer===null?'':n.answer===a.correct?'Field pin earned. '+a.why:'Try again. '+a.why;
    $('extend').textContent=n.answer===a.correct?'For families and teachers · '+a.extend:'';

  }
  $('useExample').onclick=()=>{
    const n=notes[grade];n.values=[...F.activities[grade-4].sample];n.example=true;
    [...$('readings').querySelectorAll('input')].forEach((input,i)=>input.value=n.values[i]);
    persist();sync();$('compareReadings').focus();
  };
  $('compareReadings').onclick=()=>{
    const n=notes[grade],a=F.activities[grade-4];
    if(n.prediction===null||!n.values.every(v=>F.valid(a,v)))return;
    n.recorded=true;persist();sync();$('comparison').focus();
  };
  $('repeatField').onclick=()=>{
    notes[grade]=F.clean(F.activities[grade-4],{pin:notes[grade].pin});
    persist();startField();$('predictions').firstElementChild.focus();
  };

  const paper=$('scienceAward'),name=$('scienceName'),sheet=$('scienceSheet');
  function certificate(index){
    const m=A.missions[index],i=index%5;
    if(!F.progress(A,profile,m.grade).path[i].earned)return;
    const title=badge(m,i);
    name.value='';
    sheet.replaceChildren(el('p','WebGameArena   /   Nova Science Academy','issuer'),medal(i,true,m.grade),
      el('h2','Certificate of achievement'),el('p',title,'awardTitle'),el('p','Presented to'),
      el('div','','recipient'),el('strong','Science Lab Dash · Grade '+m.grade),
      el('p','Restored '+(i+1)+' of 5 rooms in this grade, completing '+(i+1)*3+' virtual investigations. Latest milestone · '+m.title+'.'),
      el('p','Skills in this room','issuer'),el('p',m.topic),
      el('p','Printed '+new Date().toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})),
      el('p','Parent or teacher signature (optional)','signature'),
      el('small','A record of game practice on this device. It does not certify physical lab work or a school qualification.'));
    open('scienceAward');
  }
  name.oninput=()=>sheet.querySelector('.recipient').textContent=name.value.trim();
  function clear(){name.value='';sheet.replaceChildren();$('sciencePrint').replaceChildren();}
  $('dismissScience').onclick=()=>{clear();paper.close();};
  paper.addEventListener('cancel',clear);
  paper.addEventListener('close',()=>{if(!paper.open)clear();});
  window.addEventListener('pagehide',()=>{if(paper.open)paper.close();clear();});
  window.addEventListener('beforeprint',()=>{
    if(paper.open)$('sciencePrint').replaceChildren(...Array.from(sheet.children,n=>n.cloneNode(true)));
  });
  window.addEventListener('afterprint',()=>$('sciencePrint').replaceChildren());
  $('printScience').onclick=()=>window.print();
  refresh();
  return {reward};
};
