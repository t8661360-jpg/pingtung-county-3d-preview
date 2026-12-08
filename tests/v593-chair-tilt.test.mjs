import test from 'node:test';
import assert from 'node:assert/strict';
import {groupContactPlan,wheelchairTiltProposal,betterContactPose} from '../scenic-v30/mobile-contact-v575.js';
import {refineChairTilt} from '../scenic-v30/chair-tilt-refinement-v593.js';
const centres=[[-.32,-.03],[.32,-.03],[-.265,.245],[.265,.245]].map(p=>p.map(v=>v*1.17));
const wheels=centres.map(([x,z],i)=>{
 const rear=i<2,r=(rear?.22:.067)*1.17,t=(rear?.042:.017)*1.17,y=(rear?.26:.082)*1.17,points=[];
 for(let a=0;a<(rear?22:18);a++)for(let b=0;b<8;b++){
  const u=a*2*Math.PI/(rear?22:18),v=b*Math.PI/4,rad=r+t*Math.cos(v);
  points.push([x+t*Math.sin(v),y+rad*Math.sin(u),z-rad*Math.cos(u)]);
 }return points;
});
function fixture(height){
 const evaluate=(pitch,roll)=>groupContactPlan(wheels.map(points=>{
  const p=points.map(([x,y,z])=>{const a=x*Math.cos(roll)-y*Math.sin(roll),b=x*Math.sin(roll)+y*Math.cos(roll);return [a,b*Math.cos(pitch)-z*Math.sin(pitch),b*Math.sin(pitch)+z*Math.cos(pitch)];});
  const ys=p.map(v=>v[1]),cut=(Math.min(...ys)+Math.max(...ys))*.5+.005;
  return p.filter(v=>v[1]<=cut);
 }),height);
 return {evaluate,base:evaluate(0,0)};
}
export function verify(){
 let improved=0,maxGain=0,maxEvaluated=0,checked=0;
 for(const a of [-.22,-.08,.04,.16])for(const b of [-.15,.02,.19])for(const c of [-.23,0,.18]){
  const {base,evaluate}=fixture((x,z)=>a*x+b*z+c*x*z+.045*Math.sin(9*x+3*z));
  const p=wheelchairTiltProposal(base,centres),candidate=evaluate(p.pitch,p.roll);
  const old=base.worstContactGap>.004&&Math.hypot(p.pitch,p.roll)>.002&&betterContactPose(base,candidate)?candidate:base;
  const r=refineChairTilt(base,centres,evaluate),gain=old.worstContactGap-r.plan.worstContactGap;
  assert.ok(gain>=-1e-12);assert.ok(Math.hypot(r.pitch,r.roll)<=.20000001);
  assert.ok(Math.abs(r.plan.shift-base.shift)<=.25&&r.evaluated<=9&&r.invalid===0);
  assert.ok(r.plan.groupsAfter.every(g=>g.minGap>=-1e-8));assert.equal(r.plan.groupsAfter.length,4);
  if(gain>1e-5)improved++;maxGain=Math.max(maxGain,gain);maxEvaluated=Math.max(maxEvaluated,r.evaluated);checked++;
 }
 return {improved,maxGain,maxEvaluated,checked};
}
test('bounded rigid tyre search never worsens accepted original fit',()=>{const r=verify();assert.equal(r.checked,36);assert.ok(r.improved>0);});
test('near-contact skips work; unknown or excessive correction retains original',()=>{
 const {base,evaluate}=fixture(()=>0),r=refineChairTilt(base,centres,evaluate);assert.equal(r.evaluated,0);assert.equal(r.plan,base);
 const slope=fixture((x,z)=>.16*x+.19*z);
 const bad=refineChairTilt(slope.base,centres,()=>null);assert.equal(bad.plan,slope.base);assert.equal(bad.invalid,bad.evaluated);assert.ok(bad.evaluated<=9);
 const shift=refineChairTilt(slope.base,centres,()=>({...slope.base,shift:slope.base.shift+.251,worstContactGap:0}));assert.equal(shift.plan,slope.base);
});
