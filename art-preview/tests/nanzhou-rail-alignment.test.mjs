import assert from 'node:assert/strict';
import {test} from 'node:test';
import {geo,railwayPoints,railwayStations} from '../scenic-v30/county-geography.js';
import {NANZHOU_LINK} from '../scenic-v30/nanzhou-rail-link.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
test('smoothly connects Kanding, Nanzhou and Zhenan on real alignment, not station shortcuts',()=>{
 const coord=p=>geo(...p);
 const first=coord(NANZHOU_LINK.line[0]),last=coord(NANZHOU_LINK.line.at(-1)),pin=coord(NANZHOU_LINK.trackAnchor);
 const at=p=>railwayPoints.findIndex(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8);
 assert.ok(at(first)>=0&&at(first)<at(pin)&&at(pin)<at(last));
 assert.equal(railwayPoints.filter(p=>Math.hypot(p[0]-last[0],p[1]-last[1])<1e-8).length,1);
 assert.ok(distanceToRoute(railwayStations.find(s=>s.name==='南州').point,railwayPoints)<.10);
 assert.ok(distanceToRoute(geo(120.508,22.491),railwayPoints)>1);
 let largest=0;
 for(let i=at(first)+1;i<at(last);i++){
  const [a,b,c]=railwayPoints.slice(i-1,i+2),inbound=Math.atan2(b[1]-a[1],b[0]-a[0]),outbound=Math.atan2(c[1]-b[1],c[0]-b[0]);
  largest=Math.max(largest,Math.abs(Math.atan2(Math.sin(outbound-inbound),Math.cos(outbound-inbound))));
 }
 assert.ok(largest<.15,'no sharp kink across north curve');
});
