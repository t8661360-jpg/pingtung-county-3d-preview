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
