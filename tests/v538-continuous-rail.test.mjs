import test from 'node:test';import assert from 'node:assert/strict';
import {buildContinuousRail} from '../scenic-v30/continuous-rail-ribbons.js';
import {railwayPoints} from '../scenic-v30/county-geography.js';
import {TRANSPORT_STYLE} from '../scenic-v30/unified-transport-scale.js';
import {measureRoute} from '../scenic-v30/county-world-model.js';
const node=(x,z,d,rise=0)=>({x,z,d,rise,fit:.1,detail:.1});
test('fixed gauge on short spans, bends, grade changes and shared turn faces',()=>{
 const r=buildContinuousRail([node(0,0,0),node(0,.005,.005),node(0,.005,.005),node(0,1,1,.35),node(1,1,2,.35)],()=>true);
 assert.equal(r.width.segments,3);assert.equal(r.width.shortSegments,1);assert.equal(r.width.duplicates,1);assert.equal(r.width.joins,1);assert.equal(r.width.unresolved,0);
 for(const m of Object.values(r.meshes)){assert.ok(m.indices.length>3*24);assert.ok(m.vertices.every(Number.isFinite));assert.ok(m.indices.every(i=>i>=0&&i<m.vertices.length/3));}
 assert.ok(Math.abs(r.width.minGauge-.038)<1e-9);assert.ok(Math.abs(r.width.maxGauge-.038)<1e-9);
 // First very short section is drawn; its end cross section reaches z=.005.
 assert.ok(r.meshes.ballast.vertices.slice(12,24).some((v,i)=>i%3===2&&Math.abs(v-.005)<1e-9));
});
test('all nonduplicate source railway spans retained and width unchanged',()=>{
 const route=measureRoute(railwayPoints),nodes=route.points.map(([x,z],i)=>node(x,z,route.prefix[i]));
 const r=buildContinuousRail(nodes);
 assert.equal(r.width.segments+r.width.duplicates,nodes.length-1);assert.equal(r.width.unresolved,0);assert.ok(r.width.segments>50);
 assert.ok(Math.abs(r.width.minGauge-TRANSPORT_STYLE.railGauge)<1e-8&&Math.abs(r.width.maxGauge-TRANSPORT_STYLE.railGauge)<1e-8);
 assert.ok(Math.abs(r.width.minBallast-TRANSPORT_STYLE.railBallastFull)<1e-8&&Math.abs(r.width.maxBallast-TRANSPORT_STYLE.railBallastFull)<1e-8);
});
