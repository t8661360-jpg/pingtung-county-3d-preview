import {measureRoute,sampleRoute,distanceToRoute} from './county-world-model.js';
import {NEISHI_RAIL_CROSS} from './neishi-crossing-profile.js?v=v526';
export const DETAIL_ORIGIN=[120.64220,22.30900];
export const DETAIL_SCALE=6;
export const DETAIL_EXTENT=19.5;
// All terrain and route coordinates undergo one identical transform, so the
// viewer can distinguish 54 m of real-world separation without moving either route.
export function detailModel(geo,mainland,terrain,sourceRoad,sourceRail,creek){
 const origin=geo(...DETAIL_ORIGIN);
 const toLocal=([x,z])=>[(x-origin[0])*DETAIL_SCALE,(z-origin[1])*DETAIL_SCALE];
 const toWorld=(x,z)=>[x/DETAIL_SCALE+origin[0],z/DETAIL_SCALE+origin[1]];
 const limit=DETAIL_EXTENT;
 function clip(points){
  const route=measureRoute(points),seq=[];
  const lo=0,hi=route.length,step=.035;
  for(let d=lo;d<hi;d+=step){
   const p=sampleRoute(route,d);
   if(!p)continue;
   const q=toLocal([p.x,p.z]);
   if(Math.abs(q[0])<=limit&&Math.abs(q[1])<=limit)seq.push(q);
  }
  return seq;
 }
 const road=clip(sourceRoad),rail=clip(sourceRail);
 const creeks=creek.channels.map(({route})=>clip(route.points)).filter(a=>a.length>2);
 const roadCross=toLocal(geo(120.6406114,22.3095034)),railCross=toLocal(geo(...NEISHI_RAIL_CROSS));
 // Supersample the shared survey outline, not the coarse in-game silhouette.
 // Only this near-view is softened. The existing county / walk mask is untouched.
 const shoreStep=.38,shoreRows=[];
 for(let z=-limit;z<=limit+shoreStep;z+=shoreStep){
  let hit=-limit-.15;
  for(let x=-limit-.15;x<=limit;x+=.12){
   if(mainland(...toWorld(x,z))){hit=x;break;}
   hit=limit+.15;
  }
  shoreRows.push(hit);
 }
 const blur=shoreRows.map((_,i)=>{
  let n=0,w=0;
  for(let k=-5;k<=5;k++){
   const weight=6-Math.abs(k),k0=Math.max(0,Math.min(shoreRows.length-1,i+k));
   n+=weight*shoreRows[k0];w+=weight;
  }
  return n/w;
 });
 const shore=(z)=>{
  const u=Math.max(0,Math.min(blur.length-1,(z+limit)/shoreStep)),i=Math.floor(u),j=Math.min(i+1,blur.length-1);
  return blur[i]+(blur[j]-blur[i])*(u-i);
 };
 const land=(x,z)=>x>=shore(z);
 const channel=(x,z)=>Math.min(...creeks.map(c=>distanceToRoute([x,z],c)));
 const elevation=(x,z)=>{
  if(!land(x,z))return -.28;
  return Math.min(5,terrain(...toWorld(x,z))*1.85);
 };
 return {limit,road,rail,creeks,shore,land,channel,elevation,roadCross,railCross,toLocal,toWorld};
}
