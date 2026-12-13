import test from 'node:test';
import assert from 'node:assert/strict';
import {bayJunction,bayUnderpass,parallelShoulder} from '../scenic-v30/bay-junction-v596.js';

const streets=[{name:'環灣道路 OSM 922785993',nodes:[8566295678,1826935275,60009465,742682215],points:[[-.2,0],[0,0],[.2,0],[.25,0]]}];
const prior=[{name:'環灣道路 OSM 308058455',halfWidth:.012,points:[[-.3,0],[-.2,0]]}];
function pavement(y,width=.08){
 const array=[.16,y,-width,.3,y,-width,.16,y,width,.3,y,width];
 return [{geometry:{attributes:{position:{array}},index:{array:[0,1,2,1,3,2]}}}];
}
test('ring road stops on the first fully supported asphalt section',()=>{
 const j=bayJunction(streets,prior,pavement(.036695),()=>0);
 assert.ok(j.receipt.run>=.16&&j.receipt.run<.1603);
 assert.equal(j.path.halfWidth,.012);
 assert.equal(j.heightAt(0,0),0);
 assert.ok(Math.abs(j.heightAt(...j.receipt.end)+.052-.036695)<1e-8);
 assert.ok(Math.abs(j.receipt.run+j.receipt.trimmed-.25)<1e-8);
});
test('a missing connection, narrow asphalt or steep ramp cannot produce a join',()=>{
 for(const surface of [[],pavement(.18),pavement(.036,.01)])
  assert.equal(bayJunction(streets,prior,surface,()=>0),null);
 assert.equal(bayJunction(streets,[],pavement(.036),()=>0),null);
});
test('only reviewed ring road ways use the additional underpass rule',()=>{
 for(const id of [443173720,522538888,1014326535,1014326538])assert.ok(bayUnderpass('環灣道路 OSM '+id));
 assert.ok(!bayUnderpass('環灣道路 OSM 922785993'));
});

const windowGeo=(lon,lat)=>[(lon-120.48)*100,(22.456-lat)*100];
test('parallel road requires local shoulder geometry and keeps the test inside the bay window',()=>{
 assert.equal(parallelShoulder([],windowGeo),null);
 const guard=parallelShoulder(pavement(.03),windowGeo);
 assert.ok(guard.inside(.22,.1));
 assert.ok(!guard.inside(1,.1));
 assert.equal(guard.receipt().triangles,2);
});
test('parallel road and turn surfaces clear the shoulder across their full width',()=>{
 const guard=parallelShoulder(pavement(.03),windowGeo);
 const strip=z=>[[.1,z],[.4,z],[.4,z+.024],[.1,z+.024]];
 assert.ok(!guard.clear(strip(.07)));
 assert.ok(!guard.clear(strip(.087)));
 assert.ok(!guard.clear([[.1,.1],[.4,.1],[.25,.06]]));
 assert.ok(guard.clear(strip(.092)));
 assert.ok(Math.abs(guard.receipt().minimum-.012)<1e-8);
});

import {chuantouShoulder} from '../scenic-v30/bay-junction-v596.js';
import {geo,modelRoads,chuantouMidline} from '../scenic-v30/county-geography.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {segmentDistance} from '../scenic-v30/footprint-support-v566.js';
import {TRANSPORT_STYLE} from '../scenic-v30/unified-transport-scale.js';

const road17=modelRoads.find(w=>w.name.startsWith('台17線')).points;
const lane=id=>sourceLayers.bay.find(w=>w.id===id).points.map(p=>geo(...p));
const distance=(a,b)=>Math.min(...a.slice(1).map((p,i)=>Math.min(...b.slice(1).map((q,j)=>segmentDistance(a[i],p,b[j],q)))));
test('Chuantou midline retains both NLSC anchors with nine OSM-derived points in order',()=>{
 const start=road17.findIndex(p=>p.join()===geo(120.4739162,22.4593401).join());
 assert.ok(start>=0);
 assert.equal(chuantouMidline.length,9);
 assert.deepEqual(road17.slice(start+1,start+11),[...chuantouMidline,[120.490389,22.454212]].map(p=>geo(...p)));
});
test('both Pengwan carriageways clear one another and the provincial asphalt',()=>{
 const outer=lane(171702744),inner=lane(539567262);
 assert.ok(distance(outer,inner)>.024);
 for(const way of [outer,inner])assert.ok(distance(way,road17)>TRANSPORT_STYLE.roadFull*.83/2+.012+.008);
});
test('only the lagoon-facing shoulder tapers, always outside the asphalt',()=>{
 const edge=chuantouShoulder(geo);
 for(const [x,z] of road17){
  assert.equal(edge([x,z],[x,z-.087]),1);
  const k=edge([x,z],[x,z+.087]);
  assert.ok(k>.83&&k<=1);
  if(x<geo(120.47949,22.458)[0]||x>geo(120.486075,22.455)[0])assert.equal(k,1);
 }
 const [x,z]=geo(...chuantouMidline[3]);
 assert.ok(edge([x,z],[x,z+.087])<.84);
});
