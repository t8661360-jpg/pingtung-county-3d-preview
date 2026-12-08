import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceBuildingRoadClearance,roadGapLedger} from '../scenic-v30/road-clearance-ledger-v594.js';
const f={kind:'source-harbor-building',sourceId:'one',point:[0,0],radius:Math.hypot(1,.2),ring:[[-1,-.2],[1,-.2],[1,.2],[-1,.2]]};
test('exact source building permits only circle false positives and preserves other reservations',()=>{
 const c=sourceBuildingRoadClearance([f]);
 assert.equal(c.blocks(f,0,.7,.025),false);assert.equal(c.blocks(f,0,.23,.025),true);assert.equal(c.blocks(f,0,0,.025),true);
 assert.equal(c.blocks({...f,sourceId:'unrelated'},0,.7,.025),true);assert.equal(c.blocks({...f,radius:1.5},0,.7,.025),true);
 assert.equal(c.blocks({x:0,z:0,radius:1},0,.7,.025),true);
 assert.deepEqual(c.audit().sourceIds,['one']);
});
test('full road strip and turn polygon reject crossings even between point samples',()=>{
 const c=sourceBuildingRoadClearance([f]);
 assert.deepEqual(c.polygonReasons([[-2,-.1],[2,-.1],[2,.1],[-2,.1]]),['source-building:one']);
 assert.deepEqual(c.polygonReasons([[-2,.24],[2,.24],[2,.3],[-2,.3]]),['source-building:one']);
 assert.deepEqual(c.polygonReasons([[-2,.26],[2,.26],[2,.3],[-2,.3]]),[]);
 assert.deepEqual(c.polygonReasons([[0,0],[1,1]]),['invalid-road-polygon']);
});
test('exact missing length, contiguous intervals, nonbridging and affine inverse round trip',()=>{
 const geo=(lon,lat)=>[(lon-120.3)*366.24-94.08,(22.9-lat)*396.9-195.72];
 const unresolved=[{p:[0,0],q:[1,0],reason:'grade'},{p:[1,0],q:[2,0],reason:'grade'},{p:[3,0],q:[4,0],reason:'grade'},{p:[4,0],q:[5,0],reason:'water-or-clearance'}];
 const r=roadGapLedger([{name:'test',result:{unresolved,pendingLength:4}}],geo);
 assert.equal(r.routes[0].spans.length,3);assert.equal(r.routes[0].spans[0].segments,2);assert.equal(r.routes[0].pendingLength,4);
 assert.equal(r.routes[0].pendingSegments,4);assert.ok(r.maxRoundTrip<1e-9);
 assert.equal(r.sourceCoordinatesDerived,true);assert.equal(r.units,'model-units-not-metres');
 assert.throws(()=>roadGapLedger([{name:'bad',result:{unresolved,pendingLength:5}}],geo));
});
