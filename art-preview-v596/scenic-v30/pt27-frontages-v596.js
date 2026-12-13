import {pointRingDistance,segmentRingDistance,ringDistance} from './footprint-support-v566.js?v=v566';

// Illustrative half widths at the two verified frontages, in scene units.
const widths=new Map([['307878076',.024],['555223577',.014]]);
export function pt27Frontages(geo,route,halls){
 const sites=halls.filter(h=>widths.has(h.id)).map(h=>{
  const ring=h.ring.map(p=>geo(...p));
  const centerGap=Math.min(...route.points.slice(1).map((q,i)=>segmentRingDistance(route.points[i],q,ring)));
  return {id:h.id,ring,half:widths.get(h.id),centerGap,minGap:Infinity,spans:0};
 });
 const margin=.005;
 // With step <= .16, both ends of any span within .08 of a wall
 // are on the constant-width plateau. Other spans clear even the full .072.
 const supports=h=>sites.some(s=>s.id===h.id&&s.centerGap>s.half+margin&&route.halfWidth<=.072);
 const widthAt=p=>Math.min(route.halfWidth,...sites.map(s=>{
  const t=Math.min(1,Math.max(0,(pointRingDistance(p,s.ring)-.27)/.48));
  return s.half+(route.halfWidth-s.half)*t;
 }));
 // Reduce the overview lift near the walls. Use the same field for span and turn vertices.
 const liftAt=(x,z)=>Math.min(.052,...sites.map(s=>{
  const t=Math.min(1,Math.max(0,(pointRingDistance([x,z],s.ring)-.30)/.55));
  return .010+.042*t;
 }));
 function inspect({vertices}){
  const poly=[0,2,8,6].map(i=>[vertices[i][0],vertices[i][2]]);
  for(const s of sites){
   if(pointRingDistance(poly[0],s.ring)>.6)continue;
   s.minGap=Math.min(s.minGap,ringDistance(poly,s.ring));s.spans++;
  }
 }
 return {supports,widthAt,liftAt,inspect,margins:new Map(sites.map(s=>[s.id,margin])),
  receipt:()=>sites.map(({ring,...s})=>({...s,margin,illustrative:true}))};
}
