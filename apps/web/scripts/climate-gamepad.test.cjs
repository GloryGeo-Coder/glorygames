const test=require('node:test'),assert=require('node:assert/strict');
const {boot}=require('./helpers/climate-runtime.cjs');
function setup(){
 const r=boot();
 const pad={connected:true,mapping:'standard',buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]};
 r.win.document=r.doc;r.win.navigator={getGamepads:()=>[null,pad]};
 function press(i,value){pad.buttons[i].pressed=value;r.frame(20);}
 return {...r,pad,press,tap(i){press(i,true);press(i,false);},s:r.probe.state};
}
test('controller requires neutral input on first connection, respects locked missions and has an analogue dead zone',()=>{
 const r=setup();
 r.press(0,true);assert.equal(r.s.started,false);
 r.press(0,false);r.tap(15);assert.equal(r.s.index,0);
 r.tap(0);assert.equal(r.s.started,true);
 const p=r.s.player,start=p.x;
 r.pad.axes[0]=.22;r.frame(40);assert.equal(p.x,start);
 r.pad.axes[0]=.62;r.frame(50);assert.ok(Math.abs(p.vx-390*.72/2)<.01);
 r.press(14,true);assert.ok(p.vx<0);
 r.press(14,false);r.pad.axes[0]=0;r.frame(40);assert.equal(p.vx,0);
});
test('power buttons trigger once, Start takes precedence, disconnect pauses and reconnect cannot auto-resume',()=>{
 const r=setup();r.frame();r.tap(0);r.tap(2);r.tap(3);
 assert.ok(r.s.magnetTimer>0&&r.s.freezeTimer>0);
 r.pad.buttons[0].pressed=true;r.press(9,true);assert.ok(r.s.paused);assert.equal(r.s.shield,1);
 r.frame();assert.ok(r.s.paused);
 r.pad.buttons[0].pressed=false;r.press(9,false);r.tap(9);r.tap(0);assert.ok(r.s.shieldTimer>0);
 r.press(15,true);r.pad.connected=false;r.frame();assert.ok(r.s.paused);assert.equal(r.s.player.vx,0);
 r.pad.connected=true;r.press(0,true);assert.ok(r.s.paused);
 r.pad.buttons[15].pressed=false;r.press(0,false);r.tap(0);assert.equal(r.s.paused,false);
});
test('unsupported and blocked gamepad access preserve keyboard play',()=>{
 const r=setup();r.pad.mapping='';r.frame();r.tap(0);assert.equal(r.s.started,false);
 r.win.navigator.getGamepads=()=>{throw Error('blocked')};
 r.probe.begin();r.win.emit('keydown',{key:'ArrowLeft'});r.frame(35);assert.ok(r.s.player.vx<0);
});
test('an unfocused tab ignores input and never accepts a held start on refocus',()=>{
 const r=setup();r.doc.hasFocus=()=>false;r.frame();r.press(0,true);r.doc.hasFocus=()=>true;r.frame();
 assert.equal(r.s.started,false);r.press(0,false);r.tap(0);assert.ok(r.s.started);
});
