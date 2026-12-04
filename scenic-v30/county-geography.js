import {TOWNS,project} from './county-geometry.js';
import {FENGGANG_ROADS} from './fenggang-official-roads.js';
import {ROAD_SKETCH,STATIONS,FERRY,BEACHES,LOCAL_SIGHTS} from './county-content.js';
export const SCALE=.39;
// World scale larger than the legacy disconnected display; preserve orientation.
export const mapToWorld=(x,y)=>[(x-312)*SCALE,(y-532)*SCALE];
export const worldToMap=(x,z)=>[x/SCALE+312,z/SCALE+532];
export const geo=(lon,lat)=>mapToWorld(...project(lon,lat));
export const countyTowns=TOWNS.map(([id,name,shape,center])=>({id,name,shape,center:mapToWorld(...center)}));
export const railwayStations=STATIONS.map(([name,lon,lat,town])=>({name,town,point:geo(lon,lat)}));
// Station-to-station tracing, deliberately labeled indicative until centerline data is validated.
export const railwayPoints=railwayStations.map(s=>s.point);
export const modelRoads=[...ROAD_SKETCH.map(({name,points})=>{
 const line=name.startsWith('台1線')?[...points.slice(0,-3),...FENGGANG_ROADS.one]:
   name.startsWith('台26線')?[...FENGGANG_ROADS.twentySix,...points.slice(1)]:points;
 return {name,points:line.map(p=>geo(...p))};
 }),{name:'台9線｜楓港往南迴（已校對西段）',points:FENGGANG_ROADS.nine.map(p=>geo(...p))}];
export const FENGGANG_MAIN_JUNCTION=geo(...FENGGANG_ROADS.nine[0]);
export const modelFerry=FERRY.map(p=>geo(...p));
export const modelSights=Object.values(LOCAL_SIGHTS).map(s=>({...s,point:geo(...s.at)}));
export const modelBeaches=BEACHES.map(b=>({...b,points:b.points.map(p=>geo(...p))}));
export function rasterCounty(canvas){
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 canvas.width=660;canvas.height=1040;
 for(const [i,t] of countyTowns.entries()){ctx.fillStyle='rgb('+(i+1)+',0,0)';ctx.fill(new Path2D(t.shape),'evenodd');}
 const values=ctx.getImageData(0,0,canvas.width,canvas.height).data;
 return (x,z)=>{const [a,b]=worldToMap(x,z).map(Math.round);
  if(a<0||a>=canvas.width||b<0||b>=canvas.height)return null;
  const at=(b*canvas.width+a)*4,id=values[at]-1;
  return values[at+3]>190?countyTowns[id]?.id||null:null;
 };
}
