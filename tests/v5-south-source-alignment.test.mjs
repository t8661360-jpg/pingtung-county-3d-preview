import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,mapToWorld,worldToMap,railwayPoints,railwayStations,modelRoads,FANGSHAN_PORTAL_WORLD} from '../scenic-v30/county-geography.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {portCountyEdge} from '../scenic-v30/fangliao-harbor-model.js';
import {hillsideRail,insideSurveyShore} from '../scenic-v30/south-hillside-rail.js';
import {southCorridorWidths} from '../scenic-v30/south-corridor-widths.js';
import {measureRoute,sampleRoute,distanceToRoute} from '../scenic-v30/county-world-model.js';
const polygon=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap).map(p=>mapToWorld(...p));
const land=(x,z)=>insideSurveyShore([x,z],polygon)?'main':null;
const road=modelRoads.find(r=>r.name.startsWith('台1線')).points;
const r=measureRoute(railwayPoints),review=hillsideRail(geo,railwayPoints,land,{shift:0}),w=southCorridorWidths(geo,railwayPoints,road);
test('source mode keeps the original line and portal, without the artificial eastward displacement',()=>{
 assert.ok(review.points.every(p=>distanceToRoute(p,railwayPoints)<1e-8));
 assert.ok(railwayPoints.some(p=>Math.hypot(p[0]-FANGSHAN_PORTAL_WORLD[0],p[1]-FANGSHAN_PORTAL_WORLD[1])<1e-9));
 for(const name of ['加祿','內獅','枋山']){
  const p=railwayStations.find(s=>s.name===name).point;
  assert.equal(land(...p),'main');assert.ok(distanceToRoute(p,railwayPoints)<.25);
 }
});
test('source-derived coastal centerline remains on existing simplified mainland',()=>{
 const north=geo(120.636,22.3305)[1],south=geo(120.636,22.2695)[1];let count=0;
 for(let d=0;d<r.length;d+=.03){const q=sampleRoute(r,d);if(q.z<=north||q.z>=south)continue;
  assert.equal(land(q.x,q.z),'main');count++;
 }
 assert.ok(count>800);
});
test('narrowed track envelope, including miniature train width, fits near parallel road without moving the centerline',()=>{
 let count=0;const north=geo(120.636,22.329)[1],south=geo(120.636,22.263)[1];
 for(let d=0;d<r.length;d+=.03){const q=sampleRoute(r,d),p=[q.x,q.z];if(q.z<north||q.z>south)continue;
  const gap=distanceToRoute(p,road);if(gap>.7)continue;
  assert.ok(w.rail(p)*.56<gap*.43+.003);
  count++;
 }
 assert.ok(count>100);
});
