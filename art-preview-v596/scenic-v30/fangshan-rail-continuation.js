// Ground alignment from NLSC EMAP, 2026-11. WGS84 frame:
// 120.648,22.234–120.747,22.295, 1500x925.
// Dotted section and first visible approach are kept separate. The game can
// hide its shuttle turn in the corridor; the railway itself continues east.
const ll=([x,y])=>[+(120.648+x*.099/1500).toFixed(6),+(22.295-y*.061/925).toFixed(6)];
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
const east=[
 [384,430],[407,417],[431,405],[454,391],[477,376],[505,359],[523,345],
 [543,328],[557,311],[573,290],[584,270],[596,246],[607,226],[620,214],
 [638,206],[654,201],[679,196],[701,193],[722,193],
].map(ll);
export const FANGSHAN_GAME_APPROACH=[FANGSHAN_ANCHOR,...approach];
export const FANGSHAN_MAPPED_EAST=[FANGSHAN_PORTAL,...east];
