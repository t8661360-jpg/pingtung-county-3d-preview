import test from 'node:test';
import assert from 'node:assert/strict';
import {harborSurfaceIndex,fitHarborVessel} from '../scenic-v30/fangliao-vessel-support-v582.js';
const b={min:[-.045,-.01,-.12],max:[.045,.054,.13]},p={point:[.4,.4],heading:0,bounds:b,waterAt:()=>true,surfaceAt:harborSurfaceIndex([0,-.2,0,1,-.2,0,0,-.2,1,1,-.2,1],[0,1,2,1,3,2])};
test('harbor vessel rests on actual indexed water surface without moving anchor',()=>{const r=fitHarborVessel(p);assert.equal(r.placed,true);assert.deepEqual(r.point,p.point);assert.equal(r.offset,0);assert.ok(r.samples===9*r.cells&&r.immersionMin>.003&&r.top>r.high+.004);assert.ok(Math.abs(r.low+.2)<1e-8);assert.ok(r.bottom<r.low);});
test('harbor water mask and actual geometry reject missing water and excessive slope',()=>{assert.equal(fitHarborVessel({...p,waterAt:()=>false}).placed,false);assert.equal(fitHarborVessel({...p,surfaceAt:()=>-Infinity}).placed,false);assert.equal(fitHarborVessel({...p,surfaceAt:(x,z)=>z*2}).placed,false);const r=fitHarborVessel({...p,waterAt:(x,z)=>z<.475});assert.equal(r.placed,true);assert.ok(r.scale<.62);assert.deepEqual(r.point,p.point);assert.throws(()=>harborSurfaceIndex([0,0,0],[0,1,0]));});
