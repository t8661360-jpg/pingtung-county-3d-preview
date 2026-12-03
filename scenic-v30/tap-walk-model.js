// Short nearby walking, never a teleport. Both planning and each movement step use the game's clearance check.
export const TAP_WALK_RANGE=42;
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
export function tapWalkPlan(from,to,clear){
 if(!point(from)||!point(to))return null;
 const dx=to[0]-from[0],dz=to[1]-from[1],d=Math.hypot(dx,dz);
 if(d<.18||d>TAP_WALK_RANGE)return null;
 let prev=from;const steps=Math.ceil(d/.22);
 for(let i=1;i<=steps;i++){
  const q=[from[0]+dx*i/steps,from[1]+dz*i/steps];
  if(!clear(prev,q))return null;
  prev=q;
 }
 return [...to];
}
export function advanceTapWalk(from,to,budget,clear){
 if(!point(from)||!point(to)||!Number.isFinite(budget)||budget<=0)return {point:from,done:false,blocked:false};
 const dx=to[0]-from[0],dz=to[1]-from[1],d=Math.hypot(dx,dz),span=Math.min(d,budget);
 if(span===0)return {point:from,done:true,blocked:false};
 let prev=from;const steps=Math.ceil(span/.22);
 for(let i=1;i<=steps;i++){
  const f=span/d*i/steps,q=[from[0]+dx*f,from[1]+dz*f];
  if(!clear(prev,q))return {point:prev,done:true,blocked:true};
  prev=q;
 }
 return {point:prev,done:span>=d-1e-6,blocked:false};
}
// Intersect the ray with the rendered terrain's sampled height without assuming it is flat.
export function tapGroundPoint(ray,heightAt){
 const {origin:o,direction:v}=ray??{};
 if(![o?.x,o?.y,o?.z,v?.x,v?.y,v?.z].every(Number.isFinite)||v.y>-.07)return null;
 const sample=t=>{const x=o.x+v.x*t,z=o.z+v.z*t;return {p:[x,z],dy:o.y+v.y*t-heightAt(x,z)};};
 let prior=sample(0);if(!(prior.dy>0))return null;
 for(let d=.45;d<=190;d+=.45){
  const one=sample(d);
  if(!Number.isFinite(one.dy))return null;
  if(one.dy<=0){let lo=d-.45,hi=d;for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(sample(mid).dy>0)lo=mid;else hi=mid;}return sample((lo+hi)/2).p;}
 }
 return null;
}

// Prefer the direct path; try modest offsets around a single obstruction when possible.
export function tapWalkRoute(from,to,clear){
 const direct=tapWalkPlan(from,to,clear);if(direct)return [direct];
 if(!point(from)||!point(to))return null;
 const dx=to[0]-from[0],dz=to[1]-from[1],d=Math.hypot(dx,dz);
 if(d<.7||d>TAP_WALK_RANGE)return null;
 for(const amount of [1.5,-1.5,3,-3,5,-5,8,-8]){
  const mid=[(from[0]+to[0])/2-dz*amount/d,(from[1]+to[1])/2+dx*amount/d];
  if(tapWalkPlan(from,mid,clear)&&tapWalkPlan(mid,to,clear))return [mid,[...to]];
 }
 return null;
}
