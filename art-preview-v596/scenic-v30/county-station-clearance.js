import {distanceToRoute} from './county-world-model.js';
export const LEGACY_PLATFORM_NAMES=Object.freeze(['崁頂','南州','鎮安','佳冬','東海','枋寮','加祿','內獅','枋山']);
export function stationPlatformLayout(point,rail,corridors,land,dimensions={length:1.72,width:.53}){
 let best=null;
 for(let i=1;i<rail.length;i++){
  const a=rail[i-1],b=rail[i],x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z);
  if(len<.001)continue;
  const t=Math.min(1,Math.max(0,((point[0]-a[0])*x+(point[1]-a[1])*z)/(len*len)));
  const q=[a[0]+t*x,a[1]+t*z],d=Math.hypot(point[0]-q[0],point[1]-q[1]);
  if(!best||d<best.d)best={q,d,v:[x/len,z/len],n:[-z/len,x/len]};
 }
 if(!best||best.d>1.2)return null;
 const {q,v,n}=best;
 const preferred=(point[0]-q[0])*n[0]+(point[1]-q[1])*n[1]>=0?1:-1;
 const heading=Math.atan2(v[0],v[1]);
 for(const shift of [0,-.28,.28,-.56,.56,-.87,.87]){
  for(const pad of [.95,1.13,1.34,1.60,1.89]){
   for(const side of [preferred,-preferred]){
    const hip=[q[0]+v[0]*shift+n[0]*pad*side,q[1]+v[1]*shift+n[1]*pad*side];
    const sideIndex=[-dimensions.width*.5,0,dimensions.width*.5];
    const probes=[-.5,-.25,0,.25,.5].flatMap(c=>sideIndex.map(w=>[hip[0]+w*n[0]+c*dimensions.length*v[0],hip[1]+w*n[1]+c*dimensions.length*v[1]]));
    if(probes.every(p=>land(p)&&distanceToRoute(p,rail)>.59&&corridors.every(r=>distanceToRoute(p,r.points)>r.halfWidth+.09))){
     return {position:hip,heading,along:v,across:n,side,probes,length:dimensions.length,width:dimensions.width,anchor:q};
    }
   }
  }
 }
 return null;
}
