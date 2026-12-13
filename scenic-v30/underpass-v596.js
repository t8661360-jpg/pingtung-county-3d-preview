import {pointSegmentDistance} from './footprint-support-v566.js';
import {streets} from './junction-streets-v596.js';

// The surface plan uses .052 lift, the deck has .032 thickness.
// This is a model-space visual separation, not vehicle clearance.
export function deckClearance(plan,heightAt){
 const cells=new Map();
 for(const {w,line} of plan.roads){
  if(!['n3','t88'].includes(w.route))continue;
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],pad=w.halfWidth+.04;
   for(let x=Math.floor(Math.min(a.p[0],b.p[0])-pad);x<=Math.floor(Math.max(a.p[0],b.p[0])+pad);x++)
   for(let z=Math.floor(Math.min(a.p[1],b.p[1])-pad);z<=Math.floor(Math.max(a.p[1],b.p[1])+pad);z++){
    const key=x+','+z;
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push({a,b,w});
   }
  }
 }
 return (x,z,r,join=null)=>{
  if(!(r>=0&&r<=.04))return false;
  const base=heightAt(x,z)+.052;
  return Number.isFinite(base)&&(cells.get(Math.floor(x)+','+Math.floor(z))??[]).every(({a,b,w})=>
   (join&&w.id===join.way&&Math.hypot(x-join.p[0],z-join.p[1])<.24)||
   pointSegmentDistance([x,z],a.p,b.p)>w.halfWidth+r||Math.min(a.y,b.y)-.032-base>=.08);
 };
}

// Bay pavement is rendered separately. Only re-use OSM node IDs if the
// exact way coordinates still match the geometry in the streets extract.
export function bayContactPaths(bayRoads,geo){
 const w=streets.find(w=>w.id===308058455);
 const path=bayRoads.find(p=>p.name.endsWith(' OSM '+w.id));
 if(!path||path.points.length!==w.nodes.length||!w.points.every((p,i)=>{
  const [x,z]=geo(...p);
  return Math.hypot(x-path.points[i][0],z-path.points[i][1])<1e-8;
 }))return [];
 return [{...path,nodes:w.nodes}];
}
