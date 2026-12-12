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
