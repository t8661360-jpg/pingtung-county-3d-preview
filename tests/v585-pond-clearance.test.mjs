import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPPED_PONDS,planMappedPonds} from '../scenic-v30/mapped-ponds-v557.js';
import {polygonCellCover} from '../scenic-v30/continuity-v563.js';
import {geo} from '../scenic-v30/county-geography.js';
const base={geo:(x,z)=>[x,z],landAt:()=> 'main',heightAt:()=>0,clear:()=>true};
const diagonal={id:1,ring:[[0,0],[1.2,1.2],[1.3,1.1],[.1,-.1]]};
const insideBand=(x,z,r)=>Math.abs(x-z)+Math.SQRT2*r<=.34;
const obstacle=(x,z,r)=>insideBand(x,z,r)&&Math.hypot(x-.65,z-.55)>r+.01;
test('recover conservative diagonal cells, never actual obstacle',()=>{
 const coarse=polygonCellCover(diagonal.ring,insideBand);assert.equal(coarse.ok,false);assert.equal(coarse.reason,'clearance');
 const fit=planMappedPonds([diagonal],{...base,clear:insideBand});
 assert.equal(fit.rendered,1);assert.equal(fit.clearanceAudit.exactRecovered,1);assert.deepEqual(fit.ponds[0].ring,diagonal.ring);assert.equal(fit.clearanceAudit.margin,.025);
 const blocked=planMappedPonds([diagonal],{...base,clear:obstacle,diagnose:()=> 'fixture-obstacle'});
 assert.equal(blocked.rendered,0);assert.equal(blocked.ledger[0].reason,'fixture-obstacle');assert.ok(blocked.ledger[0].exact.failedPoint);
});
test('all 249 archived rings accounted for, no source relocation',()=>{
 const p=planMappedPonds(MAPPED_PONDS,{...base,geo});
 assert.equal(p.source,249);assert.equal(p.ledger.length,249);assert.equal(p.rendered,248);assert.equal(p.rejected.overlap,1);assert.equal(new Set(p.ledger.map(x=>x.id)).size,249);
 const sourceById=new Map(MAPPED_PONDS.map(x=>[x.id,x]));for(const q of p.ponds)assert.deepEqual(q.ring,sourceById.get(q.id).ring.map(a=>geo(...a)));
 assert.equal(p.ledger.reduce((n,e)=>n+e.sourceVertices,0),1503);
});
test('retain terrain, unknown data and exact-cell budget gates',()=>{
 assert.equal(planMappedPonds([diagonal],{...base,landAt:()=>null}).ledger[0].reason,'not-mainland');
 assert.equal(planMappedPonds([diagonal],{...base,heightAt:()=>NaN}).ledger[0].reason,'unknown-height');
 assert.equal(planMappedPonds([diagonal],{...base,heightAt:x=>x}).ledger[0].reason,'terrain-range');
 const big={id:2,ring:[[0,0],[3,0],[3,3],[0,3]]};const p=planMappedPonds([big],{...base,clear:()=>false});
 assert.equal(p.rendered,0);assert.equal(p.clearanceAudit.budgetRejected,1);assert.equal(p.ledger[0].reason,'refine-budget');
});
