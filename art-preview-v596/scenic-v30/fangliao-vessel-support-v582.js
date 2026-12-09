import {triangleSupportIndex} from './ground-contact-v560.js';
import {exactCellCover} from './footprint-support-v566.js';
// Source-derived harbor basin, rendered water surface and illustrative vessel envelope.
export function harborSurfaceIndex(positions,indices){
 if(!positions||!indices||positions.length%3||indices.length%3)throw Error('invalid harbor mesh');
 const t=[];for(let i=0;i<indices.length;i+=3){const q=[];for(let j=0;j<3;j++){const k=indices[i+j];if(!Number.isSafeInteger(k)||k<0||k*3+2>=positions.length)throw Error('invalid harbor face');const v=[positions[k*3],positions[k*3+1],positions[k*3+2]];if(!v.every(Number.isFinite))throw Error('invalid harbor vertex');q.push(v);}t.push(q);}
 return triangleSupportIndex(t,.5);
}
export function fitHarborVessel({point,heading,bounds,waterAt,surfaceAt,cover=exactCellCover}){
 const fail=(reason,attempts=[])=>({placed:false,point,reason,attempts});
 if(!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite)||!Number.isFinite(heading)||!bounds?.min?.every(Number.isFinite)||!bounds?.max?.every(Number.isFinite)||bounds.min.length!==3||bounds.max.length!==3||!bounds.min.every((x,i)=>x<bounds.max[i]))return fail('invalid-hull-bounds');
 const [x,z]=point,cs=Math.cos(heading),sn=Math.sin(heading),attempts=[];
 for(const scale of [.62,.56,.50,.44,.38]){
  const world=(u,v)=>[x+scale*(u*cs+v*sn),z+scale*(-u*sn+v*cs)],ring=[[bounds.min[0],bounds.min[2]],[bounds.max[0],bounds.min[2]],[bounds.max[0],bounds.max[2]],[bounds.min[0],bounds.max[2]]].map(([u,v])=>world(u,v));
  let low=Infinity,high=-Infinity,samples=0;
  const c=cover(ring,(x,z,r)=>{for(let i=0;i<9;i++){const a=i*Math.PI/4,X=i===8?x:x+r*Math.cos(a),Z=i===8?z:z+r*Math.sin(a),h=surfaceAt(X,Z);if(!waterAt(X,Z)||!Number.isFinite(h))return false;low=Math.min(low,h);high=Math.max(high,h);samples++;}return true;},{step:.012,margin:.001,budget:4096});
  if(!c.ok||samples===0){attempts.push({scale,reason:'water-footprint-unresolved'});continue;}
  if(high-low>.004){attempts.push({scale,reason:'surface-variation'});continue;}
  // Decorative immersion relative to rendered mesh, not vessel draught.
  const immersion=.012*scale/.62,bottom=(low+high)/2-immersion,y=bottom-bounds.min[1]*scale;
  if(!(y+bounds.max[1]*scale>high+.004)||!(low-bottom>.003)){attempts.push({scale,reason:'hull-waterline'});continue;}
  return {placed:true,point:point.slice(),heading,scale,y,ring,low,high,bottom,top:y+bounds.max[1]*scale,immersionMin:low-bottom,immersionMax:high-bottom,samples,cells:c.samples,offset:0,attempts,mode:'rendered-water-triangle-hull-envelope'};
 }
 return fail('no-safe-rendered-water-support',attempts);
}
