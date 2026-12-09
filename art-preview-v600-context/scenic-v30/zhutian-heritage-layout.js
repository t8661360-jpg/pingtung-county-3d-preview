// Coordinate identifies the historic parcel; the 3D footprint is game-scale.
export const ZHUTIAN_HERITAGE=Object.freeze({
 at:Object.freeze([120.540318,22.586039]),
 source:'https://tcmb.culture.tw/zh-tw/detail?id=20191127000004&indexCode=BOCH_CountryCulture_12',
 name:'竹田驛園木造舊站',radius:1.37
});

// Reserve the true long-axis footprint, not a circle as wide across the tracks as it is long.
export function zhutianFootprint(x,z,heading){
 const ux=Math.sin(heading),uz=Math.cos(heading),vx=Math.cos(heading),vz=-Math.sin(heading);
 return [-1.08,0,1.08].flatMap(along=>[-.69,0,.69].map(across=>
  [x+ux*along+vx*across,z+uz*along+vz*across]));
}
export function placeZhutianHeritage(anchor,station,heading,permits){
 const vx=Math.cos(heading),vz=-Math.sin(heading),ux=Math.sin(heading),uz=Math.cos(heading);
 const cross=(anchor[0]-station[0])*vx+(anchor[1]-station[1])*vz;
 if(!Number.isFinite(cross)||Math.abs(cross)<.01)return null;
 const sign=Math.sign(cross), radius=ZHUTIAN_HERITAGE.radius;
 for(let distance=1.88;distance<4.55;distance+=.11)for(const along of [.05,.3,-.2,.6,-.5,1.0,-.9,1.35,-1.3]){
  const x=station[0]+sign*distance*vx+along*ux,z=station[1]+sign*distance*vz+along*uz;
  if(permits(zhutianFootprint(x,z,heading),x,z))return {x,z,radius,placementDisplacement:Math.hypot(x-anchor[0],z-anchor[1])};
 }
 return null;
}
