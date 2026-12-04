import a from 'node:assert/strict';
import test from 'node:test';
import {stationPlatformLayout} from '../scenic-v30/county-station-clearance.js';
import {southFoothillSurface} from '../scenic-v30/south-foothill-surface.js';
import {geo,railwayPoints,modelRoads,railwayStations} from '../scenic-v30/county-geography.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
test('forms a visible actual terrain broad slope while actual road and rail centers remain clear',()=>{
 const roads=[{points:railwayPoints,halfWidth:.48,buffer:.55},...modelRoads.map(x=>({points:x.points,halfWidth:.69,buffer:.55}))];
 const h=southFoothillSurface(geo,()=> 'main',roads);
 a(h.max>1.3&&h.faces.length>800);
 for(const p of [geo(120.64331,22.30617),...railwayPoints,...modelRoads[0].points])a(h.heightAt(...p)<.001);
 const dry=southFoothillSurface(geo,()=>null,roads);
 a.equal(dry.faces.length,0);a.equal(dry.max,0);
});
test('platform fits alongside a curved rail, or is not added where there is no safe side',()=>{
 const rail=[[0,-4],[0,0],[.2,4]],roads=[{points:[[-1.63,-5],[-1.63,5]],halfWidth:.55}];
 const fit=stationPlatformLayout([.10,.7],rail,roads,()=>true);
 a(fit);
 a(fit.probes.every(p=>distanceToRoute(p,rail)>.59));
 a(fit.probes.every(p=>distanceToRoute(p,roads[0].points)>.64));
 a.equal(stationPlatformLayout([.1,.7],rail,roads,()=>false),null);
});
