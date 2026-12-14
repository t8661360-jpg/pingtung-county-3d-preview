import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {captureRenderCost} from '../scripts/qa-render-cost-v596.mjs';

test('diagnostic discovery preserves an owned scene post-render hook and labels unavailable GPU timing',async()=>{
 const saved=Object.fromEntries(['window','document','__probeTestThree'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 const batchBefore=T.BatchedMesh.prototype.onBeforeRender;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),canvas={};let originalAfterCalls=0;
 const ownedAfter=()=>{originalAfterCalls++;};scene.onAfterRender=ownedAfter;
 const renderer={domElement:canvas,info:{render:{calls:2,triangles:24}},getContext:()=>({RENDERER:0,getParameter:()=> 'test renderer',getExtension:()=>null}),render(s,c){s.updateMatrixWorld();s.onBeforeRender(this,s,c);s.onAfterRender(this,s,c);}};
 globalThis.window={};globalThis.document={querySelector:()=>canvas};globalThis.__probeTestThree=T;
 // Execute the same browser callback against Three objects without a WebGL
 // device; only the import-map resolution is supplied by this fixture.
 const run=async(fn,arg)=>{const source=fn.toString().replace("await import('three')",'globalThis.__probeTestThree');return await (0,eval)('('+source+')')(arg);};
 const page={evaluate:run,async waitForFunction(fn,arg){for(let i=0;i<30;i++){if(await run(fn,arg))return;renderer.render(scene,camera);}throw Error('fixture did not reach the expected frame');}};
 try{
  const first=await captureRenderCost(page,{frames:5});
  assert.equal(first.available,true);assert.equal(first.diagnosticOnly,true);assert.equal(first.frames.length,5);
  assert.equal(first.capabilities.gpuTimer,false);assert.ok(first.frames.every(f=>f.gpuElapsedMs===null&&f.gpuStatus==='unsupported'));
  assert.equal(scene.onAfterRender,ownedAfter);assert.ok(originalAfterCalls>=6);
  const second=await captureRenderCost(page,{frames:2});assert.equal(second.frames.length,2);assert.equal(scene.onAfterRender,ownedAfter);
 }finally{
  T.BatchedMesh.prototype.onBeforeRender=batchBefore;
  for(const [key,descriptor] of Object.entries(saved)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
 }
});
