import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {createStaticRenderPlan} from '../scenic-v30/static-render-v596.js';

const noMultiDraw={extensions:{has:()=>false}};
const build=(opts={})=>{
 const scene=new T.Scene(),meshes=[];
 const parent=new T.Group();scene.add(parent);
 const plan=createStaticRenderPlan(scene,{enabled:true,portableFallback:opts.portable,portableMerge:opts.merge});
 plan.attach(noMultiDraw);
 for(let i=0;i<5;i++){
  const geo=opts.shape?opts.shape(i):new T.BoxGeometry(1,2,3);
  if(opts.mutate&&i===2)geo.attributes.position.setX(0,geo.attributes.position.getX(0)+.5);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x444444+i*0x070707}));
  mesh.position.set(1+i*.9,1+i*.1,2);mesh.rotation.y=i*.3;mesh.scale.set(1,1+i*.05,1);mesh.castShadow=!!opts.shadow;mesh.receiveShadow=true;
  meshes.push(mesh);parent.add(mesh);
 }
 plan.addRoots('fixture',[parent]);
 const r=plan.finish();scene.updateMatrixWorld(true);
 return {scene,parent,meshes,r};
};
const close=(a,b,eps=2e-6)=>a.every((v,i)=>Math.abs(v-b[i])<eps);
const sourceTriangles=b=>b.meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);

function assertInstancesMatch(b){
 const [mesh]=b.scene.children.filter(m=>m.isInstancedMesh);
 assert.equal(mesh.count,5);
 const mat=new T.Matrix4(),col=new T.Color();
 for(let i=0;i<5;i++){
  mesh.getMatrixAt(i,mat);mat.premultiply(mesh.matrixWorld);
  assert.ok(close(mat.elements,b.meshes[i].matrixWorld.elements),'matrix '+i);
  mesh.getColorAt(i,col);assert.ok(close(col.toArray(),b.meshes[i].material.color.toArray()),'colour '+i);
 }
 return mesh;
}

test('portable instancing stays opt-in and preserves matrices, colours and triangles',()=>{
 let b=build();assert.equal(b.r.skipReason,'webgl-multi-draw-unavailable');assert.equal(b.parent.children.length,5);
 b=build({portable:true});
 assert.equal(b.r.portableBatches,1);assert.equal(b.r.removedDrawObjects,4);assert.equal(b.r.inputTriangles,60);assert.equal(b.r.outputTriangles,60);
 assertInstancesMatch(b);
});

test('shadow casters and non-box shapes are instanced with their shadow flags',()=>{
 const b=build({portable:true,shadow:true,shape:()=>new T.CylinderGeometry(.3,.5,1,9)});
 assert.equal(b.r.portableBatches,1);
 const mesh=assertInstancesMatch(b);
 assert.equal(mesh.castShadow,true);assert.equal(mesh.receiveShadow,true);
 assert.equal(b.r.outputTriangles,sourceTriangles(b));
});

test('a mismatching source vertex is never instanced with the others',()=>{
 const b=build({portable:true,mutate:true});
 const [mesh]=b.scene.children.filter(m=>m.isInstancedMesh);
 assert.equal(mesh.count,4);
 assert.ok(b.parent.children.includes(b.meshes[2]),'mutated mesh kept as original object');
});

test('merge level bakes unique shapes exactly: world positions, normals and colours',()=>{
 const shapes=[new T.BoxGeometry(1,2,3),new T.CylinderGeometry(.3,.5,1,7),new T.ConeGeometry(1,1,4),new T.IcosahedronGeometry(.5,1).toNonIndexed(),new T.SphereGeometry(.4,6,4)];
 const b=build({portable:true,merge:true,shadow:true,shape:i=>shapes[i]});
 assert.equal(b.r.portableMergedBatches,1);assert.equal(b.r.mergedParts,5);
 const merged=b.scene.children.find(m=>m.name.startsWith('static batch'));
 assert.equal(merged.castShadow,true);assert.equal(merged.material.vertexColors,true);
 const g=merged.geometry,P=g.attributes.position,C=g.attributes.color,N=g.attributes.normal;
 assert.equal(g.index.count/3,shapes.reduce((n,s)=>n+(s.index?.count??s.attributes.position.count)/3,0));
 let o=0;const v=new T.Vector3(),w=new T.Vector3(),nm=new T.Matrix3();
 for(const m of b.meshes){
  nm.getNormalMatrix(m.matrixWorld);
  for(let i=0;i<m.geometry.attributes.position.count;i++,o++){
   v.fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld);
   w.fromBufferAttribute(P,o).applyMatrix4(merged.matrixWorld);
   assert.ok(v.distanceTo(w)<2e-6,'position');
   v.fromBufferAttribute(m.geometry.attributes.normal,i).applyNormalMatrix(nm);
   w.fromBufferAttribute(N,o).applyNormalMatrix(new T.Matrix3().getNormalMatrix(merged.matrixWorld));
   assert.ok(v.distanceTo(w)<2e-6,'normal');
   assert.ok(close([C.getX(o),C.getY(o),C.getZ(o)],m.material.color.toArray()),'colour');
  }
 }
});

test('merge level still instances large repeated sets and merges the rest',()=>{
 const scene=new T.Scene(),parent=new T.Group();scene.add(parent);
 const plan=createStaticRenderPlan(scene,{enabled:true,portableFallback:true,portableMerge:true});plan.attach(noMultiDraw);
 const mat=new T.MeshStandardMaterial({color:'#88aa66'});
 for(let i=0;i<10;i++){const m=new T.Mesh(new T.BoxGeometry(),mat);m.position.set(i*.5,0,0);parent.add(m);}
 for(let i=0;i<3;i++){const m=new T.Mesh(new T.CylinderGeometry(.2,.2,1,5+i),mat);m.position.set(i,0,1);parent.add(m);}
 plan.addRoots('fixture',[parent]);const r=plan.finish();
 assert.equal(r.portableBatches,1);assert.equal(r.portableMergedBatches,1);assert.equal(parent.children.length,0);assert.equal(scene.children.filter(m=>m.isMesh).length,2);
 assert.equal(r.inputTriangles,r.outputTriangles);
});

test('vertex-coloured and plain parts never share an instanced batch',()=>{
 const scene=new T.Scene(),parent=new T.Group();scene.add(parent);
 const plan=createStaticRenderPlan(scene,{enabled:true,portableFallback:true});plan.attach(noMultiDraw);
 const geo=new T.BoxGeometry();geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(.5),3));
 for(let i=0;i<4;i++){const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:i<2}));m.position.x=i;parent.add(m);}
 plan.addRoots('fixture',[parent]);const r=plan.finish();
 assert.equal(r.portableBatches,2);
 for(const m of scene.children.filter(m=>m.isInstancedMesh))assert.equal(m.count,2);
});
