'use strict';
// All four worlds share the same actions and local controller preferences.
window.TempleController = ({mode,ui,buttons,pause,resume,recenter}) => {
  const stick = {x:0,y:0,turn:0,glide:false};
  const playing = () => mode()==='playing';
  const controller = window.MovementPad?.({
    storageKey:'wga_temple_controller_v1',
    steer:'Move · tilt to walk or run',
    south:'Jump',west:'Hold to glide',east:'Relic Blast',north:'Face forward',
    instructions:'Turn the camera with the right stick on standard controllers, or use LB and RB. Jump, then hold Glide to slow your descent.',
    activePlay:playing, menu:()=>ui.overlay,
    preferred:()=>mode()==='won' && ui.nextWorldBtn && !ui.nextWorldBtn.hidden ? ui.nextWorldBtn : ui.primaryBtn,
    allowed:button=>button.id!=='newRunBtn' && button.id!=='fullscreenBtn',
    back(menu,key){if(mode()==='paused' && (key==='start'||key==='east'))resume();},
    setPaused(value){if(value && playing())pause();},
    move(x,y){stick.x=x;stick.y=-y;},
    look(value){stick.turn=value;},
    jump(){buttons.jumpQueued=true;},
    fire(held){stick.glide=held;},
    dash(){buttons.blastQueued=true;},
    openMap:recenter
  });
  return {
    stick,
    poll(){
      controller?.poll();
      if(!playing()){
        stick.x=stick.y=stick.turn=0;
        stick.glide=false;
        buttons.blastQueued=false;
      }
    }
  };
};
