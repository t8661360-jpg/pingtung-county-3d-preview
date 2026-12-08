import test from 'node:test';import assert from 'node:assert/strict';
import {createMotionContactAudit} from '../scenic-v30/motion-contact-audit-v590.js';
const sample=(mode,gap=.01)=>{const n=mode==='wheelchair'?4:2;const contacts=Array.from({length:n},(_,i)=>({minGap:i?gap:0,maxGap:.08,samples:4}));return {mode,status:'supported',contactMeshes:n,contacts,samples:n*4,minGap:0,maxGap:.08,worstContactGap:gap};};
test('moving frames accumulate real distance and residual, stationary frames excluded',()=>{
 const a=createMotionContactAudit('wheelchair');a.observe([0,0],[0,0],sample('wheelchair'));
 for(let i=0;i<3;i++)a.observe([i*.5,0],[(i+1)*.5,0],sample('wheelchair'));
 const r=a.snapshot();assert.equal(r.frames,3);assert.equal(r.supported,3);assert.equal(r.unresolved,0);assert.equal(r.distance,1.5);assert.equal(r.samples,48);assert.equal(r.worstContactGap,.01);assert.equal(r.thresholdMet,false);assert.deepEqual(r.first,[0,0]);assert.deepEqual(r.last,[1.5,0]);
});
test('unknown support and inconsistent contact never pass',()=>{
 const a=createMotionContactAudit('walk');a.observe([0,0],[.5,0],{mode:'walk',status:'unresolved'});a.observe([.5,0],[1,0],{...sample('walk'),samples:1});a.observe([1,0],[1.5,0],sample('wheelchair'));
 const r=a.snapshot();assert.equal(r.frames,3);assert.equal(r.unresolved,3);assert.equal(r.supported,0);assert.equal(r.worstContactGap,null);assert.equal(r.thresholdMet,false);assert.ok(r.firstIssue);
});
test('positive sampled threshold requires actual distance and at least three frames',()=>{
 const a=createMotionContactAudit('walk');a.observe([0,0],[2,0],sample('walk',.003));assert.equal(a.snapshot().thresholdMet,false);
 a.observe([2,0],[2.5,0],sample('walk',.003));a.observe([2.5,0],[3,0],sample('walk',.003));assert.equal(a.snapshot().thresholdMet,true);assert.equal(a.snapshot().engineeringSurvey,false);
});
