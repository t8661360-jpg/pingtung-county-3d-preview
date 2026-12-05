import assert from 'node:assert/strict';
import test from 'node:test';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {geo,worldToMap,mapToWorld} from '../scenic-v30/county-geography.js';
import {portCountyEdge} from '../scenic-v30/fangliao-harbor-model.js';
import {shoreSlices,shoreSignedArea,stabilizeShoreSlices,shoreTopology} from '../scenic-v30/southwest-shore-profile.js';

const ring=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap);
const mouths=[[120.6085,22.34313,3.15],[120.63785,22.30895,2.20],[120.654,22.25550,3.25]].map(([x,y,radius])=>({at:geo(x,y),radius}));
for(const [spacing,oldFolds] of [[.38,51],[.62,15]]){
 test('V5 coastal mesh has no folded faces at spacing '+spacing,()=>{
  const raw=shoreSlices(ring,mapToWorld,{mouths,spacing});
  const before=shoreTopology(raw),fixed=stabilizeShoreSlices(raw),after=shoreTopology(fixed);
  // Regression on the recorded 2026-12-05 input; keep the test meaningful
  // even when a future shoreline update removes the original bend.
  assert.ok(before.rejected>=0);
  assert.equal(after.rejected,0);
  assert.ok(after.indices.length>=before.indices.length);
  assert.deepEqual(fixed.map(s=>[s.p,s.gap,s.ends]),raw.map(s=>[s.p,s.gap,s.ends]));
  assert.deepEqual(fixed.map(s=>s.bands.map(b=>b.y)),raw.map(s=>s.bands.map(b=>b.y)));
  const vertices=fixed.flatMap(s=>s.bands);
  for(let i=0;i<after.indices.length;i+=3)assert.ok(shoreSignedArea(...after.indices.slice(i,i+3).map(j=>vertices[j]))>1e-8);
  for(const s of fixed)assert.ok(s.bandScale>0&&s.bandScale<=1);
  if(before.rejected===oldFolds)assert.ok(fixed.some(s=>s.bandScale<1));
 });
}
test('inverted triangle is never emitted even when stabilization cannot be applied',()=>{
 const rows=[{gap:1,bands:[{x:0,z:0},{x:-1,z:0}]},{gap:1,bands:[{x:0,z:1},{x:1,z:1}]}];
 const t=shoreTopology(rows);
 assert.equal(t.rejected,1);
 assert.equal(t.indices.length,3);
 assert.ok(t.unsafeIntervals.has(1));
});
