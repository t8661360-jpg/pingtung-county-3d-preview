// Decorative in-water reflections only. Geometry stays inside the real corridor
// mask; these shapes never alter the terrain height, navigation or bridge deck.
export function donggangSurfaceDrifts(model){
 const {points,lengths,halfWidth,sample}=model;
 const out=[];
 for(let i=8;i<points.length-8;i+=5){
  const mid=points[i],a=points[i-2],b=points[i+2],distance=lengths[i];
  const dx=b[0]-a[0],dz=b[1]-a[1],rho=Math.hypot(dx,dz),width=halfWidth(distance);
  if(rho<.001||width<.17)continue;
  const tx=dx/rho,tz=dz/rho,nx=-tz,nz=tx;
  const offset=width*.44*Math.sin(distance*3.17);
  const len=.11+.21*(.5+.5*Math.sin(distance*2.71+1.18));
  const thick=.019+.018*(.5+.5*Math.cos(distance*3.13-.72));
  const cx=mid[0]+nx*offset,cz=mid[1]+nz*offset;
  const patch=[[-1,0],[-.23,-1],[.64,-.81],[1,0],[.48,.69],[-.46,1]]
   .map(([u,v])=>[cx+tx*u*len+nx*v*thick,cz+tz*u*len+nz*v*thick]);
  if(patch.every(([x,z])=>sample(x,z)))out.push({patch,gain:.09+.12*(.5+.5*Math.sin(distance*1.41))});
 }
 return out;
}

// Separate, muted sediment deposits on the inner side of selected bends.
// Generated game art, not a mapped outline or an obstacle.
export function donggangGravelBars(model){
 const {points,lengths,halfWidth,sample}=model,out=[];
 for(let i=12;i<points.length-12;i+=6){
  const a=points[i-4],b=points[i],c=points[i+4],d=lengths[i],w=halfWidth(d);
  const dx=c[0]-a[0],dz=c[1]-a[1],span=Math.hypot(dx,dz);
  if(span<.001||w<.24||out.some(bar=>d-bar.distance<3))continue;
  const cross=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
  if(Math.abs(cross)<.005)continue;
  const tx=dx/span,tz=dz/span,side=Math.sign(cross),nx=-tz*side,nz=tx*side;
  const offset=w*.59;
  const l=Math.min(.52,span*.45),r=w*.19;
  const samples=[[-1,.13],[-.77,-.35],[-.36,-.79],[.19,-1],[.61,-.76],[1,-.22],[.57,.45],[.02,.91],[-.58,.75]];
  const polygon=samples.map(([u,v])=>[b[0]+tx*u*l+nx*(offset+v*r),b[1]+tz*u*l+nz*(offset+v*r)]);
  if(polygon.every(([x,z])=>sample(x,z)))out.push({polygon,distance:d});
 }
 return out;
}
