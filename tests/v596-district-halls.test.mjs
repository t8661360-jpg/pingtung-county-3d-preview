import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,mapToWorld,countyTowns} from '../scenic-v30/county-geography.js';
import {inRing,validRing} from '../scenic-v30/footprint-support-v566.js';
import {districtHalls,hallInsideTown} from '../scenic-v30/civic-footprints-v596.js';

test('town hall rings retain distinct source IDs and administrative matches',()=>{
 assert.equal(districtHalls.length,17);
 assert.equal(new Set(districtHalls.map(h=>h.id)).size,17);
 const pending=[];
 for(const h of districtHalls){
  const town=countyTowns.find(t=>t.id===h.town);
  assert.equal(h.name,town.name+'公所');
  assert.ok(h.version>=1&&validRing(h.ring));
  assert.notDeepEqual(h.ring[0],h.ring.at(-1));
  if(!hallInsideTown(h.ring.map(p=>geo(...p)),town.shape,mapToWorld,inRing))pending.push(h.name);
 }
 assert.deepEqual(pending,['瑪家鄉公所','來義鄉公所']);
});
test('only source-tagged civic floors are reported as known',()=>{
 assert.deepEqual(districtHalls.filter(h=>h.levels!==null).map(h=>[h.id,h.levels]),[['267594307',3],['457373974',3]]);
});
