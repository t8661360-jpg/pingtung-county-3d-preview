import {ISLANDS,insideIsland} from './islands.js';
import {WALK_ROADS,VENUE_OFFSETS,distanceToSegment} from './roads.js';
// Pure, deterministic scenery site planner; independent of Three.js and easy to regression-test.
export function planPonds(railPoints){
 if(!Array.isArray(railPoints)||railPoints.length<3)throw Error('Need a complete scenic rail alignment');
 const railSegments=railPoints.map((p,i)=>[p,railPoints[(i+1)%railPoints.length]]);
 const railClear=(x,z,r)=>railSegments.every(([a,b])=>distanceToSegment(x,z,a,b)>=r);
 const roadClear=(x,z,r)=>WALK_ROADS.every(([a,b])=>distanceToSegment(x,z,a,b)>=r);
 return ISLANDS.map((island,index)=>{
  const rx=island.rx<3?.36:.52,rz=rx*.72;
  const venues=VENUE_OFFSETS[island.id]||[[0,0]];
  for(let j=0;j<72;j++){
   const theta=j*2.399963+index*.73,frac=.5+(j%5)*.07;
   const x=island.cx+Math.cos(theta)*island.rx*frac;
   const z=island.cz+Math.sin(theta)*island.rz*frac;
   let inside=true;
   for(let k=0;k<12;k++){
    const angle=k*Math.PI/6;
    if(!insideIsland(x+Math.cos(angle)*(rx+.13),z+Math.sin(angle)*(rz+.12),index)){inside=false;break}
   }
   if(!inside||!roadClear(x,z,rx+.30)||!railClear(x,z,rx+.35))continue;
   if(venues.some(([dx,dz])=>Math.hypot(x-island.cx-dx,z-island.cz-dz)<=rx+.82))continue;
   return {id:island.id,x,z,rx,rz,index};
  }
  return {id:island.id,x:null,z:null,rx,rz,index};
 });
}
