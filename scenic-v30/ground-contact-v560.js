// Model-unit contact math; no surveying or new horizontal coordinates.
export function contactCorrection(points,heightAt){
 if(!points.length)return null;
 let shift=-Infinity,valid=0;
 for(const p of points){
  if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))return null;
  const h=heightAt(p[0],p[2]);if(!Number.isFinite(h))return null;
  shift=Math.max(shift,h-p[1]);valid++;
 }
 const gaps=points.map(p=>p[1]+shift-heightAt(p[0],p[2]));return {shift,valid,minGapAfter:Math.min(...gaps),maxGapAfter:Math.max(...gaps)};
}
export function foundationSkirt(ring,top,heightAt,step=.12){
 if(!Array.isArray(ring)||ring.length<3||!Number.isFinite(top)||!(step>0))return null;
 const edge=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  if(![...a,...b].every(Number.isFinite))return null;
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));
  for(let k=0;k<n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,h=heightAt(x,z);if(!Number.isFinite(h))return null;edge.push({x,z,h});}
 }
 const maxGap=Math.max(0,...edge.map(p=>top-p.h)),maxIntrusion=Math.max(0,...edge.map(p=>p.h-top)),positions=[],indices=[];
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length];if(a.h>=top-.004&&b.h>=top-.004)continue;
  const o=positions.length/3;
  positions.push(a.x,top,a.z,a.x,Math.min(top,a.h-.008),a.z,b.x,top,b.z,b.x,Math.min(top,b.h-.008),b.z);
  indices.push(o,o+1,o+2,o+2,o+1,o+3);
 }
 return {positions,indices,maxGap,maxIntrusion,samples:edge.length};
}
export function triangleSupportIndex(triangles,cell=2){
 const grid=new Map(),key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 for(const t of triangles){
  if(t.length!==3||!t.flat().every(Number.isFinite))continue;
  const [a,b,c]=t,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(den)<1e-10)continue;
  const minX=Math.floor(Math.min(...t.map(p=>p[0]))/cell),maxX=Math.floor(Math.max(...t.map(p=>p[0]))/cell),minZ=Math.floor(Math.min(...t.map(p=>p[2]))/cell),maxZ=Math.floor(Math.max(...t.map(p=>p[2]))/cell);
  for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){const k=i+','+j,list=grid.get(k)??[];list.push({t,den});grid.set(k,list);}
 }
 return (x,z)=>{
  let y=-Infinity;
  for(const {t:[a,b,c],den} of grid.get(key(x,z))??[]){
   const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,w=1-u-v;
   if(Math.min(u,v,w)>=-1e-8)y=Math.max(y,a[1]*u+b[1]*v+c[1]*w);
  }return y;
 };
}
