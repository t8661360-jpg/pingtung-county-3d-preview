import {dapengLagoon} from '../scenic-v30/dapeng-lagoon-model.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
import {bayCrossing} from '../scenic-v30/sankong-v596.js';
import {bayCycleLink,cycleBasin} from '../scenic-v30/yingxia-v596.js';
import {wetlandWalk,intakeAccess} from '../scenic-v30/bay-footway-v596.js';
import {inRing,segmentDistance,segmentRingDistance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
const heightAt=()=>0,clear=()=>true;
const roads=[539567262,1274413049,1274413051,171702744].map(id=>{
 const w=sourceLayers.bay.find(w=>w.id===id);
 return {name:'road OSM '+id,result:planSourceRoad(w.points.map(p=>geo(...p)),{heightAt,clear,halfWidth:.012})};
});
const bike=bayCycleLink(geo,heightAt),decks=bayCrossing('first',roads,geo,heightAt,clear);
test('wetland fork meets the bridge outside the basin and clears all three upper decks',()=>{
 const walk=wetlandWalk(geo,heightAt,bike,decks);
 assert.deepEqual(walk.gaps.map(g=>g.id),[1274413048,1274413050,1274413052]);
 assert.ok(walk.gaps.every(g=>g.gap>=.006));
 assert.deepEqual(walk.path[5],walk.branch[0]);
 assert.deepEqual(walk.path[1],geo(120.4883748,22.4434534));
 assert.ok(inRing(walk.focus,cycleBasin(geo)));
 assert.ok(!inRing(walk.path[5],cycleBasin(geo)));
 assert.ok(walk.faces.flat(2).every(Number.isFinite));
});
test('do not render a walk with missing decks or insufficient headroom',()=>{
 assert.equal(wetlandWalk(geo,heightAt,null,decks),null);
 assert.equal(wetlandWalk(geo,heightAt,bike,decks.slice(1)),null);
 assert.equal(wetlandWalk(geo,()=>.02,bike,decks),null);
});
test('all 73 wetland segments are reachable via exact shared vertices',()=>{
 const {path,branch,links}=wetlandWalk(geo,heightAt,bike,decks);
 const reached=new Set([...path,...branch].map(p=>p.join()));
 assert.equal(links.reduce((n,l)=>n+l.points.length-1,0),73);
 const pending=new Set(links);
 while(pending.size){
  const next=[...pending].find(l=>l.points.some(p=>reached.has(p.join())));
  assert.ok(next,'isolated wetland walk');
  next.points.forEach(p=>reached.add(p.join()));
  pending.delete(next);
 }
});
test('eight seasonal basin footprints stay separate and clear full trail widths',()=>{
 const {path,branch,links,basins}=wetlandWalk(geo,heightAt,bike,decks);
 assert.equal(basins.length,8);
 assert.equal(basins.reduce((n,b)=>n+b.ring.length,0),84);
 for(const {ring,id} of basins){
  for(const other of basins)if(other.id!==id)assert.ok(ringDistance(ring,other.ring)>0);
  for(const line of [path,branch,...links.map(l=>l.points)]){
   for(let i=1;i<line.length;i++)assert.ok(segmentRingDistance(line[i-1],line[i],ring)>.003);
  }
 }
});
test('pond circuit closes across the intake bridge and joins the existing wetland access',()=>{
 const bay=dapengLagoon(geo);
 const {path,intakeSite:{loop,short,cross,canal,sideWalls}}=wetlandWalk(geo,heightAt,bike,decks,bay.water);
 assert.deepEqual(path[0],loop[9]);
 assert.deepEqual(loop[0],short.at(-1));
 assert.deepEqual(loop.at(-1),short[0]);
 assert.deepEqual(cross,[loop[12],loop[6]]);
 assert.deepEqual(sideWalls.map(w=>w[1]),[short[2],short[1]]);
 assert.equal(segmentDistance(short[1],short[2],...canal),0);
 assert.ok(bay.water(...canal[0])&&!bay.water(...canal[1]));
});
test('all pond path edges clear the restored shoreline and intake pond',()=>{
 const bay=dapengLagoon(geo);
 const {loop,cross,short,pond}=wetlandWalk(geo,heightAt,bike,decks,bay.water).intakeSite;
 assert.equal(loop.length,24);
 assert.equal(pond.length,19);
 for(const line of [loop,cross,short])for(let i=1;i<line.length;i++){
  assert.ok(segmentRingDistance(line[i-1],line[i],bay.outline)>.003);
  assert.ok(segmentRingDistance(line[i-1],line[i],pond)>.003);
 }
});
test('intake footway meets the bike lane and stops before the median link',()=>{
 const {loop}=wetlandWalk(geo,heightAt,bike,decks).intakeSite;
 const link=intakeAccess(geo,heightAt,loop,bike,roads);
 assert.ok(link);
 assert.deepEqual(link.points.slice(0,2),[loop[14],bike.points[9]]);
 assert.equal(link.strips.length,3);
 assert.equal(link.strips[0][1][0][1],.012);
 for(const strip of link.strips)for(const [a,b] of strip){
  assert.ok(Math.abs(b[1]-.052)<.0006);
  if(strip!==link.strips[0])assert.ok(Math.abs(a[1]-.052)<.0006);
 }
});
test('no floating connector if either carriageway is missing',()=>{
 const {loop}=wetlandWalk(geo,heightAt,bike,decks).intakeSite;
 for(const id of [539567262,171702744])
  assert.equal(intakeAccess(geo,heightAt,loop,bike,roads.filter(r=>!r.name.endsWith(String(id)))),null);
});
test('east wetland spur stops before basin 3060 and the fishpond gap remains open',()=>{
 const bay=dapengLagoon(geo);
 const {links,basins}=wetlandWalk(geo,heightAt,bike,decks,bay.water);
 const basin=basins.find(b=>b.id===1274413060).ring;
 const spur=links.find(l=>l.id===1028558094);
 assert.ok(inRing(geo(120.4920499,22.4429634),basin));
 assert.ok(spur.dryFraction>.951&&spur.dryFraction<.952);
 assert.ok(Math.abs(segmentRingDistance(...spur.points,basin)-.006)<1e-8);
 const parts=links.filter(l=>l.id===1028558087);
 assert.deepEqual(parts.map(l=>l.points.length),[6,3]);
 assert.deepEqual(parts[0].points.at(-1),geo(120.4914306,22.4432505));
 assert.deepEqual(parts[1].points[0],geo(120.4922838,22.443477));
 assert.deepEqual(parts[1].points[1],spur.points[0]);
});
test('east wetland paths stay off the lagoon and surrounding highway alignments',()=>{
 const bay=dapengLagoon(geo);
 const {links}=wetlandWalk(geo,heightAt,bike,decks,bay.water);
 const lines=sourceLayers.bay.map(w=>w.points.map(p=>geo(...p)));
 let length=0;
 for(const l of links.slice(6))for(let i=1;i<l.points.length;i++){
  const a=l.points[i-1],b=l.points[i];
  length+=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let k=0;k<=15;k++)assert.ok(!bay.water(...a.map((x,j)=>x+(b[j]-x)*k/15)));
  for(const line of lines)for(let j=1;j<line.length;j++)
   assert.ok(segmentDistance(a,b,line[j-1],line[j])>.07);
 }
 assert.ok(Math.abs(length-2.7391822)<1e-6);
});
