// Each entry pairs a context question with a separate spelling cue.
// Reuse flight definitions when reviewing a word, without exposing it during recall.
(function(root){
  'use strict';
  const KEY='wga.word-dash.literacy.v1';
  const tracks=[
    {id:'amber',name:'Amber Relay',badge:'Signal Scout',colour:'#fbc454',
     icon:'M12 31V14l12 4 12-4v17l-12 4z M24 18v17',
     prompt:'Draw a map of an imaginary town. Write directions to its library using two words from this sector.',
     items:[
      ['MAP','Naledi uses a ___ to find her way around Cape Town.','SCORE','GAME','A drawing that helps you find places.','Stretch the three sounds. Finish with the short p sound.'],
      ['PLAN','Before take-off, the crew agrees on a ___ with three steps.','DASH','WORD','A set of steps for reaching a goal.','Blend p and l at the start.'],
      ['CODE','The programmer writes ___ to tell the ship’s computer what to do.','POWER','GLORY','Instructions written for a computer.','A silent e makes the o say its name.'],
      ['SKILL','Reading a compass is a ___ that improves with practice.','STORM','TOWER','An ability you develop with practice.','Start with sk and double the last consonant.'],
      ['BRAIN','Your ___ helps you remember the route even after you fold the map.','BRICK','FLAME','The organ you use to think.','The long a sound is written ai.']
     ]},
    {id:'tide',name:'Tideglass Belt',badge:'Pattern Pilot',colour:'#58dcca',
     icon:'M9 28l15-17 15 17-12-4-3 12-3-12z M16 33l-3 4m19-4 3 4',
     prompt:'Write a short race report set in Durban. Use sprint and motion. Underline the letters that make the sh sound in motion.',
     items:[
      ['BRICK','The builder lays one red ___ on the wet mortar.','PIXEL','SPRINT','A rectangular building block.','The short i is followed by ck.'],
      ['BOOST','A tailwind gives our speed a sudden ___.','TOWER','CRAFT','A helpful increase in power or speed.','Use oo for the long vowel and finish with st.'],
      ['SWIPE','To see the next star chart, ___ left across the screen with one finger.','TYPE','FOCUS','Slide a finger across a touchscreen.','Start with sw. A silent e gives the i its long sound.'],
      ['SPRINT','The Durban runners save their fastest ___ for the final fifty metres.','SYSTEM','ROBOT','A short burst of fast running.','Three consonants come before the i. Listen for s, p and r.'],
      ['MOTION','Even after we stop pushing, the trolley stays in ___ as it rolls downhill.','GLORY','BRICK','The act of moving.','The final shun sound is written tion.']
     ]},
    {id:'violet',name:'Violet Drift',badge:'Orbit Reader',colour:'#be9afa',
     icon:'M29 24a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 32C0 17 37 4 38 16S16 41 10 32z M32 31l4 4',
     prompt:'Write a two-sentence weather report for a cold night in the Drakensberg. Include frost and explain what the crew can see.',
     items:[
      ['FROST','After a freezing night, a thin layer of ___ coats the grass.','FUSION','FLAME','A thin coating of ice on cold surfaces.','Blend fr at the start and st at the end.'],
      ['ORBIT','The Moon follows an ___ around Earth.','ARENA','ASTEROID','The curved path of one object around another.','Break the word into two beats. Start with or and end with bit.'],
      ['SHIELD','When debris approaches, the pilot raises a protective ___.','BONUS','STREAK','Something that protects you.','The long ee sound here is written ie.'],
      ['ROCKET','A ___ lifts the satellite by pushing hot gases out behind it.','TARGET','VORTEX','A vehicle driven by escaping gases.','Join rock to the ending et. Keep both c and k.'],
      ['GALAXY','The Milky Way is a ___ containing billions of stars.','STORM','PLAYER','A vast collection of stars, gas and dust.','Use x for the ks sound and y for the final ee sound.']
     ]},
    {id:'light',name:'Last Light',badge:'Deep Space Author',colour:'#ff91af',
     icon:'M13 32l3-9 16-13 6 7-16 14z M16 23l6 8M11 37h26M28 14l6 7',
     prompt:'Write a message from a South African observatory to a visiting crew. Give their mission a goal and describe a nebula in your own words.',
     items:[
      ['NEBULA','Through the telescope at Sutherland, we spot a glowing ___ made of gas and dust.','COMMAND','KEYBOARD','A cloud of gas and dust in space.','Use three syllables. The middle vowel is u and the word ends in a.'],
      ['MISSION','The crew must complete a rescue ___ to bring the lost pilot home.','LANGUAGE','QUANTUM','An important task with a purpose.','This sh sound uses double s followed by ion.'],
      ['KEYBOARD','Thandi presses the space bar on her ___.','VELOCITY','VICTORY','A set of keys used to enter information.','Join the word for a lock opener to the word for a flat plank.'],
      ['LANGUAGE','IsiZulu is one ___ the crew uses to greet visitors.','LEGEND','REACTOR','A system of words or signs used to communicate.','After lang comes u, then the letters in age.'],
      ['ASTEROID','The telescope tracks a rocky ___ travelling around the Sun.','KEYBOARD','CHAMPION','A rocky object orbiting the Sun, smaller than a planet.','The last three letters are oid, with oi as in coin.']
     ]}
  ];
  function journal(storage){
    const progress=new Map();
    let saved=true;
    function sync(){
      try{
        const raw=JSON.parse(storage.getItem(KEY)||'{}');
        for(const {items} of tracks)for(const [word] of items){
          const v=raw?.[word];
          if((v===1||v===2)&&v>(progress.get(word)||0))progress.set(word,v);
          if(v!==2)break;
        }
      }catch{saved=false;}
    }
    sync();
    const step=w=>progress.get(w)||0;
    const next=t=>t.items.findIndex(([w])=>step(w)<2);
    const total=t=>t.items.filter(([w])=>step(w)===2).length;
    const complete=t=>total(t)===t.items.length;
    function answer(t,i,stage,value){
      sync();
      const word=t.items[i]?.[0];
      if(!word||!Number.isInteger(i)||!tracks.includes(t)||![0,1].includes(stage)||
         (next(t)!==-1&&i>next(t))||step(word)<stage||value!==word)return false;
      if(step(word)<=stage){
        progress.set(word,stage+1);
        try{storage.setItem(KEY,JSON.stringify(Object.fromEntries(progress)));saved=true;}catch{saved=false;}
      }
      return true;
    }
    return {sync,step,next,total,complete,answer,get saved(){return saved;}};
  }
  function awards(log){
    const list=tracks.filter(log.complete).map(t=>({id:t.id,title:t.badge,icons:[t],
      detail:'Matched five words to their meanings in context and spelled each word in '+t.name+'.'}));
    if(list.length===tracks.length)list.unshift({id:'navigator',title:'Word Navigator',icons:tracks,
      detail:'Completed all four literacy sectors, selecting 20 words in context and spelling each one.'});
    return list;
  }
  if(typeof module==='object'&&module.exports){module.exports={KEY,tracks,journal,awards};return;}

  root.WordLiteracy={mount(words){
    let storage=null;
    try{storage=root.localStorage;}catch{}
    const log=journal(storage),$=id=>document.getElementById(id);
    const book=$('literacy'),page=$('litPage'),award=$('litAward'),paper=$('litPaper'),print=$('litPrint');
    const back='<button data-home>← All sectors</button>';
    const cert=id=>'<button data-award="'+id+'">View certificate</button>';
    const seal=(t,locked=false)=>'<svg class="litSeal" aria-hidden="true" viewBox="0 0 48 48" style="color:'+(locked?'#9b9ba9':t.colour)+'"><path fill="currentColor" d="M24 1L44 12v24L24 47 4 36V12Z"/><path stroke="#13152c" stroke-width="2" fill="none" stroke-linejoin="round" d="'+t.icon+'"/></svg>';
    const tally=()=>tracks.reduce((n,t)=>n+log.total(t),0);
    const button=(label,fn,primary=false)=>{
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;
      if(primary)b.className='litGo';
      return b;
    };
    let type=null;
    function status(){
      $('literacyOpen').textContent='My literacy pathway · '+tally()+'/20';
      $('litSave').textContent=log.saved?'Correct answers and badges stay in this browser. Clearing site data removes them. Finish a word to add it to your collection.':'Storage unavailable. Progress may last only until you leave. Print your certificates before closing.';
    }
    function show(html){
      type=null;page.innerHTML=html;status();book.scrollTop=0;
      page.querySelector('h2').focus({preventScroll:true});
    }
    function home(){
      log.sync();
      const n=tally(),all=n===20,earned=tracks.filter(log.complete).length;
      show('<section class="litHero"><small>LETTER SALVAGE / TRAINING DECK</small><h2 tabindex="-1">My literacy pathway</h2>'+
        '<p>Choose a sector. Find the word that fits each sentence, then spell it from memory. Take your time. Your flight stays separate.</p>'+
        '<strong>'+n+' / 20 words · '+earned+' / 4 badges</strong><progress max="20" value="'+n+'" aria-label="Words collected"></progress>'+
        (all?'<b>Word Navigator earned</b> '+cert('navigator'):'Collect four sector badges to earn the Word Navigator certificate.')+'</section>'+
        '<div class="litGrid">'+tracks.map((t,k)=>{
          const done=log.complete(t),i=log.next(t),n=log.total(t);
          return '<section style="--accent:'+t.colour+'">'+seal(t,!done)+'<small>SECTOR 0'+(k+1)+'</small><h3>'+t.name+'</h3>'+
            '<p>'+t.badge+' · '+(done?'Collected':n+' / 5 words')+'</p>'+
            '<button class="litGo" data-track="'+k+'">'+(done?'Practise again':i||log.step(t.items[0][0])?'Continue word '+(i+1):'Start sector')+'</button> '+(done?cert(t.id):'')+
            (n?'<details><summary>My words ('+n+')</summary>'+t.items.slice(0,n).map(([w],j)=>'<p><button data-review="'+k+'-'+j+'">Practise '+w+'</button> '+words[w]+'</p>').join('')+'</details>':'')+
            '<details><summary>Family writing challenge</summary><p>'+t.prompt+'</p></details></section>';
        }).join('')+'</div><p>For families and teachers, ask the learner to explain a choice, cover the word and write it in a new sentence. Certificates celebrate game practice.</p>');
    }
    function finish(t){
      show(back+'<section class="litFinish">'+seal(t)+'<small>SECTOR BADGE COLLECTED</small><h2 tabindex="-1">'+t.badge+'</h2><p>'+t.name+' complete. Your five words are ready to revisit.</p>'+cert(t.id)+
        '<h3>Try it on paper</h3><p>'+t.prompt+'</p>'+(tracks.every(log.complete)?'<h3>Word Navigator earned</h3>'+cert('navigator'):'')+'<p><button class="litGo" data-home>View my collection</button></p></section>');
    }
    function lesson(t,i,stage,review=false){
      const [word,sentence,a,b,cue,tip]=t.items[i];
      const heading=back+'<small class="litStep">'+t.name+' · Word '+(i+1)+' of 5</small>';
      const sentenceWith=sentence.replace('___',word.toLowerCase());
      if(stage===0){
        show(heading+'<h2 tabindex="-1">Which word fits?</h2><p class="litClue">'+sentence+'</p><div id="litChoices"></div><p id="litFeedback" role="status"></p><div id="litAction"></div>');
        const options=[a,b];options.splice((i+tracks.indexOf(t)+1)%3,0,word);
        for(const w of options)$('litChoices').append(button(w,()=>{
          if(!log.answer(t,i,0,w)){
            $('litFeedback').textContent=w+' — '+words[w]+' Try again. Look for a word with this meaning. '+cue;
            return;
          }
          status();
          $('litChoices').replaceChildren();
          $('litFeedback').textContent=sentenceWith+' '+tip;
          const next=button('Hide word and spell →',()=>lesson(t,i,1,review),true);
          $('litAction').append(next);next.focus();
        }));
        return;
      }
      show(heading+'<h2 tabindex="-1">Spell the missing word</h2><p class="litClue">'+sentence+'</p><p>'+cue+'</p>'+
        '<div id="litLetters" role="status" aria-live="polite"></div><p>Type or tap letters. You can reuse a tile.</p><div id="litTiles"></div>'+
        '<div id="litTools"></div><p id="litFeedback" role="status"></p><details><summary>Spelling hint</summary><p>'+tip+'</p><button id="litReveal">Show word to study</button></details>');
      let entered='';
      const feedback=$('litFeedback'),tiles=$('litTiles'),tools=$('litTools');
      function display(){
        $('litLetters').textContent=entered+'·'.repeat(word.length-entered.length);
        $('litLetters').setAttribute('aria-label',(entered.split('').join(' ')||'Blank')+', '+entered.length+' of '+word.length+' letters');
      }
      function check(){
        if(entered.length<word.length){const left=word.length-entered.length;feedback.textContent='Add '+left+' more letter'+(left===1?'':'s')+'.';return;}
        if(!log.answer(t,i,1,entered)){
          let j=0;while(j<word.length&&entered[j]===word[j])j++;
          feedback.textContent='Try again from letter '+(j+1)+'. '+tip;
          entered=entered.slice(0,j);display();return;
        }
        show(heading+'<section class="litFinish"><small>WORD COLLECTED</small><h2 tabindex="-1">'+word+'</h2><p>'+words[word]+'</p><p>'+sentenceWith+'</p><strong>'+log.total(t)+' / 5 words · '+t.badge+'</strong><div id="litAction"></div></section>');
        const last=i===t.items.length-1;
        $('litAction').append(button(review?'My collection':last?'See badge →':'Next word →',
          ()=>review?home():last?finish(t):lesson(t,i+1,log.step(t.items[i+1][0])===1?1:0),true));
      }
      type=key=>{
        if(key==='Enter'){check();return;}
        if(key==='Backspace')entered=entered.slice(0,-1);
        else if(key==='Clear')entered='';
        else if(entered.length<word.length)entered+=key;
        else{feedback.textContent='Check your spelling or remove a letter.';return;}
        feedback.textContent='';display();
      };
      const letters=[...new Set(word)];
      for(const ch of a+b+'EAIROST')if(letters.length<Math.max(7,new Set(word).size+2)&&!letters.includes(ch))letters.push(ch);
      for(const ch of letters.sort())tiles.append(button(ch,()=>type(ch)));
      tools.append(button('Delete',()=>type('Backspace')),button('Clear',()=>type('Clear')),button('Check spelling',check,true));
      $('litReveal').onclick=()=>{
        show(heading+'<h2 tabindex="-1">'+word+'</h2><p>'+tip+'</p><div id="litAction"></div>');
        $('litAction').append(button('Hide word and try again',()=>lesson(t,i,1,review),true));
      };
      display();
    }
    book.addEventListener('keydown',e=>{
      if(!type||award.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
      // Keep Enter and Space native on focused buttons and disclosure controls.
      if(e.key==='Enter'&&e.target.closest('button,summary'))return;
      if(e.key==='Enter'||e.key==='Backspace'||/^[a-z]$/i.test(e.key)){
        e.preventDefault();if(!e.repeat)type(e.key.length===1?e.key.toUpperCase():e.key);
      }
    });
    page.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-home'))home();
      if(b.dataset.track!==undefined){
        const t=tracks[Number(b.dataset.track)],i=Math.max(0,log.next(t));
        lesson(t,i,log.step(t.items[i][0])===1?1:0);
      }
      if(b.dataset.review){
        const [k,i]=b.dataset.review.split('-').map(Number);lesson(tracks[k],i,0,true);
      }
      if(b.dataset.award)certificate(b.dataset.award);
    });
    function clearName(){
      $('litName').value='';paper.replaceChildren();print.replaceChildren();
    }
    function certificate(id){
      const a=awards(log).find(item=>item.id===id);if(!a)return;
      clearName();
      paper.innerHTML='<small>WEBGAMEARENA &nbsp; / &nbsp; WORD DASH</small><h2>Certificate of literacy practice</h2><div>'+a.icons.map(t=>seal(t)).join('')+'</div><p>Presented to</p><strong dir="auto"></strong><h3>'+a.title+'</h3><p>'+a.detail+'</p><small>Game achievement · '+new Date().toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})+'</small>';
      paper.lastElementChild.before(root.WgaFounder.element());
   award.showModal();award.scrollTop=0;
    }
    $('litName').oninput=()=>{paper.querySelector('strong').textContent=$('litName').value;};
    $('litPrintBtn').onclick=()=>root.print();
    root.addEventListener('beforeprint',()=>{if(award.open)print.replaceChildren(...Array.from(paper.children,n=>n.cloneNode(true)));});
    root.addEventListener('afterprint',()=>print.replaceChildren());
    $('litBack').onclick=()=>{award.close();clearName();};
    award.onclose=()=>{if(!award.open)clearName();};
    root.addEventListener('pagehide',()=>{award.close();clearName();});
    $('litExit').onclick=()=>book.close();
    $('literacyOpen').onclick=()=>{book.showModal();home();};
    status();$('literacyOpen').hidden=false;
  }};
})(typeof window==='undefined'?globalThis:window);
