'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const B=require('../public/games/space-dodger/vendor/babylon-9.31.0.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const context=vm.createContext({BABYLON:B,innerWidth:1366,innerHeight:768});
for(const src of ['predators','dawn-scene','trap-scene']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/games/safari-tycoon/'+src+'.js'),'utf8'),context);
}
function group(parent,x=0,y=0,z=0){
 const n=new B.TransformNode('test',scene);n.parent=parent;n.position.set(x,y,z);return n;
}
function place(root,x,y,k,turn,pitch,z){
 root.position.set(x-800,450-y,z);root.scaling.setAll(k);
 root.rotationQuaternion=B.Quaternion.RotationAxis(B.Axis.X,pitch).multiply(B.Quaternion.RotationAxis(B.Axis.Y,turn));
}
const noop=()=>{},fx={save:noop,restore:noop,fillRect:noop,createLinearGradient:()=>({addColorStop:noop})};
const create=()=>context.trapWildlife(group,place,noop,null,fx,noop,scene);
const animate=create();
const live=()=>scene.meshes.filter(m=>m.isEnabled());
let frames=0,peak=0,largest=0,worst;
const coats=new Map();
try{
 for(const width of [1366,390]){
   context.innerWidth=width;context.innerHeight=width===390?844:768;
   for(const dawn of [false,true])for(let j=0;j<3;j++){
     const prev=new Map(),w={watch:true,j,dawn,site:812};
     for(let step=0;step<=180;step++){
       frames++;w.u=step/180;w.sun=(j+w.u)/3;
       animate(w,w.u*(dawn?[9,10,18][j]:12));
       const meshes=live();peak=Math.max(peak,meshes.length);
       assert.equal(meshes.length,dawn&&j===2?18:6);
       for(const m of meshes){
         const matrix=m.computeWorldMatrix(true);assert.ok(matrix.m.every(Number.isFinite));
         if(!m.name.startsWith('Patrol skin'))continue;
         const points=m.getVerticesData('position'),normal=m.getVerticesData('normal');
         if(!step){
           const a=m.getVerticesData('coat');assert.ok(a.every(Number.isFinite));coats.set(m.name,a.slice());
           assert.equal(a.length,points.length/3*4);
         }
         const before=prev.get(m);
         for(let k=0;k<points.length;k++){
           if(!Number.isFinite(points[k]+normal[k]))throw Error('Bad pose '+m.name);
           if(before&&Math.abs(points[k]-before[k])>largest){
             largest=Math.abs(points[k]-before[k]);worst=[m.name,step,dawn,width,k];
           }
         }
         prev.set(m,points.slice());
       }
     }
     animate(null,0);assert.equal(live().length,0);
   }
 }
 // Construct each rig directly at the saved scent/portrait pose. Coat
 // coordinates must agree with a run that began at the start of the walk.
 const resume=create();
 for(let j=0;j<3;j++){
   resume({watch:true,j,site:812,dawn:true,u:j===2?.74:.41,sun:.95},16);
   for(const m of live())if(coats.has(m.name))assert.deepEqual(m.getVerticesData('coat'),coats.get(m.name));
   resume(null,0);
 }
 assert.equal(coats.size,5);
 assert.ok(largest<18,'skin displacement '+largest+' '+worst);
 console.log('PASS',frames,'sampled frames, five stable coats, finite mesh and joint values, peak',peak,'enabled predator meshes. Largest local vertex step',largest.toFixed(2));
}finally{engine.dispose()}
