import {bounds,overlaps,ringDistance,validRing,exactCellCover} from './footprint-support-v566.js?v=v566';
import {sourceBuildingRoadClearance} from './road-clearance-ledger-v594.js?v=v594';

// © OpenStreetMap contributors, ODbL 1.0. Geofabrik Taiwan 2026-12-11.
// https://www.openstreetmap.org/way/641918269/history/2
export const visitorLL=[[120.4553747,22.4469533],[120.4553182,22.4468618],[120.4555332,22.4466265],[120.4555897,22.4466919],[120.4556576,22.4466265],[120.4556718,22.4467023],[120.4557284,22.4466814],[120.4557754,22.446775],[120.4558387,22.446901],[120.4557199,22.4469664],[120.4556746,22.4469063],[120.455652,22.4469193],[120.4556039,22.4469272],[120.4555586,22.4469219],[120.4555218,22.446901],[120.4555049,22.4468853]];

// Only the explicit interaction trigger is nonphysical. Never remove other
// reservations by proximity, even when another site shares the same anchor.
export function bayApproachGuard({reserved,trigger,buildings,bay,visitor}){
 const sites=reserved.filter(f=>f!==trigger);
 const ledger=sourceBuildingRoadClearance(buildings,sites);
 const masks=[['deck',bay.footprint,.05],['lagoon',bay.outline,.008],['visitor',visitor,.05]].map(([name,ring,pad])=>{
  if(!validRing(ring))throw Error('Invalid bay mask '+name);
  return {name,ring,pad,box:bounds(ring)};
 });
 function polygonReasons(poly){
  const reasons=ledger.polygonReasons(poly);
  if(reasons.length)return reasons;
  const box=bounds(poly);
  for(const mask of masks){
   if(!overlaps(box,mask.box,mask.pad+1e-9))continue;
   const d=ringDistance(poly,mask.ring);
   if(!Number.isFinite(d)||d<=mask.pad+1e-9)reasons.push('reserved-site:bay-'+mask.name);
  }
  return reasons;
 }
 return {sites,polygonReasons};
}

export function visitorPlan(ring,bay,clear,heightAt){
 if(!validRing(ring)||ringDistance(ring,bay.footprint)<=.05||ringDistance(ring,bay.outline)<=.008)return null;
 const heights=ring.map(p=>heightAt(...p));
 const cover=exactCellCover(ring,(x,z,r)=>{
  if(bay.withinDeck(x,z)||!clear(x,z,r))return false;
  heights.push(heightAt(x,z));return true;
 },{step:.012});
 if(!cover.ok||!heights.every(Number.isFinite))return null;
 const min=Math.min(...heights),max=Math.max(...heights);
 if(max-min>.045)return null;
 const point=ring.reduce((a,p)=>a.map((v,i)=>v+p[i]/ring.length),[0,0]);
 const radius=Math.max(...ring.map(p=>Math.hypot(p[0]-point[0],p[1]-point[1])));
 return {point,radius,base:min-.003,top:max+.084,samples:cover.samples};
}
