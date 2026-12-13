import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {expressways,junctions,elevatedPlan} from '../scenic-v30/expressway-model-v596.js';
const paths=expressways(geo);
test('OSM expressway mainlines and individual ramps retain their source vertices',()=>{
 assert.equal(new Set(paths.map(w=>w.id)).size,256);
 assert.deepEqual(['n3','n10','t88','ramp'].map(route=>paths.filter(w=>w.route===route).length),[69,12,20,155]);
 assert.equal(junctions(paths).length,11);
 assert.equal(paths.filter(p=>p.name==='竹田系統交流道').length,48);
 assert.equal(paths.filter(p=>p.route==='ramp'&&!p.name).length,14);
});
test('shared OSM nodes join at the same height while crossings keep their tagged order',()=>{
 const plan=elevatedPlan(paths,(x,z)=>.01*Math.sin(x+z));
 const byId=new Map();
 let shared=0;
 for(const {w,line} of plan.roads){
  const originals=new Map(line.map(n=>[n.p,n]));
  w.points.forEach((point,i)=>{
   const n=originals.get(point)??line.find(n=>n.p[0]===point[0]&&n.p[1]===point[1]);
   assert.ok(n);
   const id=w.nodes[i];
   if(byId.has(id)){assert.equal(n,byId.get(id));shared++;}
   byId.set(id,n);
  });
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   const d=Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]);
   assert.ok(Math.abs(a.y-b.y)<=d*(w.route==='ramp'?.20:.12)+1e-8);
   if(w.route!=='ramp'&&b.y-b.ground<=.14){
    assert.ok([1539475214,1539475215,612035219,922785991].includes(w.id));
    assert.ok(b.y-b.ground>=.052-1e-8);
    assert.ok(plan.terminals.some(n=>Math.hypot(n.p[0]-b.p[0],n.p[1]-b.p[1])<.85));
   }
  }
 }
 assert.ok(shared>100);
 assert.equal(plan.exits.length,41);
 for(const n of plan.exits)assert.ok(Math.abs(n.y-n.ground-.052)<1e-6);
 assert.equal(plan.crossings.length,34);
 for(const {upper,lower} of plan.crossings)assert.ok(upper.y-lower.y-.032>=.093-1e-8);
});
test('ambiguous crossings and invalid ground fail validation',()=>{
 const a={points:[[0,0],[1,1]],nodes:[1,2],layer:0},b={points:[[0,1],[1,0]],nodes:[3,4],layer:0};
 assert.throws(()=>elevatedPlan([a,b],()=>0),/unresolved crossing/);
 assert.throws(()=>elevatedPlan([a],()=>NaN),/invalid ground/);
});

import {streets} from '../scenic-v30/junction-streets-v596.js';
import {junctionStreets} from '../scenic-v30/expressway-model-v596.js';
test('all outer ramp nodes match actual local street vertices without duplicating the bay approach',()=>{
 const degree=new Map(),coords=new Map();
 for(const w of paths)w.nodes.forEach((id,i)=>{
  degree.set(id,(degree.get(id)??0)+(i===0||i===w.nodes.length-1?1:2));
  coords.set(id,w.points[i]);
 });
 const ends=new Set(paths.filter(w=>w.route==='ramp').flatMap(w=>w.nodes.filter(n=>degree.get(n)===1)));
 assert.equal(ends.size,41);
 for(const s of streets)s.nodes.forEach((id,i)=>{
  if(ends.has(id)){assert.deepEqual(geo(...s.points[i]),coords.get(id));ends.delete(id);}
 });
 assert.equal(ends.size,0);
 const rendered=junctionStreets(geo);
 assert.equal(rendered.length,51);
 assert.ok(!rendered.some(r=>r.name.endsWith(' OSM 308058455')));
});
test('both Jiuru Road carriageways pass continuously under the freeway',()=>{
 for(const ids of [[348128062,524145962,991761422,524145961],[524145965,524145963,991761417,502057195]]){
  const chain=ids.map(id=>streets.find(s=>s.id===id));
  for(let i=1;i<chain.length;i++)assert.equal(chain[i-1].nodes.at(-1),chain[i].nodes[0]);
 }
});

test('both National 3 terminal nodes descend to the exact bay road ends',()=>{
 const plan=elevatedPlan(paths,()=>0);
 assert.equal(plan.terminals.length,2);
 for(const [id,way,i] of [[1826935059,1014326535,-1],[8226862348,1014326538,0]]){
  const n=plan.terminals.find(n=>n.terminal===id);
  const point=sourceLayers.bay.find(w=>w.id===way).points.at(i);
  assert.deepEqual(n.p,geo(...point));
  assert.equal(n.y,.052);
 }
});
