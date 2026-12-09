// Continuously interpolate the mapped lower and upstream channel; these measurements are
// game-scale references, not surveyed rights of way or an exact flood model.
import {LINBIAN_MAIN_REACH as GEO,LAISHE_REACH} from './linbian-river-trace.js?v=20261205-linbian-gravel-ravine';
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
function cat(a,b,c,d,t){
 return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
}
export function makeLinbianRiver(project,step=.22,source=GEO,{inland=false,anchor=null}={}){
 const marks=source.map(([lon,lat,metres])=>[...project(lon,lat),metres*.00331]);
 const [a,b]=marks;const norm=Math.hypot(a[0]-b[0],a[1]-b[1])||1;
 if(anchor)marks[0]=[anchor.x,anchor.z,a[2]];
 if(!inland)marks.unshift([a[0]+1.38*(a[0]-b[0])/norm,a[1]+1.38*(a[1]-b[1])/norm,a[2]*1.16]);
 const route=[];
 let d=0;
 function add(x,z,w){
  if(route.length){const p=route.at(-1);d+=Math.hypot(x-p.x,z-p.z);}
  route.push({x,z,w,d});
 }
 for(let i=0;i<marks.length-1;i++){
  const a=marks[Math.max(0,i-1)],b=marks[i],c=marks[i+1],du=marks[Math.min(marks.length-1,i+2)];
  const n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let k=0;k<n;k++){
   const t=k/n;add(cat(a[0],b[0],c[0],du[0],t),cat(a[1],b[1],c[1],du[1],t),mix(b[2],c[2],t));
  }
 }
 add(...marks.at(-1));
 for(const [i,o] of route.entries()){
  const a=route[Math.max(0,i-1)],b=route[Math.min(route.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,m=Math.hypot(dx,dz)||1;
  o.nx=-dz/m;o.nz=dx/m;
  const endFade=smooth(Math.min(1,Math.max(0,(d-o.d)/4)));
  o.tail=.1+.9*endFade;
 }
 // Bin segment references on both sides of each mapped reach, allowing use in
 // terrain alignment and land collision without scanning the entire river.
 const grids=new Map(),binSize=2;
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],pad=Math.max(a.w,b.w)+.8;
  for(let x=Math.floor((Math.min(a.x,b.x)-pad)/binSize);x<=Math.floor((Math.max(a.x,b.x)+pad)/binSize);x++)
   for(let z=Math.floor((Math.min(a.z,b.z)-pad)/binSize);z<=Math.floor((Math.max(a.z,b.z)+pad)/binSize);z++){
    const k=x+','+z;if(!grids.has(k))grids.set(k,[]);grids.get(k).push([a,b]);
   }
 }
 const sample=(x,z,pad=0)=>{
  let best=null;
  for(const [a,b] of grids.get(Math.floor(x/binSize)+','+Math.floor(z/binSize))??[]){
   const u=b.x-a.x,v=b.z-a.z,m=u*u+v*v,p=m>0?Math.min(1,Math.max(0,((x-a.x)*u+(z-a.z)*v)/m)):0;
   const delta=Math.hypot(x-a.x-p*u,z-a.z-p*v),w=mix(a.w,b.w,p)*mix(a.tail,b.tail,p);
   if(delta<=w+pad&&(!best||delta<best.delta))best={delta,w,d:mix(a.d,b.d,p)};
  }
  return best;
 };
 return {route,length:d,source:marks, sample};
}

export function makeLaisheRiver(project,main){
 const p=project(...LAISHE_REACH[0].slice(0,2));
 const anchor=main.route.reduce((a,b)=>Math.hypot(a.x-p[0],a.z-p[1])<=Math.hypot(b.x-p[0],b.z-p[1])?a:b);
 return makeLinbianRiver(project,.16,LAISHE_REACH,{inland:true,anchor});
}
