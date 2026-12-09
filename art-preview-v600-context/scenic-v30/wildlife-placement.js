import {ISLANDS,BRIDGES,coastRadius,bridgeSegment} from './islands.js';
import {distanceToSegment} from './roads.js';

function avoidsLand(x,z){
 for(let i=0;i<ISLANDS.length;i++){
  const a=ISLANDS[i],dx=x-a.cx,dz=z-a.cz,d=Math.hypot(dx,dz);
  if(d<.01||d<coastRadius(i,dx/d,dz/d)*1.27/.98+.43)return false;
 }
 return true;
}
// Find open sea beyond the actual beach, keeping the expanded railway/walkway
// viaducts separate from moving animals. Prefer the original habitat direction.
export function planOffshoreHabitat(coast,preferredAngle,railPoints=[],protectedWaterway=[]){
 const rails=railPoints.map((p,i)=>[p,railPoints[(i+1)%railPoints.length]]);
 const bridges=BRIDGES.map(([a,b])=>bridgeSegment(a,b)).map(s=>[[s.ax,s.az],[s.bx,s.bz]]);
 const lane=protectedWaterway.slice(1).map((b,i)=>[protectedWaterway[i],b]);
 const lines=[...rails,...bridges],base=Math.max(coast.rx,coast.rz)*1.28+.72;
 for(const extra of [0,.65,1.3,2.0,3.0,4.2]){
  const d=base+extra;
  for(let k=0;k<24;k++){
   const angle=preferredAngle+(k===0?0:Math.ceil(k/2)*Math.PI/12*(k%2?1:-1));
   const x=coast.cx+Math.cos(angle)*d,z=coast.cz+Math.sin(angle)*d;
   if(avoidsLand(x,z)&&lane.every(([a,b])=>distanceToSegment(x,z,a,b)>3.1)&&lines.every(([a,b])=>distanceToSegment(x,z,a,b)>1.14))return {x,z,angle};
  }
 }
 return null;
}
