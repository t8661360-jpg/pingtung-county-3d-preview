import test from 'node:test';
import assert from 'node:assert/strict';
import {portalMeshSupport} from '../scenic-v30/fangshan-portal-support-v580.js';
test('support uses actual nonplanar triangulation, rotation, translation and clipped holes',()=>{
 const p=Float32Array.from([0,1,0, 1,2,0, 0,3,1, 1,9,1, 3,2,0,4,2,0,3,2,1]);
 const m=portalMeshSupport(p,[0,1,2,4,5,6],{x:12,z:23,heading:Math.PI/2,analytic:()=>9});
 assert.ok(Math.abs(m.heightAt(12.25,22.75)-1.75)<1e-8);
 assert.equal(m.heightAt(12.8,22.2),0);
 assert.equal(m.heightAt(12.2,19.8),2);
 assert.equal(m.heightAt(999,999),0);
 assert.equal(m.heightAt(NaN,22),0);
 assert.equal(m.receipt.triangles,2);assert.equal(m.receipt.indexedTriangles,2);
 assert.equal(m.receipt.missing,0);assert.ok(m.receipt.maxBelow<1e-8);assert.ok(m.receipt.maxAnalyticDelta>0);
});
test('highest visible triangle selected; degenerate faces tracked and invalid buffers rejected',()=>{
 const p=Float32Array.from([0,1,0,1,1,0,0,1,1,0,4,0,1,4,0,0,4,1]);
 const m=portalMeshSupport(p,[0,1,2,3,4,5,0,0,0]);
 assert.equal(m.heightAt(.2,.2),4);
 assert.equal(m.receipt.degenerate,1);assert.equal(m.receipt.indexedTriangles,2);assert.equal(m.receipt.missing,0);
 assert.throws(()=>portalMeshSupport(p,[0,1,10]));assert.throws(()=>portalMeshSupport([0,NaN,0,1,1,0,0,1,1],[0,1,2]));
});
