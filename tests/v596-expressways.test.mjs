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
 assert.equal(rendered.length,68);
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
import {crossingWater} from '../scenic-v30/junction-streets-v596.js';
import {segmentDistance,segmentRingDistance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
import {fangshanLayout,fangshanSources,townHall} from '../scenic-v30/civic-footprints-v596.js';
import {railwayPoints} from '../scenic-v30/county-geography.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';

test('PT75 and Highway 3 approaches retain shared nodes and endpoints in each direction',()=>{
 for(const ids of [[224120459,923366729,1423877959,1423877960,224120466],
  [224120467,1423877958,1423877957,224120461],
  [524135068,524135073,524135072,348128063,502057207,348128062],
  [502057195,505818412,505818411,524135075,524135074,524135071]]){
  const chain=ids.map(id=>streets.find(s=>s.id===id));
  for(let i=1;i<chain.length;i++){
   assert.equal(chain[i-1].nodes.at(-1),chain[i].nodes[0]);
   assert.deepEqual(chain[i-1].points.at(-1),chain[i].points[0]);
  }
 }
});
test('six tagged spans cross their respective waterway centerlines',()=>{
 assert.deepEqual(crossingWater.map(w=>w.points.length),[6,73,29]);
 for(const w of crossingWater){
  const line=w.points.map(p=>geo(...p));
  assert.equal(w.bridges.length,2);
  for(const id of w.bridges){
   const span=junctionStreets(geo).find(r=>r.name.endsWith(' OSM '+id));
   assert.ok(span.bridge);
   assert.ok(line.slice(1).some((b,i)=>segmentDistance(span.points[0],span.points.at(-1),line[i],b)<1e-8),String(id));
  }
 }
});
test('Fangshan platforms and station preserve source dimensions and clear rail',()=>{
 const parts=fangshanLayout(geo,railwayPoints,distanceToRoute);
 assert.deepEqual(parts.map(p=>p.ring.length),[4,4,12]);
 assert.equal(townHall.ring.length,12);
 assert.equal(parts[0].shift,parts[2].shift);
 assert.ok(parts[0].shift>0&&parts[1].shift<0);
 for(const [i,p] of parts.entries()){
  const src=fangshanSources[i].ring.map(q=>geo(...q));
  const delta=p.ring[0].map((x,j)=>x-src[0][j]);
  for(const [k,q] of p.ring.entries())assert.ok(q.every((v,j)=>Math.abs(v-src[k][j]-delta[j])<1e-8));
  for(const [k,b] of railwayPoints.entries())if(k)assert.ok(segmentRingDistance(railwayPoints[k-1],b,p.ring)>.077);
  for(const other of parts.slice(i+1))assert.ok(ringDistance(p.ring,other.ring)>0);
 }
});

import {kandingCrossings} from '../scenic-v30/kanding-crossings-v596.js';
import {TRANSPORT_STYLE} from '../scenic-v30/unified-transport-scale.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
import {drapeRoadSpan} from '../scenic-v30/surface-detail-v565.js';
test('PT75 crossing mesh stays between sleepers and rail heads, without paint over rails',()=>{
 const ways=junctionStreets(geo),scale=TRANSPORT_STYLE.railScale;
 const crossing=kandingCrossings(ways,railwayPoints,scale);
 assert.deepEqual(crossing.entries.map(e=>e.node),[8571552809,8571552810]);
 assert.equal(kandingCrossings(ways,[],scale),null);
 const [a,b]=[224120459,923366729].map(id=>ways.find(w=>w.name.endsWith(' OSM '+id)));
 assert.equal(crossing.forWay(a.name).drop(...a.points.at(-1)),crossing.forWay(b.name).drop(...b.points[0]));
 assert.equal(crossing.forWay(a.name).permits(...b.points[1]),false);
 for(const e of crossing.entries){
  const w=ways.find(w=>w.nodes.includes(e.node)),profile=crossing.forWay(w.name);
  const heightAt=(x,z)=>-profile.drop(x,z);
  assert.ok(!profile.permits(...w.points.at(-1)));
  const plan=planSourceRoad(w.points,{heightAt,halfWidth:w.halfWidth,step:.032,clear:()=>true});
  assert.equal(plan.pendingLength,0);
  let checked=0;
  for(const s of plan.segments){
   const patch=drapeRoadSpan(s,heightAt);
   if(Math.hypot(s.p[0]-e.point[0],s.p[1]-e.point[1])>.25)continue;
   for(const [x,y,z] of patch.vertices)if(e.distance([x,z])<.04){
    assert.ok(y>.2525*scale&&y<.2835*scale);checked++;
   }
   for(const face of patch.markings.filter(profile.paint))assert.ok(face.every(([x,,z])=>e.distance([x,z])>.052));
  }
  assert.ok(checked>8);
 }
});

import {n3StripePlan,southStripePlans} from '../scenic-v30/expressway-model-v596.js';
test('N3 387–388 km dashes stay phase locked across mesh boundaries on both decks',()=>{
 const selected=[];
 for(const road of elevatedPlan(paths,()=>0).roads){
  const plan=n3StripePlan(road,geo);
  if(!plan)continue;
  selected.push(road.w.id);
  const {posts,distances,period,intervals}=plan;
  assert.deepEqual(posts.map(p=>p.km),[387,388]);
  assert.ok(posts.every(p=>p.offset<.042));
  const [start,end]=posts.map(p=>p.at).sort((a,b)=>a-b);
  let length=0;
  for(let i=1;i<distances.length;i++){
   const at=t=>distances[i-1]+(distances[i]-distances[i-1])*t;
   for(const [a,b] of intervals(i)){
    assert.ok(0<=a&&a<b&&b<=1);
    length+=Math.max(0,Math.min(end,at(b))-Math.max(start,at(a)));
   }
  }
  assert.ok(Math.abs(length-20*period)<1e-9);
  assert.equal(n3StripePlan(road,()=>[0,0]),null);
 }
 assert.deepEqual(selected.sort(),[294847804,294847806]);
});

test('N3 424–425 km preserves dash phase through shared way seams only',()=>{
 const {roads}=elevatedPlan(paths,()=>0);
 const plans=southStripePlans(roads,geo);
 assert.equal(plans.size,6);
 for(const ids of [[1539488658,609975676,446822858],[446822857,613051031,1539488657]]){
  const posts=ids.flatMap(id=>plans.get(id).anchors).sort((a,b)=>a.at-b.at);
  assert.deepEqual(posts.map(p=>p.km).sort(),[424,425]);
  assert.ok(posts.every(p=>p.offset<.031));
  const period=(posts[1].at-posts[0].at)/50;
  let distance=0,paint=0;
  for(const id of ids){
   const {line}=roads.find(r=>r.w.id===id);
   for(let i=1;i<line.length;i++){
    const [x,z]=line[i].p,[u,v]=line[i-1].p,len=Math.hypot(x-u,z-v);
    for(const [l,r] of plans.get(id).intervals(i)){
     assert.ok(0<=l&&l<r&&r<=1);
     const a=distance+l*len,b=distance+r*len;
     const phase=((a+b)/2-posts[0].at)/period;
     const mid=posts[0].at+(Math.floor(phase)+.5)*period;
     assert.ok(a>=mid-.2*period-1e-9&&b<=mid+.2*period+1e-9);
     paint+=Math.max(0,Math.min(posts[1].at,b)-Math.max(posts[0].at,a));
    }
    distance+=len;
   }
  }
  assert.ok(Math.abs(paint-20*period)<1e-9);
  const broken=roads.map(r=>r.w.id===ids[1]?{...r,w:{...r.w,nodes:[-1,...r.w.nodes.slice(1)]}}:r);
  assert.equal(southStripePlans(broken,geo).size,3);
 }
 assert.equal(southStripePlans(roads,()=>[0,0]).size,0);
});
