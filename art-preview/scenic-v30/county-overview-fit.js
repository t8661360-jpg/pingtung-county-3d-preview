// Fit actual land outlines to the perspective view, including the offshore
// isle. Input points are projected world [x,z], not raw longitude/latitude.
export function overviewCenter(points){
 let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(const [x,z] of points){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
 return [(x0+x1)/2,(z0+z1)/2];
}
export function overviewFit(points,center,view,aspect,fov=40){
 const [cx,cz]=center,{x,height:y,z}=view;
 const length=Math.hypot(x,y,z)||1,flat=Math.hypot(x,z)||1;
 const horizontal=Math.tan(fov*Math.PI/360)*Math.max(.12,aspect)*.88;
 const vertical=Math.tan(fov*Math.PI/360)*.84;
 let dist=1;
 for(const [a,b,e=0] of points){
  const u=a-cx,v=b-cz;
  const depth=(u*x+e*y+v*z)/length;
  const across=(u*z-v*x)/flat;
  const up=(-u*x*y-v*z*y)/(flat*length)+e*flat/length;
  dist=Math.max(dist,depth+Math.max(Math.abs(across)/horizontal,Math.abs(up)/vertical));
 }
 return dist/length;
}
