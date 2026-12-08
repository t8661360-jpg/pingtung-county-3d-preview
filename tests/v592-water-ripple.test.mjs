import test from 'node:test';
import assert from 'node:assert/strict';
import {rippleProfile,patchWaterRipple} from '../scenic-v30/water-ripple-v592.js';
test('bounded two-direction animated normals, exact far fade and deterministic frozen phase',()=>{
 for(let x=-40;x<=40;x+=4)for(let z=-30;z<=30;z+=3)for(const t of [0,1,10,60]){
  const p=rippleProfile(x,z,t,.04);assert.ok(Math.hypot(...p.slope)<=.09300001);assert.equal(p.fade,1);assert.equal(p.roughnessDelta,.055);
  const far=rippleProfile(x,z,t,.48);assert.ok(far.slope.every(v=>v===0));assert.equal(far.roughnessDelta,0);
 }
 assert.deepEqual(rippleProfile(3,4,0,.05),rippleProfile(3,4,0,.05));assert.notDeepEqual(rippleProfile(3,4,0,.05),rippleProfile(3,4,1,.05));
 assert.ok(rippleProfile(1,2,3,.24).fade>0&&rippleProfile(1,2,3,.24).fade<1);
});
test('invalid coordinates and unsafe shader anchors fail closed',()=>{
 assert.equal(rippleProfile(NaN,0,0,0),null);assert.equal(rippleProfile(0,0,0,-1),null);assert.equal(rippleProfile(Infinity,0,0,0),null);
 const base='varying vec3 countyWorld;\nuniform float countyWaterTime;\n#include <normal_fragment_maps>';
 const p=patchWaterRipple(base);assert.ok(p.includes('#include <normal_fragment_maps>'));assert.ok(p.includes('mat3(viewMatrix)'));assert.ok(p.includes('fwidth(countyWorld.xz)'));assert.ok(p.includes('roughnessFactor=mix('));
 assert.equal(patchWaterRipple(base+'\n#include <normal_fragment_maps>'),null);assert.equal(patchWaterRipple('bad'),null);
});
