import test from 'node:test';import assert from 'node:assert/strict';
import {OFFSHORE_ADMIN,OFFSHORE_FOCUS,DAPENG_BRIDGE_REFERENCE} from '../scenic-v30/offshore-admin-reference.js';
import {geo,countyTowns} from '../scenic-v30/county-geography.js';
test('eight source administrative parts stay outside main island and do not change towns',()=>{
 assert.equal(countyTowns.length,33);assert.equal(OFFSHORE_ADMIN.town,'T04');assert.equal(OFFSHORE_ADMIN.rings.length,8);assert.equal(OFFSHORE_ADMIN.status,'administrative-reference-only');
 let count=0;
 for(const ring of OFFSHORE_ADMIN.rings){assert.deepEqual(ring[0],ring.at(-1));for(const p of ring){count++;assert.ok(p[0]>120.825&&p[0]<120.828&&p[1]>21.755&&p[1]<21.762);assert.ok(geo(...p).every(Number.isFinite));}}
 assert.equal(count,66);assert.ok(OFFSHORE_ADMIN.sourceAreaM2>11000&&OFFSHORE_ADMIN.sourceAreaM2<11500);assert.equal(OFFSHORE_ADMIN.hotspotSamples,30);
 assert.ok(OFFSHORE_FOCUS[1]<21.8);
});
test('official bridge point and engineering dimensions remain independent of gameplay',()=>{assert.deepEqual(DAPENG_BRIDGE_REFERENCE.point,[120.45483,22.4492]);assert.equal(DAPENG_BRIDGE_REFERENCE.lengthM,579);assert.equal(DAPENG_BRIDGE_REFERENCE.widthM,30);assert.equal(DAPENG_BRIDGE_REFERENCE.status,'official-point-only');});
