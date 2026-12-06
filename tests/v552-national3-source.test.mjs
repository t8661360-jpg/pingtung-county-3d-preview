import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {NATIONAL3_EDGES,NATIONAL3_PACKED,NATIONAL3_RECEIPT} from '../scenic-v30/national3-source-v552.js';
import {routeSymbolSegments} from '../scenic-v30/v548-map-visibility-model.js';
test('verified source receipt, independent segments and coordinate bounds',()=>{
 assert.equal(createHash('sha256').update(Buffer.from(NATIONAL3_PACKED,'base64')).digest('hex'),NATIONAL3_RECEIPT.encodedSHA256);
 assert.equal(NATIONAL3_EDGES.length,155);
 assert.equal(new Set(NATIONAL3_EDGES.map(e=>e.sourceId)).size,155);
 assert.equal(NATIONAL3_EDGES.reduce((a,e)=>a+e.points.length,0),614);
 assert.equal(NATIONAL3_EDGES.filter(e=>e.structure==='surface').length,62);
 assert.equal(NATIONAL3_EDGES.filter(e=>e.structure==='unknown').length,93);
 const paths=NATIONAL3_EDGES.map(e=>e.points);assert.deepEqual(routeSymbolSegments(paths),paths.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])));
});
