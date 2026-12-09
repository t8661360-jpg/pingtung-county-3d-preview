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

/** Fit a bounded rigid-body correction from the four individual tyre gaps.
 * Centres are in the upright pawn's local x/z frame in model units.
 * Not suspension, a physical wheelchair simulation or a survey.
 */
export function wheelchairTiltProposal(plan,centres,maxTilt=.2){
 if(!plan||!Array.isArray(plan.groupsAfter)||plan.groupsAfter.length!==4||
    !Array.isArray(centres)||centres.length!==4||!Number.isFinite(maxTilt)||maxTilt<=0||
    centres.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||
    plan.groupsAfter.some(g=>!Number.isFinite(g.minGap)))return null;
 const mx=centres.reduce((s,p)=>s+p[0],0)/4,mz=centres.reduce((s,p)=>s+p[1],0)/4;
 const mg=plan.groupsAfter.reduce((s,g)=>s+g.minGap,0)/4;
 let xx=0,xz=0,zz=0,xg=0,zg=0;
 for(let i=0;i<4;i++){
  const x=centres[i][0]-mx,z=centres[i][1]-mz,g=plan.groupsAfter[i].minGap-mg;
  xx+=x*x;xz+=x*z;zz+=z*z;xg+=x*g;zg+=z*g;
 }
 const det=xx*zz-xz*xz;
 if(!Number.isFinite(det)||xx<=0||zz<=0||det<=1e-8*xx*zz)return null;
 const a=(zz*xg-xz*zg)/det,b=(xx*zg-xz*xg)/det;
 let pitch=Math.atan(b),roll=-Math.atan(a);
 const size=Math.hypot(pitch,roll);
 if(!Number.isFinite(size))return null;
 if(size>maxTilt){pitch*=maxTilt/size;roll*=maxTilt/size;}
 return {pitch,roll};
}
