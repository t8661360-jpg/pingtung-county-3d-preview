import {outsideTurnSign} from './road-turn-v573.js?v=v573';
// NLSC ROAD 1150409, artifact 15958881995. EPSG:3826 graph path
// 13,523.31 m, no artificial edge, 10m simplification, max 5m-sample source gap 9.78m.
// The last source endpoint is in the county 200m extraction buffer, not a claim
// of an exact legal county-line endpoint. Grade, bridges and tunnels unresolved.
export const TAI9_EAST=Object.freeze({points:[[120.7374828,22.2111388],[120.7381863,22.2105839],[120.7378382,22.209852],[120.7379385,22.2092934],[120.7389549,22.2084715],[120.74046,22.2076724],[120.7406724,22.2070545],[120.74054,22.2060645],[120.7414551,22.2043725],[120.7423846,22.2035136],[120.7436103,22.2033311],[120.7443099,22.2035508],[120.7453412,22.2043247],[120.7470034,22.2048545],[120.7499535,22.2073952],[120.7527268,22.2088411],[120.7547017,22.2092416],[120.7574046,22.2089648],[120.7583689,22.2095783],[120.759435,22.2099462],[120.7603994,22.2107958],[120.7609621,22.2109145],[120.7627761,22.2105023],[120.7647281,22.2124983],[120.7662294,22.2130146],[120.7672327,22.2136834],[120.76845,22.2139191],[120.7694083,22.2151514],[120.7711101,22.2150759],[120.772646,22.2156253],[120.7737395,22.2163003],[120.7739863,22.2162451],[120.7744862,22.2156638],[120.7752699,22.2152235],[120.7768874,22.2150824],[120.7795162,22.2142742],[120.780818,22.2134131],[120.7821922,22.2134404],[120.7832486,22.2142219],[120.785808,22.2147076],[120.787269,22.2143318],[120.7896065,22.2141621],[120.7910214,22.2147418],[120.792004,22.2148063],[120.7925132,22.2151813],[120.7927416,22.215567],[120.7937553,22.2189636],[120.7952252,22.2214782],[120.7963504,22.2228204],[120.7961843,22.2248141],[120.7970255,22.2261158],[120.7967988,22.2271581],[120.7970249,22.2293541],[120.7976385,22.2297726],[120.7987971,22.2295312],[120.7995199,22.2295893],[120.7997636,22.2299075],[120.7995718,22.230764],[120.7996853,22.2310423],[120.8013619,22.2317147],[120.801338,22.2327689],[120.8017291,22.2333161],[120.8019144,22.2340898],[120.80282,22.2350547],[120.803815,22.2385637],[120.8043485,22.2397997],[120.8051113,22.2408748],[120.8065629,22.2420011],[120.8102327,22.2437526],[120.8126087,22.2445785],[120.8190392,22.2464561],[120.8228517,22.2482194],[120.8262775,22.2505722],[120.8278123,22.2519479],[120.8301944,22.2546814]],lengthM:13523.31,joinGapM:.0277,maxSampleDeviationM:9.78,status:'horizontal-source'});
export function planSourceRoad(points,{heightAt,clear,clearPolygon=()=>true,maxGrade=.20,maxCrossSlope=.35,halfWidth=.11,step=.16,widthAt=null,refineClearance=0}){
 const segments=[],unresolved=[],baseReasons={},reasons={};
 let baseShown=0,basePending=0,sourceLength=0,shownLength=0,pendingLength=0,recoveredLength=0;
 const depthLimit=Math.max(0,Math.min(3,Math.floor(refineClearance)||0));
 const addReason=(r,k)=>r[k]=(r[k]??0)+1;
 function inspect(p,q,nx,nz,baseLength){
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]),m=p.map((x,k)=>(x+q[k])*.5);
  const startWidth=widthAt?.(p)??halfWidth,endWidth=widthAt?.(q)??halfWidth;
  const widths=[startWidth,endWidth,(startWidth+endWidth)/2];
  const samples=[p,q,m].flatMap((v,i)=>{
   const w=widths[i];return [v,[v[0]+nx*w,v[1]+nz*w],[v[0]-nx*w,v[1]-nz*w]];
  });
  const h=samples.map(v=>heightAt(...v));
  // The grade tolerance scales down with a refined child's length, never increases.
  const longitudinalLimit=maxGrade*len*.5+.035*Math.min(1,len/baseLength);
  const gradeOk=h.every(Number.isFinite)&&[0,1,2].every(k=>Math.max(Math.abs(h[k]-h[6+k]),Math.abs(h[3+k]-h[6+k]))<longitudinalLimit);
  const crossOk=[0,3,6].every(k=>Math.abs(h[k+1]-h[k+2])<=maxCrossSlope*2*widths[k/3]+.035);
  const polygon=[samples[1],samples[4],samples[5],samples[2]];
  return {len,m,reason:!gradeOk?'grade':!crossOk?'cross-slope':(!samples.every(v=>clear(...v,.025))||!clearPolygon(polygon))?'water-or-clearance':null};
 }
 function emit(p,q,nx,nz,baseLength,depth,baseRejected,checked){
  const r=checked??inspect(p,q,nx,nz,baseLength);
  if(r.reason==='water-or-clearance'&&depth<depthLimit&&r.len>.035){
   emit(p,r.m,nx,nz,baseLength,depth+1,true);emit(r.m,q,nx,nz,baseLength,depth+1,true);return;
  }
  if(r.reason){unresolved.push({p,q,reason:r.reason});pendingLength+=r.len;addReason(reasons,r.reason);return;}
  segments.push({p,q,nx,nz,halfWidth,...(widthAt?{startWidth:widthAt(p),endWidth:widthAt(q)}:{})});shownLength+=r.len;if(baseRejected)recoveredLength+=r.len;
 }
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<1e-9)continue;
  const n=Math.ceil(length/step),nx=-dz/length,nz=dx/length,baseLength=length/n;
  for(let j=0;j<n;j++){
   const p=[a[0]+dx*j/n,a[1]+dz*j/n],q=[a[0]+dx*(j+1)/n,a[1]+dz*(j+1)/n],r=inspect(p,q,nx,nz,baseLength);
   sourceLength+=r.len;if(r.reason){basePending++;addReason(baseReasons,r.reason);}else baseShown++;
   emit(p,q,nx,nz,baseLength,0,Boolean(r.reason),r);
  }
 }
 return {segments,unresolved,pending:unresolved.length,shown:segments.length,baseShown,basePending,baseReasons,reasons,sourceLength,shownLength,pendingLength,recoveredLength};
}

// Fill only shared, accepted source vertices. Missing or rejected spans remain
// unresolved and are never connected by an invented road face.
export function sourceRoadJoins(segments,clear,clearPolygon=()=>true){
 const joins=[];let rejected=0;
 for(let i=1;i<segments.length;i++){
  const a=segments[i-1],b=segments[i],p=b.p;
  if(Math.hypot(a.q[0]-p[0],a.q[1]-p[1])>1e-8)continue;
  const outside=outsideTurnSign(a,b);if(!outside)continue;
  for(const sign of [outside]){
   const aw=a.endWidth??a.halfWidth??.11,bw=b.startWidth??b.halfWidth??.11,u=[p[0]+sign*aw*a.nx,p[1]+sign*aw*a.nz],v=[p[0]+sign*bw*b.nx,p[1]+sign*bw*b.nz];
   const area=(u[0]-p[0])*(v[1]-p[1])-(u[1]-p[1])*(v[0]-p[0]);
   if(Math.abs(area)<1e-10)continue;
   let safe=true;
   for(let j=0;j<=4;j++)for(let k=0;k<=4-j;k++){const x=p[0]+(u[0]-p[0])*j/4+(v[0]-p[0])*k/4,z=p[1]+(u[1]-p[1])*j/4+(v[1]-p[1])*k/4;if(!clear(x,z,.025))safe=false;}
   if(safe&&clearPolygon([p,u,v]))joins.push(area<0?[p,u,v]:[p,v,u]);else rejected++;
  }
 }
 return {joins,rejected};
}
