import {sourceLayers} from './county-osm-v596.js';
import {sampleRoute} from './county-world-model.js';

// OSM Taiwan 2026-12-11, way 107157358 v10. Only the horizontal alignment
// is sourced. Fit both portals to the already rounded player railway.
export function firstBore(route,geo,rise){
 const way=sourceLayers.rail.find(w=>w.id===107157358);
 if(way?.kind!=='tunnel'||way.v!==10)return null;
 const snap=ll=>{
  const [x,z]=geo(...ll);
  let error=Infinity,at;
  for(let i=1;i<route.points.length;i++){
   const [a,b]=route.points[i-1],[c,d]=route.points[i],u=c-a,v=d-b;
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
   const e=Math.hypot(a+t*u-x,b+t*v-z);
   if(e<error){error=e;at=route.prefix[i-1]+t*(route.prefix[i]-route.prefix[i-1]);}
  }
  return {error,at};
 };
 const [west,mid,east]=way.points.slice().reverse().map(snap);
 if(!(west.at<mid.at&&mid.at<east.at)||Math.max(west.error,mid.error,east.error)>.012)return null;
 const length=east.at-west.at;
 const rows=Array.from({length:33},(_,i)=>{
  const t=i/32,at=west.at+length*t;
  const {x,z}=sampleRoute(route,at),a=sampleRoute(route,at-.075),b=sampleRoute(route,at+.075);
  return {x,z,t,y:rise(at),yaw:Math.atan2(b.x-a.x,b.z-a.z)};
 });
 if(rows.some(r=>!Number.isFinite(r.y+r.yaw)))return null;
 return {way:way.id,length,errors:[west.error,mid.error,east.error],rows,half:.116,spring:.173};
}
