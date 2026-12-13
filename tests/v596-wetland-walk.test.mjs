import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
import {bayCrossing} from '../scenic-v30/sankong-v596.js';
import {bayCycleLink,cycleBasin} from '../scenic-v30/yingxia-v596.js';
import {wetlandWalk} from '../scenic-v30/bay-footway-v596.js';
import {inRing,segmentRingDistance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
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
test('all 23 new wetland segments are reachable via exact shared vertices',()=>{
 const {path,branch,links}=wetlandWalk(geo,heightAt,bike,decks);
 const reached=new Set([...path,...branch].map(p=>p.join()));
 assert.equal(links.reduce((n,l)=>n+l.points.length-1,0),23);
 const pending=new Set(links);
 while(pending.size){
  const next=[...pending].find(l=>l.points.some(p=>reached.has(p.join())));
  assert.ok(next,'isolated wetland walk');
  next.points.forEach(p=>reached.add(p.join()));
  pending.delete(next);
 }
});
test('six seasonal basin footprints stay separate and clear full trail widths',()=>{
 const {path,branch,links,basins}=wetlandWalk(geo,heightAt,bike,decks);
 assert.equal(basins.length,6);
 assert.equal(basins.reduce((n,b)=>n+b.ring.length,0),60);
 for(const {ring,id} of basins){
  for(const other of basins)if(other.id!==id)assert.ok(ringDistance(ring,other.ring)>0);
  for(const line of [path,branch,...links.map(l=>l.points)]){
   for(let i=1;i<line.length;i++)assert.ok(segmentRingDistance(line[i-1],line[i],ring)>.003);
  }
 }
});
