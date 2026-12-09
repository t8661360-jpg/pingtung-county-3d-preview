// Shared crossing anchor already documented by neishi-detail-model.js:
// NLSC EMAP November 2026, PHOTO2, WGS84; game-grade heights are illustrative.
// Do not relocate or extend a route to manufacture a crossing.
export const NEISHI_RAIL_CROSS=[120.6410801,22.3097217];
export function nearestRouteAnchor(route,point){
 let best={distance:Infinity,at:0,point:null};
 for(let i=1;i<route.points.length;i++){
  const a=route.points[i-1],b=route.points[i],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz;
  if(n<1e-12)continue;
  const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/n)),p=[a[0]+dx*t,a[1]+dz*t],distance=Math.hypot(p[0]-point[0],p[1]-point[1]);
  if(distance<best.distance)best={distance,at:route.prefix[i-1]+Math.sqrt(n)*t,point:p};
 }
 return best;
}
export function makeNeishiRailBridge(geo,route,creek){
 const anchor=geo(...NEISHI_RAIL_CROSS),hit=nearestRouteAnchor(route,anchor),waterGap=creek.distanceTo(anchor);
 if(!hit.point||hit.distance>.025||!Number.isFinite(waterGap)||waterGap>.025)return {active:false,anchors:[],pierIntervals:[],height:()=>0,sourceGap:hit.distance,waterGap};
 const half=.34,ramp=.94,rise=.43,center=hit.at;
 const start=center-half-ramp,end=center+half+ramp;
 const height=d=>{const u=Math.max(0,Math.min(1,1-(Math.abs(d-center)-half)/ramp));return rise*u*u*(3-2*u);};
 return {active:true,center,point:hit.point,sourceGap:hit.distance,waterGap,rise,half,ramp,start,end,anchors:[start,center-half,center,center+half,end],pierIntervals:[[start,end]],height};
}
