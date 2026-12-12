import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceBuildingRoadClearance} from '../scenic-v30/road-clearance-ledger-v594.js';
import {planSourceRoad} from '../scenic-v30/source-road-v530.js';

test('a grazing site between samples blocks only the conflicting part of the strip',()=>{
 const site={point:[.04,.249],radius:.1};
 const guard=sourceBuildingRoadClearance([],[site]);
 const opts={heightAt:()=>0,halfWidth:.1,step:.16,refineClearance:3,
  clear:(x,z,r)=>!guard.blocks(site,x,z,r)};
 const line=[[0,0],[.32,0]];
 assert.equal(planSourceRoad(line,opts).pendingLength,0);
 const result=planSourceRoad(line,{...opts,clearPolygon:p=>!guard.polygonReasons(p).length});
 assert.ok(result.pendingLength>0&&result.shownLength>=.16);
 assert.ok(Math.abs(result.pendingLength+result.shownLength-.32)<1e-9);
 assert.ok(result.segments.every(s=>s.q[0]<.04||s.p[0]>.04));
});
test('turn faces protect enclosed and tangent reservations, keeping exact harbor polygons',()=>{
 const harbor={kind:'source-harbor-building',sourceId:'a',point:[0,0],radius:2,ring:[[-1,-.1],[1,-.1],[1,.1],[-1,.1]]};
 const face=[[0,.5],[1,.5],[0,1]];
 const guard=sourceBuildingRoadClearance([harbor],[harbor,{point:[.1,.6],radius:.05},{point:[.4,.35],radius:.1},{point:[.4,.349],radius:.1}]);
 assert.deepEqual(guard.polygonReasons(face),['reserved-site:1','reserved-site:2']);
 assert.equal(guard.audit().reservedCircles,3);
});
