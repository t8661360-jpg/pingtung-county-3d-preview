import {test} from 'node:test';
import assert from 'node:assert/strict';
import { COUNTY_SHORES } from '../scenic-v30/county-v48-shore.js';
import {project} from '../scenic-v30/county-geometry.js';
import { makeJialeshuiLedge } from '../scenic-v30/jialeshui-shore-model.js';
const mouth=project(120.846075,21.987575),w=(x,z)=>[(x-312)*.39,(z-532)*.39];
const estuary=w(...mouth);
test('only the existing east-facing sandstone arc, with protected mouth, endpoints and no out-of-bound triangle',()=>{
 for(const spacing of [.22,.34]){
  const rows=makeJialeshuiLedge(COUNTY_SHORES[0],w,estuary,()=>false,{spacing});
  assert.ok(rows.length>45);
  assert.equal(rows[0].taper,0);
  assert.equal(rows.at(-1).taper,0);
  assert.ok(rows.some(s=>s.taper>.99&&s.wet));
  assert.ok(rows.filter(s=>s.taper>.07).every(({p,rows})=>p[0]>estuary[0]&&Math.hypot(p[0]-estuary[0],p[1]-estuary[1])>1.8&&rows.every(r=>r.every(Number.isFinite))));
  assert.ok(rows.filter(s=>s.taper>.95).every(({rows})=>rows.at(-1)[0]>rows[0][0]&&rows.at(-1)[1]<rows[0][1]));
  assert.ok(makeJialeshuiLedge(COUNTY_SHORES[0],w,estuary,()=>true,{spacing}).every(s=>!s.wet));
 }
});
