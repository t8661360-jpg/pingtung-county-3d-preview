// Rendering-only approximate shallows; this is not surveyed bathymetry.
export const bayWaterLevel=-.145;
export const bayWaterBounds=[-175,-40,-31,-27,-24,-21,-19,-17,-15,-13,-11,-9,-7,-5,0,5,7,9,11,13,15,17,19,21,24,27,31,40,175];
export const bayWaterRings=[[0,'#92c8b5'],[.36,'#84c2b9'],[.7,'#71b7b9'],[1,'#64aeb8']];
export function waterTone(x,z){
 const dx=(Math.abs(x)-12.1)/(5.55+.34*Math.cos((z-9)*.24));
 return Math.min(1,Math.hypot(dx,(z-9)/12.15));
}
