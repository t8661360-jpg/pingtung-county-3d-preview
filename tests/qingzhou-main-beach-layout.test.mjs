import test from 'node:test';
import assert from 'node:assert/strict';
import {qingzhouShore,shorePoint,swashProfile,wetRows} from '../scenic-v30/qingzhou-main-beach-layout.js';
const plane=(x,z)=>x*.8-z*.6>=0?'main':null;
test('samples a continuous seaward edge only when dry sand can transition to open water',()=>{
 const s=qingzhouShore(()=>[0,0],plane);
 assert.equal(s.chain.length,25);
 assert.equal(plane(...shorePoint(s,.5,wetRows[0].depth)),'main');
 assert.equal(plane(...shorePoint(s,.5,wetRows.at(-1).depth)),null);
 assert.equal(qingzhouShore(()=>[0,0],()=> 'main'),null);
 assert.equal(qingzhouShore(()=>[0,0],plane,()=>false),null);
});
test('beach ends taper into existing edge and slope descends to sea',()=>{
 const s=qingzhouShore(()=>[0,0],plane);
 for(const i of [0,1]) assert.ok(Math.hypot(...shorePoint(s,i,0).map((x,j)=>x-shorePoint(s,i,1)[j]))<1e-9);
 for(let i=1;i<wetRows.length;i++)assert.ok(wetRows[i].y<wetRows[i-1].y);
});
test('foam advances toward shore, fades at ends, then cycles',()=>{
 assert.ok(swashProfile(1.6,.5,0).depth<swashProfile(.4,.5,0).depth);
 assert.equal(swashProfile(1.6,0,0).alpha,0);
 assert.ok(swashProfile(1/.34-.00001,.5,0).alpha<.01);
 assert.ok(swashProfile(1/.34+.00001,.5,0).alpha<.01);
});
