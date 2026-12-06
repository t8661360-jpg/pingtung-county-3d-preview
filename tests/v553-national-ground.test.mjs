import test from 'node:test';
import assert from 'node:assert/strict';
import {NATIONAL3_EDGES} from '../scenic-v30/national3-source-v552.js';
import {selectNationalSurfacePaths,summarizeNationalGround} from '../scenic-v30/national3-ground-v553.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
test('only 62 explicit surface edges are candidates, remaining 93 never become pavement',()=>{
 const s=selectNationalSurfacePaths(NATIONAL3_EDGES,(lon,lat)=>[lon,lat],.087);
 assert.equal(s.paths.length,62);assert.equal(s.unknown,93);assert.equal(s.invalid,0);
 assert.equal(new Set(s.paths.map(p=>p.sourceId)).size,62);
 assert.ok(s.paths.every(p=>p.halfWidth===.087));
});
test('reject malformed, duplicate and zero-length source edges',()=>{
 const p=selectNationalSurfacePaths([{sourceId:1,structure:'surface',points:[[0,0],[1,1]]},{sourceId:1,structure:'surface',points:[[0,0],[1,1]]},{sourceId:2,structure:'surface',points:[[0,0],[0,0]]},{sourceId:3,structure:'unknown',points:[[0,0],[1,1]]}],(x,z)=>[x,z],.087);
 assert.equal(p.paths.length,1);assert.equal(p.invalid,2);assert.equal(p.unknown,1);
 const r=summarizeNationalGround(p,[{shown:4,pending:2}]);assert.equal(r.sourceEdges,4);assert.equal(r.acceptedEdges,1);assert.equal(r.shown,4);assert.equal(r.pending,2);
});
test('ground fitting keeps rejected grade and water spans open',()=>{
 const p=[[0,0],[4,0]],opts={halfWidth:.087,maxGrade:.12,maxCrossSlope:.20,heightAt:()=>0,clear:(x,z)=>x<1||x>2};
 const g=planSourceRoad(p,opts);assert.ok(g.shown>0&&g.pending>0);assert.ok(g.segments.every(s=>s.q[0]<1||s.p[0]>2));
 const steep=planSourceRoad(p,{...opts,heightAt:x=>x*3,clear:()=>true});assert.equal(steep.shown,0);
});
