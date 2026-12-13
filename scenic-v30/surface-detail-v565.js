// Render-scale source strip and boundary detail; no new surveyed geometry.
export function drapeRoadSpan(s,heightAt,lift=.052,groundAt=null){
 const {p,q,nx,nz,halfWidth:w}=s;
 if(!p||!q||![...p,...q,nx,nz,w,lift].every(Number.isFinite)||w<=0||Math.hypot(q[0]-p[0],q[1]-p[1])<1e-9)return null;
 const v=[],triangles=[],markings=[],skirts=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const t=i/2,f=j-1,width=(s.startWidth??w)*(1-t)+(s.endWidth??w)*t,x=p[0]+(q[0]-p[0])*t+nx*width*f,z=p[1]+(q[1]-p[1])*t+nz*width*f,h=heightAt(x,z);
  if(!Number.isFinite(h))return null;v.push({t,f,p:[x,h+lift,z]});
 }
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const k=i*3+j;triangles.push([k,k+3,k+1],[k+1,k+3,k+4]);}
 // Clip painted edge bands to the actual tessellated pavement triangles,
 // so every painted vertex lies on the same surface, not a separate terrain sample.
 function clip(poly,k,keepAbove){
  const out=[];
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=keepAbove?a.f>=k:a.f<=k,ib=keepAbove?b.f>=k:b.f<=k;if(ia)out.push(a);
   if(ia!==ib){const t=(k-a.f)/(b.f-a.f);out.push({f:k,p:a.p.map((n,j)=>n+(b.p[j]-n)*t)});}
  }return out;
 }
 for(const tri of triangles)for(const [lo,hi] of [[-.80,-.68],[.68,.80]]){
  const poly=clip(clip(tri.map(i=>v[i]),lo,true),hi,false);
  for(let j=1;j+1<poly.length;j++)markings.push([poly[0],poly[j],poly[j+1]].map(a=>[a.p[0],a.p[1]+.004,a.p[2]]));
 }
 for(const j of [0,2])for(let i=0;i<2;i++){const a=v[i*3+j].p,b=v[(i+1)*3+j].p,lower=p=>[p[0],groundAt?groundAt(p[0],p[2]):p[1]-lift+.008,p[2]],c=lower(a),d=lower(b);skirts.push([a,c,b],[b,c,d]);}
 const prior=(i,j)=>{const t=i/2,f=j/2;return (1-t)*((1-f)*v[0].p[1]+f*v[2].p[1])+t*((1-f)*v[6].p[1]+f*v[8].p[1]);};
 return {vertices:v.map(a=>a.p),triangles,markings,skirts,maxMidpointAdjustment:Math.max(...v.map((a,k)=>Math.abs(a.p[1]-prior(Math.floor(k/3),k%3))))};
}
export function clearanceReason(samples,classify){
 const reasons=new Set();for(const [x,z,r] of samples){for(const reason of classify(x,z,r))reasons.add(reason);}
 return [...reasons].sort();
}
export function quayWallSegments(ring,wetAt,step=.04){
 if(!Array.isArray(ring)||ring.length<3||!ring.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!(step>0))return null;
 let twice=0;const o=ring[0];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];twice+=(a[0]-o[0])*(b[1]-o[1])-(b[0]-o[0])*(a[1]-o[1]);}
 if(Math.abs(twice)<1e-10)return null;
 const sign=Math.sign(twice),faces=[],pending=[];let wetLength=0,totalLength=0;
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-9)continue;const n=Math.ceil(l/step),nx=sign*dz/l,nz=-sign*dx/l;
  for(let j=0;j<n;j++){const u=[a[0]+dx*j/n,a[1]+dz*j/n],v=[a[0]+dx*(j+1)/n,a[1]+dz*(j+1)/n],probe=t=>[u[0]+(v[0]-u[0])*t+nx*.008,u[1]+(v[1]-u[1])*t+nz*.008],ys=[.1,.5,.9].map(t=>wetAt(...probe(t)));totalLength+=l/n;
   if(ys.every(y=>Number.isFinite(y)&&y<.002&&Math.abs(y-ys[0])<.005)){const bottom=Math.min(...ys)-.012,top=.012;faces.push([[u[0],top,u[1]],[u[0],bottom,u[1]],[v[0],top,v[1]]],[[v[0],top,v[1]],[u[0],bottom,u[1]],[v[0],bottom,v[1]]]);wetLength+=l/n;}
   else pending.push({a:u,b:v,reason:'dry-or-unknown-boundary'});
  }
 }
 return {faces,pending,wetLength,totalLength};
}
