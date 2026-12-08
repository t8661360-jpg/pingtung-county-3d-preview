import test from 'node:test';
import assert from 'node:assert/strict';
import {countyLightRig,sunHazeLobe} from '../scenic-v30/county-lighting-rig-v592.js';
import {heightFogWeight,patchCountyHeightFog} from '../scenic-v30/height-fog-v568.js';
const moods=[{sunOffset:[-9,18,10],fogScale:1},{sunOffset:[-20,9,9],fogScale:1.08},{sunOffset:[10,13,-15],fogScale:2.4}];
test('three moods share a normalized world sun direction at local and overview anchors',()=>{
 for(const m of moods){
  const a=countyLightRig([120,-80],6,m),b=countyLightRig([-50,35],19,m,true);
  assert.deepEqual(a.target,[120,6,-80]);assert.deepEqual(b.target,[-50,0,35]);
  assert.deepEqual(a.position.map((x,i)=>x-a.target[i]),m.sunOffset);assert.deepEqual(b.position.map((x,i)=>x-b.target[i]),m.sunOffset);
  assert.deepEqual(a.direction,b.direction);assert.ok(Math.abs(Math.hypot(...a.direction)-1)<1e-12);
  assert.equal(a.fogTarget,.00085*m.fogScale);assert.equal(b.fogTarget,.00032*m.fogScale);assert.equal(a.artistic,true);
 }
 assert.notDeepEqual(countyLightRig([0,0],0,moods[0]).direction,countyLightRig([0,0],0,moods[2]).direction);
});
test('directional atmospheric lobe follows actual sunlight, not fixed azimuth',()=>{
 for(const m of moods){
  const d=countyLightRig([2,3],4,m).direction;
  assert.ok(Math.abs(sunHazeLobe(d,d)-1)<1e-12);assert.equal(sunHazeLobe(d.map(x=>-x),d),0);
  assert.ok(sunHazeLobe([0,1,0],d)>=0&&sunHazeLobe([0,1,0],d)<=1);
 }
 assert.equal(sunHazeLobe([0,0,0],[1,2,3]),0);assert.equal(sunHazeLobe([NaN,0,0],[1,2,3]),0);
});
test('invalid inputs rejected; shader retains bounded altitude haze and built-in fog',()=>{
 assert.equal(countyLightRig([NaN,0],0,moods[0]),null);assert.equal(countyLightRig([0,0],0,{sunOffset:[0,0,0],fogScale:1}),null);assert.equal(countyLightRig([0,0],0,{...moods[0],fogScale:Infinity}),null);
 const s=patchCountyHeightFog('#include <common>\nvec4 countyDisplayPosition;gl_Position = projectionMatrix * mvPosition;','#include <common>\n#include <fog_fragment>');
 assert.ok(s.vertex.includes('uniform vec3 countyAirSunDirection;'));assert.ok(s.vertex.includes('normalize(countyAirSunDirection)'));assert.ok(!s.vertex.includes('normalize(vec3(-.65,.40,-.45))'));
 assert.ok(s.fragment.includes('#include <fog_fragment>'));assert.equal(heightFogWeight(20,0),0);assert.ok(Math.abs(heightFogWeight(245,0)-.34)<1e-9);assert.ok(heightFogWeight(245,50)<heightFogWeight(245,0));
});
