import {test} from 'node:test';import a from 'node:assert/strict';
import {sailingMarina} from '../bay-demo/bay-marina.js';
import {dockWings,marinaWalkGraph} from '../bay-demo/marina-walk-graph.js';
const g=sailingMarina(),walk=marinaWalkGraph(g),west=walk.pick(g.e-34,g.cantilever),east=walk.pick(g.e+34,g.cantilever);
test('only shaped timber deck is clickable; wet margins and tips are not traversed',()=>{
 a.equal(walk.pick(g.e+22,g.cantilever+6),null);
 a.equal(walk.pick(g.e-44,g.cantilever),null);
 a.equal(walk.point(west).y,g.deck);a.equal(walk.point(east).y,g.deck);
 const safe=walk.point(walk.pick(g.e+36.2,g.cantilever));a.equal(safe.e,g.e+dockWings.halfWidth-dockWings.walkInset);
});
test('going across the dock stays on the planks and crosses the central junction',()=>{
 let at=west,hub=false;for(let i=0;i<65&&at!==east;i++){
  const prev=walk.point(at);at=walk.step(at,east,1);const p=walk.point(at);
  a(Math.hypot(p.e-prev.e,p.n-prev.n)<=1.401);a.equal(p.n,g.cantilever);
  if(Math.abs(p.e-g.e)<1.5)hub=true;
 }
 a.equal(at,east);a(hub);
});
test('approach connects into the dock and from wing back to the approach',()=>{
 let at=0,seenRamp=false;for(let i=0;i<150&&at!==east;i++){
  at=walk.step(at,east,1);const p=walk.point(at);if(p.n>=g.start&&p.n<g.rampEnd)seenRamp=true;
 }
 a(seenRamp);a.equal(at,east);
 for(let i=0;i<150&&at!==0;i++)at=walk.step(at,0,1);
 a.equal(at,0);
});
