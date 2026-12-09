import {betterContactPose,wheelchairTiltProposal} from './mobile-contact-v575.js?v=v584';
// Sample the same rigid tyres at bounded absolute visual poses. No suspension.
export function refineChairTilt(base,centres,evaluate){
 const budget=9,maxTilt=.2,proposal=wheelchairTiltProposal(base,centres,maxTilt);
 let best={pitch:0,roll:0,plan:base},evaluated=0,invalid=0,seedGap=null;
 const seen=new Set(['0.00000000,0.00000000']);
 const tryPose=(pitch,roll,seed=false)=>{
  if(evaluated>=budget||!Number.isFinite(pitch)||!Number.isFinite(roll))return;
  const size=Math.hypot(pitch,roll);
  if(size>maxTilt){pitch*=maxTilt/size;roll*=maxTilt/size;}
  const key=pitch.toFixed(8)+','+roll.toFixed(8);
  if(seen.has(key))return;seen.add(key);evaluated++;
  const p=evaluate(pitch,roll);
  if(!p||!Number.isFinite(p.worstContactGap)||!Number.isFinite(p.shift)){invalid++;return;}
  if(seed)seedGap=p.worstContactGap;
  if(Math.abs(p.shift-base.shift)<=.25&&betterContactPose(best.plan,p))best={pitch,roll,plan:p};
 };
 if(proposal&&base.worstContactGap>.004){
  if(Math.hypot(proposal.pitch,proposal.roll)>.002)tryPose(proposal.pitch,proposal.roll,true);
  for(const step of [.018,.006]){
   if(best.plan.worstContactGap<=.004)break;
   const {pitch,roll}=best;
   for(const [dp,dr] of [[step,0],[-step,0],[0,step],[0,-step]])tryPose(pitch+dp,roll+dr);
  }
 }
 return {...best,proposal,seedGap,evaluated,invalid,budget,accepted:best.plan!==base};
}
