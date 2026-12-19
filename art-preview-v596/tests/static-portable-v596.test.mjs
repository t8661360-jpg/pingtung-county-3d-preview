import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {createStaticRenderPlan} from '../scenic-v30/static-render-v596.js';
const build=(opts={})=>{
 const scene=new T.Scene(),meshes=[];
 const parent=new T.Group();scene.add(parent);
 const plan=createStaticRenderPlan(scene,{enabled:true,portableFallback:opts.portable});
 plan.attach({extensions:{has:()=>false}});
 for(let i=0;i<5;i++){
  const geo=new T.BoxGeometry(1,2,3);
  if(opts.mutate&&i===2)geo.attributes.position.setX(0,geo.attributes.position.getX(0)+.5);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x444444+i*0x070707}));
  mesh.position.set(1+i,1,2);mesh.castShadow=!!opts.shadow;
  meshes.push(mesh);parent.add(mesh);
 }
 plan.addRoots('fixture',[parent]);
 return {scene,parent,meshes,r:plan.finish()};
};
test('portable instancing is opt-in, preserves five matrices, colours and all sixty triangles',()=>{
 let b=build();assert.equal(b.r.skipReason,'webgl-multi-draw-unavailable');assert.equal(b.parent.children.length,5);
 b=build({portable:true});
 assert.equal(b.r.portableBatches,1);assert.equal(b.r.removedDrawObjects,4);assert.equal(b.r.inputTriangles,60);assert.equal(b.r.outputTriangles,60);
 b.scene.updateMatrixWorld(true);
 const [mesh]=b.scene.children.filter(m=>m.isInstancedMesh);assert.equal(mesh.count,5);
 const mat=new T.Matrix4(),col=new T.Color();
 for(let i=0;i<5;i++){
  mesh.getMatrixAt(i,mat);mat.premultiply(mesh.matrixWorld);
  assert.ok(mat.equals(b.meshes[i].matrixWorld));
  mesh.getColorAt(i,col);assert.ok(col.toArray().every((v,j)=>Math.abs(v-b.meshes[i].material.color.toArray()[j])<2e-6));
 }
});
test('portable batching rejects shadow casters and any mismatching source vertex',()=>{
 assert.equal(build({portable:true,shadow:true}).r.portableBatches,0);
 assert.equal(build({portable:true,mutate:true}).r.portableBatches,0);
});
