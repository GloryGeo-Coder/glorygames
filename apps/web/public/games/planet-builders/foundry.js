// The only durable puzzle data is the sequence of heats and forged parts.
const FoundryLine=(()=>{
  const recipes=[
    {name:'Sun',target:[2,2,3],limit:4},
    {name:'Reef',target:[3,4,5],limit:6},
    {name:'Flame',target:[6,6,5],limit:8}
  ];
  const letters='ABC';
  const fresh=()=>({active:false,started:false,moves:''});
  function stroke(heat,press,step){
    return heat.map((v,k)=>Math.max(0,v+(k===press?2:k===(press+step)%3?1:-1)));
  }
  function read(moves){
    if(typeof moves!=='string'||!/^[ABCF]{0,21}$/.test(moves))return null;
    let gear=0,turn=0,heat=[0,0,0],match=false,failed='',step=1;
    for(const c of moves){
      if(gear===3||failed||match!==(c==='F'))return null;
      if(match){
        gear++;heat=[0,0,0];turn=0;match=false;
      }else{
        heat=stroke(heat,letters.indexOf(c),step);
        turn++;
        const {target,limit}=recipes[gear];
        match=heat.every((v,k)=>v===target[k]);
        if(Math.max(...heat)>6)failed='Overheated';
        else if(!match&&turn===limit)failed='Steam depleted';
      }
      step=gear===1||gear===2&&turn%2?2:1;
    }
    const recipe=recipes[gear],done=gear===3;
    const next=failed||done?'':match?'F':letters;
    return {gear,turn,heat,match,failed,recipe,done,step,next,
      perfect:done&&moves.length===18,
      previews:next===letters?[0,1,2].map(i=>stroke(heat,i,step)):[]};
  }
  // Breadth first search to the next part only. Turn determines flow direction.
  function hint(moves){
    const p=read(moves);
    if(!p||p.failed)return null;
    if(p.done)return '';
    const queue=[''],seen=new Set();
    for(let i=0;i<queue.length;i++){
      const path=queue[i],q=read(moves+path);
      if(q.match)return path+'F';
      const key=q.turn+':'+q.heat;
      if(q.failed||seen.has(key))continue;
      seen.add(key);
      for(const c of q.next)queue.push(path+c);
    }
    return null;
  }
  function restore(s,steamworks){
    const f=s.foundry;
    if(!s.steam?.started||!steamworks.read(s.steam.moves)?.done||
      typeof f?.started!=='boolean'||(!f.started&&f.moves)||!read(f.moves))return fresh();
    return {active:s.steam.active===true&&f.active===true,started:f.started,moves:f.moves};
  }
  return {fresh,recipes,letters,read,hint,restore};
})();
if(typeof module!=='undefined')module.exports=FoundryLine;
