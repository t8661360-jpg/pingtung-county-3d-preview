import test from 'node:test';import assert from 'node:assert/strict';import {groupContactPlan,wheelPitchProposal,betterContactPose} from '../scenic-v30/mobile-contact-v575.js';
function verify(){
 const tests=[],ok=(name,v)=>{if(!v)throw Error(name);tests.push(name);},near=(a,b)=>Math.abs(a-b)<1e-8;
 const groups=[[[0,.1,-.6],[.03,.11,-.6]],[[0,.1,.6],[.03,.11,.6]]];
 const flat=groupContactPlan(groups,()=>0);ok('flat no penetration',near(flat.minGapAfter,0)&&near(flat.shift,-.1)&&near(flat.worstContactGap,0));
 ok('per contact counts',flat.valid===4&&flat.groupsAfter.every(g=>g.samples===2));ok('flat no pitch',wheelPitchProposal(flat,-.6,.6)===0);
 const slope=(x,z)=>.1*z,base=groupContactPlan(groups,slope);ok('real wheel gap measured',near(base.worstContactGap,.12)&&near(base.minGapAfter,0));
 const angle=wheelPitchProposal(base,-.6,.6);ok('uphill pitch direction',angle<0&&near(angle,-Math.atan(.1)));
 const tilted=groups.map(g=>g.map(([x,y,z])=>[x,y*Math.cos(angle)-z*Math.sin(angle),y*Math.sin(angle)+z*Math.cos(angle)])),candidate=groupContactPlan(tilted,slope);
 ok('pitch closes wheel gap',candidate.worstContactGap<.001&&betterContactPose(base,candidate));
 ok('downhill pitch direction',wheelPitchProposal(groupContactPlan(groups,(x,z)=>-.1*z),-.6,.6)>0);
 ok('steep angle limited',near(wheelPitchProposal(groupContactPlan(groups,(x,z)=>2*z),-.6,.6),-.2));
 ok('reject worse pose',!betterContactPose(candidate,base));ok('reject extreme shift',!betterContactPose(base,{...candidate,shift:base.shift+.3}));
 ok('unknown support not invented',groupContactPlan(groups,(x,z)=>z>0?NaN:0)===null);
 ok('off-center support caught',near(groupContactPlan(groups,(x,z)=>x>.01?.22:0).shift,.11));
 ok('empty contacts unresolved',groupContactPlan([[]],()=>0)===null);ok('four wheel accounting',groupContactPlan([...groups,...groups],slope).groupsAfter.length===4);
 return tests;
}
test('per-wheel support, bounded pitch and safe fallback',()=>assert.equal(verify().length,14));
