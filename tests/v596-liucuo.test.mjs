import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {EXTRA_PROVINCIAL} from '../scenic-v30/extra-provincial-source.js';
import {liucuo,decks,shashe} from '../scenic-v30/liucuo-v596.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
const points=EXTRA_PROVINCIAL.find(w=>w.route===27).points.map(p=>geo(...p));
const bridge=liucuo(geo,points,()=>.072);
const make=()=>planSourceRoad(points,{widthAt:bridge.widthAt,halfWidth:.072,heightAt:()=>0,clear:()=>true});
test('both Liucuo carriageways and the Shashe channel fit the opening',()=>{
 for(const d of decks)for(const q of d.ends){
  const p=geo(...q);
  assert.ok(Math.abs(bridge.across(p))<.038);
  assert.ok(bridge.along(p)>bridge.start&&bridge.along(p)<bridge.end);
 }
 for(const [i,q] of shashe.points.slice(1).entries()){
  const a=geo(...shashe.points[i]),b=geo(...q);
  for(let k=0;k<=100;k++){
   const p=a.map((x,j)=>x+(b[j]-x)*k/100);
   if(Math.abs(bridge.across(p))>.038+shashe.halfWidth)continue;
   assert.ok(bridge.along(p)>bridge.start+shashe.halfWidth&&bridge.along(p)<bridge.end-shashe.halfWidth);
  }
 }
});
test('Liucuo split preserves accepted length and every shared edge',()=>{
 const plan=make(),summary=bridge.split(plan);
 assert.ok(summary.covered>.1&&summary.covered<.12);
 assert.equal(plan.segments.filter(s=>s.abutStart).length,1);
 assert.equal(plan.segments.filter(s=>s.abutEnd).length,1);
 let length=0;
 for(const [i,s] of plan.segments.entries()){
  if(i)assert.ok(Math.abs(s.startWidth-plan.segments[i-1].endWidth)<1e-8);
  length+=Math.hypot(s.p[0]-s.q[0],s.p[1]-s.q[1]);
 }
 assert.ok(Math.abs(length-plan.sourceLength)<1e-8);
});
test('a missing approach inside the opening suppresses the bridge',()=>{
 const plan=make();
 plan.segments=plan.segments.filter(s=>!(bridge.along(s.p)<bridge.start&&bridge.along(s.q)>bridge.start));
 assert.equal(bridge.split(plan),null);
 assert.ok(plan.segments.every(s=>!s.bridge));
});
