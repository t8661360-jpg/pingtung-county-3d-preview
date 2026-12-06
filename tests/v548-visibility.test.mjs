import test from 'node:test';
import assert from 'node:assert/strict';
import {routeSymbolSegments,viewportPixelRatio,cameraNear} from '../scenic-v30/v548-map-visibility-model.js';
test('independent road components never acquire an invented connecting segment',()=>{
 const a=[[0,0],[1,0]],b=[[10,0],[12,0]];
 assert.deepEqual(routeSymbolSegments([a,b]),[[a[0],a[1]],[b[0],b[1]]]);
 assert.deepEqual(routeSymbolSegments([[[0,0],[1,0],[NaN,0],[10,0],[12,0]]]),[[[0,0],[1,0]],[[10,0],[12,0]]]);
});
test('reference dashes reset per component and do not span unbuilt roads',()=>{
 assert.deepEqual(routeSymbolSegments([[[0,0],[4,0]],[[20,0],[24,0]]],{dash:1,gap:1}),[[[0,0],[1,0]],[[2,0],[3,0]],[[20,0],[21,0]],[[22,0],[23,0]]]);
});
test('mobile pixel budget and close-up clipping remain bounded',()=>{
 for(const [w,h,d,m,b] of [[390,844,3,true,1400000],[1080,2400,3,true,1400000],[1440,900,2,false,3200000],[3840,2160,2,false,3200000]]){const r=viewportPixelRatio(w,h,d,m);assert.ok(r>0&&r<=(m?1.2:1.62));assert.ok(w*h*r*r<=b);}
 assert.equal(cameraNear(false),.2);assert.equal(cameraNear(true),2.5);
});
