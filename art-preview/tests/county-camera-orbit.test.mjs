import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyMapOrbit,wrapBearing} from '../scenic-v30/county-camera-orbit.js';
import {mountMapGestures} from '../scenic-v30/map-gestures.js';
test('full orbit preserves view target and radius; pitch remains above terrain',()=>{
 const v=applyMapOrbit(12,16,21,Math.PI/2,0);
 assert.ok(Math.abs(v.x-16)<1e-8&&Math.abs(v.z+12)<1e-8&&Math.abs(v.height-21)<1e-8);
 const exact=applyMapOrbit(12,16,21);assert.deepEqual(exact,{x:12,z:16,height:21});
 for(const angle of [Number.MAX_VALUE,-Number.MAX_VALUE]){
  const b=applyMapOrbit(12,16,21,wrapBearing(123456),angle);
  assert.ok(b.height>0&&Math.hypot(b.x,b.z)>1);
  assert.ok(Math.abs(Math.hypot(b.x,b.z,b.height)-29)<1e-8);
 }
});
test('right drag or two-finger twist never emits a navigation tap; ordinary tap still works',()=>{
 const run={};const log=[];const canvas={setPointerCapture(){},addEventListener(k,v){run[k]=v;}};
 mountMapGestures(canvas,{tap:()=>log.push('tap'),pan:()=>log.push('pan'),zoom:()=>log.push('zoom'),orbit:()=>log.push('orbit'),twist:a=>log.push(a)});
 const e=(id,x,y,kind='touch',button=0)=>({pointerId:id,clientX:x,clientY:y,pointerType:kind,button});
 run.pointerdown(e(1,30,20,'mouse',2));run.pointermove(e(1,80,90,'mouse',2));run.pointerup(e(1,80,90,'mouse',2));
 run.pointerdown(e(2,20,20));run.pointerdown(e(3,90,20));run.pointermove(e(3,68,70));run.pointerup(e(3,68,70));run.pointermove(e(2,20,51));run.pointerup(e(2,20,51));
 assert.equal(log.filter(x=>x==='orbit').length,1);assert.equal(log.filter(x=>typeof x==='number').length,1);assert.ok(!log.includes('tap'));
 run.pointerdown(e(4,10,10));run.pointerup(e(4,10,10));assert.equal(log.at(-1),'tap');
});
