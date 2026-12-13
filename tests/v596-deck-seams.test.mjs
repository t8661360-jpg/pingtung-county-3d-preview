import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {expressways,elevatedPlan} from '../scenic-v30/expressway-model-v596.js';
import {deckSeams} from '../scenic-v30/deck-seams-v596.js';

const {roads}=elevatedPlan(expressways(geo),()=>0);
const {vectors,joins}=deckSeams(roads);

test('Linbian and Zhutian bridge ends agree on both pavement edges and soffit',()=>{
 for(const id of [2096670742,5103354313,12198317302])assert.ok(joins.some(j=>j.node===id));
 for(const {ways,node,gap} of joins){
  assert.ok(gap>0);
  const ends=ways.map(id=>{
   const {line,w}=roads.find(r=>r.w.id===id);
   const i=w.nodes[0]===node?0:line.length-1;
   const [dx,dz]=vectors.get(line).get(i),n=line[i];
   assert.equal(n.next.length,2);
   return (h,k)=>[n.p[0]-dz*w.halfWidth*k,n.y+h,n.p[1]+dx*w.halfWidth*k];
  });
  for(const h of [0,-.032])for(const k of [-1,1]){
   const p=ends[0](h,k);
   assert.ok([-1,1].some(j=>ends[1](h,j).every((x,i)=>Math.abs(x-p[i])<1e-10)));
  }
 }
});

test('no seams across distinct levels, forks, width changes or tight reversals',()=>{
 const node=()=>({p:[0,0],next:[1,2]});
 const road=(n,x,z,width=.012)=>({w:{id:x,nodes:[1,2],route:'ramp',halfWidth:width},line:[n,{p:[x,z],next:[1]}]});
 const n=node(),a=road(n,1,0);
 assert.equal(deckSeams([a,road(n,-1,.2)]).joins.length,1);
 for(const b of [road(node(),-1,.2),road(n,-1,.2,.019),road(n,1,.1),road(n,-.0001,.00002)])
  assert.equal(deckSeams([a,b]).joins.length,0);
 n.next.push(3);
 assert.equal(deckSeams([a,road(n,-1,.2)]).joins.length,0);
});
