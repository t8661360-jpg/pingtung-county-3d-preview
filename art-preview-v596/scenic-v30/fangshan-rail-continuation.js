// NLSC EMAP 2026-11 station anchor, OSM Taiwan 2026-12-11 eastbound track.
export const FANGSHAN_ANCHOR=[120.659669,22.267211];
// Eastbound from the existing station anchor to the west end of Fangshan
// No. 2 tunnel. Preserve shared endpoints and keep the hidden game turn.
// © OpenStreetMap contributors, ODbL. See audit/v596-county.md.
import {sourceLayers} from './county-osm-v596.js';
export const APPROACH_WAYS=[107157323,836959601,836959602,107157358,107157310,107157351,107157307];
const approach=[];
for(const id of APPROACH_WAYS){
 const points=sourceLayers.rail.find(w=>w.id===id).points.slice().reverse();
 if(approach.length){
  const last=approach.at(-1);
  if(points[0][0]!==last[0]||points[0][1]!==last[1])throw Error('Disconnected Fangshan rail '+id);
  approach.push(...points.slice(1));
 }else approach.push(...points.filter(p=>p[0]>FANGSHAN_ANCHOR[0]));
}
export const FANGSHAN_PORTAL=approach.at(-1);
// Continue through Fangshan No. 2–5 and the bridge just east of No. 5.
// The concealed turn is a game convention, not a real line terminus.
export const EAST_WAYS=[107157284,107157324,107157293,836959570,836959571,
 870547748,870547749,1350422191,1350422192,107157317,107157302,107157294,
 107157321,107157299,107157315,107157312,107157291];
export const FANGSHAN_GAME_APPROACH=[FANGSHAN_ANCHOR,...approach];
export const FANGSHAN_MAPPED_EAST=[FANGSHAN_PORTAL];
for(const id of EAST_WAYS){
 const points=sourceLayers.rail.find(w=>w.id===id).points.slice().reverse();
 const last=FANGSHAN_MAPPED_EAST.at(-1);
 if(points[0][0]!==last[0]||points[0][1]!==last[1])throw Error('Disconnected east rail '+id);
 FANGSHAN_MAPPED_EAST.push(...points.slice(1));
}
export const SECOND_EXIT=sourceLayers.rail.find(w=>w.id===EAST_WAYS[0]).points[0];
export function portalFrame(project){
 const [x,z]=project(...FANGSHAN_PORTAL),[u,v]=project(...SECOND_EXIT);
 const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
 // The front of the cast arch is .51 ahead of its local origin.
 const front=.51;
 return {x:x-front*dx,z:z-front*dz,heading:Math.atan2(dx,dz),front,length};
}
