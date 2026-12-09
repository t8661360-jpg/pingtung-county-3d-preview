// Exact model-space polygon and capsule clearance, not surveyed geometry.
export function validRing(r){return Array.isArray(r)&&r.length>=3&&r.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));}
export function pointSegmentDistance(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/den)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);}
export function inRing(p,r){
 if(r.some((a,i)=>pointSegmentDistance(p,a,r[(i+1)%r.length])<1e-9))return true;
 let inside=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;
}
export function segmentDistance(a,b,c,d){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]),ab1=cross(a,b,c),ab2=cross(a,b,d),cd1=cross(c,d,a),cd2=cross(c,d,b);
 if(((ab1>0&&ab2<0)||(ab1<0&&ab2>0))&&((cd1>0&&cd2<0)||(cd1<0&&cd2>0)))return 0;
 return Math.min(pointSegmentDistance(a,c,d),pointSegmentDistance(b,c,d),pointSegmentDistance(c,a,b),pointSegmentDistance(d,a,b));
}
export function pointRingDistance(p,r){if(inRing(p,r))return 0;return Math.min(...r.map((a,i)=>pointSegmentDistance(p,a,r[(i+1)%r.length])));}
export function segmentRingDistance(a,b,r){if(inRing(a,r)||inRing(b,r))return 0;return Math.min(...r.map((p,i)=>segmentDistance(a,b,p,r[(i+1)%r.length])));}
export function ringDistance(a,b){if(!validRing(a)||!validRing(b))return NaN;if(inRing(a[0],b)||inRing(b[0],a))return 0;return Math.min(...a.map((p,i)=>segmentRingDistance(p,a[(i+1)%a.length],b)));}
export function bounds(r){return [Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))];}
export function overlaps(a,b,pad=0){return a[0]<=b[2]+pad&&a[2]>=b[0]-pad&&a[1]<=b[3]+pad&&a[3]>=b[1]-pad;}
export function routeFootprintIndex(routes){
 const items=[];
 for(const r of routes){
  const pad=r.halfWidth+r.buffer;if(!(Number.isFinite(pad)&&pad>=0))throw Error("invalid route footprint");
  for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i];if(![...a,...b].every(Number.isFinite))throw Error("invalid route coordinate");items.push({a,b,pad,kind:r.kind??'road',name:r.name??'route',box:bounds([a,b]),lower:undefined});}
 }
 return items;
}
export function railFootprintIndex(nodes){
 const items=[];
 for(let i=1;i<nodes.length;i++){const a=nodes[i-1],b=nodes[i];if(!a||!b||![a.x,a.z,a.rise,a.fit,a.detail,b.x,b.z,b.rise,b.fit,b.detail].every(Number.isFinite))continue;
  const p=[a.x,a.z],q=[b.x,b.z],pad=.54*Math.max(a.fit,b.fit)+.008,lower=Math.min(a.rise,b.rise)-.0505*Math.max(a.detail,b.detail);
  items.push({a:p,b:q,pad,kind:'rail',name:'rendered-rail-envelope',box:bounds([p,q]),lower});
 }
 return items;
}
export function footprintConflict(ring,items,{top=null,allowElevated=false,margin=0}={}){
 if(!validRing(ring))return {ok:false,conflicts:['invalid-footprint'],elevatedClear:0};
 const box=bounds(ring),reasons=new Set();let elevatedClear=0,minimumConflictDistance=null;
 for(const s of items){
  if(!overlaps(box,s.box,s.pad+margin))continue;
  const d=segmentRingDistance(s.a,s.b,ring);
  if(d>s.pad+margin+1e-9)continue;
  if(allowElevated&&s.kind==='rail'&&Number.isFinite(top)&&Number.isFinite(s.lower)&&s.lower>=top+.03){elevatedClear++;continue;}
  reasons.add(s.kind+':'+s.name);minimumConflictDistance=minimumConflictDistance===null?d:Math.min(d,minimumConflictDistance);
 }
 return {ok:reasons.size===0,conflicts:[...reasons].sort(),elevatedClear,minimumConflictDistance};
}
export function exactCellCover(ring,clear,{step=.06,margin=.004,budget=24000}={}){
 if(!validRing(ring)||!(step>0&&margin>=0&&budget>0))return {ok:false,reason:'invalid',samples:0};
 const [minX,minZ,maxX,maxZ]=bounds(ring),nx=Math.max(1,Math.ceil((maxX-minX)/step)),nz=Math.max(1,Math.ceil((maxZ-minZ)/step));
 if(nx*nz>budget)return {ok:false,reason:'budget',samples:0};
 const dx=(maxX-minX)/nx,dz=(maxZ-minZ)/nz;if(!(dx>0&&dz>0))return {ok:false,reason:'invalid',samples:0};
 const radius=Math.hypot(dx,dz)/2+margin,edges=ring.map((p,i)=>({a:p,b:ring[(i+1)%ring.length],box:bounds([p,ring[(i+1)%ring.length]])}));
 let samples=0;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const left=minX+i*dx,right=left+dx,top=minZ+j*dz,bottom=top+dz,x=(left+right)/2,z=(top+bottom)/2,cell=[[left,top],[right,top],[right,bottom],[left,bottom]];
  if(!inRing([x,z],ring)&&!edges.some(e=>overlaps([left,top,right,bottom],e.box)&&segmentRingDistance(e.a,e.b,cell)<1e-9))continue;
  samples++;if(!clear(x,z,radius))return {ok:false,reason:'clearance',samples,failedPoint:[x,z],radius};
 }
 return {ok:samples>0,reason:samples?'clear':'invalid',samples};
}
