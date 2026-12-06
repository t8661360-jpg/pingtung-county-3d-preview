import test from 'node:test';import assert from 'node:assert/strict';
import {geo,modelRoads} from '../scenic-v30/county-geography.js';
import {SHUIDILIAO_JUNCTION,OFFICIAL_ROAD_PATCHES} from '../scenic-v30/official-road-patches.js';
import {fitBeachShore,beachRows} from '../scenic-v30/beach-shore-model.js';
test('Tai17 reaches the actual Tai1 source junction without a schematic gap',()=>{
 const p=geo(...SHUIDILIAO_JUNCTION),a=modelRoads.find(x=>x.name.startsWith('台1線')),b=modelRoads.find(x=>x.name.startsWith('台17線'));
 assert.deepEqual(b.points.at(-1),p);assert.ok(a.points.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1e-9));
 assert.equal(OFFICIAL_ROAD_PATCHES.tai17South.endpointJoins,0);
 assert.equal(OFFICIAL_ROAD_PATCHES.tai17South.tai1ProximityM,0);
});
test('shore-fitted beach respects dry/wet sides and refuses roads',()=>{
 const land=(x,z)=>z<0?'main':null,clear=([x])=>x<1||x>2;
 const runs=fitBeachShore([[0,0],[4,0]],land,'main',clear);
 assert.ok(runs.length>=2);for(const run of runs)for(const row of beachRows(run,land,'main',clear).filter(Boolean)){
 assert.ok(row.every(r=>clear(r.point)));assert.ok(row[0].point[1]<0);assert.ok(row.at(-1).point[1]>0);
 }
 assert.deepEqual(fitBeachShore([[0,0],[4,0]],land,'main',()=>false),[]);
});
