// Terminal links only. Each pair is a tagged road and its contiguous OSM
// bridge way. Fit to the actual end edge of the V5.30 rendered bridge polygon.
import {sourceLayers} from './county-osm-v596.js';
import {inRing} from './footprint-support-v566.js';
const terminals={
 430892180:[1014331013,0,false],560222952:[1014331015,0,true],
 446832754:[1007578186,15,false],446832756:[1007578187,15,true]
};
const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
export function deckTie({name,result,width,bay,geo,clear,polygonSafe,heightAt}){
 const id=Number(name.split(' OSM ')[1]),pair=terminals[id];
 if(!pair||result.unresolved.length!==1||!result.segments.length)return null;
 const [bridgeId,k,reverse]=pair;
 const gap=result.unresolved[0];
 if(gap.reason!=='grade')return null;
 const start=reverse?gap.q:gap.p,end=reverse?gap.p:gap.q;
 const adjacent=reverse?result.segments[0]:result.segments.at(-1);
 if(distance(start,reverse?adjacent.p:adjacent.q)>1e-8)return null;
 const bridge=sourceLayers.bay.find(w=>w.id===bridgeId&&w.kind==='bridge');
 if(!bridge)return null;
 const points=bridge.points.map(p=>geo(...p));
 if(distance(points[0],end)>1e-7)points.reverse();
 if(distance(points[0],end)>1e-7)return null;
 const a=bay.footprint[k],b=bay.footprint[k+1],axis=sub(b,a);
 const ha=bay.gradeAt(...a),hb=bay.gradeAt(...b);
 const along=p=>((p[0]-a[0])*axis[0]+(p[1]-a[1])*axis[1])/(axis[0]**2+axis[1]**2);
 const deckY=p=>ha+(hb-ha)*along(p);
 const rise=(x,z)=>{
  const p=[x,z],d=distance(p,start);
  const ideal=deckY(p)-.052-.16*Math.abs(cross(sub(p,a),axis))/distance(a,b);
  return Math.max(heightAt(x,z),Math.min(ideal,.07-.16*Math.max(0,d-.02)));
 };
 // The northern source road ends just before the abutment. Continue along
 // its linked bridge way only as far as the cap. The southern road overlaps
 // the deck and is clipped back to that same physical boundary.
 let target=null,viaEnd=false;
 for(const [u,v] of [[start,end],[end,points[1]]]){
  const dir=sub(v,u),den=cross(dir,axis);
  if(Math.abs(den)<1e-10)continue;
  const t=cross(sub(a,u),axis)/den;
  if(t>=0&&t<=1){target=mix(u,v,t);viaEnd=u===end;break;}
 }
 if(!target||distance(start,target)>.24||distance(start,target)<.02)return null;
 const normal=[adjacent.nx,adjacent.nz].map(v=>reverse?-v:v);
 const from=[-1,0,1].map(f=>start.map((v,j)=>v+normal[j]*width*f));
 const perp=[axis[0]/distance(a,b),axis[1]/distance(a,b)];
 const sign=Math.sign(normal[0]*perp[0]+normal[1]*perp[1]);
 const to=[-1,0,1].map(f=>target.map((v,j)=>v+sign*perp[j]*width*f));
 if(!sign||to.some(p=>along(p)<0||along(p)>1))return null;
 const middle=viaEnd?from.map(p=>p.map((v,j)=>v-start[j]+end[j])):null;
 const strips=viaEnd?[[from,middle],[middle,to]]:[[from,to]];
 if(!strips.every(([u,v])=>polygonSafe([u[0],u[2],v[2],v[0]])))return null;
 const rows=[];
 for(let i=0;i<=8;i++){
  const [u,v]=strips[viaEnd&&i>6?1:0];
  const t=viaEnd?(i<=6?i/6:(i-6)/2):i/8;
  const row=[];
  for(let j=0;j<3;j++){
   const p=mix(u[j],v[j],t);
   if(!clear(...p,.025)||i<8&&inRing(p,bay.footprint))return null;
   const h=i===8?deckY(p):deckY(p)-.16*Math.abs(cross(sub(p,a),axis))/distance(a,b);
   if(!Number.isFinite(h)||i===0&&Math.abs(h-(rise(...p)+.052))>1e-7)return null;
   if(i&&Math.abs(h-rows[i-1][j][1])>.20*Math.hypot(p[0]-rows[i-1][j][0],p[1]-rows[i-1][j][2])+1e-7)return null;
   row.push([p[0],h,p[1]]);
  }
  rows.push(row);
 }
 return {id,bridgeId,rows,rise,span:distance(start,target),cap:target};
}

// © OpenStreetMap contributors, Taiwan 2026-12-11. Both chains run
// from footprint edge 0 to edge 15 here, regardless of traffic direction.
const chains=[
 [430892180,[1014331013,560222950,224228579,1007578187],446832756],
 [560222952,[1014331015,430892179,224228578,1007578186],446832754]
];
function tracks(geo){
 return chains.map(([,ids],side)=>{
  const line=[];
  for(const id of ids){
   const pts=sourceLayers.bay.find(w=>w.id===id&&w.kind==='bridge')?.points.map(p=>geo(...p));
   if(!pts)return null;
   if(side)pts.reverse();
   if(line.length&&distance(line.at(-1),pts.shift())>1e-7)return null;
   line.push(...pts);
  }
  return line;
 });
}
const planar=([x,y,z])=>[x,z];
const area=(a,b,c)=>cross(sub(b,a),sub(c,a));
function surfaceY(tris,p){
 for(const tri of tris){
  const [a,b,c]=tri.map(planar),d=area(a,b,c);
  if(Math.abs(d)<1e-12)continue;
  const weights=[area(p,b,c)/d,area(a,p,c)/d,area(a,b,p)/d];
  if(Math.min(...weights)>=-1e-6)return weights.reduce((s,w,i)=>s+w*tri[i][1],0);
 }
 return NaN;
}
// Put the illustrative two tower legs and cable anchors in the median.
// Intersect the OSM paths, then use the rendered triangle, not the smooth
// height function, which can differ between widely spaced mesh vertices.
export function medianFrame(frame,deck,geo,tris){
 const paths=tracks(geo);
 if(!frame||paths.some(p=>!p))return null;
 const [a,b]=deck.slice(-2),d=sub(b,a),l=distance(a,b),n=[-d[1]/l,d[0]/l];
 function median(t){
  const p=mix(a,b,t);
  const hits=paths.map(line=>{
   for(let i=1;i<line.length;i++){
    const u=line[i-1],v=line[i],s=cross(sub(p,u),n)/cross(sub(v,u),n);
    if(s>=0&&s<=1)return mix(u,v,s);
   }
  });
  return hits.every(Boolean)?mix(...hits,.5):null;
 }
 const start=median(.14),end=median(.93);
 if(!start||!end)return null;
 // Bias the common plane toward the wider half of the curved median (model units only).
 const at=t=>mix(start,end,(t-.14)/.79).map((v,i)=>v-.0024*n[i]);
 const contacts=[.56,.58,.14,.23,.32,.41,.49,.66,.75,.84,.93].map(at);
 const feet=[],cables=[];
 let clearance=Infinity;
 for(const [i,p] of contacts.entries()){
  const y=surfaceY(tris,p),radius=i<2?.0045:.0026;
  if(!Number.isFinite(y))return null;
  for(const line of paths)for(let j=1;j<line.length;j++){
   const u=line[j-1],v=line[j],delta=sub(v,u),q=sub(p,u);
   const t=(delta[0]*q[0]+delta[1]*q[1])/(delta[0]**2+delta[1]**2);
   clearance=Math.min(clearance,distance(p,mix(u,v,Math.max(0,Math.min(1,t))))-.012-radius);
  }
  (i<2?feet:cables).push([p[0],y,p[1]]);
 }
 if(!(clearance>0))return null;
 const top=at(.57+.1/l);
 return {feet,cables,clearance,top:[top[0],Math.max(...feet.map(p=>p[1]))+.58,top[1]],mastRadius:.0045,cableRadius:.0026};
}

// Clip a surface triangle against a paint band. Interpolate all three
// coordinates at each cut to follow the actual facets across diagonal seams.
function paint(tris,band,out){
 const sign=Math.sign(area(...band));
 let covered=0;
 for(const tri of tris){
  let poly=tri;
  for(let k=0;k<3&&poly.length;k++){
   const side=p=>sign*area(band[k],band[(k+1)%3],planar(p)),next=[];
   for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],x=side(p),y=side(q);
    if(x>=0)next.push(p);
    if((x>=0)!==(y>=0))next.push(mix(p,q,x/(x-y)));
   }
   poly=next;
  }
  for(let i=2;i<poly.length;i++){
   const f=[poly[0],poly[i-1],poly[i]],size=Math.abs(area(...f.map(planar)));
   if(size<1e-13)continue;
   covered+=size;
   out.push(f.map(([x,y,z])=>[x,y+.004,z]));
  }
 }
 return Math.abs(covered-Math.abs(area(...band)))<1e-7;
}
export function bridgeBands(ties,geo,tris){
 const paths=tracks(geo),faces=[];
 if(paths.some(p=>!p))return null;
 function mark(a,b,surface){
  for(const j of [0,2]){
   const [u,v]=[.68,.8].map(t=>mix(a[1],a[j],t));
   const [p,q]=[.68,.8].map(t=>mix(b[1],b[j],t));
   if(!paint(surface,[u,v,p],faces)||!paint(surface,[v,q,p],faces))return false;
  }
  return true;
 }
 for(const [index,[north,,south]] of chains.entries()){
  const ends=[north,south].map(id=>ties.find(t=>t.id===id));
  if(ends.some(t=>!t))return null;
  for(const {rows} of ends)for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],surface=[];
   for(let j=0;j<2;j++)surface.push([a[j],b[j],a[j+1]],[b[j],b[j+1],a[j+1]]);
   if(!mark(a.map(planar),b.map(planar),surface))return null;
  }
  const path=[ends[0].cap,...paths[index].slice(1),ends[1].cap];
  const rows=path.map((p,i)=>{
   if(!i)return ends[0].rows.at(-1).map(planar);
   if(i===path.length-1)return ends[1].rows.at(-1).map(planar).reverse();
   const [x,z]=sub(path[i+1],path[i-1]),w=.012/Math.hypot(x,z);
   return [-1,0,1].map(s=>[p[0]-z*w*s,p[1]+x*w*s]);
  });
  for(let i=1;i<rows.length;i++)if(!mark(rows[i-1],rows[i],tris))return null;
 }
 return faces;
}

import {triangleSupportIndex} from './ground-contact-v560.js?v=v562';

// Sample the same Float32 triangles as the asphalt. The analytic crest is
// only a vertex generator; between vertices it may be above OR below the deck.
export function bayContactHeight(triangles,terrain,road){
 const deck=triangleSupportIndex(triangles,.25);
 const vertices=triangles.flat();
 const xs=vertices.map(p=>p[0]),zs=vertices.map(p=>p[2]);
 const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs);
 function base(x,z){
  if(x>=west&&x<=east&&z>=north&&z<=south){
   const y=deck(x,z);
   if(Number.isFinite(y))return y;
  }
  return terrain(x,z);
 }
 return {base,support:(x,z)=>Math.max(base(x,z),road(x,z))};
}
