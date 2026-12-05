import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,railwayPoints,NORTH_RAIL_TRACK} from '../scenic-v30/county-geography.js';
import {measureRoute,sampleRoute} from '../scenic-v30/county-world-model.js';
import {bridgeGrade,makeGaopingCrossing} from '../scenic-v30/gaoping-crossing-model.js';
const g=makeGaopingCrossing(geo),route=measureRoute(railwayPoints),grade=bridgeGrade(geo,route);
test('survey-aligned route reaches both sides and stays above water; no historical connection',()=>{
 assert.ok(route.points[0][0]<g.originalHeritage[0][0]);
 assert.ok(g.inWater(...g.focus));
 const left=sampleRoute(route,grade.left),rg=sampleRoute(route,grade.right);
 assert.ok(left&&rg&&rg.x>left.x&&rg.x>g.focus[0]);
 assert.ok(grade.height(grade.left)>.8 && grade.height(grade.right)>.8);
 assert.equal(grade.height(grade.end),0);
 assert.ok(grade.end<route.prefix[route.points.findIndex(p=>p.join()===NORTH_RAIL_TRACK.anchors['六塊厝'].join())]);
});
test('all 18 surviving old spans are visible south of railway, keeping K8 through K13 empty',()=>{
 assert.equal(g.old.length,18);
 assert.deepEqual(g.old.map(o=>o.k).filter(k=>k>=8&&k<=13),[]);
 const [[x0,z0],[x1,z1]]=g.modern;
 for(const o of g.old)for(const [x,z] of [o.a,o.b]){
   const activeZ=z0+(z1-z0)*(x-x0)/(x1-x0);
   assert.ok(z-activeZ>=.61);
 }
});
test('main stem stays connected from Qishan–Laonong junction to Xinyuan–Linyuan sea',()=>{
 // Ministry of Economic Affairs WRA defines this precise main-stem span.
 // NLSC EMAP coordinates remain on water across 22.748 and 22.572 (old cutoffs).
 for(const [lon,lat] of [[120.4585,22.7814],[120.4521,22.760],[120.454,22.737],
     [120.434,22.666],[120.438,22.590],[120.441,22.580],[120.442,22.564],
     [120.431,22.531],[120.418,22.502],[120.4199,22.490],[120.421,22.479]])
  assert.ok(g.inWater(...geo(lon,lat)),`must be connected at ${lon},${lat}`);
 assert.ok(!g.inWater(...geo(120.414,22.50)));
 assert.ok(!g.inWater(...geo(120.441,22.50)));
 let wMin=Infinity,wMax=0;
 for(const [a,b] of g.meshSections.slice(1,-1)){
  const width=b[0]-a[0];wMin=Math.min(width,wMin);wMax=Math.max(width,wMax);
  assert.ok(width>.3,'banks never cross or collapse');
  assert.ok(g.inWater((a[0]+b[0])/2,(a[1]+b[1])/2),'no ribbon section produces a dry gap');
 }
 assert.ok(wMax>4*wMin,'variable width, not a constant-width canal');
});
test('estuary settles to the existing sea and stays away from both ferry departures',()=>{
 assert.ok(g.mouthClip.rim.length>20);
 assert.equal(g.surface(geo(120.42,22.486)[1]),.018);
 assert.ok(g.surface(geo(120.42,22.479)[1])<-.20);
 assert.ok(g.surface(geo(120.42,22.471)[1])<-.73);
 for(const p of [[120.444,22.466],[120.438,22.471],[120.438,22.465],[120.425,22.452]])
  assert.ok(!g.inWater(...geo(...p)),'ferry approaches not pulled into the river polygon');
});
test('Qishan and Laonong meet at one mapped junction, not at the county boundary',()=>{
 assert.equal(g.branchSections.length,2);
 assert.deepEqual(g.branchSections[0][0][0],g.meshSections[0][0]);
 assert.deepEqual(g.branchSections[0][0][1],g.branchSections[1][0][0]);
 assert.deepEqual(g.branchSections[1][0][1],g.meshSections[0][1]);
 assert.ok(g.inWater(...geo(120.465,22.797)),'Qishan short northern edge');
 assert.ok(g.inWater(...geo(120.476,22.786)),'Laonong short east-northeastern edge');
 assert.ok(!g.inWater(...geo(120.473,22.801)),'mapped land remains between both tributaries');
});
