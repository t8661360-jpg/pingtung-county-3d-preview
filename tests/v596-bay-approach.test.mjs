import test from 'node:test';
import assert from 'node:assert/strict';
import {bayApproachGuard,visitorLL,visitorPlan} from '../scenic-v30/bay-approach-v596.js';
import {dapengLagoon} from '../scenic-v30/dapeng-lagoon-model.js';
import {geo} from '../scenic-v30/county-geography.js';
import {sourceLayers,baySites} from '../scenic-v30/county-osm-v596.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
import {inRing,ringDistance} from '../scenic-v30/footprint-support-v566.js';

const bay=dapengLagoon(geo),visitor=visitorLL.map(p=>geo(...p));
const trigger={point:geo(120.45483,22.4492),radius:3};
const guard=bayApproachGuard({reserved:[trigger],trigger,buildings:[],bay,visitor});
test('only the interaction circle is exempt from bay paving',()=>{
 const other={...trigger};
 const reserved=[trigger,other];
 const same=bayApproachGuard({reserved,trigger,buildings:[],bay,visitor});
 assert.equal(same.sites.length,1);
 assert.equal(same.sites[0],other);
 assert.deepEqual(reserved,[trigger,other]);
 assert.ok(same.polygonReasons(visitor).length);
 assert.ok(guard.polygonReasons(visitor).includes('reserved-site:bay-visitor'));
 assert.ok(guard.polygonReasons(bay.footprint).includes('reserved-site:bay-deck'));
 assert.ok(guard.polygonReasons(bay.outline).includes('reserved-site:bay-lagoon'));
});
test('both mapped approach ways retain dry spans and stop short of the actual deck',()=>{
 for(const id of [446832754,446832756]){
  const points=sourceLayers.bay.find(e=>e.id===id).points.map(p=>geo(...p));
  const result=planSourceRoad(points,{heightAt:()=>0,clear:(x,z)=>!bay.withinDeck(x,z)&&!bay.water(x,z),
   clearPolygon:p=>!guard.polygonReasons(p).length,halfWidth:.012,refineClearance:3});
  assert.ok(result.shownLength>0&&result.pendingLength>0);
  assert.ok(Math.abs(result.shownLength+result.pendingLength-result.sourceLength)<1e-8);
  for(const {p,q,nx,nz,halfWidth:w} of result.segments){
   const corners=[p,q,q,p].map(([x,z],i)=>[x+nx*w*(i<2?1:-1),z+nz*w*(i<2?1:-1)]);
   assert.ok(ringDistance(corners,bay.footprint)>.05);
   assert.ok(ringDistance(corners,bay.outline)>.008);
  }
 }
});
test('visitor building keeps its source ring and rejects unsafe support',()=>{
 assert.equal(visitor.length,16);
 assert.ok(inRing(geo(...baySites.find(s=>s.id===641918269).point),visitor));
 const plan=visitorPlan(visitor,bay,()=>true,()=>0);
 assert.ok(plan.samples>10&&plan.base<=0&&plan.top>0);
 assert.equal(visitorPlan(visitor,bay,()=>false,()=>0),null);
 assert.equal(visitorPlan(visitor,bay,()=>true,()=>NaN),null);
 assert.equal(visitorPlan(visitor,bay,()=>true,x=>x),null);
 assert.equal(visitorPlan(bay.footprint,bay,()=>true,()=>0),null);
});

import {deckTie} from '../scenic-v30/bay-deck-ties-v596.js';
import {pointSegmentDistance} from '../scenic-v30/footprint-support-v566.js';
test('four approach seams terminate on actual end edges and retain the safety veto',()=>{
 for(const id of [430892180,560222952,446832754,446832756]){
  const edge=sourceLayers.bay.find(w=>w.id===id);
  const result=planSourceRoad(edge.points.map(p=>geo(...p)),{heightAt:bay.deckY,halfWidth:.012,clear:()=>true});
  const inputs={name:edge.name+' OSM '+id,result,width:.012,bay,geo,heightAt:bay.deckY,
   clear:()=>true,polygonSafe:p=>guard.polygonReasons(p).every(r=>r==='reserved-site:bay-deck')};
  const tie=deckTie(inputs);
  assert.ok(tie,String(id));
  const k=id===430892180||id===560222952?0:15;
  const a=bay.footprint[k],b=bay.footprint[k+1];
  for(const [x,y,z] of tie.rows.at(-1)){
   assert.ok(pointSegmentDistance([x,z],a,b)<1e-8);
   const t=Math.hypot(x-a[0],z-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1]);
   assert.ok(Math.abs(y-(bay.gradeAt(...a)*(1-t)+bay.gradeAt(...b)*t))<1e-8);
  }
  for(let i=1;i<tie.rows.length;i++)for(let j=0;j<3;j++){
   const [x,y,z]=tie.rows[i-1][j],[u,v,w]=tie.rows[i][j];
   assert.ok(Math.abs(y-v)<=.20*Math.hypot(x-u,z-w)+1e-7);
  }
  assert.equal(deckTie({...inputs,clear:()=>false}),null);
  assert.equal(deckTie({...inputs,polygonSafe:()=>false}),null);
 }
});
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {bridgeFrame} from '../scenic-v30/county-world-v562-model.js';
import {bridgeBands,medianFrame} from '../scenic-v30/bay-deck-ties-v596.js';
const g=new T.ShapeGeometry(new T.Shape(bay.footprint.map(([x,z])=>new T.Vector2(x,-z))));
g.rotateX(-Math.PI/2);
const pos=g.attributes.position,triangles=[];
for(let i=0;i<pos.count;i++)pos.setY(i,bay.gradeAt(pos.getX(i),pos.getZ(i)));
for(let i=0;i<g.index.count;i+=3)triangles.push([0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,g.index.getX(i+j)).toArray()));
const frame=medianFrame(bridgeFrame(bay.deck,bay.footprint,bay.gradeAt),bay.deck,geo,triangles);
const ties=[430892180,560222952,446832754,446832756].map(id=>{
 const edge=sourceLayers.bay.find(w=>w.id===id);
 const result=planSourceRoad(edge.points.map(p=>geo(...p)),{heightAt:bay.deckY,halfWidth:.012,clear:()=>true});
 return deckTie({name:edge.name+' OSM '+id,result,width:.012,bay,geo,heightAt:bay.deckY,clear:()=>true,polygonSafe:()=>true});
});
const bands=bridgeBands(ties,geo,triangles);

import {pavementHeight} from '../scenic-v30/provincial-seat-v596.js';
test('median supports land on the triangulated deck and clear both traffic strips',()=>{
 assert.ok(frame.clearance>.0005);
 assert.equal(frame.feet.length,2);
 assert.equal(frame.cables.length,9);
 for(const [x,y,z] of [...frame.feet,...frame.cables])
  assert.ok(Math.abs(pavementHeight([{geometry:g}],x,z)-y)<1e-6);
});
test('all four ramp stripe pairs reach the deck and missing surfaces veto paint',()=>{
 assert.ok(bands.length>500&&bands.flat(2).every(Number.isFinite));
 for(const {rows} of ties)for(const row of [rows[0],rows.at(-1)])for(const j of [0,2]){
  for(const fraction of [.68,.8]){
   const p=row[1].map((v,i)=>v+(row[j][i]-v)*fraction+(i===1?.004:0));
   assert.ok(bands.flat().some(q=>q.every((v,i)=>Math.abs(v-p[i])<1e-6)));
  }
 }
 assert.equal(bridgeBands(ties.slice(1),geo,triangles),null);
 assert.equal(bridgeBands(ties,geo,[]),null);
});

import {bayContactHeight} from '../scenic-v30/bay-deck-ties-v596.js';
test('deck contact follows rendered triangles, including the four approach lanes',()=>{
 const {base,support}=bayContactHeight(triangles,bay.deckY,()=>-Infinity);
 let worstBefore=0,worstAfter=0,below=0,above=0,samples=0;
 for(const face of triangles){
  for(let a=1;a<10;a++)for(let b=1;a+b<10;b++){
   const [x,y,z]=face[0].map((v,k)=>(a*v+b*face[1][k]+(10-a-b)*face[2][k])/10);
   const delta=bay.deckY(x,z)-y;
   if(delta>1e-5)above++;
   if(delta< -1e-5)below++;
   worstBefore=Math.max(worstBefore,Math.abs(delta));
   worstAfter=Math.max(worstAfter,Math.abs(base(x,z)-y),Math.abs(support(x,z)-y));
   samples++;
  }
 }
 console.log({samples,worstBefore,worstAfter,above,below});
 assert.equal(samples,1008);
 assert.ok(worstBefore>.001&&worstAfter<1e-8);
 for(const tie of ties){
  for(const [x,y,z] of tie.rows.at(-1)){
   // Probe just inside the cap to avoid sub-pixel Float32 edge rounding.
   const next=bay.deck[tie.id===430892180||tie.id===560222952?1:bay.deck.length-2];
   const t=.00001/Math.hypot(next[0]-x,next[1]-z);
   assert.ok(Math.abs(support(x+(next[0]-x)*t,z+(next[1]-z)*t)-y)<.00001);
  }
 }
});
test('outside asphalt, preserve the previous ground and raised road rules',()=>{
 const {base,support}=bayContactHeight(triangles,()=>.15,()=>.23);
 assert.equal(base(0,0),.15);
 assert.equal(support(0,0),.23);
 assert.equal(bayContactHeight([],()=>.1,()=>-Infinity).support(0,0),.1);
});
