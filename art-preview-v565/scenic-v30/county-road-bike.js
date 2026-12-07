import {pointDistance,measureRoute,sampleRoute} from './county-world-model.js';
export const COUNTY_BIKE_SPEED=26;
export const COUNTY_SCOOTER_SPEED=38;
const off=0.55;
/** Only the explicitly supplied general roads are eligible. */
export function countyBicycleRoads(roads){
 return roads.map(x=>({...measureRoute(x.points),name:x.name})).filter(x=>x.length>0);
}
export function nearestBicyclePoint(point,paths,reach=off){
 let best=null,gap=reach;
 for(const road of paths)for(let i=1;i<road.points.length;i++){
  const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],span=pointDistance(a,b);
  if(span===0)continue;
  const f=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/(span*span)));
  const q=[a[0]+f*dx,a[1]+f*dz],error=pointDistance(q,point);
  if(error<gap){gap=error;best={road,at:road.prefix[i-1]+f*span,point:q};}
 }
 return best;
}
export function advanceCountyBike(ride,direction,dt,allowed){
 if(!ride||!Number.isFinite(dt)||dt<=0||![1,-1].includes(direction))return ride;
 const speed=ride.mode==="scooter"?COUNTY_SCOOTER_SPEED:COUNTY_BIKE_SPEED;
 const delta=Math.min(.065,dt)*speed*direction;
 const end=Math.min(ride.road.length,Math.max(0,ride.at+delta)),steps=Math.ceil(Math.abs(end-ride.at)/.15);
 if(!steps)return ride;
 let p=ride.point,at=ride.at,h=ride.heading;
 for(let i=1;i<=steps;i++){
  const next=ride.at+(end-ride.at)*i/steps,s=sampleRoute(ride.road,next),q=[s.x,s.z];
  if(!allowed(p,q))break;
  p=q;at=next;h=s.heading+(direction<0?Math.PI:0);
 }
 return {...ride,at,point:p,heading:h};
}
