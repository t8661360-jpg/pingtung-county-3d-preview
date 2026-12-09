// Game-scale geometry traced from NLSC EMAP November 2026 and cross-checked with
// PHOTO2 in the same WMS frame (120.635,22.298 to 120.705,22.339). No imagery
// or external map tiles are shipped. Arms approximate observable tributaries;
// widths and appearance are an artistic interpretation, not hydraulic data.
import {roundRoute} from './route-rounded-corners.js';
import {distanceToRoute,measureRoute,sampleRoute} from './county-world-model.js';
export const NEISHI_SOURCE='https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp';
const lonlat=(px,py)=>[+(120.635+px*.00005).toFixed(6),+(22.339-py*.00005).toFixed(6)];
export const NEISHI_CREEK=Object.freeze({
 river:[[57,601],[78,602],[115,589],[140,576],[176,571],[214,560],[247,556],[268,560],[288,571],[297,591],[315,606],[345,611],[368,609],[381,600],[390,577],[413,560],[435,550],[453,529],[470,515],[486,525],[502,530],[526,518],[551,524],[560,507],[584,481],[592,464],[611,456],[603,431],[594,410],[615,382],[613,358],[599,342],[625,334],[617,310],[609,292],[588,277],[569,267],[559,245],[573,216],[560,184],[552,155]].map(p=>lonlat(...p)),
 north:[[413,560],[406,528],[411,502],[432,466],[445,444],[454,408],[455,377],[449,343],[445,311],[424,294],[406,266],[389,255],[369,264],[359,236],[363,214],[359,191],[341,170],[326,161],[335,135],[323,114]].map(p=>lonlat(...p)),
 east:[[551,524],[576,521],[593,534],[607,555],[626,544],[649,532],[674,538],[692,531],[711,523],[729,533],[747,550],[779,560],[811,569],[845,569],[866,586],[887,581],[913,589],[933,575],[961,584],[986,595],[1019,590],[1042,606],[1075,611]].map(p=>lonlat(...p))
});
export function makeNeishiCreek(project){
 const entries=Object.entries(NEISHI_CREEK);
 const pins=[NEISHI_CREEK.north[0],NEISHI_CREEK.east[0]].map(p=>project(...p));
 const channels=entries.map(([id,coordinates])=>{
  const line=roundRoute(coordinates.map(p=>project(...p)),{radius:.09,keep:pins});
  const route=measureRoute(line);
  const width=d=>{const f=Math.max(0,Math.min(1,d/route.length));return id==='river'?(.115-.068*f)*(.72+.28*Math.min(1,(1-f)*15)):.038*(1-.38*f);};
  return {id,route,width};
 });
 const distanceTo=p=>Math.min(...channels.map(r=>distanceToRoute(p,r.route.points)));
 function surface(isLand,groundAt,sampleStep=.16){
  return channels.map(({id,route,width})=>{
   const count=Math.max(1,Math.ceil(route.length/sampleStep));
   const slices=[];
   for(let i=0;i<=count;i++){
    const d=route.length*i/count,s=sampleRoute(route,d);if(!s)continue;
    const q=[s.x,s.z], w=width(d);
    const land=isLand(...q),h=land?groundAt(...q)+.025:.022;
    slices.push({d,q,w,h,land,heading:s.heading});
   }
   return {id,slices};
  });
 }
 return {channels,distanceTo,surface};
}
