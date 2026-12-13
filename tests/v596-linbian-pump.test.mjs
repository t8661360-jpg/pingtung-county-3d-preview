import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {inRing} from '../scenic-v30/footprint-support-v566.js';
import {sixthChannel} from '../scenic-v30/sankong-v596.js';
import {linbianPump} from '../scenic-v30/linbian-pump-v596.js';

test('Linbian axis crosses the channel and both roofs stay within dry station grounds',()=>{
 const {ring,a,b,faces}=linbianPump(geo,()=>0);
 const water=sixthChannel(geo);
 assert.equal(ring.length,9);
 assert.deepEqual(a,geo(120.4896943,22.442707));
 assert.deepEqual(b,geo(120.4895398,22.4423688));
 assert.ok(inRing(a.map((v,i)=>(v+b[i])/2),water));
 assert.ok(!inRing(a,water)&&!inRing(b,water));
 const roofs=faces.filter(([color])=>color===0x337f84);
 assert.equal(roofs.length,20);
 for(const [x,,z] of roofs.flatMap(f=>f.slice(1))){
  assert.ok(inRing([x,z],ring));
  assert.ok(!inRing([x,z],water));
 }
});
test('station rejects unsupported ground and has a closed site plan without excess fill',()=>{
 assert.equal(linbianPump(geo,()=>NaN),null);
 assert.equal(linbianPump(geo,x=>x),null);
 const {ring,faces}=linbianPump(geo,()=>0);
 const area=poly=>Math.abs(poly.reduce((s,[x,z],i)=>{
  const [u,v]=poly[(i+1)%poly.length];
  return s+x*v-u*z;
 },0))/2;
 const fill=faces.filter(([c])=>c===0xdfd1b3).reduce((s,f)=>s+area(f.slice(1).map(([x,,z])=>[x,z])),0);
 assert.ok(Math.abs(fill-area(ring))<1e-9);
});
