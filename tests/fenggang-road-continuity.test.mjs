import test from 'node:test';
import assert from 'node:assert/strict';
import {modelRoads,geo,FENGGANG_MAIN_JUNCTION,worldToMap,railwayPoints} from '../scenic-v30/county-geography.js';
import {HIGHWAY26} from '../scenic-v30/southern-transport-centerlines.js';
import {FENGGANG_ROADS} from '../scenic-v30/fenggang-official-roads.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
const tai1=modelRoads.find(x=>x.name.startsWith('台1')).points, tai9=modelRoads.find(x=>x.name.startsWith('台9')).points,tai26=modelRoads.find(x=>x.name.startsWith('台26')).points;
const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const south=ps=>ps.filter(p=> worldToMap(...p)[1]>66+(22.9-22.323)*945);
function maximumHeadingStep(route){
 const changes=route.slice(1,-1).map((b,i)=>{
  const a=route[i],c=route[i+2],x=b[0]-a[0],z=b[1]-a[1],y=c[0]-b[0],w=c[1]-b[1];
  return Math.abs(Math.atan2(x*w-y*z,x*y+z*w)*180/Math.PI);
 });
 return Math.max(...changes);
}
test('台1 rejoins at a single shared boundary without a duplicate or an 80-degree hitch',()=>{
 assert.equal(tai1.filter(p=>near(p,geo(...FENGGANG_ROADS.one[0]))<1e-6).length,1); // single shared survey vertex
 const run=south(tai1);
 assert(maximumHeadingStep(run)<12);
 assert(run.every((p,i)=>!i||near(p,run[i-1])>.008));
});
test('台1 and 台9 keep the two real junctions and stay in the mapped corridors',()=>{
 assert.deepEqual(tai9[0],FENGGANG_MAIN_JUNCTION);
 assert(tai1.some(p=>near(p,FENGGANG_MAIN_JUNCTION)<1e-9));
 assert.deepEqual(tai1.at(-1),geo(...HIGHWAY26[0]));
 assert.deepEqual(tai26[0],tai1.at(-1));
 assert(maximumHeadingStep(tai9)<10);
 const refs=[FENGGANG_ROADS.one.map(p=>geo(...p)),FENGGANG_ROADS.nine.map(p=>geo(...p))];
 const ext=south(tai1).filter(p=>worldToMap(...p)[1]>=worldToMap(...refs[0][0])[1]+.8);
 assert(ext.every(p=>distanceToRoute(p,refs[0])<.20));
 assert(tai9.every(p=>distanceToRoute(p,refs[1])<.18));
 assert(ext.every(p=>distanceToRoute(p,railwayPoints)>.12)); // actual close parallel track remains, not a rendered-clearance claim
});
