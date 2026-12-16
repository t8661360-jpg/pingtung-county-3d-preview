import {links} from './expressway-data-v596.js';
import {sourceLayers} from './county-osm-v596.js';

export function expressways(geo){
 const shared=new Map([...sourceLayers.n3,...sourceLayers.t88].map(w=>[w.id,w]));
 return links.map(w=>{
  const source=w.points?w:shared.get(w.id);
  if(source?.v!==w.v||source.points.length!==w.nodes.length)throw Error('OSM revision mismatch '+w.id);
  return {...w,points:source.points.map(p=>geo(...p)),halfWidth:w.route==='ramp'?.012:.019,buffer:.04};
 });
}

export function junctions(paths){
 const groups=new Map();
 for(const w of paths){
  if(w.route!=='ramp'||!w.name)continue;
  if(!groups.has(w.name))groups.set(w.name,[]);
  groups.get(w.name).push(...w.points);
 }
 return Array.from(groups,([name,pts])=>{
  const x=pts.map(p=>p[0]),z=pts.map(p=>p[1]);
  const center=[(Math.min(...x)+Math.max(...x))/2,(Math.min(...z)+Math.max(...z))/2];
  return {name,center,span:Math.max(Math.max(...x)-Math.min(...x),Math.max(...z)-Math.min(...z))};
 }).sort((a,b)=>a.center[1]-b.center[1]);
}

// Model heights only. OSM layer gives relative order at crossings, not elevation.
// Insert independent samples at geometric crossings. Only a shared OSM node
// joins two roads, including where a ramp meets the middle of a mainline way.
export function elevatedPlan(paths,heightAt,seats=new Map()){
 const ids=new Map(),nodes=[],segments=[],crossings=[],bins=new Map();
 const make=(p,id)=>{
  if(id!=null&&ids.has(id)){
   const old=ids.get(id);
   if(Math.hypot(p[0]-old.p[0],p[1]-old.p[1])>1e-7)throw Error('inconsistent OSM node '+id);
   return old;
  }
  const ground=heightAt(...p);
  if(!Number.isFinite(ground))throw Error('invalid ground');
  const node={p,ground,y:ground+.052,next:[]};
  nodes.push(node);if(id!=null)ids.set(id,node);
  return node;
 };
 const roads=paths.map(w=>({w,line:[]}));
 for(const road of roads){
  const {w}=road;
  for(let i=1;i<w.points.length;i++){
   const a=make(w.points[i-1],w.nodes[i-1]),b=make(w.points[i],w.nodes[i]);
   const [x,z]=a.p,dx=b.p[0]-x,dz=b.p[1]-z,len=Math.hypot(dx,dz);
   if(len<1e-8)throw Error('zero length road '+w.id);
   const at=t=>make([x+t*dx,z+t*dz]);
   const s={a,b,dx,dz,len,road,at,cuts:[[0,a],[1,b]]};
   const seen=new Set();
   for(let u=Math.floor(Math.min(x,b.p[0]));u<=Math.max(x,b.p[0]);u++)
   for(let v=Math.floor(Math.min(z,b.p[1]));v<=Math.max(z,b.p[1]);v++){
    const key=u+','+v;
    if(!bins.has(key))bins.set(key,[]);
    for(const r of bins.get(key)){
     if(seen.has(r)||r.a===a||r.b===a||r.a===b||r.b===b)continue;
     seen.add(r);
     const det=dx*r.dz-dz*r.dx;
     if(Math.abs(det)<1e-12)continue;
     const ex=r.a.p[0]-x,ez=r.a.p[1]-z;
     const t=(ex*r.dz-ez*r.dx)/det,k=(ex*dz-ez*dx)/det;
     if(t<=0||t>=1||k<=0||k>=1)continue;
     if(w.layer===r.road.w.layer)throw Error('unresolved crossing '+w.id+' '+r.road.w.id);
     const m=at(t),n=r.at(k);
     s.cuts.push([t,m]);r.cuts.push([k,n]);
     const [upper,lower]=w.layer>r.road.w.layer?[m,n]:[n,m];
     crossings.push({upper,lower,ways:[w.id,r.road.w.id]});
     lower.next.push([upper,.125]);
    }
    bins.get(key).push(s);
   }
   segments.push(s);
  }
 }
 for(const s of segments){
  const {w,line}=s.road,parts=Math.ceil(s.len/.11);
  for(let j=1;j<parts;j++)s.cuts.push([j/parts,s.at(j/parts)]);
  s.cuts.sort((a,b)=>a[0]-b[0]);
  for(const [,n] of s.cuts){
   if(n===line.at(-1))continue;
   const target=w.bridge?.31+.19*(w.layer-1):w.route==='ramp'?.052:w.embankment?.145:.18;
   n.y=Math.max(n.y,n.ground+target);
   if(line.length){
    const prev=line.at(-1),d=Math.hypot(n.p[0]-prev.p[0],n.p[1]-prev.p[1]);
    const drop=-d*(w.route==='ramp'?.20:.12);
    prev.next.push([n,drop]);n.next.push([prev,drop]);
   }
   line.push(n);
  }
 }
 // At the boundary with ordinary streets, fit the approach to pavement
 // height. Propagate the grade limit back through shared nodes before
 // applying crossing constraints. Never draw an invented continuation.
 const exits=roads.flatMap(({w,line})=>w.route==='ramp'?[line[0],line.at(-1)].filter(n=>n.next.length===1):[]);
 // National 3 ends directly at the two Round-the-bay Road nodes.
 // Keep these mainline terminals out of the ramp audit.
 const terminals=[];
 for(const {w,line} of roads){
  const i=w.id===1539475214?0:w.id===1539475215?-1:null;
  if(i===null||w.route!=='n3')continue;
  const id=w.nodes.at(i),n=line.at(i);
  if(id!==(i===0?1826935059:8226862348)||n.next.length!==1)continue;
  n.terminal=id;n.ceiling=n.ground+.052;
  terminals.push(n);
 }
 const pending=[...exits,...terminals];
 for(const n of exits)n.ceiling=n.ground+.052;
 for(const [id,seat] of seats){
  const n=ids.get(id);
  if(!exits.includes(n))continue;
  n.seat=seat;n.ceiling=seat.y;
 }
 for(let i=0;i<pending.length;i++){
  const n=pending[i];
  for(const [adj,delta] of n.next){
   if(delta>0)continue;
   const limit=n.ceiling-delta;
   if(limit<(adj.ceiling??Infinity)-1e-9){adj.ceiling=limit;pending.push(adj);}
  }
 }
 for(const n of nodes)n.y=Math.max(n.seat?.y??(n.ground+.052),Math.min(n.y,n.ceiling??Infinity));
 // Propagate grade and clearance constraints along the actual network.
 const queue=nodes.slice();
 for(let i=0;i<queue.length;i++){
  if(i>nodes.length*100)throw Error('infeasible expressway grades');
  for(const [n,delta] of queue[i].next){
   const h=queue[i].y+delta;
   if(h>n.y+1e-9){n.y=h;queue.push(n);}
  }
 }
 return {roads,crossings,nodes,exits,terminals};
}

import {streets} from './junction-streets-v596.js';

export function junctionStreets(geo){
 const bayIds=new Set(sourceLayers.bay.map(w=>w.id));
 return streets.filter(w=>!bayIds.has(w.id)).map(w=>({
  nodes:w.nodes,bridge:w.bridge===true,name:w.name+' OSM '+w.id,points:w.points.map(p=>geo(...p)),halfWidth:.016,buffer:.04
 }));
}

// Freeway Bureau dataset 95016, National 3, LR=M. Horizontal reference only.
export const n3Posts=[[387,120.4554139,22.76340067],[388,120.4643131,22.75974213]];
export function n3StripePlan({w,line},project){
 if(![294847804,294847806].includes(w.id)||w.route!=='n3')return null;
 return projectedStripes(line,project,n3Posts);
}
function projectedStripes(line,project,anchors){
 const distances=[0];
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1].p,[u,v]=line[i].p;
  distances.push(distances[i-1]+Math.hypot(u-x,v-z));
 }
 const posts=anchors.map(([km,lon,lat])=>{
  const [x,z]=project(lon,lat);
  let best=null;
  for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1].p,dx=line[i].p[0]-u,dz=line[i].p[1]-v;
   const len=distances[i]-distances[i-1];
   if(!len)continue;
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(len*len)));
   const offset=Math.hypot(x-u-t*dx,z-v-t*dz);
   if(!best||offset<best.offset)best={km,i,t,offset,at:distances[i-1]+len*t};
  }
  return best;
 });
 if(posts.some(p=>!p||p.offset>.055))return null;
 // 50 illustrative paint cycles per km, phase locked to both posts.
 const period=Math.abs(posts[1].at-posts[0].at)/50;
 if(period<.065||period>.08)return null;
 function intervals(i){
  const lo=distances[i-1],hi=distances[i],out=[];
  const origin=posts[0].at;
  for(let k=Math.floor((lo-origin)/period);origin+k*period<hi;k++){
   const mid=origin+(k+.5)*period;
   const a=Math.max(lo,mid-.2*period),b=Math.min(hi,mid+.2*period);
   if(b-a>1e-9)out.push([(a-lo)/(hi-lo),(b-lo)/(hi-lo)]);
  }
  return out;
 }
 return {posts,distances,period,intervals};
}

// Freeway Bureau 95016, N3 median. Keep one phase through shared OSM nodes.
export const southPosts=[[424,120.5282837,22.49486189],[425,120.5310319,22.48621403]];
export function southStripePlans(roads,project){
 const plans=new Map(),byId=new Map(roads.map(r=>[r.w.id,r]));
 for(const ids of [[1539488658,609975676,446822858],[446822857,613051031,1539488657]]){
  const chain=ids.map(id=>byId.get(id));
  if(chain.some((r,i)=>!r||r.w.route!=='n3'||r.line.length<2||
    (i&&(chain[i-1].w.nodes.at(-1)!==r.w.nodes[0]||chain[i-1].line.at(-1)!==r.line[0]))))continue;
  const merged=projectedStripes(chain.flatMap((r,i)=>r.line.slice(i?1:0)),project,southPosts);
  if(!merged)continue;
  let start=0;
  for(const {w,line} of chain){
   const offset=start;
   start+=line.length-1;
   const posts=merged.posts.filter(p=>p.i>offset&&p.i<=start).map(p=>({...p,i:p.i-offset}));
   // References at Nanzhou are near ramps. Do not put signposts on merge lanes.
   plans.set(w.id,{anchors:posts,intervals:i=>merged.intervals(offset+i)});
  }
 }
 return plans;
}
