// Model-space safety check for decorative buildings and foundations only.
// Hydrographic geometry is inherited from the currently mapped river sources;
// this is not flood zoning and does not change the player's walk mask.
export function waterCorridor(samples){
 const seg=[];
 for(let i=1;i<samples.length;i++){
  const [x,z,w]=samples[i-1],[u,v,t]=samples[i],r=Math.max(w,t,0);
  if(![x,z,u,v,r].every(Number.isFinite))continue;
  seg.push({x,z,u,v,r});
 }
 return (x,z,radius=0)=>seg.some(s=>{
  const pad=s.r+radius;
  if(x<Math.min(s.x,s.u)-pad||x>Math.max(s.x,s.u)+pad||z<Math.min(s.z,s.v)-pad||z>Math.max(s.z,s.v)+pad)return false;
  const dx=s.u-s.x,dz=s.v-s.z,t=Math.max(0,Math.min(1,((x-s.x)*dx+(z-s.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-s.x-t*dx,z-s.z-t*dz)<=pad;
 });
}
export function dryPlotFootprint(x,z,radius,wet,corridors=[]){
 if(![x,z,radius].every(Number.isFinite)||radius<0)return false;
 if(corridors.some(c=>c(x,z,radius)))return false;
 if(wet(x,z))return false;
 // Sample the whole disc, not just the outline; a river can pass through the
 // middle without intersecting a sparse ring of perimeter samples.
 const count=Math.max(1,Math.ceil(radius/.32));
 for(let i=1;i<=count;i++){
  const r=radius*i/count,n=Math.max(12,Math.ceil(2*Math.PI*r/.32));
  for(let j=0;j<n;j++)if(wet(x+r*Math.cos(j*2*Math.PI/n),z+r*Math.sin(j*2*Math.PI/n)))return false;
 }
 return true;
}
