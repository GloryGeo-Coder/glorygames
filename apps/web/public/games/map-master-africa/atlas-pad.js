'use strict';
window.AtlasPad = ({view,engine,active,selectMap,openMenu,closePanels,exploring}) => {
  if (!window.MovementPad) return;
  const $=id=>document.getElementById(id), svg=$('atlas'), G=window.AtlasGeometry;
  const panel=()=>document.querySelector('.scrim:not([hidden])');
  const currentPanel=()=>$('geoAward').open?$('geoAward'):$('geoBook').open?$('geoBook'):panel();
  const feedback=()=>!exploring() && engine.state.phase==='feedback';
  const type=()=>exploring()?'explore':engine.question().type;
  const digits=document.createElement('div');
  digits.id='padDigits';
  digits.hidden=true;
  $('numberAnswer').after(digits);
  for(const key of '1234567890.-⌫'){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=key;
    button.onclick=()=>{
      const field=$('numberAnswer');
      field.value=key==='⌫'?field.value.slice(0,-1):field.value+key;
      field.dispatchEvent(new Event('input',{bubbles:true}));
    };
    digits.append(button);
  }

  const ring=document.createElementNS(svg.namespaceURI,'g');
  ring.setAttribute('class','padCursor');
  ring.setAttribute('aria-hidden','true');
  for(const radius of [12,12,2]){
    const c=document.createElementNS(svg.namespaceURI,'circle');
    c.dataset.radius=radius;
    ring.append(c);
  }
  let cursor, selected, context='', onMap=false, engaged=false, disconnected=false;
  let direction='', shoulder=0, repeat=0, last=0, frame;
  function draw(){
    const box=view.view;
    const scale=G.fit(svg.clientWidth,svg.clientHeight,box).scale;
    if(!scale) return;
    const margin=14/scale;
    const dx=cursor.x-G.clamp(cursor.x,box.x+margin,box.x+box.w-margin);
    const dy=cursor.y-G.clamp(cursor.y,box.y+margin,box.y+box.h-margin);
    if(dx||dy) view.pan(dx,dy);
    if(ring.parentNode!==svg) svg.append(ring);
    for(const c of ring.children)c.setAttribute('r',c.dataset.radius/scale);
    ring.setAttribute('transform','translate('+cursor.x+' '+cursor.y+')');
  }
  function controls(){
    const area=currentPanel() || document.querySelector('.app-shell');
    const query=currentPanel()?'button,select,summary':'.task-panel button,.task-panel select,.task-panel summary,#hintBtn,#findBtn,#keyBtn,#resetViewBtn';
    return [...area.querySelectorAll(query)].filter(el=>!el.disabled && el.getClientRects().length &&
      !el.matches('#printReportBtn,#geoPrintBtn,#submitBtn,#restartBtn,#chatBtn,.wga-tab-fullscreen'));
  }
  function focus(el){
    selected?.classList.remove('atlasFocus');
    selected=el;
    if(!el)return;
    el.classList.add('atlasFocus');
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function switchMode(map){
    onMap=map;
    focus(null);
    if(map){
      const box=view.view;
      cursor ||= {x:box.x+box.w/2,y:box.y+box.h/2};
      if(['cell','route'].includes(type()))cursor=G.cell(G.cellAt(cursor)||'C3');
      svg.focus({preventScroll:true});
      draw();
    }else{
      ring.remove();
      const list=controls();
      focus(list.find(el=>el.matches('#startBtn,#beginBtn,#continueBtn,#nextMissionBtn,#countrySelect,#choiceList button,#junctionChoices button,#featureChoices button,#padDigits button,form select,#atlasModeSelect'))||list[0]);
    }
  }
  function sync(){
    const dialog=currentPanel();
    const id=dialog?.id || [view.mode,exploring()?'atlas':engine.question().id,engine.state.phase].join('/');
    if(id!==context){
      context=id;
      cursor=null;
      switchMode(!dialog && active() && !feedback() && ['explore','cell','route','country','province','coordinate'].includes(type()));
    }else if(!onMap && (!selected?.isConnected || selected.disabled || !selected.getClientRects().length)){
      switchMode(false);
    }
  }
  function engage(){
    engaged=true;
    digits.hidden=false;
    sync();
  }
  function release(event){
    if(event && digits.contains(event.target))return;
    engaged=false;
    focus(null);
    ring.remove();
    digits.hidden=true;
    direction=context='';
    shoulder=0;
  }
  function cycle(step){
    const list=selected;
    list.selectedIndex=(list.selectedIndex+step+list.length)%list.length;
    list.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function move(x,y){
    disconnected=false;
    const now=performance.now(),dt=Math.min(.05,(now-last)/1000);
    last=now;
    if(Math.max(Math.abs(x),Math.abs(y))<.16){direction='';return;}
    engage();
    const horizontal=Math.abs(x)>Math.abs(y), step=Math.sign(horizontal?x:y);
    const key=(horizontal?'x':'y')+step;
    const fresh=direction!==key;
    direction=key;
    if(onMap && !['cell','route'].includes(type())){
      const box=view.view, e=view.extent;
      cursor.x=G.clamp(cursor.x+x*dt*box.w*.62,e.x,e.x+e.w);
      cursor.y=G.clamp(cursor.y+y*dt*box.h*.62,e.y,e.y+e.h);
      draw();
      return;
    }
    if(!fresh && now<repeat)return;
    repeat=now+(fresh?420:145);
    if(onMap){
      const axis=horizontal?'x':'y';
      cursor[axis]=G.clamp(cursor[axis]+step,.5,4.5);
      draw();
    }else if(horizontal && selected?.tagName==='SELECT')cycle(step);
    else {
      const list=controls();
      focus(list[(list.indexOf(selected)+step+list.length)%list.length]);
    }
  }
  function confirm(){
    engage();
    if(onMap){
      const r=svg.getBoundingClientRect(), p=G.screen(cursor,r.width,r.height,view.view);
      const point=view.locate({clientX:r.left+p.x,clientY:r.top+p.y});
      selectMap(point);
      if(exploring() && (point.country||point.province)){
        $('countryDetail').scrollIntoView({block:'nearest'});
      }
      if(type()==='coordinate')switchMode(false);
    }else if(selected?.tagName==='SELECT')cycle(1);
    else selected?.click();
  }
  function back(){
    const d=currentPanel();
    if(!d){if(active())openMenu();return;}
    if(d.id==='menu'){
      if(exploring())closePanels();
      else if(engine.state.phase!=='home')$('startBtn').click();
      return;
    }
    d.querySelector('#briefMenuBtn,#homeBtn,#closeSearchBtn,#closeKeyBtn,#closeReportBtn,#geoClose,#geoAwardClose')?.click();
  }
  const pad=window.MovementPad({
    storageKey:'wga_atlas_controller_v1',
    activePlay:()=>!$('padPanel').open && (active()||!!currentPanel()),
    selectable:()=>!$('menu').hidden,
    south:'Select / confirm',west:'Map or answers',east:'Back / menu',north:'Map key',
    instructions:'Move the gold cursor with the stick or D-pad. LB / RB zoom out or in. In answers use up/down to move and left/right to change a field. Find and Hint count as guided practice.',
    move, jump:confirm, dash:back, fire(){},
    use(){if(active()&&!feedback()){engage();switchMode(!onMap);}},
    openMap(){if(active())$('keyBtn').click();else if(!$('keyPanel').hidden)back();},
    look(value){
      if(Math.abs(value)<.4){shoulder=0;return;}
      if(shoulder||!active()||feedback())return;
      shoulder=Math.sign(value);
      engage();
      if(!onMap)switchMode(true);
      view.zoom(shoulder>0?1.45:1/1.45,cursor);
      draw();
    },
    release(){disconnected=true;release();},
    setPaused(){if(disconnected){if(active())openMenu();}else back();}
  });
  function poll(){
    pad.poll();
    if(engaged && !$('padPanel').open)sync();
    frame=requestAnimationFrame(poll);
  }
  for(const event of ['pointerdown','keydown'])document.addEventListener(event,release,true);
  poll();
  return {dispose(){
    cancelAnimationFrame(frame);
    for(const event of ['pointerdown','keydown'])document.removeEventListener(event,release,true);
    release();
  }};
};
