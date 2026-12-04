// Keep anchors and cut only interior corners. Input and output use the shared game coordinates.
export function roundRoute(points,{radius=.62,keep=[]}={}){
 if(points.length<3)return points.map(p=>[...p]);
 const pinned=new Set(keep.map(p=>p.join(','))),out=[[...points[0]]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),r=Math.hypot(c[0]-b[0],c[1]-b[1]);
  if(pinned.has(b.join(','))||l<.022||r<.022){out.push([...b]);continue;}
  const u=[(a[0]-b[0])/l,(a[1]-b[1])/l],v=[(c[0]-b[0])/r,(c[1]-b[1])/r];
  const turn=1+u[0]*v[0]+u[1]*v[1];
  if(turn<.006||turn>1.75){out.push([...b]);continue;}
  const d=Math.min(l*.38,r*.38,radius);
  for(let j=0;j<=7;j++){const t=j/7,inv=1-t;out.push([b[0]+d*(u[0]*inv*inv+v[0]*t*t),b[1]+d*(u[1]*inv*inv+v[1]*t*t)]);}
 }
 out.push([...points.at(-1)]);return out;
}
export function densifyRoute(points,step=.32){
 if(points.length<2)return points.slice();
 const out=[points[0]];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));
  for(let j=1;j<n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);
  out.push(b);
 }
 return out;
}
export function projectedBridgeElevation(point,span,width=.52){
 if(span.length<2)return 0;
 const a=span[0],b=span.at(-1),x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z);
 if(!(length>0))return 0;
 const dx=point[0]-a[0],dz=point[1]-a[1],s=(dx*x+dz*z)/length,lateral=Math.abs(dx*z-dz*x)/length;
 if(lateral>width)return 0;
 const approach=1.07;
 const q=Math.max(0,Math.min(1,1+Math.min(s,length-s)/approach));
 return .49*q*q*(3-2*q);
}
