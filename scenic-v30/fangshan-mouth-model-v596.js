import {sourceLayers} from './county-osm-v596.js';
import {measureRoute,sampleRoute} from './county-world-model.js';

function nearest(p,points){
 let best={error:Infinity};
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
  const t=Math.min(1,Math.max(0,((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz)));
  const q=[x+t*dx,z+t*dz],error=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(error<best.error)best={q,error,index:i,yaw:Math.atan2(dx,dz)};
 }
 return best;
}

// Fit only the lower reach. Shoreline and county base are separate datasets.
export function fangshanMouth(geo,road,base){
 const way=sourceLayers.river.find(w=>w.id===477689057),coast=sourceLayers.shore.find(w=>w.id===9409053);
 const line=way.points.slice(-10).map(p=>geo(...p)),route=measureRoute(line);
 const shore=nearest(line.at(-1),coast.points.map(p=>geo(...p)));
 const edge=nearest(line.at(-1),base);
 if(shore.error>.15||edge.error>.15)throw Error('Recheck Fangshan mouth alignment');
 const hits=[];
 for(let i=1;i<road.length;i++)for(let j=1;j<line.length;j++){
  const [x,z]=road[i-1],a=road[i][0]-x,b=road[i][1]-z;
  const [u,v]=line[j-1],c=line[j][0]-u,d=line[j][1]-v,det=a*d-b*c;
  if(Math.abs(det)<1e-10)continue;
  const t=((u-x)*d-(v-z)*c)/det,k=((u-x)*b-(v-z)*a)/det;
  if(t>=0&&t<1&&k>=0&&k<1)hits.push({x:x+t*a,z:z+t*b,yaw:Math.atan2(a,b)});
 }
 if(hits.length!==1)throw Error('Recheck Fangshan Creek crossing');
 const bridge=hits[0],ux=Math.sin(bridge.yaw),uz=Math.cos(bridge.yaw);
 function rise(x,z){
  const a=x-bridge.x,b=z-bridge.z;
  if(Math.abs(a*uz-b*ux)>.115)return 0;
  const f=Math.max(0,Math.min(1,(1.48-Math.abs(a*ux+b*uz))/.95));
  return .25*f*f*(3-2*f);
 }
 const rows=[];
 const count=Math.ceil(route.length/.045);
 for(let i=0;i<=count;i++){
  const t=i/count,s=route.length*t,q=sampleRoute(route,s);
  const a=sampleRoute(route,s-.13),b=sampleRoute(route,s+.13);
  const yaw=Math.atan2(b.x-a.x,b.z-a.z);
  const half=(.094+.036*t+.012*Math.sin(s*4))*(.04+.96*Math.min(1,s/.45));
  rows.push({x:q.x,z:q.z,yaw,half,t});
 }
 return {base,line,rows,bridge,rise,shore,edge,length:route.length};
}
