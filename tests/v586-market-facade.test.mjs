import test from 'node:test';import assert from 'node:assert/strict';
import {marketFacadePlan,MARKET_FACADE_COLORS} from '../scenic-v30/market-facade-v586.js';
import {MARKET_LL} from '../scenic-v30/waterfront-v524-data.js';
import {geo} from '../scenic-v30/county-geography.js';
import {pointSegmentDistance} from '../scenic-v30/footprint-support-v566.js';
test('archived nine-point market wall remains exactly on the original perimeter and height',()=>{
 const ring=MARKET_LL.map(p=>geo(...p)),before=JSON.stringify(ring),p=marketFacadePlan(ring);
 assert.equal(p.edges,9);assert.equal(p.sourceRingUnchanged,true);assert.equal(p.engineeringSurvey,false);assert.equal(JSON.stringify(ring),before);
 assert.ok(p.bays>=9&&p.signPanels>0&&p.areaError<1e-10);
 assert.equal(p.quads.length,p.bays*9);assert.equal(Object.values(p.kinds).reduce((a,b)=>a+b,0),p.quads.length);
 for(const q of p.quads){assert.ok(q.area>0&&MARKET_FACADE_COLORS[q.kind]);for(const [x,y,z] of q.vertices){assert.ok(pointSegmentDistance([x,z],ring[q.edge],ring[(q.edge+1)%ring.length])<1e-10);assert.ok(y>=p.bottom-1e-10&&y<=p.top+1e-10);}}
});
test('reversed/short edges remain complete and do not invent openings or extensions',()=>{
 const ring=[[0,0],[.012,0],[.4,.05],[.4,.2],[0,.2]],a=marketFacadePlan(ring),b=marketFacadePlan([...ring].reverse());
 assert.ok(a.areaError<1e-10&&b.areaError<1e-10);assert.ok(Math.abs(a.wallArea-b.wallArea)<1e-10);
 assert.equal(a.bays,b.bays);assert.equal(a.signPanels,b.signPanels);
});
test('invalid footprint or height is not fabricated',()=>{
 assert.equal(marketFacadePlan([[0,0],[0,0],[1,1]]),null);
 assert.equal(marketFacadePlan([[0,0],[1,0],[1,1]],.1,.01),null);
 assert.equal(marketFacadePlan([[0,0],[1,0],[NaN,1]]),null);
});
