import {validRing,pointRingDistance,ringDistance,bounds,overlaps} from './footprint-support-v566.js?v=v566';
// Only exact archived source buildings qualify. Other scene reservations remain
// circles; never treat an arbitrary landmark or its buffer as empty space.
export function sourceBuildingRoadClearance(footprints,reserved=[],margins=new Map()){
 const rings=new Map(),stats={pointCircleOnly:0,pointBlocked:0,polygonBlocked:0};
 for(const f of footprints){
  if(f.kind!=='source-harbor-building'||typeof f.sourceId!=='string'||!validRing(f.ring)||!Array.isArray(f.point)||f.point.length!==2||!f.point.every(Number.isFinite)||!Number.isFinite(f.radius)||f.radius<=0)continue;
  const [x,z]=f.point;
  if(rings.has(f.sourceId)||f.ring.some(p=>Math.hypot(p[0]-x,p[1]-z)>f.radius+1e-8))continue;
  rings.set(f.sourceId,{ring:f.ring,box:bounds(f.ring),x,z,radius:f.radius});
 }
 const resolve=f=>{
  const g=rings.get(f.sourceId),x=f.point?.[0]??f.x,z=f.point?.[1]??f.z;
  return g&&Math.abs(g.x-x)<1e-8&&Math.abs(g.z-z)<1e-8&&Math.abs(g.radius-f.radius)<1e-8?g:null;
 };
 // Cover the space between road samples without replacing exact harbor outlines
 // with their larger bounding circles. Site radii are model reservations.
 const sites=reserved.flatMap((f,index)=>{
  if(resolve(f))return [];
  const [x,z]=f.point??[f.x,f.z];
  if(![x,z,f.radius].every(Number.isFinite)||f.radius<0)throw Error('invalid reserved site '+index);
  const pad=f.radius+.05+1e-9;
  return [{index,point:[x,z],pad,box:[x-pad,z-pad,x+pad,z+pad]}];
 });
 function blocks(f,x,z,r){
  const dx=f.point?.[0]??f.x,dz=f.point?.[1]??f.z;
  if(Math.hypot(x-dx,z-dz)>f.radius+r+.025)return false;
  const g=resolve(f);if(!g)return true;
  const hit=pointRingDistance([x,z],g.ring)<=(margins.get(f.sourceId)??(r+.025))+1e-9;
  if(hit)stats.pointBlocked++;else stats.pointCircleOnly++;
  return hit;
 }
 function polygonReasons(poly){
  if(!validRing(poly))return ['invalid-road-polygon'];
  const box=bounds(poly),hits=[];
  for(const [id,g] of rings){
   if(!overlaps(box,g.box,.05))continue;
   const d=ringDistance(poly,g.ring);
   if(!Number.isFinite(d)||d<=(margins.get(id)??.05)+1e-9)hits.push('source-building:'+id);
  }
  for(const site of sites){
   if(overlaps(box,site.box)&&pointRingDistance(site.point,poly)<=site.pad)
    hits.push('reserved-site:'+site.index);
  }
  if(hits.length)stats.polygonBlocked++;
  return hits;
 }
 return {blocks,polygonReasons,audit:()=>({mode:'exact-source-building-road-clearance-v594',sourceIds:[...rings.keys()],margin:.05,reservedCircles:sites.length,...stats,geometryChanged:false,legacyOtherReservations:true,continuousStripAndJoin:true})};
}
// Invert the existing affine world projection using its own basis. Not a new
// geographic dataset or surveyed coordinate. Retain full model positions.
export function roadGapLedger(plans,geo){
 const a=geo(120.3,22.9),b=geo(121.3,22.9),c=geo(120.3,23.9),ux=b[0]-a[0],uz=b[1]-a[1],vx=c[0]-a[0],vz=c[1]-a[1],det=ux*vz-uz*vx;
 if(!Number.isFinite(det)||Math.abs(det)<1e-8)throw Error('invalid county projection');
 const lonLat=p=>{const x=p[0]-a[0],z=p[1]-a[1];return [120.3+(x*vz-z*vx)/det,22.9+(ux*z-uz*x)/det];};
 let maxRoundTrip=0;
 const routes=plans.map(({name,result})=>{
  const spans=[];let total=0,count=0;
  for(const {p,q,reason} of result.unresolved){
   const length=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!(length>0)||!Number.isFinite(length))throw Error('invalid source gap');
   const previous=spans[spans.length-1];total+=length;count++;
   if(previous&&previous.reason===reason&&Math.hypot(previous.end[0]-p[0],previous.end[1]-p[1])<=1e-8){previous.end=[...q];previous.length+=length;previous.segments++;}
   else spans.push({start:[...p],end:[...q],reason,length,segments:1});
  }
  if(Math.abs(total-result.pendingLength)>1e-6)throw Error('source gap accounting');
  for(const span of spans)for(const k of ['start','end']){
   const ll=lonLat(span[k]),round=geo(...ll);span[k+'Wgs84']=ll;maxRoundTrip=Math.max(maxRoundTrip,Math.hypot(round[0]-span[k][0],round[1]-span[k][1]));
  }
  return {name,pendingLength:total,pendingSegments:count,spans};
 });
 return {mode:'source-gap-model-inverse-projection-v594',units:'model-units-not-metres',sourceCoordinatesDerived:true,maxRoundTrip,routes};
}
