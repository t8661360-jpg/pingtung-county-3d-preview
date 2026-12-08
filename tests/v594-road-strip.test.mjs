import test from 'node:test';
import assert from 'node:assert/strict';
import {planSourceRoad,sourceRoadJoins} from '../scenic-v30/source-road-v530.js';
test('continuous strip guard rejects intrusion missed by point clearance and preserves other spans',()=>{
 const opts={heightAt:()=>0,clear:()=>true,step:1,halfWidth:.1,refineClearance:3};
 const before=planSourceRoad([[0,0],[1,0]],opts);
 assert.equal(before.shownLength,1);
 const clearPolygon=ring=>!(Math.min(...ring.map(p=>p[0]))<.43&&Math.max(...ring.map(p=>p[0]))>.43);
 const result=planSourceRoad([[0,0],[1,0]],{...opts,clearPolygon});
 assert.ok(result.shownLength>0&&result.pendingLength>0);
 assert.ok(Math.abs(result.shownLength+result.pendingLength-1)<1e-9);
 assert.ok(result.unresolved.every(s=>s.reason==='water-or-clearance'));
 assert.ok(result.segments.every(s=>s.q[0]<=.43||s.p[0]>=.43));
});
test('continuous exterior turn guard and no joining across rejected spans',()=>{
 const a={p:[0,0],q:[1,0],nx:0,nz:1,halfWidth:.1},b={p:[1,0],q:[1,1],nx:-1,nz:0,halfWidth:.1};
 assert.equal(sourceRoadJoins([a,b],()=>true).joins.length,1);
 const r=sourceRoadJoins([a,b],()=>true,()=>false);
 assert.equal(r.joins.length,0);assert.equal(r.rejected,1);
 assert.equal(sourceRoadJoins([a,{...b,p:[1,.1]}],()=>true).joins.length,0);
});
