// V5.96 read-only source comparison. Run with Node 22+ from the repository root.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NATIONAL3_EDGES as edges} from '../scenic-v30/national3-source-v552.js';
import {links} from '../scenic-v30/expressway-data-v596.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';

export function screen(edges,ways,project){
 // Local east/north approximation in metres near 22.6 N, only for screening.
 const xy=project??(([lon,lat])=>[(lon-120.5)*102800,(lat-22.6)*110750]);
 function segments(points){
  const out=[];
  for(let i=1;i<points.length;i++){
   const [x,y]=xy(points[i-1]),[u,v]=xy(points[i]),len=Math.hypot(u-x,v-y);
   if(len>0)out.push({x,y,len,dx:(u-x)/len,dy:(v-y)/len});
  }
  return out;
 }
 const targets=ways.flatMap(w=>segments(w.points).map(s=>({...s,w})));
 const cos=Math.cos(Math.PI/12);
 return edges.filter(e=>e.structure==='unknown').map(e=>{
  const parts=segments(e.points),length=parts.reduce((a,s)=>a+s.len,0);
  let maxOffset=0,count=0;
  const hits=new Map(),flags=new Set();
  if(length<20)flags.add('short');
  for(const p of parts){
   const steps=Math.ceil(p.len/5);
   for(let i=0;i<=steps;i++){
    const x=p.x+p.dx*p.len*i/steps,y=p.y+p.dy*p.len*i/steps;
    count++;
    let best=Infinity;
    for(const s of targets){
     const u=x-s.x,v=y-s.y;
     const t=Math.min(s.len,Math.max(0,u*s.dx+v*s.dy));
     const d=Math.hypot(u-s.dx*t,v-s.dy*t);
     if(d>10)continue;
     if(s.w.route!=='n3'){flags.add('other-road');continue;}
     if(Math.abs(p.dx*s.dx+p.dy*s.dy)<cos)continue;
     best=Math.min(best,d);
     hits.set(s.w.id,s.w);
    }
    if(best>6)flags.add('offset-or-angle');
    maxOffset=Math.max(maxOffset,best);
   }
  }
  const matches=[...hits.values()].sort((a,b)=>a.id-b.id).map(({id,v,bridge,embankment,layer})=>({id,v,bridge,embankment,layer}));
  if(matches.length!==1)flags.add('no-unique-way');
  const w=matches[0];
  const hint=flags.size?'review':w.bridge==='yes'||w.bridge==='viaduct'?'bridge-tag':w.embankment?'embankment-tag':'review';
  return {sourceId:e.sourceId,lengthM:+length.toFixed(2),count,maxOffsetM:Number.isFinite(maxOffset)?+maxOffset.toFixed(2):null,hint,flags:[...flags],matches};
 }).sort((a,b)=>a.sourceId-b.sourceId);
}

const shared=new Map([...sourceLayers.n3,...sourceLayers.t88].map(w=>[w.id,w]));
export const ways=links.map(w=>{
 const record=w.points?w:shared.get(w.id);
 assert.equal(record.v,w.v);
 assert.equal(record.points.length,w.nodes.length);
 return {...w,points:record.points};
});
assert.equal(ways.length,256);
assert.equal(edges.length,155);
export const rows=screen(edges,ways);
assert.equal(rows.length,93);
assert.equal(new Set(rows.map(r=>r.sourceId)).size,93);
assert.deepEqual(rows,JSON.parse(readFileSync(new URL('./v596-n3-screen-20261215.json',import.meta.url),'utf8')));
const shortlist=rows.filter(r=>r.hint!=='review');
const subset=edges.filter(e=>shortlist.some(r=>r.sourceId===e.sourceId));
assert.equal(subset.length,4);
assert.deepEqual(screen(subset.map(e=>({...e,points:[...e.points].reverse()})),ways),shortlist);
const duplicate={...ways.find(w=>w.id===294847804),route:'ramp',id:-1};
const conflict=screen(subset.filter(e=>e.sourceId===52365),[...ways,duplicate])[0];
assert.equal(conflict.hint,'review');
assert.ok(conflict.flags.includes('other-road'));
console.log({unknown:rows.length,samples:rows.reduce((a,r)=>a+r.count,0),shortlist});
