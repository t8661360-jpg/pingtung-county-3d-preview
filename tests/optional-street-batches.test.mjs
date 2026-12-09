import test from 'node:test';import assert from 'node:assert/strict';
import {makeOptionalBoxCache,optionalHouseParts} from '../scenic-v30/optional-street-batches.js';
test('exact cache dimensions without tolerance or axis swaps',()=>{
 let creates=0;const c=makeOptionalBoxCache((...dims)=>({dims,serial:++creates}));
 const a=c.get(.235,.214,.027);
 assert.equal(c.get(.235,.214,.027),a);
 assert.notEqual(c.get(.235,.214,.028),a);
 assert.notEqual(c.get(.214,.235,.027),a);
 assert.deepEqual(a.dims,[.235,.214,.027]);assert.equal(c.count(),3);assert.equal(creates,3);
 for(const n of [0,-1,NaN,Infinity])assert.throws(()=>c.get(n,1,1));
});
test('only optional direct meshes, never plinth or interactive venue',()=>{
 const g={children:[]};const mk=(extra={})=>({parent:g,isMesh:true,children:[],userData:{},...extra});
 const base=mk(),wall=mk(),window=mk(),hit=mk({userData:{venueId:'venue'}}),nested=mk({children:[{}]}),wrong=mk({parent:{}}),sprite=mk({isMesh:false});
 g.children=[base,wall,window,hit,nested,wrong,sprite];
 assert.deepEqual(optionalHouseParts(g,base,''),[wall,window]);
 assert.deepEqual(optionalHouseParts(g,base,'venue'),[]);assert.deepEqual(optionalHouseParts(g,{},''),[]);assert.deepEqual(optionalHouseParts(null,base,''),[]);
 assert.equal(g.children.length,7);assert.equal(base.parent,g);
});
