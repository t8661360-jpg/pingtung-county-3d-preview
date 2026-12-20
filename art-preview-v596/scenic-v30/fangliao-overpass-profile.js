// Game-scale clearance. The county train is drawn at the cartographic rail
// scale (0.10), so its roof reaches about 0.24 above the track datum; the
// former 2.74 rise dated from the full-size locomotive and towered over town.
export const OVERPASS_DECK_RISE=.62;
export const OVERPASS_RAMP=2.6;
export function makeFangliaoOverpass(span,road=span) {
 const a=span[0],b=span.at(-1),x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z);
 const u=[x/length,z/length],n=[-u[1],u[0]];
 const local=p=>{const dx=p[0]-a[0],dz=p[1]-a[1];return [dx*u[0]+dz*u[1],dx*n[0]+dz*n[1]];};
 const near=road.map(local).filter(([s,w])=>s>=-OVERPASS_RAMP-16&&s<=length+OVERPASS_RAMP+16&&Math.abs(w)<8).sort((l,r)=>l[0]-r[0]);
 const center=s=>{
  const j=near.findIndex(p=>p[0]>=s);
  if(j<=0)return (j===0?near[0]:near.at(-1))?.[1]??0;
  const p=near[j-1],q=near[j],d=q[0]-p[0];
  return d>1e-8?p[1]+(q[1]-p[1])*(s-p[0])/d:p[1];
 };
 const point=(s,w=0)=>{const c=center(s)+w;return [a[0]+u[0]*s+n[0]*c,a[1]+u[1]*s+n[1]*c];};
 const at=s=>{
  const q=Math.max(0,Math.min(1,1+Math.min(s,length-s)/OVERPASS_RAMP));
  return OVERPASS_DECK_RISE*q*q*(3-2*q);
 };
 const height=(p,width=.66)=>{
  const [s,w]=local(p);
  return Math.abs(w-center(s))>width?0:at(s);
 };
 return {u,n,length,point,at,height};
}

// The asphalt and shoulder are the only top surface. Structural depth and edge
// barriers are expressed in the exact same road ribbon cross-section.
export function overpassShellSection(grade){
 const t=Math.max(0,Math.min(1,(grade-.035)/.28));
 const weight=t*t*(3-2*t);
 return {weight,shoulder:.061,bottom:.061-.10*weight,barrierTop:.061+.055*weight};/* V5.96: slimmer deck and low parapets */
}
