import {DEM_GRID} from './mainland-ridge-data.js?v=20261205-county-relief-fit';
import {fangshanElevation} from './fangshan-elevation-field.js';
import {linbianElevation} from './linbian-elevation-field.js?v=20261205-linbian-valleys';
import {dawuHighlandElevation} from './dawu-highland-elevation-field.js?v=20261205-dawu-ridge-trial';
const sm=(lo,hi,n)=>{const f=Math.max(0,Math.min(1,(n-lo)/(hi-lo)));return f*f*(3-2*f);};
export function pilotSurface(project,landAt,corridors,rivers=()=>false,context=()=>false,{hengchunField=null}={}){
 const terrainLand=(x,z)=>landAt(x,z)==='main'||context(x,z)>0;
 const {size:[w,h],transform:[x0,dx,,y0,,dy],b}=DEM_GRID;
 const raw=atob(b);
 const rawHeight=i=>raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8;
 function sourceHeight(col,row){const u=Math.max(0,Math.min(w-1,col)),v=Math.max(0,Math.min(h-1,row)),i=Math.min(w-2,Math.floor(u)),j=Math.min(h-2,Math.floor(v)),f=u-i,g=v-j,k=j*w+i;return (rawHeight(k)*(1-f)+rawHeight(k+1)*f)*(1-g)+(rawHeight(k+w)*(1-f)+rawHeight(k+w+1)*f)*g;}
 const [coastX,coastNorth]=project(120.62,22.335),[coastEast,coastSouth]=project(120.72,22.245);
 const coastalBlend=(x,z)=>sm(coastX-1,coastX+1,x)*(1-sm(coastEast-1,coastEast+1,x))*sm(coastNorth-2,coastNorth+2,z)*(1-sm(coastSouth-2,coastSouth+2,z));
 const roadGrade=(x,z,near)=>{const f=coastalBlend(x,z);return sm(1.75-1.05*f,4.5-2.2*f,near);};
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
  verts[3*i+1]=Math.max(0,m)*.00331*sm(24,145,m)*sm(.52,3.17,shore)*roadGrade(x,z,gap(x,z))*boundary;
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
 const coarseMeshHeight=(x,z)=>{
  // Use the visible context surface as well as playable land at render seams.
  // The narrower walking mask must not lower nearby visual mountains to zero.
  if(!terrainLand(x,z)||rivers(x,z))return 0;
  const u=(x-originX)/cellX,v=(z-originZ)/cellZ;
  const col=Math.floor(u),row=Math.floor(v);
  if(col<0||row<0||col>=w-1||row>=h-1)return 0;
  const f=u-col,g=v-row,H=i=>verts[i*3+1],code=cells[row*(w-1)+col];
  const a=row*w+col,b=a+1,c=a+w,d=c+1;
  return f+g<=1?(code&1?H(a)*(1-f-g)+H(b)*f+H(c)*g:0):(code&2?H(d)*(f+g-1)+H(b)*(1-g)+H(c)*(1-f):0);
 };
 // Replace only complete coarse cells. Both detailed meshes share the
 // county height scale and exact height/normal interpolation at the seams.
 const specs=[
  {name:'fangshan',box:[120.620,22.335,120.719,22.247],field:fangshanElevation,sub:4},
  {name:'linbian',box:[120.633,22.618,120.747,22.504],field:linbianElevation,sub:4},
  {name:'dawu',box:[120.692,22.793,120.816,22.618],field:dawuHighlandElevation,sub:3}
 ];
 if(hengchunField)specs.push({name:'hengchun',box:[120.742,22.038,120.858,21.942],field:hengchunField,sub:3});
 function localSurfaceEdge(x,z){
  // Match the source surface at real edges, not at the playable county line.
  let edge=0;
  for(const radius of [.7,1.45,2.25,3.2]){
   if(![[radius,0],[-radius,0],[0,radius],[0,-radius]].every(([dx,dz])=>terrainLand(x+dx,z+dz)&&!rivers(x+dx,z+dz)))break;
   edge=radius;
  }
  return sm(.52,3.17,edge);
 }
 const meshes=[];let offset=w*h;
 const boundaryAt=(x,z,col,row)=>landAt(x,z)==='main'?1:Math.min(sm(0,21,Math.min(col,w-1-col,row,h-1-row)),Math.max(0,Math.min(1,+context(x,z)||0)));
 function coarseOpacity(x,z){
  const u=(x-originX)/cellX,v=(z-originZ)/cellZ,c=Math.floor(u),r=Math.floor(v);
  if(c<0||r<0||c>=w-1||r>=h-1)return 0;
  const f=u-c,g=v-r,a=r*w+c,b=a+1,d=a+w,e=d+1;
  return f+g<=1?opacity[a]*(1-f-g)+opacity[b]*f+opacity[d]*g:opacity[e]*(f+g-1)+opacity[b]*(1-g)+opacity[d]*(1-f);
 }
 const edge=(i,j,rows,cols)=>Math.min(i,j,rows-1-i,cols-1-j);
 const normalSeam=[];
 for(const {name,box,field,sub} of specs){
  const [westX,northZ]=project(box[0],box[1]),[eastX,southZ]=project(box[2],box[3]);
  const lowC=Math.ceil((westX-originX)/cellX),highC=Math.floor((eastX-originX)/cellX);
  const lowR=Math.ceil((northZ-originZ)/cellZ),highR=Math.floor((southZ-originZ)/cellZ);
  const fw=(highC-lowC)*sub+1,fh=(highR-lowR)*sub+1;
  if(fw<5||fh<5||lowC<0||lowR<0||highC>=w||highR>=h)continue;
  const fv=new Float32Array(fh*fw*3),fo=new Float32Array(fh*fw),valid=new Uint8Array(fh*fw),fc=new Uint8Array((fw-1)*(fh-1)),fFaces=[];
  const fineX=originX+lowC*cellX,fineZ=originZ+lowR*cellZ,fx=cellX/sub,fz=cellZ/sub;
  // Sample the retained coarse triangle on the outside of the refined patch,
  // rather than whichever cell floor(x) selects at a grid-line tie.
  function sharedEdge(i,j){
   const c=Math.min(highC-1,lowC+Math.floor(j/sub)),r=Math.min(highR-1,lowR+Math.floor(i/sub));
   const u=lowC+j/sub-c,v=lowR+i/sub-r;
   const has=(rr,cc,bit)=>rr>=0&&rr<h-1&&cc>=0&&cc<w-1&&(cells[rr*(w-1)+cc]&bit);
   if(i===0&&has(lowR-1,c,2))return [lowR*w+c,lowR*w+c+1,u];
   if(i===fh-1&&has(highR,c,1))return [highR*w+c,highR*w+c+1,u];
   if(j===0&&has(r,lowC-1,2))return [r*w+lowC,(r+1)*w+lowC,v];
   if(j===fw-1&&has(r,highC,1))return [r*w+highC,(r+1)*w+highC,v];
   return null;
  }
  const seamValue=(s,read)=>read(s[0])*(1-s[2])+read(s[1])*s[2];
  for(let i=0;i<fh;i++)for(let j=0;j<fw;j++){
   const x=fineX+j*fx,z=fineZ+i*fz,k=i*fw+j,seam=sharedEdge(i,j);
   const coarseY=seam?seamValue(seam,a=>verts[a*3+1]):coarseMeshHeight(x,z);
   const lon=x0+dx*(lowC+j/sub+.5),lat=y0+dy*(lowR+i/sub+.5);
   const ok=terrainLand(x,z)&&!rivers(x,z),near=gap(x,z);
   let y=edge(i,j,fh,fw)>0&&ok?coarseY:0;
   if(ok&&near>=.65){
    valid[k]=1;
    const e=sm(0,10,edge(i,j,fh,fw)),m=field(lon,lat,sourceHeight(lowC+j/sub,lowR+i/sub));
    const geographicEdge=(name==='dawu'||name==='fangshan'||name==='hengchun')?localSurfaceEdge(x,z):1;
    const boundary=boundaryAt(x,z,lowC+j/sub,lowR+i/sub);
    const genuine=m*.00331*sm(24,145,m)*roadGrade(x,z,near)*geographicEdge*boundary;
    y=coarseY+(genuine-coarseY)*e;
    const previous=seam?seamValue(seam,a=>opacity[a]):coarseOpacity(x,z);fo[k]=previous+(boundary-previous)*e;
   }
   fv.set([x,y,z],k*3);
  }
  function ftri(a,b,c,k,bit){
   if(!valid[a]||!valid[b]||!valid[c]||fv[3*a+1]+fv[3*b+1]+fv[3*c+1]<.025)return;
   const x=(fv[3*a]+fv[3*b]+fv[3*c])/3,z=(fv[3*a+2]+fv[3*b+2]+fv[3*c+2])/3;
   if(terrainLand(x,z)&&!rivers(x,z)&&gap(x,z)>=.65){fFaces.push(a+offset,b+offset,c+offset);fc[k]|=bit;}
  }
  for(let i=0;i<fh-1;i++)for(let j=0;j<fw-1;j++){
   const a=i*fw+j,b=a+1,c=a+fw,d=c+1,k=i*(fw-1)+j;
   ftri(a,c,b,k,1);ftri(b,c,d,k,2);
  }
  const contains=(x,z)=>x>=fineX&&z>=fineZ&&x<fineX+(fw-1)*fx&&z<fineZ+(fh-1)*fz;
  function surface(x,z){
   const s=(x-fineX)/fx,t=(z-fineZ)/fz,j=Math.floor(s),i=Math.floor(t),f=s-j,g=t-i,mask=fc[i*(fw-1)+j];
   const a=i*fw+j,b=a+1,c=a+fw,d=c+1,H=k=>fv[3*k+1];
   return f+g<=1?(mask&1?H(a)*(1-f-g)+H(b)*f+H(c)*g:0):(mask&2?H(d)*(f+g-1)+H(b)*(1-g)+H(c)*(1-f):0);
  }
  const owns=(x,z)=>sm(1,11,edge((z-fineZ)/fz,(x-fineX)/fx,fh,fw));
  const onFine=(i,j)=>offset+i*fw+j,onCoarse=(i,j)=>(lowR+i)*w+lowC+j;
  for(const i of [0,fh-1])for(let j=0;j<fw;j++){
   const f=j/sub,b=Math.floor(f),row=i/sub;
   normalSeam.push([onFine(i,j),onCoarse(row,b),onCoarse(row,Math.min(b+1,fw/sub|0)),f-b]);
  }
  for(const j of [0,fw-1])for(let i=1;i<fh-1;i++){
   const f=i/sub,b=Math.floor(f),col=j/sub;
   normalSeam.push([onFine(i,j),onCoarse(b,col),onCoarse(Math.min(b+1,fh/sub|0),col),f-b]);
  }
  meshes.push({name,lowR,highR,lowC,highC,fv,fo,fFaces,offset,contains,surface,owns});
  offset+=fw*fh;
 }
 const kept=[];
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2],r=Math.min(Math.floor(a/w),Math.floor(b/w),Math.floor(c/w)),q=Math.min(a%w,b%w,c%w);
  if(!meshes.some(m=>r>=m.lowR&&r<m.highR&&q>=m.lowC&&q<m.highC))kept.push(a,b,c);
 }
 const allV=new Float32Array(offset*3),allO=new Float32Array(offset);
 allV.set(verts);allO.set(opacity);
 for(const m of meshes){allV.set(m.fv,m.offset*3);allO.set(m.fo,m.offset);kept.push(...m.fFaces);}
 const playable=(x,z)=>landAt(x,z)==='main'&&!rivers(x,z);
 const localHeight=(x,z)=>{
  if(!playable(x,z))return 0;
  const m=meshes.find(a=>a.contains(x,z));
  return m?m.surface(x,z):coarseMeshHeight(x,z);
 };
 const regionalOwns=(x,z)=>playable(x,z)?Math.max(0,...meshes.map(m=>m.owns(x,z))):0;
 const count=name=>(meshes.find(m=>m.name===name)?.fFaces.length??0)/3;
 return {verts:allV,opacity:allO,faces:Uint32Array.from(kept),heightAt:localHeight,regionalFaces:count('fangshan'),linbianFaces:count('linbian'),dawuFaces:count('dawu'),hengchunFaces:count('hengchun'),regionalOwns,normalSeam};
}
