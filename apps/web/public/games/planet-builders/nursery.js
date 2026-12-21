// Only the fitted sail sizes and gust choices persist. Rebuild each nest on load.
const WindNursery=(()=>{
  const wind=[2,6,3],gusts=[1,2,1,1,2,1],targets=[6,5,5];
  const pairs=[[0,1],[1,2],[0,2]],names=['Pine','Falls','Ember'];
  const fresh=()=>({active:false,started:false,sails:'',orders:''});
  function validSails(s){
    return typeof s==='string'&&/^[1-3]{0,3}$/.test(s)&&[...s].every((n,i)=>n*wind[i]===6);
  }
  function flow(orders){
    if(typeof orders!=='string'||!/^[012]{0,6}$/.test(orders))return null;
    const fill=[0,0,0];
    const allowed=(i,t)=>String(i)!==orders[t-1]&&pairs[i].every(k=>fill[k]+gusts[t]<=targets[k]);
    for(let t=0;t<orders.length;t++){
      const i=+orders[t];
      if(!allowed(i,t))return null;
      for(const k of pairs[i])fill[k]+=gusts[t];
    }
    const done=orders.length===gusts.length;
    return {fill,done,next:done?[]:[0,1,2].filter(i=>allowed(i,orders.length))};
  }
  function advice(orders){
    const f=flow(orders);
    if(!f)return null;
    if(f.done)return '';
    for(const i of f.next){
      const suffix=advice(orders+i);
      if(suffix!==null)return i+suffix;
    }
    return null;
  }
  function restore(s){
    const n=s.nursery;
    if(s.harbour.built!==3||!n||typeof n.started!=='boolean'||!validSails(n.sails)||
       !flow(n.orders)||(!n.started&&n.sails)||(n.orders&&n.sails.length!==3))return fresh();
    return {active:s.harbour.active&&n.active===true,started:n.started,sails:n.sails,orders:n.orders};
  }
  return {wind,names,targets,pairs,gusts,fresh,flow,advice,restore,validSails};
})();
if(typeof module!=='undefined')module.exports=WindNursery;
