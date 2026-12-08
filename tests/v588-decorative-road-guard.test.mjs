import test from 'node:test';import assert from 'node:assert/strict';
import {decorativeRoadGuard} from '../scenic-v30/decorative-road-guard-v588.js';
const road={points:[[0,0],[2,0]],halfWidth:.12,status:'horizontal-source'};
test('reserve source corridor before optional trees and street plots',()=>{
 const g=decorativeRoadGuard([road]);
 assert.equal(g.check(1,.2,.1,'tree'),false);
 assert.equal(g.check(1,.4,.1,'tree'),true);
 assert.equal(g.check(2.12,0,.03,'plot'),false);
 assert.equal(g.check(2.5,0,.1,'plot'),true);
 assert.deepEqual(g.audit().kinds,{tree:{checked:2,allowed:1,blocked:1},plot:{checked:2,allowed:1,blocked:1}});
 assert.equal(g.audit().fixedAnchorsMoved,false);assert.equal(g.audit().roadGeometryChanged,false);
});
test('reference-only lines stay reference-only, and source input is unchanged',()=>{
 const paths=[road,{points:[[0,5],[2,5]],halfWidth:.15,status:'horizontal-reference-only'}],before=JSON.stringify(paths),g=decorativeRoadGuard(paths);
 assert.equal(g.check(1,5,.1,'tree'),true);assert.equal(g.audit().sourcePaths,1);assert.equal(g.audit().referenceOnlyExcluded,1);
 assert.equal(JSON.stringify(paths),before);assert.equal(g.check(NaN,0,.1,'tree'),false);assert.equal(g.check(1,1,-1,'tree'),false);
 assert.throws(()=>decorativeRoadGuard(paths,.01));
});
