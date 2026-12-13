import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {inRing} from '../scenic-v30/footprint-support-v566.js';
import {sixthChannel} from '../scenic-v30/sankong-v596.js';
import {yingxia} from '../scenic-v30/yingxia-v596.js';

test('Yingxia joins both OSM cycleway endpoints above the channel',()=>{
 const {a,b,center,len,base,faces}=yingxia(geo,()=>0);
 assert.deepEqual(a,geo(120.4918496,22.4413271));
 assert.deepEqual(b,geo(120.4919754,22.4417502));
 assert.ok(len>.174&&len<.175);
 assert.ok(inRing(center,sixthChannel(geo)));
 assert.ok(base-.009>.007);
 for(const [,p,q,r] of faces){
  const u=p.map((v,i)=>v-q[i]),v=r.map((w,i)=>w-q[i]);
  assert.ok(Math.hypot(...u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-v[(i+1)%3]*u[(i+2)%3]))>1e-10);
 }
});
test('channel follows east bend but does not fill the gap up to the twin bridges',()=>{
 const ring=sixthChannel(geo);
 assert.ok(inRing(geo(120.496,22.44035),ring));
 assert.ok(inRing(geo(120.49725,22.4411),ring));
 for(const lat of [22.441365,22.441498])assert.ok(!inRing(geo(120.49739,lat),ring));
});
