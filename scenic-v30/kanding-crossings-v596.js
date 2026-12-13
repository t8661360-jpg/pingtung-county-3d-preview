import {pointSegmentDistance} from './footprint-support-v566.js?v=v566';
// Geofabrik Taiwan 2026-12-11, © OpenStreetMap contributors, ODbL.
// Level crossings on Pingtung Line way 1423877949 v1. Keep the railway
// alignment from the model and the exact source road nodes.
export function kandingCrossings(paths,rail,scale){
 const specs=[[923366729,8571552809],[224120461,8571552810]];
 const find=id=>paths.find(w=>w.name==='屏75 OSM '+id);
 const entries=specs.map(([id,node])=>{
  const way=find(id),point=way?.points[way.nodes.indexOf(node)];
  if(!point)return null;
  const i=rail.findIndex((p,i)=>i&&pointSegmentDistance(point,rail[i-1],p)<.003);
  if(i<1)return null;
  const distance=p=>pointSegmentDistance(p,rail[i-1],rail[i]);
  const a=rail[i-1],b=rail[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const along=((point[0]-a[0])*dx+(point[1]-a[1])*dz)/(length*length);
  const probes=[-1,1].map(sign=>[a[0]+along*dx-sign*.19*scale*dz/length,a[1]+along*dz+sign*.19*scale*dx/length]);
  return {id,node,point,probes,distance,offset:distance(point)};
 });
 if(entries.some(e=>!e))return null;
 const adjacent=find(224120459),first=find(specs[0][0]);
 if(adjacent?.nodes.at(-1)!==first.nodes[0])return null;
 const byName=new Map(entries.map(e=>[find(e.id).name,e]));
 byName.set(adjacent.name,entries[0]);
 // Between tie top (.2525) and steel top (.2835), before scaling.
 const pavement=.267*scale,railTop=.2835*scale;
 function forWay(name){
  const entry=byName.get(name);
  if(!entry)return null;
  const nearby=(x,z)=>Math.hypot(x-entry.point[0],z-entry.point[1])<.30;
  const distance=(x,z)=>nearby(x,z)?entry.distance([x,z]):Infinity;
  return {
   permits:(x,z)=>name!==adjacent.name&&distance(x,z)<.15,
   drop:(x,z)=>(.052-pavement)*Math.min(1,Math.max(0,(.208-distance(x,z))/.151)),
   paint:face=>face.every(([x,,z])=>distance(x,z)>.052)
  };
 }
 return {entries,forWay,pavement,railTop};
}
