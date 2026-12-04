// A route candidate on the stylized north shore, not a depiction of official roads.
import {ANCHORS,terrain,waterDistance} from './lagoon-terrain.js';
const MARKS=[[-125,103],[-55,179],[151,289],[395,497],[730,631],[1100,745],[1540,760],[1860,733],[2170,676],ANCHORS.visitorCenter];
const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
export function sampleTrail(subdivisions=28){
 const out=[];
 for(let i=0;i<MARKS.length-1;i++){
  const [a,b,c,d]=[MARKS[Math.max(0,i-1)],MARKS[i],MARKS[i+1],MARKS[Math.min(MARKS.length-1,i+2)]];
  for(let j=0;j<subdivisions;j++){
   const t=j/subdivisions,e=cat(a[0],b[0],c[0],d[0],t),n=cat(a[1],b[1],c[1],d[1],t);
   out.push({e,n,y:terrain(e,n),clearance:waterDistance(e,n)});
  }
 }
 const [e,n]=MARKS.at(-1);out.push({e,n,y:terrain(e,n),clearance:waterDistance(e,n)});
 return out;
}
export function trailMovement(path=sampleTrail(),{useProfile=false,pickRadius=18}={}){
 const speed={walk:1.4,bike:4.4};
 const ds=[0];for(let i=1;i<path.length;i++)ds.push(ds[i-1]+Math.hypot(path[i].e-path[i-1].e,path[i].n-path[i-1].n));
 const length=ds.at(-1);
 function point(d){
  d=Math.max(0,Math.min(length,d));
  let hi=ds.findIndex(x=>x>d);if(hi<1)hi=path.length-1;
  const a=path[hi-1],b=path[hi],t=(d-ds[hi-1])/(ds[hi]-ds[hi-1]);
  const e=a.e+t*(b.e-a.e),n=a.n+t*(b.n-a.n);return {e,n,y:useProfile?a.y+t*(b.y-a.y):terrain(e,n)};
 }
 function pick(e,n){
  let best={error:Infinity,s:0};
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],x=b.e-a.e,y=b.n-a.n;
   const t=Math.max(0,Math.min(1,((e-a.e)*x+(n-a.n)*y)/(x*x+y*y)));
   const error=Math.hypot(e-(a.e+x*t),n-(a.n+y*t));
   if(error<best.error)best={error,s:ds[i-1]+t*(ds[i]-ds[i-1])};
  }
  return best.error<=pickRadius?best.s:null;
 }
 function step(d,goal,seconds,mode){
  const max=(speed[mode]||0)*Math.max(0,Math.min(1,seconds));
  goal=Math.max(0,Math.min(length,goal));
  return Math.max(0,Math.min(length,d+Math.sign(goal-d)*Math.min(max,Math.abs(goal-d))));
 }
 return {length,point,pick,step};
}
