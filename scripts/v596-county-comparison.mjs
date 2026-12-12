// Run after scripts/county-model-audit.mjs. Cross-source screening only.
import {readFileSync,writeFileSync} from 'node:fs';
import {sourceLayers as osm} from '../scenic-v30/county-osm-v596.js';
import {pointSegmentDistance} from '../scenic-v30/footprint-support-v566.js';
const model=JSON.parse(readFileSync('audit-output/model.json','utf8'));
const metres=([lon,lat])=>[(lon-120.5)*102900,(lat-22.5)*110750];
function screen(samples,lines){
 if(!lines.length||!samples.length)return null;
 const segments=lines.flatMap(path=>path.slice(1).map((p,i)=>[metres(path[i]),metres(p)]));
 const results=samples.map(ll=>{
  const p=metres(ll);
  let distance=Infinity;
  for(const [a,b] of segments)distance=Math.min(distance,pointSegmentDistance(p,a,b));
  return {ll,metres:Math.round(distance*10)/10};
 }).sort((a,b)=>a.metres-b.metres);
 return {count:results.length,median:results[Math.floor(.5*results.length)].metres,p95:results[Math.floor(.95*results.length)].metres,largest:results.at(-1)};
}
const ways=group=>group.map(w=>w.points);
const rail=model.rail.coordinates;
const report={
 note:'Vertex to nearest segment, local approximate metres. Different coverage and parallel carriageways can bias distances. No engineering grade or release approval.',
 towns:model.towns.length,centresOutside:model.towns.filter(t=>!t.centerInside).map(t=>t.name),
 railToOsm:screen(rail,ways(osm.rail)),
 fangshanApproach:screen(rail.filter(([x,y])=>y<22.27&&x>=120.659669-1e-9&&x<=120.6720477+1e-9),ways(osm.rail)),
 nationalCandidatesToOsm:screen(model.nationalRoadSourceEdges.filter(e=>e.structure==='surface').flatMap(e=>e.points),ways(osm.n3)),
 osmCoastToCountyOutline:screen(ways(osm.shore).flat(),model.shore),
 riverToNamedOsm:model.rivers.map(r=>{
  const name=r.name.replace('局部','');
  return {name,summary:r.coordinates?screen(r.coordinates,ways(osm.river.filter(e=>e.name===name))):null};
 }),
 roadPinches:model.roadMesh.map(({name,pinched})=>({name,pinched})),
};
writeFileSync('audit-output/v596-comparison.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));
