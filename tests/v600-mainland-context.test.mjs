import test from 'node:test';import assert from 'node:assert/strict';
import {makeMainlandMask} from '../v600/geometry.js';
import {buildTerrain} from '../v600/terrain.js';
import {project} from '../v600/geo.js';
import {nearbyMainland} from '../scenic-v30/county-context-land.js';
test('context source recognizes mainland and offshore locations',()=>{
 const c=makeMainlandMask(nearbyMainland);
 for(const p of [[120.74,22.88],[120.91,22.60],[120.45,22.90],[120.42,22.73]])assert.equal(c(...p),true);
 for(const p of [[120.38,22.35],[120.40,22.30]])assert.equal(c(...p),false);
});
test('context never replaces county triangles, bounds or playable ground',()=>{
 const s={width:3,height:2,west:120.55,north:22.45,step:.003};
 const m=[0,40,80,40,200,500],county=lon=>lon<s.west+s.step*1.5,cover=()=>10;
 const a=buildTerrain(m,county,cover,s),b=buildTerrain(m,county,cover,s,()=>true);
 assert.equal(a.receipt.triangles,2);assert.equal(b.receipt.triangles,2);assert.equal(b.receipt.contextTriangles,2);
 assert.deepEqual(b.bounds,a.bounds);assert.ok(b.renderBounds.max[0]>b.bounds.max[0]);
 assert.deepEqual([...b.indices.slice(0,b.countyIndexCount)],[...a.indices]);
 assert.deepEqual([...b.positions.slice(0,a.positions.length)],[...a.positions]);
 const inside=project(s.west+.9*s.step,s.north-1*s.step),outside=project(s.west+1.9*s.step,s.north-1*s.step);
 assert.equal(b.ground(...inside),a.ground(...inside));assert.ok(Number.isNaN(b.ground(...outside)));
 const noData=buildTerrain([0,40,NaN,40,200,NaN],county,cover,s,()=>true);
 assert.equal(noData.receipt.contextTriangles,0);
});
