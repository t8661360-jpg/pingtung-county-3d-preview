import {SEA_LL,RIVER_LL,LAGOON_LL,BRIDGES_LL,BREAKWATERS_LL,PIERS_LL,MARKET_LL} from './waterfront-v524-data.js?v=v524';
import {extendSea,alignLagoon,MOUTH_LL,isMouthSegment} from './dapeng-v530-source.js?v=v596-round';
export const inside=(r,x,z)=>{let v=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;};
const shape=ring=>({ring,bounds:[Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1]))]});
export const inShape=({ring,bounds:[a,b,c,d]},x,z)=>x>=a&&x<=c&&z>=b&&z<=d&&inside(ring,x,z);
const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz;if(n<1e-12)return Math.hypot(p[0]-a[0],p[1]-a[1]);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/n));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};

// Clip each shoreline edge at the other water polygon's intersections.
// The resulting wall follows the exterior of the water union, not a bbox
// heuristic. Input and output are projected world coordinates.
export function exteriorWallSegments(path,other,closed=false){
 const out=[],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 for(let i=0;i<path.length-(closed?0:1);i++){
  const a=path[i],b=path[(i+1)%path.length],r=sub(b,a),n=dot(r,r);
  if(n<1e-16)continue;
  const cuts=[0,1],at=t=>[a[0]+r[0]*t,a[1]+r[1]*t];
  for(let j=0;j<other.ring.length;j++){
   const c=other.ring[j],d=other.ring[(j+1)%other.ring.length],s=sub(d,c),q=sub(c,a),den=cross(r,s);
   if(Math.abs(den)>1e-12){
    const t=cross(q,s)/den,u=cross(q,r)/den;
    if(t>0&&t<1&&u>=-1e-9&&u<=1+1e-9)cuts.push(t);
   }else if(Math.abs(cross(q,r))<1e-12){
    for(const p of [c,d]){const t=dot(sub(p,a),r)/n;if(t>0&&t<1)cuts.push(t);}
   }
  }
  cuts.sort((x,y)=>x-y);
  for(let k=1;k<cuts.length;k++){
   const lo=cuts[k-1],hi=cuts[k];
   if(hi-lo<1e-9)continue;
   const p=at((lo+hi)/2);
   // Midpoint classification is valid only after splitting at every crossing.
   if(!inShape(other,...p))out.push([at(lo),at(hi)]);
  }
 }
 return out;
}

export function waterfrontModel(geo){
 const project=r=>r.map(p=>geo(...p)),sea=shape(project(extendSea(SEA_LL))),river=shape(project(RIVER_LL)),lagoon=shape(project(alignLagoon(LAGOON_LL))),mouth=project(MOUTH_LL),bridges=BRIDGES_LL.map(b=>({...b,line:project(b.line)}));
 const water=(x,z)=>inShape(sea,x,z)||inShape(river,x,z);
 const bridgeY=(x,z)=>{let d=Infinity;for(const b of bridges)for(let i=1;i<b.line.length;i++)d=Math.min(d,dist([x,z],b.line[i-1],b.line[i]));return d<.075?.14:0;};
 const coast=sea.ring.slice(2).concat([sea.ring[0]]); // exclude the west and south extract-box edges
 return {sea,river,lagoon,mouth,water,bridgeY,bridges,coast,coastWalls:exteriorWallSegments(coast,river).filter(([a,b])=>!isMouthSegment(a,b,mouth)),riverWalls:exteriorWallSegments(river.ring,sea,true),lagoonWalls:exteriorWallSegments(lagoon.ring,sea,true).filter(([a,b])=>!isMouthSegment(a,b,mouth)),breakwaters:BREAKWATERS_LL.map(project),piers:PIERS_LL.map(project),market:project(MARKET_LL)};
}
