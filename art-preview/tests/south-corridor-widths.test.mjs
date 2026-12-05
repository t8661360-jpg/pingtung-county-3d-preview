import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,railwayPoints,modelRoads,FANG_LIAO_OVERPASS_W} from '../scenic-v30/county-geography.js';
import {distanceToRoute,measureRoute,sampleRoute} from '../scenic-v30/county-world-model.js';
import {southCorridorWidths} from '../scenic-v30/south-corridor-widths.js';
const p=modelRoads.find(x=>x.name.startsWith('台1線')).points,rd=measureRoute(p),rl=measureRoute(railwayPoints),w=southCorridorWidths(geo,railwayPoints,p);
const z=(y)=>geo(120.625,y)[1];
test('where true centerlines approach, retain geometric visual room without moving either centerline',()=>{
 let road=0,rail=0;
 for(const [r,other,adjust,type] of [[rd,railwayPoints,w.road,'road'],[rl,p,w.rail,'rail']])for(let s=0;s<r.length;s+=.033){
  const v=sampleRoute(r,s),pa=[v.x,v.z];
  if(v.z<z(22.329)||v.z>z(22.263))continue;
  const d=distanceToRoute(pa,other);if(d>.70)continue;
  const cap=adjust(pa);
  // The path shader models different nominal widths: roads .58 half shoulder;
  // rail/vehicle .56 maximum half width. Their scaled envelopes reserve margin.
  assert.ok(cap*.65<d*.42+.002);
  if(type==='road')road++;else rail++;
 }
 assert.ok(road>100&&rail>100);
});
test('does not flatten the real overpass or resize art outside the pilot segment',()=>{
 for(const p of [FANG_LIAO_OVERPASS_W[1],geo(120.63,22.35),geo(120.65,22.244)]){
  assert.equal(w.road(p),1);assert.equal(w.rail(p),1);
 }
});
