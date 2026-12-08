import test from 'node:test';
import assert from 'node:assert/strict';
import {surfFrontLayout,westFoamProfile,eastFoamProfile} from '../scenic-v30/surf-front-v591.js';
test('independent three-row surf ribbons never bridge separate accepted fronts',()=>{
 const p=surfFrontLayout([5,8,4]);assert.equal(p.vertices,51);assert.equal(p.triangles,56);assert.deepEqual(p.offsets,[0,15,39]);
 for(let i=0;i<p.indices.length;i+=3){const tri=p.indices.slice(i,i+3);assert.ok([[0,15],[15,39],[39,51]].some(([a,b])=>tri.every(j=>j>=a&&j<b)));}
 assert.throws(()=>surfFrontLayout([1]));assert.deepEqual(surfFrontLayout([]),{offsets:[],indices:[],vertices:0,triangles:0});
});
test('west and east foam profiles remain inside existing bands, soft-ended and bounded',()=>{
 for(let k=0;k<121;k++)for(let i=0;i<9;i++){
  const t=k/13,u=i/8;
  for(const [p,lo,hi] of [[westFoamProfile(t,.27,u,i,14),4.1,6.2],[eastFoamProfile(t,2.6,u),0,1]]){
   assert.ok(p.depths.every(x=>Number.isFinite(x)&&x>=lo&&x<=hi));assert.ok(p.depths[0]<=p.depths[1]&&p.depths[1]<=p.depths[2]);
   assert.ok(p.alpha.every(x=>Number.isFinite(x)&&x>=0&&x<=.76));assert.ok(p.alpha[1]>=p.alpha[0]&&p.alpha[1]>=p.alpha[2]);
   if(i===0||i===8)assert.ok(Math.max(...p.alpha)<1e-12);
  }
 }
});
test('repeatable reduced-motion phase, valid wave movement and invalid inputs',()=>{
 const a=westFoamProfile(1.65,.27,.5,3,14),b=eastFoamProfile(1.25,2.6,.5);
 assert.deepEqual(a,westFoamProfile(1.65,.27,.5,3,14));assert.deepEqual(b,eastFoamProfile(1.25,2.6,.5));
 assert.ok(a.alpha[1]>0&&b.alpha[1]>0);assert.notDeepEqual(a.depths,westFoamProfile(.8,.27,.5,3,14).depths);
 assert.notDeepEqual(b.depths,eastFoamProfile(2.1,2.6,.5).depths);assert.equal(westFoamProfile(NaN,.27,.5,3,14),null);assert.equal(eastFoamProfile(1.25,2.6,1.1),null);
});
