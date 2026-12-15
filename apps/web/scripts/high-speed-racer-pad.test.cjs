const test=require('node:test'),assert=require('node:assert/strict');
const {create}=require('../public/games/_shared/gamepad.js');
function fixture(mapping='standard'){
  const pad={connected:true,mapping,buttons:Array.from({length:16},()=>({value:0})),axes:[0,0]};
  const frames=[],disconnects=[];
  const controller=create({navigator:{getGamepads:()=>[null,pad]}},{
    pedals:true,layout:()=>mapping?undefined:[7,1,2,3,4,5,6,-1],
    connected(){},disconnected(used){disconnects.push(used)},move(){},press(){},
    held(down,lt,rt){frames.push([lt,rt,down('south')])}
  });
  return {pad,frames,disconnects,poll:controller.poll};
}
test('partial throttle waits for neutral on connect and counts as active input',()=>{
  const {pad,frames,disconnects,poll}=fixture();
  pad.buttons[7].value=.31;poll();poll();assert.equal(frames.length,0);
  pad.buttons[7].value=0;poll();
  pad.buttons[7].value=.31;poll();assert.deepEqual(frames,[[0,.31,false]]);
  pad.connected=false;poll();assert.deepEqual(disconnects,[true]);
  pad.connected=true;poll();poll();assert.equal(frames.length,1);
  pad.buttons[7].value=0;poll();pad.buttons[6].value=.5;poll();
  assert.deepEqual(frames.at(-1),[.5,0,false]);
});
test('a remapped confirm button cannot double as a trigger',()=>{
  const {pad,frames,poll}=fixture('');
  poll();pad.buttons[7].value=1;poll();
  assert.deepEqual(frames,[[0,0,true]]);
});
