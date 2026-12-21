import {OFFICIAL_ROAD_PATCHES,SHUIDILIAO_JUNCTION,NORTHERN_ROAD_EXTENSIONS} from './official-road-patches.js?v=v523-north-approaches';
import {FANGSHAN_GAME_APPROACH,FANGSHAN_MAPPED_EAST,FANGSHAN_PORTAL} from './fangshan-rail-continuation.js?v=20261205-fangshan-continuation';
import {NANZHOU_LINK} from './nanzhou-rail-link.js?v=20261205-nanzhou-centerline';
import {FANG_LIAO_PROVINCE1,FANG_LIAO_OVERPASS} from './fangliao-province1-centerline.js?v=v522-waterfront';
import {SOUTH_RAIL,HIGHWAY26} from './southern-transport-centerlines.js?v=20261204-south-corridors';
import {DONGGANG_PROVINCE1} from './donggang-province1-centerline.js?v=20261204-donggang-highway';
import {CHAOZHOU_RAIL} from './chaozhou-rail-centerline.js';
import {GAOPING_MODERN_APPROACH} from './gaoping-crossing-model.js';
import {PINGTUNG_NORTH_RAIL} from './pingtung-north-rail-centerline.js';
import {roundRoute} from './route-rounded-corners.js';
import {LINBIAN_ROAD} from './linbian-road17-centerline.js';
import {LINBIAN_RAIL_DATA} from './linbian-rail-centerline.js';
import {TOWNS,project} from './county-geometry.js?v=v535';
import {FENGGANG_ROADS} from './fenggang-official-roads.js';
import {ROAD_SKETCH,STATIONS,FERRY,BEACHES,LOCAL_SIGHTS} from './county-content.js?v=v579';
export const SCALE=.42;
// World scale larger than the legacy disconnected display; preserve orientation.
export const mapToWorld=(x,y)=>[(x-312)*SCALE,(y-532)*SCALE];
export const worldToMap=(x,z)=>[x/SCALE+312,z/SCALE+532];
export const geo=(lon,lat)=>mapToWorld(...project(lon,lat));
export const countyTowns=TOWNS.map(([id,name,shape,center])=>({id,name,shape,center:mapToWorld(...center)}));
export const railwayStations=STATIONS.map(([name,lon,lat,town])=>({name,town,point:geo(...((name==='南州'?NANZHOU_LINK.platform:null)??LINBIAN_RAIL_DATA.stations[name]??PINGTUNG_NORTH_RAIL.stations[name]??CHAOZHOU_RAIL.stations[name]??SOUTH_RAIL.stations[name]??[lon,lat]))}));
export const LINBIAN_TRACK=Object.freeze({
 centerline:LINBIAN_RAIL_DATA.centerline.map(a=>geo(...a)),
 station:geo(...LINBIAN_RAIL_DATA.trackAnchors['林邊']),
 river:LINBIAN_RAIL_DATA.riverLimits.map(a=>geo(...a)),
});
const localRail=roundRoute(LINBIAN_TRACK.centerline,{radius:.43,keep:[LINBIAN_TRACK.station,...LINBIAN_TRACK.river]});
export const NORTH_RAIL_TRACK=Object.freeze({
 centerline:PINGTUNG_NORTH_RAIL.centerline.map(a=>geo(...a)),
 anchors:Object.fromEntries(Object.entries({...PINGTUNG_NORTH_RAIL.trackAnchors,...CHAOZHOU_RAIL.trackAnchors}).map(([name,p])=>[name,geo(...p)]))
});
const northRail=roundRoute(NORTH_RAIL_TRACK.centerline,{radius:.45,keep:Object.values(NORTH_RAIL_TRACK.anchors)});
const nanzhou=roundRoute(NANZHOU_LINK.line.map(p=>geo(...p)),{radius:.60,keep:[geo(...NANZHOU_LINK.trackAnchor)]});
const southOfNorth=roundRoute(CHAOZHOU_RAIL.centerline.map(p=>geo(...p)),{radius:.51,keep:Object.values(NORTH_RAIL_TRACK.anchors)});
const fangshanEast=roundRoute([...FANGSHAN_GAME_APPROACH,...FANGSHAN_MAPPED_EAST.slice(1)].map(p=>geo(...p)),{radius:.31,keep:[geo(...FANGSHAN_PORTAL)]});
export const FANGSHAN_PORTAL_WORLD=geo(...FANGSHAN_PORTAL);
export const railwayPoints=[
 ...roundRoute([...GAOPING_MODERN_APPROACH,...PINGTUNG_NORTH_RAIL.westApproach].map(p=>geo(...p)),{radius:.37}),...northRail,...southOfNorth.slice(1),...nanzhou.slice(1),...localRail.slice(1),...roundRoute(SOUTH_RAIL.centerline.map(p=>geo(...p)),{radius:.28,keep:Object.values(SOUTH_RAIL.anchors).map(p=>geo(...p))}).slice(1),...fangshanEast.slice(1)
];
export const LINBIAN_ROAD_BRIDGE=LINBIAN_ROAD.bridge.map(p=>geo(...p));
export const DONGGANG_PROVINCE1_BRIDGE=DONGGANG_PROVINCE1.bridge.map(p=>geo(...p));
export const FANG_LIAO_OVERPASS_W=FANG_LIAO_OVERPASS.map(p=>geo(...p));
// Surveyed endpoints are shared authoritatively, not duplicate short styling segments.
const fenggangJunction=geo(...FENGGANG_ROADS.nine[0]);
const capeJunction=geo(...HIGHWAY26[0]);
function joinTai1(stations){
 const north=stations.map(p=>geo(...p)),south=FENGGANG_ROADS.one.map(p=>geo(...p));
 const shared=south[0];
 // V5.96 U6 (:01 hourly): east of the 高屏大橋 the source end of the 台1 north
 // extension makes a short 52° hook (two ~.3 edges near 六塊厝) that rounding
 // could only bend with a tiny radius; drop such short-edge jogs west of x=-30
 // so the corner rounds at the full .68 radius. Source data is unchanged.
 for(let changed=true;changed;){changed=false;for(let i=1;i<north.length-1;i++){const a=north[i-1],b=north[i],c=north[i+1];if(b[0]>-30||c[0]>-27)continue;const la=Math.hypot(b[0]-a[0],b[1]-a[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),cos=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/Math.max(1e-9,la*lc);if(Math.acos(Math.max(-1,Math.min(1,cos)))>.45&&Math.min(la,lc)<.6){north.splice(i,1);changed=true;break;}}}
 if(north.length&&Math.hypot(north.at(-1)[0]-shared[0],north.at(-1)[1]-shared[1])<.085)north.pop();
 // Trimming only redundant, near-coincident vertices prevents a tiny backward hitch.
 while(north.length>1&&Math.hypot(north.at(-1)[0]-shared[0],north.at(-1)[1]-shared[1])<.045)north.pop();
 return roundRoute([...north,...south],{radius:.68,keep:[...DONGGANG_PROVINCE1_BRIDGE,...FANG_LIAO_OVERPASS_W,fenggangJunction,capeJunction,geo(...SHUIDILIAO_JUNCTION)]});
}
// Between NLSC anchors 120.4739162 and 120.490389. Average the two
// OSM carriageway latitudes at each eastbound vertex (490461478 v8,
// 446835224 v12, © OpenStreetMap contributors, Taiwan 2026-12-11).
export const chuantouMidline=[[120.4794901, 22.457683462], [120.4811289, 22.457163021], [120.481611, 22.457009762], [120.4825701, 22.456704942], [120.4826676, 22.45667396], [120.4836138, 22.456373984], [120.4845223, 22.456085882], [120.4846131, 22.456057714], [120.4860744, 22.455606226]];
export const modelRoads=[...ROAD_SKETCH.map(({name,points})=>{
 const line=name.startsWith('台1線')?[...NORTHERN_ROAD_EXTENSIONS.tai1.points,...OFFICIAL_ROAD_PATCHES.tai1North.points.slice(3,-1),...DONGGANG_PROVINCE1.road,...FANG_LIAO_PROVINCE1]:
   name.startsWith('台26線')?HIGHWAY26:
   name.startsWith('台17線')?[...NORTHERN_ROAD_EXTENSIONS.tai17.points.slice(0,-1),...OFFICIAL_ROAD_PATCHES.tai17North.points.slice(0,-1),...chuantouMidline,...LINBIAN_ROAD.road,...OFFICIAL_ROAD_PATCHES.tai17South.points.slice(1)]:points;
 const list=line.map(p=>geo(...p));
 return {name,points:name.startsWith('台1線')?joinTai1(line):name.startsWith('台17線')?roundRoute(list,{radius:.73,keep:[LINBIAN_ROAD_BRIDGE[0],LINBIAN_ROAD_BRIDGE.at(-1)]}):name.startsWith('台26線')?roundRoute(list,{radius:.3}):list};
 }),{name:'台9線｜楓港往南迴（已校對西段）',points:roundRoute(FENGGANG_ROADS.nine.map(p=>geo(...p)),{radius:.43,keep:[fenggangJunction]})}];
export const FENGGANG_MAIN_JUNCTION=fenggangJunction;
export const modelFerry=FERRY.map(p=>geo(...p));
export const modelSights=Object.values(LOCAL_SIGHTS).map(s=>({...s,point:geo(...s.at)}));
export const modelBeaches=BEACHES.map(b=>({...b,points:b.points.map(p=>geo(...p))}));
export function rasterCounty(canvas,outline=t=>t.shape){
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 canvas.width=660;canvas.height=1040;
 for(const [i,t] of countyTowns.entries()){ctx.fillStyle='rgb('+(i+1)+',0,0)';ctx.fill(new Path2D(outline(t)),'evenodd');}
 const values=ctx.getImageData(0,0,canvas.width,canvas.height).data;
 return (x,z)=>{const [a,b]=worldToMap(x,z).map(Math.round);
  if(a<0||a>=canvas.width||b<0||b>=canvas.height)return null;
  const at=(b*canvas.width+a)*4,id=values[at]-1;
  return values[at+3]>190?countyTowns[id]?.id||null:null;
 };
}
