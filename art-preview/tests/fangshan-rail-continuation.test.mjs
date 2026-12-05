import test from 'node:test';
import assert from 'node:assert/strict';
import {FANGSHAN_ANCHOR,FANGSHAN_PORTAL,FANGSHAN_MAPPED_EAST} from '../scenic-v30/fangshan-rail-continuation.js';
import {railwayPoints,railwayStations,geo,FANGSHAN_PORTAL_WORLD} from '../scenic-v30/county-geography.js';
import {measureRoute} from '../scenic-v30/county-world-model.js';
test('Fangshan is not the end; line continues east into a concealed gameplay turn',()=>{
 const i=p=>railwayPoints.findIndex(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8);
 const route=measureRoute(railwayPoints),s=i(geo(...FANGSHAN_ANCHOR)),portal=i(FANGSHAN_PORTAL_WORLD),end=i(geo(...FANGSHAN_MAPPED_EAST.at(-1)));
 assert.ok(s>=0&&s<portal&&portal<end);assert.ok(FANGSHAN_PORTAL[0]>FANGSHAN_ANCHOR[0]);
 assert.ok(route.prefix[portal]-route.prefix[s]>4);assert.ok(route.prefix[end]-route.prefix[portal]>9.5);
 assert.ok(route.prefix[end]-1-4*1.82>route.prefix[portal]+1.28,"the entire V4.8 train is hidden when direction changes");
 assert.equal(railwayStations.some(s=>s.name==='枋野'),false);
});
