import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {roadGapLedger as geographicRoadGapLedger} from '../scenic-v30/road-clearance-ledger-v594.js';
import {roadGapLedger as continuityRoadGapLedger} from '../scenic-v30/continuity-v563.js';

test('county entry parses as a complete ES module and imports distinct geographic and legacy ledgers',()=>{
 const path=new URL('../scenic-v30/county-playtest.js',import.meta.url);
 const source=readFileSync(path,'utf8');
 const syntax=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8'});
 assert.equal(syntax.status,0,syntax.stderr);
 assert.match(source,/import \{sourceBuildingRoadClearance,roadGapLedger as geographicRoadGapLedger\} from '\.\/road-clearance-ledger-v594\.js/);
 assert.match(source,/import \{roadGapLedger\} from '\.\/continuity-v563\.js/);
 assert.match(source,/sourceRoadGapLedger=JSON\.stringify\(geographicRoadGapLedger\(roadPlans,geo\)\)/);
 assert.match(source,/roadGapLedger\(roadPlans,\[\.\.\.finishedRoads,dryTail\],roadSupport\.at,heightAt\)/);
});
test('both ledgers preserve same pending length but report different evidence',()=>{
 const plans=[{name:'fixture',result:{sourceLength:3,shownLength:1,pendingLength:2,unresolved:[{p:[0,0],q:[1,0],reason:'water-or-clearance'},{p:[1,0],q:[2,0],reason:'grade'}]}}];
 const geo=(lon,lat)=>[(lon-120.3)*366.24-94.08,(22.9-lat)*396.9-195.72];
 const g=geographicRoadGapLedger(plans,geo),c=continuityRoadGapLedger(plans,[[[0,0],[1,0]]],()=>.05,()=>0);
 assert.equal(g.routes[0].pendingLength,2);assert.equal(g.routes[0].spans.length,2);assert.equal(g.routes[0].pendingSegments,2);assert.ok(g.maxRoundTrip<1e-9);
 assert.equal(c[0].originalPendingLength,2);assert.equal(c[0].alignedExistingSurfaceCandidateLength,1);assert.equal(c[0].remainingUnresolvedLength,1);assert.equal(c[0].mode,'geometry-candidate-not-confirmed-route-or-grade');
});
