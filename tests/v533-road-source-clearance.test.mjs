import test from 'node:test';import assert from 'node:assert/strict';
import {EXTRA_PROVINCIAL} from '../scenic-v30/extra-provincial-source.js';
import {planSourceRoad,sourceRoadJoins} from '../scenic-v30/source-road-v530.js';
test('source route paths are actual reviewed sample counts and preserve source junction',()=>{
 assert.deepEqual(EXTRA_PROVINCIAL.map(r=>r.route),[22,27,88]);
 assert.deepEqual(EXTRA_PROVINCIAL.map(r=>r.points.length),[30,87,27]);
 assert.ok(EXTRA_PROVINCIAL.every(r=>r.maxSampleDeviationM<12));
 assert.ok(EXTRA_PROVINCIAL[1].points.some(p=>p[0]===EXTRA_PROVINCIAL[0].points[0][0]&&p[1]===EXTRA_PROVINCIAL[0].points[0][1]));
 assert.equal(EXTRA_PROVINCIAL[2].status,'horizontal-reference-only');
});
test('actual road cross-section refuses steep or blocked shoulders',()=>{
 const path=[[0,0],[1,0]], flat=planSourceRoad(path,{heightAt:()=>0,clear:()=>true,halfWidth:.075});
 assert.ok(flat.shown>0);assert.equal(flat.pending,0);assert.ok(flat.segments.every(s=>s.halfWidth===.075));
 const slope=planSourceRoad(path,{heightAt:(x,z)=>3*z,clear:()=>true,halfWidth:.075});
 assert.equal(slope.shown,0);assert.ok(slope.unresolved.every(s=>s.reason==='cross-slope'));
 const blocked=planSourceRoad(path,{heightAt:()=>0,clear:(x,z)=>z<.05,halfWidth:.075});assert.equal(blocked.shown,0);
});
test('narrow source road joins preserve their own width and cannot cross blocked gaps',()=>{
 const r=planSourceRoad([[0,0],[1,0],[1,1]],{heightAt:()=>0,clear:()=>true,halfWidth:.075});
 const j=sourceRoadJoins(r.segments,()=>true);
 assert.ok(j.joins.length>0);assert.ok(j.joins.every(face=>face.slice(1).every(p=>Math.abs(Math.hypot(p[0]-face[0][0],p[1]-face[0][1])-.075)<1e-8)));
 assert.equal(sourceRoadJoins(r.segments,()=>false).joins.length,0);
});
