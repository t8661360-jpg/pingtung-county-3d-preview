import {DEM_GRID} from './mainland-ridge-data.js?v=20261205-county-relief-fit';
import {fangshanElevation} from './fangshan-elevation-field.js';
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
  const [lon,lat]=[x0+dx*(col+.5),y0+dy*(row+.5)];
  const [x,z]=project(lon,lat);
  verts.set([x,0,z],3*i);
  if(!terrainLand(x,z)||rivers(x,z))continue;
  floor[i]=1;
  let shore=0;
  for(const radius of [.7,1.45,2.25,3.2]){
   if(![[radius,0],[-radius,0],[0,radius],[0,-radius]].every(([u,v])=>terrainLand(x+u,z+v)&&!rivers(x+u,z+v)))break;
   shore=radius;
  }
  const m=fangshanElevation(lon,lat,raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8);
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
 // Align the finer regional mesh to existing county grid cells. Its
 // outer nodes share the original piecewise height, so it is a replacement
 // of the same surface, not a height overlay.
 const [westX,northZ]=project(120.650,22.306),[eastX,southZ]=project(120.719,22.247);
 const lowC=Math.ceil((westX-originX)/cellX),highC=Math.floor((eastX-originX)/cellX);
 const lowR=Math.ceil((northZ-originZ)/cellZ),highR=Math.floor((southZ-originZ)/cellZ);
 const sub=4,fw=(highC-lowC)*sub+1,fh=(highR-lowR)*sub+1;
 if(fw<5||fh<5||lowC<0||lowR<0||highC>=w||highR>=h)return {verts,opacity,faces:Uint32Array.from(faces),heightAt};
 const fv=new Float32Array(fh*fw*3),valid=new Uint8Array(fh*fw),fc=new Uint8Array((fw-1)*(fh-1)),fFaces=[];
 const fineX=originX+lowC*cellX,fineZ=originZ+lowR*cellZ,fx=cellX/sub,fz=cellZ/sub;
 for(let i=0;i<fh;i++)for(let j=0;j<fw;j++){
  const x=fineX+j*fx,z=fineZ+i*fz,k=i*fw+j,coarseY=heightAt(x,z);
  const lon=x0+dx*(lowC+j/sub+.5),lat=y0+dy*(lowR+i/sub+.5);
  const ok=terrainLand(x,z)&&!rivers(x,z),near=gap(x,z);
  let y=fineEdge(i,j,fh,fw)>0&&ok?coarseY:0;
  if(ok&&near>=.65){
   valid[k]=1;
   const e=sm(0,10,fineEdge(i,j,fh,fw));
   const m=fangshanElevation(lon,lat,Math.max(0,coarseY/.00331));
   const genuine=m*.00331*sm(24,145,m)*sm(1.75,maxDistance,near);
   y=coarseY+(genuine-coarseY)*e;
  }
  fv.set([x,y,z],k*3);
 }
 function fineEdge(i,j,rows,cols){return Math.min(i,j,rows-1-i,cols-1-j);}
 function ftri(a,b,c,k,bit){
  if(!valid[a]||!valid[b]||!valid[c]||fv[3*a+1]+fv[3*b+1]+fv[3*c+1]<.025)return;
  const x=(fv[3*a]+fv[3*b]+fv[3*c])/3,z=(fv[3*a+2]+fv[3*b+2]+fv[3*c+2])/3;
  if(terrainLand(x,z)&&!rivers(x,z)&&gap(x,z)>=.65){fFaces.push(a+w*h,b+w*h,c+w*h);fc[k]|=bit;}
 }
 for(let i=0;i<fh-1;i++)for(let j=0;j<fw-1;j++){
  const a=i*fw+j,b=a+1,c=a+fw,d=c+1,k=i*(fw-1)+j;ftri(a,c,b,k,1);ftri(b,c,d,k,2);
 }
 const kept=[];
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2],r=Math.min(Math.floor(a/w),Math.floor(b/w),Math.floor(c/w)),q=Math.min(a%w,b%w,c%w);
  if(r<lowR||r>=highR||q<lowC||q>=highC)kept.push(a,b,c);
 }
 const allV=new Float32Array(verts.length+fv.length),allO=new Float32Array(opacity.length+fv.length/3);
 allV.set(verts);allV.set(fv,verts.length);allO.set(opacity);allO.fill(1,opacity.length);
 const localHeight=(x,z)=>{
  if(x<fineX||z<fineZ||x>=fineX+(fw-1)*fx||z>=fineZ+(fh-1)*fz)return heightAt(x,z);
  if(landAt(x,z)!=='main'||rivers(x,z))return 0;
  const s=(x-fineX)/fx,t=(z-fineZ)/fz,j=Math.floor(s),i=Math.floor(t),f=s-j,g=t-i,mask=fc[i*(fw-1)+j];
  const a=i*fw+j,b=a+1,c=a+fw,d=c+1,H=k=>fv[3*k+1];
  return f+g<=1?(mask&1?H(a)*(1-f-g)+H(b)*f+H(c)*g:0):(mask&2?H(d)*(f+g-1)+H(c)*(1-f)+H(b)*(1-g):0);
 };
 const regionalOwns=(x,z)=>{
  if(landAt(x,z)!=='main'||rivers(x,z))return 0;
  const s=(x-fineX)/fx,t=(z-fineZ)/fz;
  return sm(1,11,fineEdge(t,s,fh,fw));
 };
 // The narrow fine/coarse edge shares interpolated slope as well as
 // elevation. Independent patch normals create a visible lighting strip.
 const normalSeam=[];
 const onFine=(i,j)=>w*h+i*fw+j;
 const onCoarse=(i,j)=>(lowR+i)*w+(lowC+j);
 for(const i of [0,fh-1])for(let j=0;j<fw;j++){
  const f=j/sub,b=Math.floor(f),row=i/sub;
  normalSeam.push([onFine(i,j),onCoarse(row,b),onCoarse(row,Math.min(b+1,fw/sub|0)),f-b]);
 }
 for(const j of [0,fw-1])for(let i=1;i<fh-1;i++){
  const f=i/sub,b=Math.floor(f),col=j/sub;
  normalSeam.push([onFine(i,j),onCoarse(b,col),onCoarse(Math.min(b+1,fh/sub|0),col),f-b]);
 }
 return {verts:allV,opacity:allO,faces:Uint32Array.from([...kept,...fFaces]),heightAt:localHeight,regionalFaces:fFaces.length/3,regionalOwns,normalSeam};
}
