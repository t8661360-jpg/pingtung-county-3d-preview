import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {loadWorldcover,planCoverScenery} from '../scenic-v30/worldcover-v530-model.js';
import {TAI9_EAST,planSourceRoad} from '../scenic-v30/source-road-v530.js';
import {geo,countyTowns} from '../scenic-v30/county-geography.js';
import {waterfrontModel} from '../scenic-v30/waterfront-v524-model.js';
import {dapengLagoon} from '../scenic-v30/dapeng-lagoon-model.js';
import {isMouthSegment,WATER_LEVEL} from '../scenic-v30/dapeng-v530-source.js';
test('WorldCover exact decoded grid, coverage and source classes',async()=>{
 const c=await loadWorldcover();assert.equal(c.grid.length,88000);assert.equal(createHash('sha256').update(c.grid).digest('hex'),'3efc4256aa94a69d22157ac0023d5c3f0b30ec71afef1dd396d4526f2313e36c');assert.equal(c.counts[40],2773);assert.equal(c.counts[50],2899);assert.equal(c.counts[10],40891);assert.equal(c.sample(0,0),0);
 const scene=planCoverScenery(c,{geo,heightAt:()=>0,landAt:()=> 'main',clear:()=>true,mobile:true});
 for(const [arr,k] of [[scene.fields,40],[scene.buildings,50],[scene.trees,10]]){assert.ok(arr.length>100);assert.ok(arr.every(p=>c.grid[p.j*c.w+p.i]===k));}
 const none=planCoverScenery(c,{geo,heightAt:()=>0,landAt:()=> 'main',clear:()=>false});assert.equal(none.fields.length+none.buildings.length+none.trees.length,0);
});
test('source outlet shares exact edge with lagoon, no artificial wall across mouth',()=>{
 const w=waterfrontModel(geo),b=dapengLagoon(geo);assert.deepEqual(w.mouth,b.mouth);assert.equal(WATER_LEVEL,-.73);assert.equal(b.footprint.length,30);
 assert.ok(w.coastWalls.every(([a,b])=>!isMouthSegment(a,b,w.mouth)));assert.ok(w.lagoonWalls.every(([a,b])=>!isMouthSegment(a,b,w.mouth)));
 assert.ok(b.withinDeck(...geo(120.45483,22.4492)));assert.ok(w.coast.length>155);
});
test('new horizontal route nine from source graph, unresolved spans stay unpainted',()=>{
 assert.equal(TAI9_EAST.points.length,75);assert.ok(TAI9_EAST.joinGapM<.03&&TAI9_EAST.maxSampleDeviationM<10);
 const p=planSourceRoad([[0,0],[1,0],[2,0]],{heightAt:()=>0,clear:x=>x<.8});assert.ok(p.shown>0&&p.pending>0);
 assert.equal(planSourceRoad([[0,0],[2,0]],{heightAt:x=>x*3,clear:()=>true}).shown,0);
});
test('both sides of each revised administrative boundary contain the same source vertices',()=>{
 for(const [ids,vertex] of [[['T02','T12'],'334.813,388.499'],[['T19','T03'],'246.911,508.839']]])for(const id of ids)assert.ok(countyTowns.find(t=>t.id===id).shape.includes(vertex));
 assert.equal(countyTowns.length,33);
});
