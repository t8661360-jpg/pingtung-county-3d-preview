import test from 'node:test';
import assert from 'node:assert/strict';
import {groupContactPlan,wheelchairTiltProposal,betterContactPose} from '../scenic-v30/mobile-contact-v575.js';
function verify(){
 const centres=[[-.32,-.03],[.32,-.03],[-.265,.245],[.265,.245]];
 const groups=centres.map(([x,z])=>[[x,0,z]]);
 const checks=[];
 const ok=(name,x)=>{if(!x)throw Error(name);checks.push(name);};
 const near=(a,b)=>Math.abs(a-b)<1e-8;
 const flat=groupContactPlan(groups,()=>0);
 ok('flat zero',near(wheelchairTiltProposal(flat,centres).pitch,0)&&near(wheelchairTiltProposal(flat,centres).roll,0));
 const support=(x,z)=>.06*x+.08*z;
 const base=groupContactPlan(groups,support),proposal=wheelchairTiltProposal(base,centres);
 ok('correct tilt signs',proposal.pitch<0&&proposal.roll>0);
 ok('plane gradient',near(proposal.pitch,-Math.atan(.08))&&near(proposal.roll,Math.atan(.06)));
 // Match the production order: local Z first, then local X.
 const turn=(groups,p)=>groups.map(g=>g.map(([x,y,z])=>{
  const c=Math.cos(p.roll),s=Math.sin(p.roll),xx=x*c-y*s,yy=x*s+y*c;
  const cp=Math.cos(p.pitch),sp=Math.sin(p.pitch);return [xx,yy*cp-z*sp,yy*sp+z*cp];
 }));
 const trial=groupContactPlan(turn(groups,proposal),support);
 ok('same samples nonpenetrating',trial.groupsAfter.every(g=>g.minGap>=-1e-8));
 ok('real tilted points improve on planar support',trial.worstContactGap<.001&&betterContactPose(base,trial));
 const steep=wheelchairTiltProposal(groupContactPlan(groups,(x,z)=>10*x+8*z),centres);
 ok('combined tilt bound',near(Math.hypot(steep.pitch,steep.roll),.2));
 ok('degenerate wheel layout rejected',wheelchairTiltProposal(flat,centres.map(p=>[0,p[1]]))===null);
 ok('invalid centres rejected',wheelchairTiltProposal(flat,[[NaN,0],...centres.slice(1)])===null);
 ok('missing group rejected',wheelchairTiltProposal({...flat,groupsAfter:flat.groupsAfter.slice(1)},centres)===null);
 const twist=(x,z)=>x*z*.8,twisted=groupContactPlan(groups,twist);
 const fit=wheelchairTiltProposal(twisted,centres),twistedTrial=groupContactPlan(turn(groups,fit),twist);
 ok('nonplanar support retains honest residual',twistedTrial.worstContactGap>0.001&&twistedTrial.groupsAfter.every(g=>g.minGap>=-1e-8));
 ok('worse pose rejected',!betterContactPose(base,{...trial,worstContactGap:base.worstContactGap+.01}));
 ok('unknown support rejected',groupContactPlan(groups,(x,z)=>x<0?NaN:0)===null);
 return checks;
}
test('bounded four-wheel pose and explicit residual',()=>assert.equal(verify().length,12));
