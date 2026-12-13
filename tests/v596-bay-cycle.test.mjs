import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {inRing,ringDistance,segmentRingDistance} from '../scenic-v30/footprint-support-v566.js';
import {linbianPump} from '../scenic-v30/linbian-pump-v596.js';
import {bayCycleLink,cycleBasin,yingxia} from '../scenic-v30/yingxia-v596.js';

const flat=()=>0;
const {points,rows,length}=bayCycleLink(geo,flat);
test('both edges meet the existing Yingxia approach and continue beyond the basin',()=>{
 const faces=yingxia(geo,flat).faces;
 for(const p of rows[0])assert.ok(faces.some(f=>f.slice(1).some(q=>q.every((v,i)=>v===p[i]))));
 assert.ok(length>.339&&length<.34);
 assert.deepEqual(points.slice(3,7),sourceLayers.bike.find(w=>w.id===1274413048).points.map(p=>geo(...p)));
 const basin=cycleBasin(geo);
 assert.ok(inRing(points[4],basin)&&inRing(points[5],basin));
 assert.ok(!inRing(points[2],basin)&&!inRing(points[7],basin));
 assert.equal(bayCycleLink(geo,()=>NaN),null);
});
test('cycle surfaces clear the station boundary and motor lanes',()=>{
 const lot=linbianPump(geo,flat).ring;
 const roads=sourceLayers.bay.filter(w=>[1274413049,1274413050,539567262].includes(w.id));
 for(let i=1;i<rows.length;i++){
  const strip=[...rows[i-1],...rows[i].slice().reverse()].map(([x,,z])=>[x,z]);
  assert.ok(ringDistance(strip,lot)>0);
  for(const w of roads)for(let j=1;j<w.points.length;j++){
   const d=segmentRingDistance(geo(...w.points[j-1]),geo(...w.points[j]),strip);
   assert.ok(d>.012,[i,w.id,d].join(' '));
  }
 }
});
