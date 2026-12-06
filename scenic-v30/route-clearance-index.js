// Exact segment-disc clearance. Bin only accelerates the lookup; the final
// squared segment distance remains identical to hasClearFootprint.
export function makeRouteClearance(routes,cell=3){
 const bins=new Map(),key=(x,z)=>x+','+z;
 for(const {points,halfWidth,buffer} of routes){
  const pad=halfWidth+buffer;
  if(!Number.isFinite(pad)||pad<0)throw Error('invalid route clearance');
  for(let i=1;i<points.length;i++){
   const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az,den=dx*dx+dz*dz;
   if(![ax,az,bx,bz].every(Number.isFinite))throw Error('invalid route point');
   const s={ax,az,dx,dz,den,pad};
   for(let x=Math.floor((Math.min(ax,bx)-pad)/cell);x<=Math.floor((Math.max(ax,bx)+pad)/cell);x++)
    for(let z=Math.floor((Math.min(az,bz)-pad)/cell);z<=Math.floor((Math.max(az,bz)+pad)/cell);z++){
     const k=key(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(s);
    }
  }
 }
 return ([x,z],r=0)=>{
  if(![x,z,r].every(Number.isFinite)||r<0)return false;
  const seen=new Set();
  for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)
   for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++)
    for(const s of bins.get(key(i,j))??[]){
     if(seen.has(s))continue;seen.add(s);
     const t=Math.max(0,Math.min(1,((x-s.ax)*s.dx+(z-s.az)*s.dz)/(s.den||1)));
     if(Math.hypot(x-s.ax-t*s.dx,z-s.az-t*s.dz)<r+s.pad)return false;
    }
  return true;
 };
}
