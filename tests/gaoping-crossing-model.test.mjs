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
