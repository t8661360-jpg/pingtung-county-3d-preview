import test from 'node:test';
import assert from 'node:assert/strict';
import {roadRibbon} from '../scenic-v30/road-ribbon-topology.js';
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const check=(route,result)=>{
 const points=result.pairs.flat();
 assert.equal(result.pairs.length,route.length);
 result.pairs.forEach(([a,b],i)=>{assert.ok(Math.hypot((a[0]+b[0])/2-route[i][0],(a[1]+b[1])/2-route[i][1])<1e-9);});
 for(let i=0;i<result.faces.length;i+=3)assert.ok(area(...result.faces.slice(i,i+3).map(k=>points[k]))< -1e-10);
};
test('straight ribbon retains width, centerline and complete faces',()=>{
 const route=[[0,0],[0,2],[0,4]],r=roadRibbon(route,1.16);check(route,r);
 assert.equal(r.narrowed,0);assert.equal(r.omitted,0);assert.equal(r.faces.length,12);
 assert.equal(Math.abs(r.pairs[0][0][0]-r.pairs[0][1][0]),1.16);
});
test('tight coastal corners do not send reversed or zero-area triangles to the renderer',()=>{
 const route=[[0,0],[0,.1],[.1,.1],[.1,.2],[0,.2],[0,.4]],r=roadRibbon(route,1.16);check(route,r);
 assert.ok(r.narrowed>0);assert.equal(r.omitted,0);assert.equal(r.faces.length,30);
});
test('exact reversal rejects unrecoverable folded faces rather than drawing spikes',()=>{
 const route=[[0,0],[0,1],[0,0],[0,-1]],r=roadRibbon(route,1.16);check(route,r);
 assert.ok(r.omitted>0);assert.ok(r.faces.length>0);
});
