import test from 'node:test';import assert from 'node:assert/strict';
import {NORTHERN_ROAD_EXTENSIONS,OFFICIAL_ROAD_PATCHES} from '../scenic-v30/official-road-patches.js';
import {geo,modelRoads} from '../scenic-v30/county-geography.js';
import {northernApproachProfile} from '../scenic-v30/northern-road-bridge-approaches.js';
test('Tai1/Tai17 source extensions reach county boundary and remove reversed stub',()=>{
 for(const [name,key] of [['台1線','tai1'],['台17線','tai17']]){
  const source=NORTHERN_ROAD_EXTENSIONS[key],road=modelRoads.find(r=>r.name.startsWith(name));
  assert.deepEqual(road.points[0],geo(...source.points[0]));
  assert.equal(source.endpointJoins,0);assert.ok(source.maxSourceDeviationM<6);
  assert.equal(source.boundaryDistanceM,0);
 }
 const road=modelRoads.find(r=>r.name.startsWith('台1線'));
 for(const p of OFFICIAL_ROAD_PATCHES.tai1North.points.slice(0,2).map(p=>geo(...p)))assert.ok(!road.points.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-10));
});
test('bridge display follows wet boundary only, with no added walking link',()=>{
 const p=northernApproachProfile([[0,0],[3,0],[6,0]],x=>x<2);
 assert.equal(p.height(0,0),.48);assert.equal(p.height(6,0),0);
 assert.equal(p.height(1,1),0);assert.ok(p.span.length>0);
 assert.equal(northernApproachProfile([[0,0],[6,0]],x=>x>3&&x<4).wetLength,0);
});
