// The full train corridor, based on the same analytic alignment as the rendered
// rail and coaches. Use world coordinates, not local node/obstacle centers.
import {ISLANDS} from './islands.js';
import {buildRailLayout} from './railway-route.js';
export const RAIL_SAFETY_HALF_WIDTH=.82;
const layout=buildRailLayout(ISLANDS),count=Math.ceil(layout.length/.42);
const points=Array.from({length:count},(_,i)=>layout.sample(i*layout.length/count));
const edges=points.map((a,i)=>[a,points[(i+1)%count]]);
// The worst possible chord error at 0.42 spacing and 4.82 bend radius
// is under 0.005. Include a small extra allowance for rounded art geometry.
const tolerance=.018;
export function railClear(x,z,margin=RAIL_SAFETY_HALF_WIDTH){
 margin+=tolerance;
 const m2=margin*margin;
 for(const [a,b] of edges){
  if(x<Math.min(a.x,b.x)-margin||x>Math.max(a.x,b.x)+margin||z<Math.min(a.z,b.z)-margin||z>Math.max(a.z,b.z)+margin)continue;
  const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  if((x-a.x-t*dx)**2+(z-a.z-t*dz)**2<m2)return false;
 }
 return true;
}
export function railFootprintClear(x,z,hx,hz,rotation=0,margin=RAIL_SAFETY_HALF_WIDTH){
 const c=Math.cos(rotation),s=Math.sin(rotation);
 const u=hx+margin+tolerance,v=hz+margin+tolerance,r=Math.hypot(u,v);
 for(const [a,b] of edges){
  if(x<Math.min(a.x,b.x)-r||x>Math.max(a.x,b.x)+r||z<Math.min(a.z,b.z)-r||z>Math.max(a.z,b.z)+r)continue;
  const ax=(a.x-x)*c-(a.z-z)*s,az=(a.x-x)*s+(a.z-z)*c;
  const dx=(b.x-a.x)*c-(b.z-a.z)*s,dz=(b.x-a.x)*s+(b.z-a.z)*c;
  let p=0,q=1,miss=false;
  for(const [start,delta,extent] of [[ax,dx,u],[az,dz,v]]){
   if(Math.abs(delta)<1e-9){if(Math.abs(start)>extent){miss=true;break;}continue;}
   const l=(-extent-start)/delta,h=(extent-start)/delta;
   p=Math.max(p,Math.min(l,h));q=Math.min(q,Math.max(l,h));
  }
  if(!miss&&p<=q)return false;
 }
 return true;
}
// Exposed for tests/preview, not a second independent rail geometry.
export const railPositionAt=distance=>layout.sample(distance);
export const railLength=layout.length;
