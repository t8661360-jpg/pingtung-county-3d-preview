import test from 'node:test';import assert from 'node:assert/strict';
import {continuousRoadRibbon,renderRoadLine} from '../scenic-v30/road-ribbon-topology.js';
import {modelRoads} from '../scenic-v30/county-geography.js';
import {densifyRoute} from '../scenic-v30/route-rounded-corners.js';
import {waterCorridor,dryPlotFootprint} from '../scenic-v30/county-water-clearance.js';
import {beachPatchClear} from '../scenic-v30/beach-shore-model.js';
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function check(line,width){
 const r=continuousRoadRibbon(line,1.16,()=>width);
 assert.equal(r.omitted,0);assert.equal(r.segments.length,line.length-1);
 for(const s of r.segments){
  assert.ok(area(s.a[0],s.b[0],s.a[1])<0);assert.ok(area(s.a[1],s.b[0],s.b[1])<0);
  for(const [p,q] of [[s.a,line[s.i-1]],[s.b,line[s.i]]])assert.ok(Math.hypot((p[0][0]+p[1][0])/2-q[0],(p[0][1]+p[1][1])/2-q[1])<1e-8);
 }return r;
}
test('all modeled province roads preserve every finite render segment and centerline at both scales',()=>{
 for(const road of modelRoads)for(const width of [.64,1])check(renderRoadLine(densifyRoute(road.points)),width);
});
test('folded and pinched joins recover surface without hiding a source reversal',()=>{
 const r=check([[0,0],[0,1],[0,0],[0,-1]],1);
 assert.equal(r.legacyOmitted,1);assert.equal(r.recovered,1);assert.equal(r.reversals,1);assert.ok(r.joins.length>0);
 assert.ok(check([[0,0],[0,.1],[.1,.1],[.1,.2],[0,.2],[0,.4]],1).pinched>0);
});
test('source endpoints retained despite near-duplicate final samples',()=>{
 const points=[[0,0],[1,0],[1.001,0]],line=renderRoadLine(points);
 assert.deepEqual(line,[[0,0],[1.001,0]]);
});
test('interior wet area and channel inside a building disc are rejected',()=>{
 const river=waterCorridor([[-3,.8,.05],[3,.8,.05]]);
 assert.equal(dryPlotFootprint(0,0,1,()=>false,[river]),false);
 assert.equal(dryPlotFootprint(0,0,.3,()=>false,[river]),true);
 assert.equal(dryPlotFootprint(0,0,1,(x,z)=>Math.abs(x-.3)<.12&&Math.abs(z)<.12),false);
});
test('beach strip may not span a protected road between its clear endpoint rows',()=>{
 const a=[{point:[0,0]},{point:[0,1]}],b=[{point:[1,0]},{point:[1,1]}];
 assert.equal(beachPatchClear(a,b,([x])=>Math.abs(x-.5)>.1),false);
 assert.equal(beachPatchClear(a,b,()=>true),true);
});
