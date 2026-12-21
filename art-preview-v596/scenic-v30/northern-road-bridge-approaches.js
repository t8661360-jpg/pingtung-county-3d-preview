// Approximate display grade on the source-derived county-side portions of
// actual bridges. No invented cross-county continuation or surveyed elevation.
import {measureRoute,sampleRoute} from './county-world-model.js';
const ease=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
export function northernApproachProfile(points,inWater){
 const route=measureRoute(points),wet=[];
 const count=Math.max(1,Math.ceil(route.length/.075));
 for(let i=0;i<=count;i++){const d=route.length*i/count,p=sampleRoute(route,d);if(p&&inWater(p.x,p.z))wet.push(d);}
 // Only accept the expected boundary-side river crossing; never turn an
 // arbitrary inland depression or a gap in the land mask into a bridge.
 if(!wet.length||wet[0]>.30)return {height:()=>0,span:[],wetLength:0};
 const end=wet.at(-1);
 const spans=wet.filter((v,i)=>!i||v-wet[i-1]<.12);
 if(spans.length!==wet.length)return {height:()=>0,span:[],wetLength:0};
 const height=(x,z)=>{
  let best=Infinity,at=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz;if(!den)continue;
   const u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/den)),err=Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz);
   if(err<best){best=err;at=route.prefix[i-1]+u*Math.sqrt(den);}
  }
  /* V5.96 hourly :21 (U54): longer, gentler fall to grade (was 1.05, ~27°) and a soft embankment shoulder instead of a 0.48 vertical side */return best<.48?.48*(1-ease((at-end)/2.4))*(1-ease((best-.2)/.28)):0;
 };
 const span=[];
 for(let d=.18;d<end;d+=.52){const p=sampleRoute(route,d);if(p&&inWater(p.x,p.z))span.push([p.x,p.z,p.heading]);}
 return {height,span,wetLength:end};
}
