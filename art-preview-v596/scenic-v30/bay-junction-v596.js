import {pavementHeight} from './provincial-seat-v596.js';

// The eastern branch of the ring road meets the already rendered Highway 17.
// Keep the full OSM way for collision reserves; stop the new mesh at asphalt.
export function bayJunction(streets,bay,asphalt,ground){
 const source=streets.find(w=>w.name.endsWith(' OSM 922785993'));
 const prior=bay.find(w=>w.name.endsWith(' OSM 308058455'));
 if(!source||!prior||source.nodes.join()!=='8566295678,1826935275,60009465,742682215')return null;
 const [a,b,c,d]=source.points,prev=prior.points.at(-1);
 if(Math.hypot(a[0]-prev[0],a[1]-prev[1])>1e-8)return null;
 const dx=c[0]-b[0],dz=c[1]-b[1],len=Math.hypot(dx,dz);
 const along=(x,z)=>((x-b[0])*dx+(z-b[1])*dz)/len;
 const halfWidth=prior.halfWidth;
 const cross=p=>[-1,0,1].map(k=>pavementHeight(asphalt,p[0]-k*dz/len*halfWidth,p[1]+k*dx/len*halfWidth));
 const covered=h=>h.every(Number.isFinite)&&Math.max(...h)-Math.min(...h)<.002;
 if(!covered(cross(c)))return null;
 let lo=0,hi=len;
 const at=s=>[b[0]+s*dx/len,b[1]+s*dz/len];
 for(let i=0;i<10;i++){
  const s=(lo+hi)/2;
  if(covered(cross(at(s))))hi=s;else lo=s;
 }
 if(hi<.08||len-hi>.15)return null;
 for(let i=1;i<=8;i++)if(!covered(cross(at(hi+(len-hi)*i/8))))return null;
 const end=at(hi),heights=cross(end),target=heights[1];
 if(!covered(heights)||Math.abs(target-ground(...b)-.052)>.19*hi)return null;
 function heightAt(x,z){
  const f=Math.max(0,Math.min(1,along(x,z)/hi));
  return ground(x,z)*(1-f)+(target-.052)*f;
 }
 return {path:{...source,halfWidth,points:[a,b,end],nodes:[...source.nodes.slice(0,2),null]},
  heightAt,receipt:{way:922785993,sharedNode:8566295678,end,heights,run:hi,
   trimmed:len-hi+Math.hypot(c[0]-d[0],c[1]-d[1])}};
}
export function bayUnderpass(name){
 return [443173720,522538888,1014326535,1014326538].some(id=>name.endsWith(' OSM '+id));
}

// Both carriageways parallel Highway 17 at Chuántóu Road.
// In this window test the full strip and turn polygons against the actual
// shoulder triangles. Keep the normal reservation on every other road.
import {bounds,ringDistance} from './footprint-support-v566.js';
export function parallelShoulder(meshes,geo){
 const [west,north]=geo(120.4796,22.4573),[east,south]=geo(120.4862,22.4548);
 const inside=(x,z)=>x>=west&&x<=east&&z>=north&&z<=south;
 const faces=[];
 for(const {geometry:g} of meshes){
  const v=g.attributes.position.array,ix=g.index.array;
  for(let i=0;i<ix.length;i+=3){
   const face=[0,1,2].map(j=>[v[ix[i+j]*3],v[ix[i+j]*3+2]]);
   const [l,t,r,b]=bounds(face);
   if(r>=west-.2&&l<=east+.2&&b>=north-.2&&t<=south+.2)faces.push(face);
  }
 }
 if(!faces.length)return null;
 let minimum=Infinity;
 function clear(ring){
  if(!ring.some(p=>inside(...p)))return true;
  const d=Math.min(...faces.map(f=>ringDistance(ring,f)));
  if(!(d>.008))return false;
  minimum=Math.min(minimum,d);
  return true;
 }
 return {inside,clear,receipt:()=>({ways:[539567262,171702744],triangles:faces.length,minimum})};
}

// Taper the lagoon-facing shoulder symbol to just beyond the asphalt.
// World z increases southward. Preserve the opposite edge and all lane widths.
export function chuantouShoulder(geo){
 const [l,n]=geo(120.47949,22.458),[r,s]=geo(120.486075,22.455);
 return ([x,z],edge)=>{
  if(z<n||z>s||edge[1]<=z)return 1;
  const t=Math.max(0,Math.min(1,(x-l)/.29,(r-x)/.29));
  return 1-.165*t;
 };
}
