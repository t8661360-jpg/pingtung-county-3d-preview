import {DAWU_ID,DAWU_SPOTS,dawuCliff} from './dawu-terrain.js';
import {FERRY_PORTS} from './ferry.js';
import {ISLANDS,BRIDGES,bridgeSegment,insideIsland} from './islands.js';
export const VENUE_OFFSETS={
 yanpu:[[0,0]],pingtung:[[-1.85,1.25],[1.3,-.65],[0,.8]],
 neipu:[[0,0]],donggang:[[0,0]],chaozhou:[[0,0]],fangliao:[[0,0]],
 hengchun:[[0,0]],jiuru:[[0,0]],zhutian:[[0,0]],xiaoliuqiu:[[0,0]]
};
const segments=[], alignments=[];
function add(a,b){segments.push([a,b])}
// Visibility-graph routing: all decorative walking roads stay on land and avoid
// welfare building footprints, including routes to docks and pedestrian bridges.
function addSafe(a,b,islandIndex,tail){
 const island=ISLANDS[islandIndex];
 const centers=(VENUE_OFFSETS[island.id]||[]).map(([dx,dz])=>[island.cx+dx,island.cz+dz]);
 const clearance=.56,nodes=[a,b];
 for(const center of centers)for(const radius of [.85,1.1])for(let k=0;k<16;k++){
  const angle=k*Math.PI/8,p=[center[0]+radius*Math.cos(angle),center[1]+radius*Math.sin(angle)];
  if(!insideIsland(...p,islandIndex)||centers.some(c=>Math.hypot(p[0]-c[0],p[1]-c[1])<=clearance+.02))continue;
  nodes.push(p);
 }
 const distanceToLine=(c,u,v)=>{
  const dx=v[0]-u[0],dz=v[1]-u[1],len=dx*dx+dz*dz;
  const t=len?Math.max(0,Math.min(1,((c[0]-u[0])*dx+(c[1]-u[1])*dz)/len)):0;
  return Math.hypot(c[0]-u[0]-t*dx,c[1]-u[1]-t*dz);
 };
 const clear=(u,v)=>{
  if(centers.some(c=>distanceToLine(c,u,v)<clearance))return false;
  for(let k=0;k<=16;k++){
   const t=k/16,x=u[0]+(v[0]-u[0])*t,z=u[1]+(v[1]-u[1])*t;
   if(!insideIsland(x,z,islandIndex)||dawuCliff(x,z))return false;
  }
  return true;
 };
 const best=nodes.map(()=>Infinity),parents=nodes.map(()=>-1),visited=new Set();
 best[0]=0;
 for(let i=0;i<nodes.length;i++){
  let curr=-1;
  for(let j=0;j<nodes.length;j++)if(!visited.has(j)&&(curr<0||best[j]<best[curr]))curr=j;
  if(curr<0||!Number.isFinite(best[curr])||curr===1)break;
  visited.add(curr);
  for(let j=0;j<nodes.length;j++){
   if(curr===j||visited.has(j)||!clear(nodes[curr],nodes[j]))continue;
   const length=Math.hypot(nodes[curr][0]-nodes[j][0],nodes[curr][1]-nodes[j][1]);
   if(best[curr]+length<best[j]){best[j]=best[curr]+length;parents[j]=curr}
  }
 }
 if(!Number.isFinite(best[1]))throw Error('Cannot connect pedestrian street on '+island.id);
 const path=[];for(let curr=1;curr>=0;curr=parents[curr])path.push(nodes[curr]);
 path.reverse();if(tail)path.push(tail);
 const smooth=softRoadTurns(path,clear);
 alignments.push(smooth);
 for(let i=1;i<smooth.length;i++)add(smooth[i-1],smooth[i]);
}
// Quadratic approach eases in and out of each bend tangent to both straights.
// Keep each rounded corner inside the original usable corridor.
export function softRoadTurns(path,isClear){
 const result=[path[0]], mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
 for(let i=1;i<path.length-1;i++){
  const p=path[i-1],q=path[i],r=path[i+1],a=Math.hypot(q[0]-p[0],q[1]-p[1]),b=Math.hypot(r[0]-q[0],r[1]-q[1]);
  let corner;
  for(const factor of [1,.68,.42,.25]){
   if(a<.055||b<.055)break;
   const d=Math.min(1.35,.41*a,.41*b)*factor,l=mix(q,p,d/a),h=mix(q,r,d/b);
   const parts=Math.max(5,Math.ceil(d*10));
   const points=Array.from({length:parts+1},(_,n)=>{const t=n/parts;return mix(mix(l,q,t),mix(q,h,t),t)});
   if(points.every((v,k)=>!k||isClear(points[k-1],v))){corner=points;break;}
  }
  result.push(...(corner||[q]));
 }
 result.push(path.at(-1));return result;
}
for(let i=0;i<ISLANDS.length;i++){
 const island=ISLANDS[i],center=[island.cx,island.cz];
 const [hx,hz]=island.id===DAWU_ID?DAWU_SPOTS.trailhead.at:[.95,1.2],hub=[island.cx+hx,island.cz+hz];
 // Entrance plazas and peripheral circulation are separated from solid building footprints.
 for(const [dx,dz] of VENUE_OFFSETS[island.id]||[]){
  const door=[center[0]+dx,center[1]+dz+.95];
  addSafe(door,[door[0]+.75,door[1]+.28],i);
  addSafe([door[0]+.75,door[1]+.28],hub,i);
 }
 for(const [a,b] of BRIDGES){
  if(a!==i&&b!==i)continue;
  const p=bridgeSegment(a,b),shore=a===i?[p.ax,p.az]:[p.bx,p.bz];
  const other=a===i?[p.bx,p.bz]:[p.ax,p.az];
  const len=Math.hypot(shore[0]-other[0],shore[1]-other[1]);
  const lead=[shore[0]+(shore[0]-other[0])/len*1.3,shore[1]+(shore[1]-other[1])/len*1.3];
  addSafe(hub,lead,i,shore);
 }
 if(FERRY_PORTS[island.id])addSafe(hub,FERRY_PORTS[island.id],i);
}
export const WALK_ROADS=segments;
export const STREET_ALIGNMENTS=alignments;
export function distanceToSegment(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],len2=dx*dx+dz*dz;
 const t=len2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/len2)):0;
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
export function isRoadClearance(x,z,radius=.42){return WALK_ROADS.some(([a,b])=>distanceToSegment(x,z,a,b)<radius)}

const constructed=[];
export function addBuiltRoad(points){
 for(let i=1;i<points.length;i++)constructed.push([points[i-1],points[i]]);
}
export function clearBuiltRoads(){constructed.length=0}
export function builtRoads(){return constructed}
export function isProtectedRoad(x,z,radius=.42){
 return [...WALK_ROADS,...constructed].some(([a,b])=>distanceToSegment(x,z,a,b)<radius);
}
