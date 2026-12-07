import {SOUTH_RELIEF} from './south-foothill-data.js';
import {distanceToRoute} from './county-world-model.js';
const ease=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k);};
export function southFoothillSurface(project,landAt,protectedRoutes,fineOwner=()=>0){
 const {west,north,east,south,cols,rows,elevation}=SOUTH_RELIEF;
 const [x0,z0]=project(west,north),[x1,z1]=project(east,south),sx=(x1-x0)/(cols-1),sz=(z1-z0)/(rows-1);
 const h=new Float32Array(rows*cols), vertices=new Float32Array(rows*cols*3),faces=[];
 const main=(x,z)=>landAt(x,z)==='main';
 const testDry=(x,z,d)=>main(x,z)&&main(x+d,z)&&main(x-d,z)&&main(x,z+d)&&main(x,z-d);
 let max=0;
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const k=i*cols+j,x=x0+sx*j,z=z0+sz*i;
  const margin=Math.min(i,j,rows-1-i,cols-1-j);
  let y=0;
  if(testDry(x,z,.44)){
   const dist=Math.min(20,...protectedRoutes.map(r=>distanceToRoute([x,z],r.points)-r.halfWidth-r.buffer));
   const coast=testDry(x,z,1.1)?1:.45;
   y=Math.max(0,elevation[k]-34)/385*ease(margin/6)*ease((dist-Math.hypot(sx,sz))/2.1)*coast*(1-fineOwner(x,z));
  }
  h[k]=y;max=Math.max(y,max);vertices.set([x,y,z],k*3);
 }
 for(let i=0;i<rows-1;i++)for(let j=0;j<cols-1;j++){
  const a=i*cols+j,b=a+1,c=a+cols,d=c+1;
  if(h[a]+h[b]+h[c]>.01)faces.push(a,c,b);
  if(h[b]+h[c]+h[d]>.01)faces.push(b,c,d);
 }
 function heightAt(x,z){
  if(x<x0||x>=x1||z<z0||z>=z1||!main(x,z))return 0;
  if(protectedRoutes.some(r=>distanceToRoute([x,z],r.points)<r.halfWidth+.18))return 0;
  const tx=(x-x0)/sx,tz=(z-z0)/sz,i=Math.floor(tx),j=Math.floor(tz),f=tx-i,g=tz-j;
  const a=j*cols+i,b=a+1,c=a+cols,d=c+1;
  return f+g<1?h[a]*(1-f-g)+h[b]*f+h[c]*g:h[d]*(f+g-1)+h[c]*(1-f)+h[b]*(1-g);
 }
 return {vertices,faces:Uint32Array.from(faces),heightAt,max};
}
