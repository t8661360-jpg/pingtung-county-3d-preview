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
