import {project,unproject,elevation,resample} from './geo.js';
import {compactMesh} from './geometry.js';
export const DSM=Object.freeze({width:660,height:1200,west:120.33,north:22.93,step:.001,sha256:'78516052b47f6074c5c58f40b2791535403392a62d882cfa3fdf8ce728b59536',valid:791340,minM:-1,maxM:3051});
export function decodeDSM(buffer,s=DSM){
 if(buffer.byteLength!==s.width*s.height*2)throw Error('DSM byte length mismatch');
 const d=new DataView(buffer),m=new Float32Array(s.width*s.height);let valid=0,min=Infinity,max=-Infinity;
 for(let i=0;i<m.length;i++){const n=d.getUint16(i*2,true);m[i]=n?n-32768:NaN;if(n){valid++;min=Math.min(min,m[i]);max=Math.max(max,m[i]);}}
 if(valid!==s.valid||min!==s.minM||max!==s.maxM)throw Error('DSM histogram mismatch');
 return m;
}
export async function loadDSM(){
 const r=await fetch(new URL('../terrain-source-output/county-dsm-1milli-degree-u16.bin',import.meta.url));
 if(!r.ok)throw Error('Pinned DSM asset unavailable: '+r.status);
 const b=await r.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==DSM.sha256)throw Error('Pinned DSM checksum mismatch');
 return decodeDSM(b);
}
// Pixel centres, not corners. Fixed diagonal shared by sampling and rendering.
export function buildTerrain(m,land,cover,s=DSM,context=()=>false){
 const {width:w,height:h,west,north,step}=s;
 if(m.length!==w*h)throw Error('grid shape mismatch');
 const p=new Float32Array(w*h*3),classes=new Uint8Array(w*h),valid=new Uint8Array(w*h),idx=[],contextIdx=[],included=new Uint8Array((w-1)*(h-1)*2);
 const xz=(i,j)=>project(west+(i+.5)*step,north-(j+.5)*step);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i,[x,z]=xz(i,j),y=elevation(m[k]);valid[k]=Number.isFinite(y)?1:0;p.set([x,valid[k]?y:0,z],k*3);classes[k]=cover(west+(i+.5)*step,north-(j+.5)*step);}
 let missing=0,outside=0;
 const countyMin=[Infinity,Infinity,Infinity],countyMax=[-Infinity,-Infinity,-Infinity];
 function add(a,b,c,k){
  if(!valid[a]||!valid[b]||!valid[c]){missing++;return;}
  const x=(p[a*3]+p[b*3]+p[c*3])/3,z=(p[a*3+2]+p[b*3+2]+p[c*3+2])/3,ll=unproject(x,z);
  if(land(...ll)){
   idx.push(a,b,c);included[k]=1;
   for(const q of [a,b,c])for(let axis=0;axis<3;axis++){const v=p[q*3+axis];countyMin[axis]=Math.min(countyMin[axis],v);countyMax[axis]=Math.max(countyMax[axis],v);}
  }else if(context(...ll)){contextIdx.push(a,b,c);included[k]=2;}else outside++;
 }
 for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1,k=(j*(w-1)+i)*2;add(a,c,b,k);add(b,c,d,k+1);}
 const ground=(x,z)=>{
  const [lon,lat]=unproject(x,z),u=(lon-west)/step-.5,v=(north-lat)/step-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;
  if(i<0||j<0||i>=w-1||j>=h-1)return NaN;
  const a=j*w+i,b=a+1,c=a+w,d=c+1,k=(j*(w-1)+i)*2,y=q=>p[q*3+1];
  return f+g<=1?(included[k]===1?y(a)*(1-f-g)+y(b)*f+y(c)*g:NaN):(included[k+1]===1?y(b)*(1-g)+y(c)*(1-f)+y(d)*(f+g-1):NaN);
 };
 const countyIndexCount=idx.length,contextIndexCount=contextIdx.length,combined=new Uint32Array(countyIndexCount+contextIndexCount);
 combined.set(idx);combined.set(contextIdx,countyIndexCount);
 const compact=compactMesh(p,classes,combined);
 return {...compact,renderBounds:compact.bounds,bounds:countyIndexCount?{min:countyMin,max:countyMax}:null,countyIndexCount,contextIndexCount,ground,receipt:{triangles:countyIndexCount/3,contextTriangles:contextIndexCount/3,vertices:compact.classes.length,missing,outside,grid:[w,h],pixelCentre:true,mask:'county administrative reference plus independent 2021 mainland context at triangle centroids; not surveyed coastline',context:'visual only; no county interaction extension',source:'pinned Copernicus DSM EGM2008 metres',vertical:'piecewise illustrative scale',sha256:s.sha256}};
}
// Overlay only; no assertion of pavement, rail grade, bridge or tunnel elevation.
export function traceOverlay(parts,ground,step=.8,lift=.10){
 const vertices=[];let total=0,shown=0,missing=0;
 for(const line of parts){const q=resample(line,step);for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);total+=d;const ya=ground(...a),yb=ground(...b),mid=ground((a[0]+b[0])/2,(a[1]+b[1])/2);if(![ya,yb,mid].every(Number.isFinite)){missing+=d;continue;}vertices.push(a[0],ya+lift,a[1],b[0],yb+lift,b[1]);shown+=d;}}
 return {positions:Float32Array.from(vertices),receipt:{parts:parts.length,segments:vertices.length/6,total,shown,missing,mode:'horizontal-reference-overlay-not-engineering-elevation'}};
}
