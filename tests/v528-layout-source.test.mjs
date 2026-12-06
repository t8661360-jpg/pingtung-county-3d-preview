import test from 'node:test';import assert from 'node:assert/strict';
import {chooseVenueLayout} from '../scenic-v30/venue-compact-layout.js';
import {TAI24_SOURCE} from '../scenic-v30/tai24-source-reference.js';
test('compact welfare plot preserves identity, county and clearance callback',()=>{
 const calls=[];const v=chooseVenueLayout((c,t,r,range)=>{calls.push({c,t,r,range});return r<1.5?[1,2]:null},[0,0],'T22',1);
 assert.ok(v.compact);assert.ok(v.radius<1.5);assert.deepEqual(v.point,[1,2]);assert.ok(calls.every(c=>c.t==='T22'&&c.range<=18));
 assert.equal(chooseVenueLayout(()=>null,[0,0],'T03',3),null);
});
test('official Taiwan 24 horizontal reference preserves both endpoints and candidate status',()=>{
 const {points,status,lengthM,maxSampleDeviationM}=TAI24_SOURCE;
 assert.equal(points.length,262);assert.deepEqual(points[0],[120.478722,22.665361]);assert.deepEqual(points.at(-1),[120.759468,22.730605]);
 assert.equal(status,'reference-only');assert.ok(lengthM>47000&&lengthM<48000);assert.ok(maxSampleDeviationM<18);
 assert.ok(points.every(p=>p.length===2&&p.every(Number.isFinite)));
});
