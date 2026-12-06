import test from 'node:test';import assert from 'node:assert/strict';import {geo} from '../scenic-v30/county-geography.js';import {SEA_LL,RIVER_LL,LAGOON_LL,MARKET_LL,RECEIPT} from '../scenic-v30/waterfront-v524-data.js';import {waterfrontModel,exteriorWallSegments,inShape} from '../scenic-v30/waterfront-v524-model.js';
const w=waterfrontModel(geo);
test('sourced sea, lower river and lagoon retain finite vertices and classify known wet and dry sites',()=>{assert.deepEqual([SEA_LL.length,RIVER_LL.length,LAGOON_LL.length,MARKET_LL.length],[154,50,104,9]);assert.ok([SEA_LL,RIVER_LL,LAGOON_LL,MARKET_LL].flat(2).every(Number.isFinite));assert.equal(RECEIPT,'47583169729/15959815872');assert.ok(w.water(...geo(120.444,22.466)));assert.ok(w.water(...geo(120.4528,22.4738)));assert.ok(!w.water(...geo(120.44256,22.467916)));assert.ok(!w.water(...geo(120.43733,22.47047)));});
test('source bridge strips follow five actual mapped ways; market footprint remains land',()=>{assert.equal(w.bridges.length,5);for(const b of w.bridges){const a=b.line[0],z=b.line[1];assert.ok(w.bridgeY((a[0]+z[0])/2,(a[1]+z[1])/2)>.1);}assert.ok(w.market.every(p=>!w.water(...p)));});

test('water union removes only submerged edge fragments, including crossings within a long segment',()=>{
 const other={ring:[[-1,-1],[1,-1],[1,1],[-1,1]],bounds:[-1,-1,1,1]};
 assert.deepEqual(exteriorWallSegments([[-2,0],[2,0]],other),[[[-2,0],[-1,0]],[[1,0],[2,0]]]);
 const midpoint=([a,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const length=ss=>ss.reduce((s,[a,b])=>s+Math.hypot(b[0]-a[0],b[1]-a[1]),0);
 const chain=(p,closed)=>p.slice(0,p.length-(closed?0:1)).map((a,i)=>[a,p[(i+1)%p.length]]);
 assert.ok(w.coastWalls.length>0&&w.riverWalls.length>0);
 assert.ok(w.coastWalls.every(s=>!inShape(w.river,...midpoint(s))));
 assert.ok(w.riverWalls.every(s=>!inShape(w.sea,...midpoint(s))));
 assert.ok(length(w.riverWalls)<length(chain(w.river.ring,true)));
 assert.ok(length(w.coastWalls)<=length(chain(w.coast,false))+1e-8);
 // No rectangular extract boundaries are added to the coast wall.
 assert.deepEqual(w.coast[0],w.sea.ring[2]);
 assert.deepEqual(w.coast.at(-1),w.sea.ring[0]);
});
