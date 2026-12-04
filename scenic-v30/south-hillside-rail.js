import {measureRoute} from './county-world-model.js';
import {SOUTH_RELIEF} from './south-foothill-data.js';
const smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
const fade=(z,a,b)=>smooth((z-a)/b);
const mix=(a,b,t)=>a+(b-a)*t;
// Increase separation only in the game composition. The geographic reference,
// named road/rail bridge sections, stations and tunnel are not edited.
export function insideSurveyShore([x,z],polygon){
 let inside=false;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const [a,b]=polygon[i],[c,d]=polygon[j];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
export function hillsideRail(geo,source,landAt,{shift=1.23}={}){
 const z=lat=>geo(120.636,lat)[1], north=z(22.3305),south=z(22.2695);
 const weight=v=>fade(v,north,3.75)*fade(south-v,0,4.4);
 const p0=geo(SOUTH_RELIEF.west,SOUTH_RELIEF.north),p1=geo(SOUTH_RELIEF.east,SOUTH_RELIEF.south);
 function dem(x,z){
  const {cols,rows,elevation:d}=SOUTH_RELIEF;
  const tx=Math.max(0,Math.min(cols-1.001,(x-p0[0])/(p1[0]-p0[0])*(cols-1))),tz=Math.max(0,Math.min(rows-1.001,(z-p0[1])/(p1[1]-p0[1])*(rows-1)));
  const i=Math.floor(tx),j=Math.floor(tz),k=j*cols+i,v=tx-i,w=tz-j;
  return mix(mix(d[k],d[k+1],v),mix(d[k+cols],d[k+cols+1],v),w);
 }
 const samples=[];
 const active=(x,z)=>z>north&&z<south&&x<geo(120.662,22.27)[0];
 const start=source.findIndex(p=>active(...p));
 const end=start<0?-1:source.findIndex((p,i)=>i>start&&p[1]>=south);

 const onLand=(x,z)=>[-.47,0,.47].every(n=>landAt(x+n,z)==='main');
 for(let i=0;i<source.length;i++){
  const p=source[i],a=source[i-1];
  const steps=!a||(start<0||i<start||i>end)?1:Math.max(1,Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/.24));
  for(let s=1;s<=steps;s++){
   const f=s/steps,q=!a||s===steps?p:[mix(a[0],p[0],f),mix(a[1],p[1],f)];
   const [x,v]=q,w=i>=start&&i<=end&&active(x,v)?weight(v):0;
   const stationBlend=.76+.24*smooth(Math.abs(v-z(22.306265))/4.1);
   const d=shift*w*stationBlend;
   samples.push({q,d,bad:d>.00001&&!onLand(x+d,v)});
  }
 }
 // Taper any needed coastline fallback over distance instead of bouncing
 // between x offsets at individual mesh samples.
 const holes=samples.filter(p=>p.bad).map(p=>p.q[1]);
 const shifted=samples.map(({q,d})=>{
  if(d<1e-8)return q;
  const v=q[1],cap=holes.reduce((m,z)=>Math.min(m,smooth(Math.abs(v-z)/3.1)),1);
  const x=q[0]+d*cap;return cap<1e-8||!onLand(x,v)?q:[x,v];
 });
 const route=measureRoute(shifted);
 const lo=shifted.findIndex(p=>p[1]>=north-1);
 const hi=lo<0?-1:shifted.findIndex((p,i)=>i>lo&&p[1]>=south+1);
 const corridor=lo>=0&&hi>lo?shifted.slice(lo,hi+1):[];

 function pointAt(v){
  const k=corridor.findIndex(p=>p[1]>=v);if(k<1)return null;
  const a=corridor[k-1],b=corridor[k],f=(v-a[1])/(b[1]-a[1]||1);
  return [mix(a[0],b[0],f),v];
 }
 function grade(x,v){
  const w=weight(v),c=pointAt(v);if(w<.00001||!c||Math.abs(x-c[0])>.36)return 0;
  const ea=(dem(x+1.00,v-1.28)+2*dem(x+1.00,v)+dem(x+1.00,v+1.28))*.25;
  return w*(.316+.176*smooth(ea/150));
 }
 function terrainUnder(x,v,roadGap){
  const center=pointAt(v);if(!center||landAt(x,v)!=='main')return 0;
  const railGrade=grade(...center);
  if(railGrade<.0001)return 0;
  const d=x-center[0];
  if(d<=0)return railGrade*(1-smooth((-d-.48)/1.2))*smooth(((roadGap?.(x,v)??2)-.38)/.27);
  // Green slope rises behind the railway, then meets the independently
  // sampled county terrain. Beveling follows DEM rather than a constant wall.
  const behind=dem(center[0]+3.10,v);
  const shoulder=weight(v)*(.45+1.14*smooth(behind/240));
  return (railGrade+shoulder*smooth((d-.80)/2.22))*(1-smooth((d-3.12)/4.20));
 }
 return {points:shifted,route,grade,terrainUnder,north,south,weight,pointAt};
}
