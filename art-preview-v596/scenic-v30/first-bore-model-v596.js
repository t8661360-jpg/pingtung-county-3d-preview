import {nominalTrainHeight} from './rail-contact-v565.js?v=v565';
import {TRANSPORT_STYLE} from './unified-transport-scale.js?v=v537';
import {sourceLayers} from './county-osm-v596.js';
import {sampleRoute} from './county-world-model.js';

// Half width of the widest scaled wheel plus lateral allowance. Check
// the polygon chords, not just the ideal circular vault, against the
// conservative full-height steam chimney envelope used by the train tests.
export function firstBoreProfile(style=TRANSPORT_STYLE){
 const {railGauge:g,railScale:s,railDeckFull:deck}=style;
 if(![g,s,deck].every(v=>Number.isFinite(v)&&v>0))return null;
 const edge=2.05*.27*s+.015,top=2.05*1.015*s+nominalTrainHeight(0,s,.13);
 const half=Math.max(2.68*g,1.02*s),spring=1.73*s,outer=half+.58*g;
 const segments=20;
 if(edge>=half||deck/2>=half)return null;
 // Inscribed circle gives a lower bound throughout the tessellated arch.
 const inner=half*Math.cos(Math.PI/(2*segments));
 const clearance=spring+Math.sqrt(inner*inner-edge*edge)-top;
 if(!(clearance>=.01))return null;
 return {half,spring,outer,segments,edge,top,clearance,crown:spring+half};
}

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
 const profile=firstBoreProfile();
 if(!profile)return null;
 return {way:way.id,length,errors:[west.error,mid.error,east.error],rows,...profile};
}
