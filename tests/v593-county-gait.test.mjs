import test from 'node:test';
import assert from 'node:assert/strict';
import {GAIT_CYCLE,advanceGaitPhase,solveLegPose,countyGaitPose,gaitContactReceipt} from '../scenic-v30/county-gait-v593.js';
import {groupContactPlan} from '../scenic-v30/mobile-contact-v575.js';
const forward=({hip,knee})=>[-.19*Math.cos(hip)-.20*Math.cos(hip+knee),-.19*Math.sin(hip)-.20*Math.sin(hip+knee)];
test('distance phase independent of frame subdivision, neutral and reduced motion',()=>{
 assert.ok(Math.abs(advanceGaitPhase(.17,GAIT_CYCLE)-.17)<1e-12);
 assert.ok(Math.abs(advanceGaitPhase(advanceGaitPhase(.17,1.2),.8)-advanceGaitPhase(.17,2))<1e-12);
 assert.equal(advanceGaitPhase(NaN,1),0);assert.equal(advanceGaitPhase(.2,-1),0);
 for(const mode of [{moving:false},{moving:true,reducedMotion:true}]){
  const p=countyGaitPose(.23,mode);assert.deepEqual(p.stance,[0,1]);assert.deepEqual(p.legs,[{hip:0,knee:0,ankle:0},{hip:0,knee:0,ankle:0}]);
 }
});
test('actual two-bone forward solution matches intended ankle positions and neutral shoe pitch for 360 poses',()=>{
 for(let k=0;k<360;k++){
  const p=countyGaitPose(k/360,{moving:true}),stance=p.stance[0],swing=1-stance;
  assert.ok(p.legs.every(l=>l.knee>=0&&l.knee<1.4&&Math.abs(l.hip)<1.4&&Math.abs(l.hip+l.knee+l.ankle)<1e-12));
  for(let i=0;i<2;i++)assert.ok(forward(p.legs[i]).every((v,j)=>Math.abs(v-p.targets[i][j])<1e-12));
  assert.ok(p.targets[swing][0]>=p.targets[stance][0]-1e-12);
 }
 for(const p of [.5,1]){const a=countyGaitPose(p-1e-8,{moving:true}),b=countyGaitPose(p,{moving:true});for(let i=0;i<2;i++)assert.ok(forward(a.legs[i]).every((v,j)=>Math.abs(v-forward(b.legs[i])[j])<1e-7));}
 assert.equal(solveLegPose(-.5,0),null);assert.equal(solveLegPose(0,0),null);
});
test('flat sole vertex support preserves intentional swing gap and strict raw metric',()=>{
 const p=countyGaitPose(.25,{moving:true}),scale=1.17;
 const groups=p.legs.map((l,i)=>{const [y,z]=forward(l);return [-.10,.10].flatMap(x=>[-.0125,.0125].flatMap(dy=>[-.1425,.1425].map(dz=>[(i===0?-.116:.116)+x, .54+y-.057+dy,z+.051+dz].map(v=>v*scale))));});
 const plan=groupContactPlan(groups,()=>0),c={status:'supported',contacts:plan.groupsAfter};
 const r=gaitContactReceipt(p,c);assert.ok(Math.abs(r.stanceGap)<1e-12);assert.ok(Math.abs(r.swingGap-.0585)<1e-12);assert.equal(r.rawWorstGap,plan.worstContactGap);assert.ok(r.rawWorstGap>.004);assert.equal(r.penetration,0);
 assert.equal(gaitContactReceipt(p,{status:'unresolved',contacts:[]}),null);
 assert.equal(gaitContactReceipt({...p,stance:[3]},c),null);
 const sloped=groupContactPlan(groups,(_x,z)=>z*.25),r2=gaitContactReceipt(p,{status:'supported',contacts:sloped.groupsAfter});assert.ok(r2.stanceGap>=0&&r2.rawWorstGap>=r2.stanceGap);
});
