import { BAY_BIKE } from './bay-bike-model.js';
// Decorative local dune vegetation, not a claim about species or their distribution.
export const dunePatches=[
 [-24.2,-6.1,.78],[-22.0,-7.65,.9],[-20.8,-5.25,.68],[-19.15,-6.9,.74],[-17.65,-8.0,.7],
 [-17,-4.9,.55],[-22.5,-3.85,.65],[-24,-4.9,.51],
 [17.7,-5.7,.58],[19.4,-7.22,.76],[20.6,-4.8,.55],[22.1,-6.1,.68],[23.7,-7.18,.66]
];
export function bikeDistanceAt(x,z){
 return Math.min(...BAY_BIKE.points.slice(1).map((b,i)=>{
  const a=BAY_BIKE.points[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const u=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz);
 }));
}
