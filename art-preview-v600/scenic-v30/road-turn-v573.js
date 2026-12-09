// Render-only improvement for existing accepted source road corners.
export function drapeRoadJoin(face,heightAt,lift=.052){
 if(!Array.isArray(face)||face.length!==3||!face.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!Number.isFinite(lift)||lift<=0)return null;
 const [p,u,v]=face,area=(u[0]-p[0])*(v[1]-p[1])-(u[1]-p[1])*(v[0]-p[0]);
 if(Math.abs(area)<1e-10)return null;
 const midpoint=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
 const plan=[p,u,v,midpoint(p,u),midpoint(u,v),midpoint(v,p)];
 const fractions=[0,1,1,.5,1,.5];
 const vertices=plan.map(([x,z])=>[x,heightAt(x,z)+lift,z]);
 if(!vertices.every(p=>p.every(Number.isFinite)))return null;
 // Match the existing three cross-section vertices at each shared lateral edge.
 const triangles=[[0,3,5],[3,1,4],[5,4,2],[3,4,5]];
 const markings=[];
 function clip(poly,k,above){
  const out=[];
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=above?a.f>=k:a.f<=k,ib=above?b.f>=k:b.f<=k;if(ia)out.push(a);if(ia!==ib){const t=(k-a.f)/(b.f-a.f);out.push({f:k,p:a.p.map((n,j)=>n+(b.p[j]-n)*t)});}}
  return out;
 }
 for(const t of triangles){const poly=clip(clip(t.map(i=>({f:fractions[i],p:vertices[i]})),.68,true),.80,false);for(let j=1;j+1<poly.length;j++)markings.push([poly[0],poly[j],poly[j+1]].map(o=>[o.p[0],o.p[1]+.004,o.p[2]]));}
 const midpointError=Math.max(...[[0,1,3],[1,2,4],[2,0,5]].map(([a,b,k])=>Math.abs(vertices[k][1]-(vertices[a][1]+vertices[b][1])*.5)));
 return {vertices,triangles,markings,midpointError};
}
export function outsideTurnSign(a,b){
 // Normals are the left-side normals of the forward path; the opposite side
 // of a turn needs the missing exterior wedge. The interior already overlaps.
 const cross=a.nx*b.nz-a.nz*b.nx,dot=a.nx*b.nx+a.nz*b.nz;
 if(!Number.isFinite(cross)||!Number.isFinite(dot)||Math.abs(cross)<1e-10||dot<-.98)return 0;
 return -Math.sign(cross);
}
