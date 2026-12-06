import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,modelRoads,modelFerry} from '../scenic-v30/county-geography.js';
import {dapengLagoon,BAY_GPS_OUTLINE} from '../scenic-v30/dapeng-lagoon-model.js';
const b=dapengLagoon(geo),m=geo(120.45483,22.4492);
test('Bay basin and defined entrance preserve island crossing and existing road vertices',()=>{
 assert.ok(b.water(...b.center)&&!b.withinDeck(...b.center));
 assert.ok(!b.water(...b.promenade));
 assert.ok(b.water(...m)&&b.withinDeck(...m)&&b.deckY(...m)>.3);
 assert.ok(!b.water(...b.deck[0])&&!b.water(...b.deck.at(-1)));
 assert.ok(b.deckY(...b.deck[0])<.3&&b.deckY(...b.deck.at(-1))<.3);
 assert.ok(modelFerry.every(p=>!b.water(...p)));
 assert.ok(modelRoads.every(r=>r.points.every(p=>!b.water(...p))));
});
test('source tracing keeps the lagoon at the correct geographical scale',()=>{
 const [lon0,lat0]=BAY_GPS_OUTLINE[0],p=BAY_GPS_OUTLINE.map(([lon,lat])=>[(lon-lon0)*111320*Math.cos(lat0*Math.PI/180),(lat-lat0)*111320]);
 const area=Math.abs(p.reduce((sum,[x,z],i)=>sum+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))/2;
 assert.ok(area>4.35e6&&area<4.55e6,`OSM mapped water area approximately 444ha; official 532ha uses a different extent (${Math.round(area)})`);
});
