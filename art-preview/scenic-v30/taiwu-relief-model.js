import {TAIWU_RELIEF} from './taiwu-relief-data.js';
import {distanceToRoute} from './county-world-model.js';
const fade=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function makeTaiwuSurface(project,landAt,corridors){
 const {cols,rows,wgs84_bbox:b,elevation_m:m}=TAIWU_RELIEF;
 const [west,south,east,north]=b;
 const rays=[[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]];
 const [left,top]=project(west,north),[right,bottom]=project(east,south);
 const dx=(right-left)/(cols-1),dz=(bottom-top)/(rows-1);
 const height=new Float32Array(cols*rows),positions=new Float32Array(height.length*3),faces=[];
 let maximal=0,peak=[left,top];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const i=row*cols+col,x=left+col*dx,z=top+row*dz;
  const onLand=[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]].every(([a,b])=>landAt(x+a,z+b)==='main');
  const corridor=Math.min(...corridors.map(c=>distanceToRoute([x,z],c.points)-c.halfWidth-c.buffer),20);
  const edge=Math.min(row,rows-1-row,col,cols-1-col);
  // Fade the playable patch to grade before the drawn administrative border.
  // Never let a smoothing pass raise holes, corridors, or offshore samples.
  let setback=0;
  if(onLand)for(const r of [.75,1.2,1.8,2.5]){
   if(!rays.every(([a,b])=>landAt(x+a*r,z+b*r)==='main'))break;
   setback=r;
  }
  const v=onLand? Math.max(0,(m[i]-580)/500)*fade(edge/5)*fade((corridor-1.8)/4.2)*fade((setback-.45)/2.05):0;
  height[i]=v;positions[i*3]=x;positions[i*3+1]=v;positions[i*3+2]=z;
  if(v>maximal){maximal=v;peak=[x,z];}
 }
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
  const a=j*cols+i,b=a+1,c=a+cols,d=c+1;
  if(height[a]+height[b]+height[c]>.015)faces.push(a,c,b);
  if(height[b]+height[c]+height[d]>.015)faces.push(b,c,d);
 }
 const get=(x,z)=>{
  if(x<left||x>=right||z<top||z>=bottom||landAt(x,z)!=='main')return 0;
  const u=(x-left)/dx,v=(z-top)/dz,i=Math.floor(u),j=Math.floor(v),a=j*cols+i,b=a+1,c=a+cols,d=c+1;
  const f=u-i,g=v-j;
  return f+g<=1?height[a]*(1-f-g)+height[b]*f+height[c]*g:height[d]*(f+g-1)+height[c]*(1-f)+height[b]*(1-g);
 };
 return {positions,faces:Uint32Array.from(faces),heightAt:get,maximal,peak};
}
