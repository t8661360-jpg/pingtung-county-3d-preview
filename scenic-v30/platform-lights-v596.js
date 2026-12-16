// TRA 44081 confirms installation at station level only. Static illustrative
// lenses on the model track side, not live train signals or surveyed spacing.
import {pointSegmentDistance,inRing} from './footprint-support-v566.js';

export const lightStations=['南州','鎮安','崁頂','佳冬','加祿'];

export function platformLenses(ring,normal,rail){
 const [nx,nz]=normal;
 const project=([x,z])=>[x*nz-z*nx,x*nx+z*nz];
 const world=(u,v)=>[u*nz+v*nx,-u*nx+v*nz];
 const poly=ring.map(project),us=poly.map(p=>p[0]);
 const lo=Math.min(...us),span=Math.max(...us)-lo;
 const count=Math.floor(span/.042),out=[];
 const gap=p=>rail.reduce((d,q,i)=>i?Math.min(d,pointSegmentDistance(p,rail[i-1],q)):d,Infinity);
 for(let i=0;i<count;i++){
  const u=lo+span*(i+.5)/count;
  const hits=[];
  for(let j=0;j<poly.length;j++){
   const [a,b]=poly.at(j-1),[c,d]=poly[j];
   if((a>u)!==(c>u))hits.push(b+(u-a)*(d-b)/(c-a));
  }
  if(hits.length!==2||Math.abs(hits[0]-hits[1])<.008)continue;
  hits.sort((a,b)=>gap(world(u,a))-gap(world(u,b)));
  const v=hits[0]+Math.sign(hits[1]-hits[0])*.004;
  const center=world(u,v);
  // A disk covering the entire housing must remain inside the platform.
  const margin=Math.min(...ring.map((q,k)=>pointSegmentDistance(center,ring.at(k-1),q)));
  if(!inRing(center,ring)||margin<.0037)continue;
  const corners=(x,z)=>[world(u-x,v-z),world(u+x,v-z),world(u+x,v+z),world(u-x,v+z)];
  out.push({base:corners(.003,.0019),lens:corners(.0022,.00125)});
 }
 return out;
}

// Upper bound for a visible housing's projected diameter, in drawing-buffer
// pixels. The mesh has identity transform. Its sphere encloses all five sites.
// For any visible point, depth >= radial distance / corner ray length.
// Perspective division contributes at most another corner ray length.
export function showPlatformLights(camera,sphere,canvas,wasVisible){
 const m=camera.projectionMatrix.elements;
 const {width,height}=canvas;
 if(!camera.isPerspectiveCamera||m[8]||m[9]||!(width>0&&height>0&&m[0]>0&&m[5]>0))return true;
 const distance=camera.position.distanceTo(sphere.center)-sphere.radius;
 if(!(distance>camera.near))return true;
 const raySquared=1+1/(m[0]*m[0])+1/(m[5]*m[5]);
 const focalPixels=Math.max(width*m[0],height*m[5])*.5;
 // .006 x .0038 housing plus Float32 rounding and the lens height.
 const pixels=.0072*focalPixels*raySquared/distance;
 return !Number.isFinite(pixels)||pixels>=(wasVisible ? .125 : .16);
}
