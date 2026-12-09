import '../scripts/v600-terrain.test.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {makeLandMask,fitOverview,corners,compactMesh} from '../v600/geometry.js';
import {TOWNS} from '../scenic-v30/county-geometry.js';
import {DSM} from '../v600/terrain.js';
test('administrative vector mask uses evenodd rings and unions across towns',()=>{
 const world=(x,y)=>[120.30+(x-88)/872,22.90-(y-66)/945];
 const m=makeLandMask([{id:'A',shape:'M0,0L10,0L10,10L0,10ZM3,3L7,3L7,7L3,7Z'},{id:'B',shape:'M9,0L13,0L13,10L9,10Z'}]);
 assert.equal(m(...world(1,1)),true);assert.equal(m(...world(5,5)),false);assert.equal(m(...world(9.5,5)),true);assert.equal(m(...world(12,5)),true);assert.equal(m(...world(14,5)),false);
 assert.throws(()=>makeLandMask([{id:'bad',shape:'M0,0C3,4,5,6,7,8Z'}]));
 const actual=makeLandMask(TOWNS.map(([id,name,shape])=>({id,name,shape})));
 assert.equal(TOWNS.length,33);assert.equal(actual(120.48,22.67),true);assert.equal(actual(120.37,22.35),true);assert.equal(actual(120.40,22.30),false);
});
test('overview projects all bounding corners into desktop, portrait and landscape camera frusta',()=>{
 const b={min:[-210,-.04,-490],max:[365,23,620]},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 for(const aspect of [1280/800,390/844,844/390,320/900]){const f=fitOverview(b,aspect);for(const p of corners(b)){const v=p.map((x,i)=>x-f.target[i]),d=f.distance-dot(v,f.dir);assert.ok(d>0&&d<f.far);assert.ok(Math.abs(dot(v,f.right))/(d*Math.tan(Math.PI/8)*aspect)<1);assert.ok(Math.abs(dot(v,f.up))/(d*Math.tan(Math.PI/8))<1);}}
});
test('compact mesh preserves all referenced positions and classes',()=>{const p=Float32Array.from([1,2,3,4,5,6,7,8,9,10,11,12]);const c=Uint8Array.from([10,20,40,50]);const i=[2,0,2,3,0,3];const out=compactMesh(p,c,i);assert.equal(out.classes.length,3);for(let j=0;j<i.length;j++){assert.deepEqual([...out.positions.slice(out.indices[j]*3,out.indices[j]*3+3)],[...p.slice(i[j]*3,i[j]*3+3)]);assert.equal(out.classes[out.indices[j]],c[i[j]]);}assert.deepEqual(out.bounds,{min:[1,2,3],max:[10,11,12]});assert.equal(DSM.valid,791340);assert.equal(DSM.width*DSM.height-DSM.valid,660);});
