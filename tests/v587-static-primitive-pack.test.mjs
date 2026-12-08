import test from 'node:test';import assert from 'node:assert/strict';
import {packStaticPrimitives} from '../scenic-v30/static-primitive-pack-v587.js';
const triangle=(x=0)=>({position:[x,0,0,x+1,0,0,x,1,0],normal:[0,0,1,0,0,1,0,0,1],uv:[0,0,1,0,0,1],index:[0,1,2]});
test('pack unchanged attributes and rebased original indices without welding',()=>{
 const a=triangle(),b=triangle(7),before=JSON.stringify([a,b]),p=packStaticPrimitives([a,b]);
 assert.equal(p.vertices,6);assert.equal(p.triangles,2);assert.deepEqual(Array.from(p.position),[...a.position,...b.position]);assert.deepEqual(Array.from(p.normal),[...a.normal,...b.normal]);assert.deepEqual(Array.from(p.uv),[...a.uv,...b.uv]);assert.deepEqual(Array.from(p.index),[0,1,2,3,4,5]);assert.equal(JSON.stringify([a,b]),before);
});
test('reject malformed and unsupported indices, unknown data, and attributes',()=>{
 for(const a of [{...triangle(),index:[0,1,3]},{...triangle(),index:[0,1,.5]},{...triangle(),normal:[]},{...triangle(),uv:[0,1]},{...triangle(),position:[NaN,0,0]},{...triangle(),index:[0,1]},null])assert.equal(packStaticPrimitives([a]),null);
 assert.equal(packStaticPrimitives([]),null);
});
test('choose 32 bit indices when vertex count exceeds 16 bit capacity',()=>{
 const a=triangle(),p=packStaticPrimitives(Array.from({length:21846},()=>a));assert.equal(p.vertices,65538);assert.ok(p.index instanceof Uint32Array);assert.equal(p.index.at(-1),65537);
});
