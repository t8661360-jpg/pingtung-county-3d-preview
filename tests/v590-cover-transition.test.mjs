import test from 'node:test';import assert from 'node:assert/strict';
import {coverTransition} from '../scenic-v30/cover-transition-v590.js';
const palette={10:[126,183,119],20:[170,190,133],30:[180,201,133],40:[224,211,128],50:[210,186,158],60:[212,191,155],80:[87,160,164],90:[173,196,176]};
const cell=(a,i)=>Array.from(a.slice(i*4,i*4+4));
test('dry transition keeps center class dominant and does not mutate source grid',()=>{
 const grid=Uint8Array.from([10,40,50,40,10,40,50,40,10]),before=Array.from(grid),r=coverTransition(grid,3,3,palette);
 assert.deepEqual(Array.from(grid),before);assert.equal(r.receipt.blendedCells,9);assert.equal(r.receipt.dryCells,9);assert.equal(r.receipt.protectedCells,0);
 assert.ok(cell(r.classes,4)[2]>=163);assert.ok(cell(r.classes,4)[0]>0);assert.equal(cell(r.classes,4)[3],0);
 assert.notDeepEqual(cell(r.rgba,4),[...palette[10],255]);assert.equal(r.receipt.geographyChanged,false);
});
test('wetlands, water, missing data and dry cells separated by wet cells are not blended',()=>{
 const grid=Uint8Array.from([10,80,40,0,90,95,70,100]);const r=coverTransition(grid,8,1,palette);
 assert.equal(r.receipt.protectedCells,6);assert.equal(r.receipt.blendedCells,0);
 assert.deepEqual(cell(r.rgba,1),[...palette[80],255]);assert.deepEqual(cell(r.classes,1),[0,0,0,255]);
 assert.deepEqual(cell(r.rgba,3),[180,180,180,0]);assert.deepEqual(cell(r.rgba,4),[...palette[90],255]);
 assert.deepEqual(cell(r.rgba,0),[...palette[10],255]);assert.deepEqual(cell(r.rgba,2),[...palette[40],255]);
});
test('uniform interiors and disabled blend remain exactly original, invalid bounds rejected',()=>{
 const r=coverTransition(Uint8Array.from([10,10,10,10]),2,2,palette);assert.equal(r.receipt.blendedCells,0);assert.deepEqual(cell(r.classes,0),[0,0,255,0]);
 const q=coverTransition(Uint8Array.from([10,40]),2,1,palette,0);assert.equal(q.receipt.blendedCells,0);assert.deepEqual(cell(q.rgba,1),[...palette[40],255]);
 assert.throws(()=>coverTransition([10],2,2,palette));assert.throws(()=>coverTransition([10],1,1,palette,.5));
});
