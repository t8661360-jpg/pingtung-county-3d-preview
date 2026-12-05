import {DEM_GRID} from './mainland-ridge-data.js?v=20261205-county-relief-fit';
const sm=(lo,hi,n)=>{const f=Math.max(0,Math.min(1,(n-lo)/(hi-lo)));return f*f*(3-2*f);};
export function pilotSurface(project,landAt,corridors,rivers=()=>false,context=()=>false){
 const terrainLand=(x,z)=>landAt(x,z)==='main'||context(x,z)>0;
 const {size:[w,h],transform:[x0,dx,,y0,,dy],b}=DEM_GRID;
 const raw=atob(b);
 const verts=new Float32Array(w*h*3), floor=new Uint8Array(w*h), opacity=new Float32Array(w*h), cells=new Uint8Array((w-1)*(h-1)), faces=[];
 const cell=4,bin=new Map(),maxDistance=4.5;
 for(const c of corridors)for(let j=1;j<c.points.length;j++){
  const a=c.points[j-1],b=c.points[j],full=c.halfWidth+c.buffer,band=full+maxDistance;
  for(let x=Math.floor((Math.min(a[0],b[0])-band)/cell);x<=Math.floor((Math.max(a[0],b[0])+band)/cell);x++){
   for(let z=Math.floor((Math.min(a[1],b[1])-band)/cell);z<=Math.floor((Math.max(a[1],b[1])+band)/cell);z++){
    const k=x+','+z;if(!bin.has(k))bin.set(k,[]);
    bin.get(k).push([a,b,full]);
   }
  }
 }
 function gap(x,z){
  let dist=Infinity;
  for(const [a,b,pad] of bin.get(Math.floor(x/cell)+','+Math.floor(z/cell))??[]){
   const vx=b[0]-a[0],vz=b[1]-a[1],den=vx*vx+vz*vz;
   const p=den>0?Math.min(1,Math.max(0,((x-a[0])*vx+(z-a[1])*vz)/den)):0;
   dist=Math.min(dist,Math.hypot(x-a[0]-p*vx,z-a[1]-p*vz)-pad);
  }
  return dist;
 }
 for(let row=0;row<h;row++)for(let col=0;col<w;col++){
  const i=row*w+col;
  const [x,z]=project(x0+dx*(col+.5),y0+dy*(row+.5));
  verts.set([x,0,z],3*i);
  if(!terrainLand(x,z)||rivers(x,z))continue;
  floor[i]=1;
  let shore=0;
  for(const radius of [.7,1.45,2.25,3.2]){
   if(![[radius,0],[-radius,0],[0,radius],[0,-radius]].every(([u,v])=>terrainLand(x+u,z+v)&&!rivers(x+u,z+v)))break;
   shore=radius;
  }
  const m=raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8;
  // Intermediate optical trial uses a bounded grade cut and leaves all mechanics untouched.
  const buffered=landAt(x,z)!=='main';
  const edge=sm(0,21,Math.min(col,w-1-col,row,h-1-row));
  const boundary=buffered?Math.min(edge,+context(x,z)):1;
  opacity[i]=boundary;
  verts[3*i+1]=Math.max(0,m)*.00331*sm(24,145,m)*sm(.52,3.17,shore)*sm(1.75,maxDistance,gap(x,z))*boundary;
 }
 function tri(a,b,c,k,bit){
  if(!floor[a]||!floor[b]||!floor[c]||verts[a*3+1]+verts[b*3+1]+verts[c*3+1]<.05)return;
  const x=(verts[a*3]+verts[b*3]+verts[c*3])/3,z=(verts[a*3+2]+verts[b*3+2]+verts[c*3+2])/3;
  if(terrainLand(x,z)&&!rivers(x,z)&&gap(x,z)>=.65){faces.push(a,b,c);cells[k]|=bit;}
 }
 for(let row=0;row<h-1;row++)for(let col=0;col<w-1;col++){
  const a=row*w+col,b=a+1,c=a+w,d=c+1,k=row*(w-1)+col;tri(a,c,b,k,1);tri(b,c,d,k,2);
 }
 const originX=verts[0],originZ=verts[2],cellX=verts[3]-originX,cellZ=verts[w*3+2]-originZ;
 const heightAt=(x,z)=>{
  if(landAt(x,z)!=='main'||rivers(x,z))return 0;
  const u=(x-originX)/cellX,v=(z-originZ)/cellZ;
  const col=Math.floor(u),row=Math.floor(v);
  if(col<0||row<0||col>=w-1||row>=h-1)return 0;
  const f=u-col,g=v-row,H=i=>verts[i*3+1],code=cells[row*(w-1)+col];
  const a=row*w+col,b=a+1,c=a+w,d=c+1;
  return f+g<=1?(code&1?H(a)*(1-f-g)+H(b)*f+H(c)*g:0):(code&2?H(d)*(f+g-1)+H(b)*(1-g)+H(c)*(1-f):0);
 };
 return {verts,opacity,faces:Uint32Array.from(faces),heightAt};
}
