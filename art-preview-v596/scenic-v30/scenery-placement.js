import {ISLANDS,BRIDGES,bridgeSegment,coastRadius,insideDonggangLagoon} from './islands.js';
import {builtRoads,WALK_ROADS} from './roads.js';
import {railFootprintClear} from './terrain-rail-clearance.js';
import {getObstacles} from './obstacles.js';

export const MEADOW_Y=.08;
const bridges=BRIDGES.map(([a,b])=>{const {ax,az,bx,bz}=bridgeSegment(a,b);return [[ax,az],[bx,bz]]});
export function crossesBox(a,b,x,z,hx,hz){
 let lo=0,hi=1;
 for(const [k,c,h] of [[0,x,hx],[1,z,hz]]){
  const d=b[k]-a[k];
  if(Math.abs(d)<1e-10){if(Math.abs(a[k]-c)>h)return false;continue;}
  const u=(c-h-a[k])/d,v=(c+h-a[k])/d;
  lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  if(lo>hi)return false;
 }
 return true;
}
export function roadFootprintClear(x,z,hx,hz){
 return !builtRoads().some(([a,b])=>crossesBox(a,b,x,z,hx+.34,hz+.34))&&
  !WALK_ROADS.some(([a,b])=>crossesBox(a,b,x,z,hx+.28,hz+.28))&&
  !bridges.some(([a,b])=>crossesBox(a,b,x,z,hx+.42,hz+.42));
}
export function placementClear(i,x,z,hx,hz,ponds=[]){
 const a=ISLANDS[i];
 for(const u of [-hx,0,hx])for(const v of [-hz,0,hz]){
  const px=x+u,pz=z+v,dx=px-a.cx,dz=pz-a.cz,r=Math.hypot(dx,dz);
  if(insideDonggangLagoon(px,pz)||r>.01&&r>coastRadius(i,dx/r,dz/r)*.79)return false;
 }
 if(!roadFootprintClear(x,z,hx,hz)||!railFootprintClear(x,z,hx,hz,0,.90))return false;
 const near=(p,q)=>Math.hypot(Math.max(0,Math.abs(x-p)-hx),Math.max(0,Math.abs(z-q)-hz));
 return !ponds.some(p=>near(p.x,p.z)<1.34*Math.max(p.rx,p.rz)+.12)&&
  !getObstacles().some(p=>near(p.x,p.z)<p.r+.11);
}
export function marketPlot(i,ponds){
 const island=ISLANDS[i];
 const positions=[[-1.72,.65],[-1.72,1.52],[-2.42,.65],[-2.38,1.52],[-1.82,-.90],[1.92,1.82],[-2.65,-.75],[2.55,-1.3]];
 for(const [dx,dz] of positions){
  const x=island.cx+dx,z=island.cz+dz;
  if(placementClear(i,x,z,.43,.32,ponds))return {x,z};
 }
 return null;
}
