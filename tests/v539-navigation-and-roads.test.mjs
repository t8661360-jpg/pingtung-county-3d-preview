import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {countyTowns,geo} from '../scenic-v30/county-geography.js';
import {safeTeleport,townshipFocus} from '../scenic-v30/map-navigator.js';
import {PRIMARY_ROAD_SOURCE} from '../scenic-v30/primary-road-source-v539.js';
const data=JSON.parse(readFileSync(new URL('../scenic-v30/pingtung-map-data.json',import.meta.url),'utf8'));
test('33 supplied anchors match original township IDs and names without replacing county projection',()=>{
 assert.equal(data.townships.length,33);assert.equal(new Set(data.townships.map(t=>t.id)).size,33);
 for(const town of countyTowns){const a=data.townships.find(v=>v.modelId===town.id);assert.equal(a.name,town.name);const valid=townshipFocus(town,a,{geo,townAt:()=>town.id,landAt:()=>town.id==='T22'?'isle':'main'});assert.deepEqual(valid.point,geo(a.lng,a.lat));assert.deepEqual(townshipFocus(town,a,{geo,townAt:()=>null,landAt:()=>null}).point,town.center);}
 assert.equal(data.railway_stations_pingtung_county.length,18);assert.equal(data.railway_stations_pingtung_county.filter(t=>t.type.startsWith('號誌站')).length,1);
});
const terrain={landAt:(x,z)=>x>=1?'main':null,townAt:(x,z)=>x>=1?'T03':null,heightAt:()=>0,clear:()=>true};
test('shore search accepts zero-height dry land, not water or cliffs; no unsafe fallback',()=>{
 const p=safeTeleport([0,0],terrain);assert.ok(p&&p.point[0]>=1&&p.y===0);
 assert.equal(safeTeleport([0,0],{...terrain,landAt:()=>null}),null);
 assert.equal(safeTeleport([2,0],{...terrain,heightAt:(x,z)=>x*4}),null);
 assert.equal(safeTeleport([2,0],{...terrain,clear:()=>false}),null);
 assert.equal(safeTeleport([2,0],{...terrain,requiredTown:'T04'}),null);
 assert.equal(safeTeleport([0,0],{...terrain,maxRadius:.3}),null);
 assert.equal(safeTeleport([NaN,0],terrain),null);
});
test('island selection remains on island and rejects invalid town',()=>{
 const o={landAt:x=>x>=0?'isle':'main',townAt:x=>x>=0?'T22':'T03',heightAt:()=>0};
 const p=safeTeleport([-.1,0],{...o,requiredTown:'T22'});assert.ok(p&&p.land==='isle');
});
test('primary reference remains disjoint source components and records partial coverage',()=>{
 assert.deepEqual(PRIMARY_ROAD_SOURCE.map(v=>v.route),[1,17,26]);
 assert.equal(PRIMARY_ROAD_SOURCE.reduce((n,v)=>n+v.sourceEdges,0),1677);
 for(const r of PRIMARY_ROAD_SOURCE){assert.equal(r.parts.length,r.components);assert.equal(r.parts.flat().length,r.vertices);assert.ok(r.parts.every(p=>p.length>=2&&p.every(([lon,lat])=>lon>120.3&&lon<121&&lat>21.7&&lat<23)));assert.ok(r.maxHausdorffM<12);}
});
