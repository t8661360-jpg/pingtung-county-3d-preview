import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {execFileSync} from 'node:child_process';
const rows=[];
for(const path of process.argv.slice(2)){
 const root=path+'/scenic-v30/',T=await import(root+'vendor/three/build/three.module.min.js');
 const {mountTrunkBatches}=await import(root+'trunk-batch-v596.js');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.2,3500);
 cam.position.z=600;
 const g=new T.CylinderGeometry(.1,.1,1,6),m=new T.MeshStandardMaterial();
 const tiles=Array.from({length:82},(_,i)=>{
  const o=new T.InstancedMesh(g,m,4);o.name='原創綠帶同材質樹木分區實例';
  o.position.set(i%9*16,0,Math.floor(i/9)*16);scene.add(o);return o;
 });
 scene.updateMatrixWorld();
 let submitted=0;
 const renderer={renderBufferDirect(){submitted++}},original=renderer.renderBufferDirect;
 const plan=mountTrunkBatches(scene,tiles,renderer,cam,true);
 assert.equal(plan.receipt.tiles,81);assert.equal(plan.receipt.groups,9); // 9 x 9 grid plus one isolated tile
 const draw=Array.from({length:1575},(_,i)=>tiles[i]||{isInstancedMesh:i%4===0});
 const frame=()=>{for(const obj of draw)renderer.renderBufferDirect(cam,scene,g,m,obj,null)};
 const measure=(f,n)=>{
  const times=[];
  for(let r=0;r<11;r++){
   const start=performance.now();
   for(let i=0;i<n;i++)f();
   if(r>1)times.push(1000*(performance.now()-start)/n);
  }
  return times.sort((a,b)=>a-b)[4];
 };
 for(const overview of [true,false]){
  plan.update(overview);
  submitted=0;frame();
  assert.equal(submitted,1575-(overview?81:0));
  rows.push({sha:execFileSync('git',['-C',path,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),overview,original:renderer.renderBufferDirect===original,updateUs:measure(()=>plan.update(overview),3000),dispatchUs:measure(frame,400)});
 }
}
console.log(JSON.stringify({node:process.version,synthetic:true,rows},null,2));
