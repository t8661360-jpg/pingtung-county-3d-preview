// Actual contact mesh sample groups; analytic model heights, not a physical suspension model.
export function groupContactPlan(groups,heightAt){
 if(!Array.isArray(groups)||!groups.length||typeof heightAt!=='function')return null;
 let shift=-Infinity,valid=0;const support=[];
 for(const points of groups){
  if(!Array.isArray(points)||!points.length)return null;
  let lo=Infinity,hi=-Infinity;
  for(const p of points){
   if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))return null;
   const h=heightAt(p[0],p[2]);if(!Number.isFinite(h))return null;
   const gap=p[1]-h;lo=Math.min(lo,gap);hi=Math.max(hi,gap);valid++;
  }
  support.push({min:lo,max:hi,count:points.length});shift=Math.max(shift,-lo);
 }
 const groupsAfter=support.map(x=>({minGap:x.min+shift,maxGap:x.max+shift,samples:x.count}));
 return {shift,valid,minGapAfter:Math.min(...groupsAfter.map(x=>x.minGap)),maxGapAfter:Math.max(...groupsAfter.map(x=>x.maxGap)),worstContactGap:Math.max(...groupsAfter.map(x=>x.minGap)),groupsAfter};
}
export function wheelPitchProposal(plan,z0,z1,maxPitch=.20){
 if(!plan||plan.groupsAfter.length!==2||![z0,z1,maxPitch].every(Number.isFinite)||z1-z0<.1||maxPitch<=0)return 0;
 const angle=Math.atan2(plan.groupsAfter[1].minGap-plan.groupsAfter[0].minGap,z1-z0);
 return Math.max(-maxPitch,Math.min(maxPitch,angle));
}
export function betterContactPose(base,candidate){
 return Boolean(base&&candidate&&Number.isFinite(candidate.worstContactGap)&&candidate.worstContactGap+1e-5<base.worstContactGap&&Math.abs(candidate.shift-base.shift)<=.25);
}
