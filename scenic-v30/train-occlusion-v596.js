// Bounds of the current county steam/modern carriage meshes, in their local
// unscaled coordinates. The swept-mesh regression checks these against every
// rendered vertex, including the chimney, couplers and faceted wheels.
// They are model dimensions, not a railway engineering clearance envelope.
export const COUNTY_TRAIN_ENVELOPE=Object.freeze({
 min:Object.freeze([-.27,.01,-.54]),max:Object.freeze([.27,1.015,.51])
});

export function occlusionDepths(bounds,matrix,plane){
 if(!bounds||!Array.isArray(bounds.min)||!Array.isArray(bounds.max)||bounds.min.length!==3||bounds.max.length!==3||
  !matrix||matrix.length!==16||!plane||!Array.isArray(plane.point)||!Array.isArray(plane.normal)||plane.point.length!==2||plane.normal.length!==2||
  ![...bounds.min,...bounds.max,...matrix,...plane.point,...plane.normal,plane.margin??0].every(Number.isFinite)||
  bounds.min.some((n,i)=>n>bounds.max[i]))return null;
 const normalLength=Math.hypot(...plane.normal);
 if(!(normalLength>0))return null;
 const [nx,nz]=plane.normal.map(v=>v/normalLength);
 let minDepth=Infinity,maxDepth=-Infinity;
 for(const x of [bounds.min[0],bounds.max[0]])for(const y of [bounds.min[1],bounds.max[1]])for(const z of [bounds.min[2],bounds.max[2]]){
  const wx=matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12];
  const wz=matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14];
  const depth=(wx-plane.point[0])*nx+(wz-plane.point[1])*nz;
  minDepth=Math.min(minDepth,depth);maxDepth=Math.max(maxDepth,depth);
 }
 return {minDepth,maxDepth,hidden:minDepth>=(plane.margin??0)};
}

export function tunnelTrainHandoff(frame,scale){
 if(!frame||![frame.x,frame.z,frame.heading,frame.front,frame.length,scale].every(Number.isFinite)||
  !(frame.length>.1&&scale>0))return null;
 const normal=[Math.sin(frame.heading),Math.cos(frame.heading)];
 // Keep the existing dark screen in place. Continue the SAME source rail
 // behind it until the last visible wheel can be supported. A sphere around
 // the full mesh bounds covers yaw and pitch without assuming a straight car.
 const maskAt=frame.length-.07,depth=frame.front+maskAt;
 const radius=2.05*scale*Math.hypot(...COUNTY_TRAIN_ENVELOPE.max.map((n,i)=>Math.max(Math.abs(n),Math.abs(COUNTY_TRAIN_ENVELOPE.min[i]))));
 const axleReach=2.05*scale*(.25+.13),maxChordShift=.12*scale,margin=.006;
 const railEnd=maskAt+radius+axleReach+maxChordShift+margin+.012;
 return {maskAt,railEnd,hiddenRailLength:railEnd-(frame.length-.08),radius,axleReach,maxChordShift,
  occlusion:{point:[frame.x+normal[0]*depth,frame.z+normal[1]*depth],normal,margin},
  method:'whole-car-mesh-bounds-behind-existing-mask',engineeringSurvey:false};
}
