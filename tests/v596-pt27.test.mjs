import test from 'node:test';
import assert from 'node:assert/strict';
import {districtHalls} from '../scenic-v30/civic-footprints-v596.js';
import {geo} from '../scenic-v30/county-geography.js';
import {EXTRA_PROVINCIAL} from '../scenic-v30/extra-provincial-source.js';
import {pt27Frontages} from '../scenic-v30/pt27-frontages-v596.js';
import {planSourceRoad,sourceRoadJoins} from '../scenic-v30/source-road-v530.js';
import {ringDistance} from '../scenic-v30/footprint-support-v566.js';
import {drapeRoadSpan} from '../scenic-v30/surface-detail-v565.js';

const points=EXTRA_PROVINCIAL.find(p=>p.route===27).points.map(p=>geo(...p));
const halfWidth=.072,road={points,halfWidth};
const fronts=pt27Frontages(geo,road,districtHalls);
test('only verified highway 27 frontages qualify and a shifted road fails closed',()=>{
 assert.equal(points.length,87);
 assert.deepEqual(districtHalls.filter(fronts.supports).map(h=>h.town),['T11','T17']);
 const hall=districtHalls.find(h=>h.town==='T17');
 assert.ok(!pt27Frontages(geo,{...road,points:hall.ring.map(p=>geo(...p))},districtHalls).supports(hall));
 assert.equal(fronts.widthAt(points[0]),halfWidth);
});
test('tapered pavement and corner faces clear both walls without truncating the centerline',()=>{
 const flat=()=>0,clear=()=>true;
 const plan=planSourceRoad(points,{heightAt:flat,clear,halfWidth,widthAt:fronts.widthAt});
 assert.equal(plan.pending,0);
 for(const [i,s] of plan.segments.entries()){
  if(i)assert.ok(Math.abs(plan.segments[i-1].endWidth-s.startWidth)<1e-9);
  const patch=drapeRoadSpan(s,flat);
  fronts.inspect(patch);
  const [x,,z]=patch.vertices[0];
  assert.ok(Math.abs(Math.hypot(x-s.p[0],z-s.p[1])-s.startWidth)<1e-9);
 }
 const turns=sourceRoadJoins(plan.segments,clear);
 assert.equal(turns.rejected,0);
 for(const h of districtHalls.filter(fronts.supports)){
  const ring=h.ring.map(p=>geo(...p));
  assert.ok(turns.joins.every(poly=>ringDistance(poly,ring)>.005));
 }
 for(const site of fronts.receipt()){
  assert.ok(site.spans>0&&site.minGap>site.margin);
  assert.ok(site.centerGap<halfWidth);
  assert.ok(Math.abs(site.minGap-(site.centerGap-site.half))<1e-7);
 }
});
test('frontage pavement slopes back to overview level and skirts meet terrain',()=>{
 const flat=()=>0;
 const plan=planSourceRoad(points,{heightAt:flat,clear:()=>true,halfWidth,widthAt:fronts.widthAt});
 let near=0;
 for(const s of plan.segments){
  if(s.startWidth===halfWidth&&s.endWidth===halfWidth)continue;
  const patch=drapeRoadSpan(s,(x,z)=>fronts.liftAt(x,z)-.052,.052,flat);
  assert.ok(patch.skirts.every(face=>face.some(p=>p[1]===0)));
  assert.ok(patch.vertices.every(([x,y,z])=>Math.abs(y-fronts.liftAt(x,z))<1e-9));
  if(patch.vertices.every(p=>p[1]<.011))near++;
 }
 assert.ok(near>=4);
 assert.equal(fronts.liftAt(...points[0]),.052);
});
