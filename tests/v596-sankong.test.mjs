import test from 'node:test';
import assert from 'node:assert/strict';
import {geo} from '../scenic-v30/county-geography.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';
import {sankong,bridgeFaces,bayCrossing} from '../scenic-v30/sankong-v596.js';
const heightAt=()=>0,clear=()=>true;
const plans=[171702744,522537914,522537912,539567262].map(id=>{
 const w=sourceLayers.bay.find(w=>w.id===id);
 return {name:'road OSM '+id,result:planSourceRoad(w.points.map(p=>geo(...p)),{heightAt,clear,halfWidth:.012})};
});
test('both Sankong decks meet the actual road cross sections',()=>{
 const decks=sankong(plans,geo,heightAt,clear);
 assert.deepEqual(decks.map(d=>d.id),[430892177,430892178]);
 for(const [i,{rows,length}] of decks.entries()){
  assert.ok(length>.41&&length<.43);
  const a=plans[i*2].result.segments.at(-1),b=plans[i*2+1].result.segments[0];
  for(const [row,s,p] of [[rows[0],a,a.q],[rows.at(-1),b,b.p]]){
   for(const [j,[x,y,z]] of row.entries()){
    assert.ok(Math.hypot(x-p[0]-(j-1)*s.nx*.012,y-.052,z-p[1]-(j-1)*s.nz*.012)<1e-8);
   }
  }
 }
 const {asphalt,concrete}=bridgeFaces(decks);
 assert.ok(asphalt.length>0&&concrete.length===3*asphalt.length);
 assert.ok([...asphalt,...concrete].every(Number.isFinite));
});
test('missing or obstructed approaches and steep terrain suppress the pair',()=>{
 for(const p of plans)assert.equal(sankong(plans.filter(v=>v!==p),geo,heightAt,clear),null);
 assert.equal(sankong(plans,geo,heightAt,()=>false),null);
 assert.equal(sankong(plans,geo,x=>x,clear),null);
});
for(const [key,ids,adjacent] of [
 ['first',[1274413050,1274413052],[539567262,1274413049,1274413051,171702744]],
 ['sixth',[852338280,852338282],[224228580,416885053,308058457,852338281]]
])test(key+' bridge ends match all approach edges and cap the slope',()=>{
 const roads=adjacent.map(id=>{
  const w=sourceLayers.bay.find(w=>w.id===id);
  return {name:'road OSM '+id,result:planSourceRoad(w.points.map(p=>geo(...p)),{heightAt,clear,halfWidth:.012})};
 });
 const decks=bayCrossing(key,roads,geo,heightAt,clear);
 assert.deepEqual(decks.map(d=>d.id),ids);
 for(const [i,{rows}] of decks.entries()){
  const a=roads[i*2].result.segments.at(-1),b=roads[i*2+1].result.segments[0];
  for(const [row,s,p] of [[rows[0],a,a.q],[rows.at(-1),b,b.p]])
   for(const [j,[x,y,z]] of row.entries())
    assert.ok(Math.hypot(x-p[0]-(j-1)*s.nx*.012,y-.052,z-p[1]-(j-1)*s.nz*.012)<1e-8);
  for(let n=1;n<rows.length;n++)for(const [j,[x,y,z]] of rows[n].entries()){
   const [u,h,v]=rows[n-1][j];
   assert.ok(Math.abs(y-h)<=.16*Math.hypot(x-u,z-v));
  }
 }
 for(const p of roads)assert.equal(bayCrossing(key,roads.filter(v=>v!==p),geo,heightAt,clear),null);
});
