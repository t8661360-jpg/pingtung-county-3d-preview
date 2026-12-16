import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {mountTrunkBatches} from '../scenic-v30/trunk-batch-v596.js';

function fixture(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.2,500);
 const g=new T.CylinderGeometry(.1,.1,1,6),mat=new T.MeshStandardMaterial();
 const tiles=[0,16,32].map(x=>{
  const m=new T.InstancedMesh(g,mat,2);
  m.name='原創綠帶同材質樹木分區實例';
  m.position.set(x,0,0);m.castShadow=m.receiveShadow=true;
  for(let i=0;i<2;i++)m.setMatrixAt(i,new T.Matrix4().makeTranslation(.035+i,.2,.34));
  m.computeBoundingSphere();scene.add(m);return m;
 });
 scene.updateMatrixWorld();
 cam.position.set(16,0,100);
 const calls=[],renderer={renderBufferDirect(c,s,g,m,o){calls.push(o)}};
 return {scene,tiles,cam,calls,renderer,plan:(on=true)=>mountTrunkBatches(scene,tiles,renderer,cam,on)};
}
test('overview trunks preserve all Float32 source instances and submit shadow tiles',()=>{
 const {scene,tiles,cam,renderer,calls,plan}=fixture();
 const source=tiles.map(m=>m.instanceMatrix.array.slice());
 const p=plan();p.update(true);
 assert.equal(p.receipt.saved,2);
 const batch=scene.children.at(-1);
 assert.equal(batch.count,6);assert.equal(batch.castShadow,false);assert.equal(batch.receiveShadow,true);
 assert.equal(batch.visible,true);assert.ok(p.receipt.maxError<=2e-6);
 const shadow=new T.OrthographicCamera();
 tiles.forEach((m,i)=>{
  for(let j=0;j<2;j++){
   const a=new T.Matrix4(),b=new T.Matrix4();
   m.getMatrixAt(j,a);batch.getMatrixAt(i*2+j,b);
   for(let k=0;k<16;k++){
    const delta=k>=12&&k<=14?m.position.getComponent(k-12)-batch.position.getComponent(k-12):0;
    assert.ok(Math.abs(a.elements[k]-b.elements[k]+delta)<=2e-6);
   }
  }
  renderer.renderBufferDirect(cam,scene,m.geometry,m.material,m);
  renderer.renderBufferDirect(shadow,scene,m.geometry,m.material,m);
  assert.deepEqual(m.instanceMatrix.array,source[i]);
 });
 assert.deepEqual(calls,tiles);
 p.update(false);assert.equal(batch.visible,false);
 renderer.renderBufferDirect(cam,scene,null,null,tiles[0]);
 assert.equal(calls.length,4);
});
test('partial frustum and hidden tiles fall back to original culling',()=>{
 const {tiles,cam,plan}=fixture(),p=plan();
 cam.position.set(0,0,10);p.update(true);assert.equal(p.receipt.saved,0);
 cam.position.z=100;p.update(true);assert.equal(p.receipt.saved,2);
 tiles[1].visible=false;p.update(true);assert.equal(p.receipt.saved,0);
});
test('disable switch leaves renderer untouched and distinct materials stay separate',()=>{
 const {renderer,tiles,plan}=fixture(),original=renderer.renderBufferDirect;
 assert.equal(plan(false).receipt.groups,0);assert.equal(renderer.renderBufferDirect,original);
 for(const m of tiles)m.material=m.material.clone();
 assert.equal(plan().receipt.groups,0);assert.equal(renderer.renderBufferDirect,original);
});
test('submission hook is absent outside overview and while no group qualifies',()=>{
 const {tiles,cam,renderer,plan}=fixture(),original=renderer.renderBufferDirect,p=plan();
 assert.equal(renderer.renderBufferDirect,original);
 p.update(true);assert.notEqual(renderer.renderBufferDirect,original);
 const hook=renderer.renderBufferDirect;
 p.update(true);assert.equal(renderer.renderBufferDirect,hook);
 tiles[0].material.visible=false;p.update(true);assert.equal(renderer.renderBufferDirect,original);
 tiles[0].material.visible=true;p.update(true);assert.equal(p.receipt.saved,2);
 cam.layers.set(2);p.update(true);assert.equal(p.receipt.saved,0);
 cam.layers.set(0);p.update(true);assert.equal(p.receipt.saved,2);
 cam.zoom=10;cam.updateProjectionMatrix();p.update(true);
 assert.equal(renderer.renderBufferDirect,original);
 cam.zoom=1;cam.updateProjectionMatrix();p.update(true);assert.equal(p.receipt.saved,2);
 p.update(false);assert.equal(renderer.renderBufferDirect,original);
});
test('later profiling wrapper survives fallback and re-entry without recursion',()=>{
 const {tiles,scene,renderer,cam,calls,plan}=fixture(),p=plan();
 p.update(true);
 const hook=renderer.renderBufferDirect;
 const profiler=(...args)=>hook.call(renderer,...args);
 renderer.renderBufferDirect=profiler;
 p.update(false);assert.equal(renderer.renderBufferDirect,profiler);
 renderer.renderBufferDirect(cam,scene,null,null,tiles[0]);
 p.update(true);renderer.renderBufferDirect(cam,scene,null,null,tiles[0]);
 assert.equal(calls.length,1);
 renderer.renderBufferDirect=hook;p.update(false);
 assert.notEqual(renderer.renderBufferDirect,hook);
});
test('stationary camera reuses sphere tests and movement invalidates them',()=>{
 const {cam,tiles,plan}=fixture(),p=plan();
 let reads=0;
 const tile=tiles[0],sphere=tile.boundingSphere;
 Object.defineProperty(tile,'boundingSphere',{get(){reads++;return sphere}});
 p.update(true);assert.ok(reads>0);
 const warm=reads;
 p.update(true);assert.equal(reads,warm);
 cam.position.x+=.1;p.update(true);assert.ok(reads>warm);
});
