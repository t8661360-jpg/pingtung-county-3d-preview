import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../scenic-v30/n3-crossings-v596.js';
import {NATIONAL3_EDGES} from '../scenic-v30/national3-source-v552.js';
import {links} from '../scenic-v30/expressway-data-v596.js';
import {geo} from '../scenic-v30/county-geography.js';
import {pointSegmentDistance} from '../scenic-v30/footprint-support-v566.js';

function checkPoint(ll,line){
 const points=line.map(p=>geo(...p));
 const d=Math.min(...points.slice(1).map((p,i)=>pointSegmentDistance(geo(...ll),points[i],p)));
 assert.ok(d<.0003,'coordinate off source path '+d);
}
for(const [key,n] of Object.entries({east:6,drain:2,rail:3,ping19:2,wukui:2})){
 test('N3 '+key+' transverse hits stay on both original plan lines',()=>{
  const {hits,ways,edges}=crossings[key];
  assert.equal(hits.length,n);
  assert.equal(new Set(hits.map(h=>h.nlsc+'-'+h.way)).size,n);
  for(const h of hits){
   assert.ok(edges.includes(h.nlsc));
   const edge=NATIONAL3_EDGES.find(e=>e.sourceId===h.nlsc);
   assert.equal(edge.structure,'unknown');
   checkPoint(h.ll,edge.points);
   checkPoint(h.ll,ways.find(w=>w.id===h.way&&w.v===h.v).points);
   assert.ok(h.marginM>=1&&h.angle>=30);
   assert.equal(h.main.length,1);
   const m=h.main[0];
   assert.ok(m.gapM<=6);
   assert.ok(links.some(w=>w.id===m.way&&w.v===m.v));
  }
 });
}
test('separate drainage, rail and road evidence',()=>{
 const drain=crossings.drain.ways[0];
 assert.deepEqual([drain.id,drain.v,drain.tags.waterway,drain.tags.tunnel],[350914280,2,'drain','culvert']);
 assert.ok(crossings.drain.hits.every(h=>h.main[0].tags.embankment==='yes'));
 assert.equal(crossings.rail.ways.filter(w=>w.tags.railway==='rail').length,2);
 assert.ok(crossings.east.hits.every(h=>h.main[0].tags.bridge==='yes'));
});

test('county-road approaches share exact source nodes on both ends',()=>{
 for(const [key,n] of [['ping19',2],['wukui',4]]){
  const {joins,ways}=crossings[key];
  assert.equal(joins.length,n);
  assert.equal(new Set(joins.map(j=>j.node)).size,2);
  for(const j of joins){
   const center=ways.find(w=>w.id===j.center&&w.v===j.v);
   const arm=ways.find(w=>w.id===j.arm&&w.v===j.version);
   assert.equal(arm.tags.ref,j.route);
   assert.deepEqual(center.points.at(j.centerEnd),arm.points.at(j.armEnd));
  }
 }
});
test('Wukui layers apply only to the respective bridge and river crossing',()=>{
 const {ways,hits}=crossings.wukui;
 const bridge=ways.find(w=>w.id===520362147);
 const river=ways.find(w=>w.id===367412928);
 assert.deepEqual([bridge.tags.name,bridge.tags.layer,river.tags.name],['五魁橋','1','東港溪']);
 const layer=id=>hits.find(h=>h.way===id).main[0].tags.layer;
 assert.equal(layer(bridge.id),'2');
 assert.equal(layer(river.id),'1');
});
