import test from 'node:test';
import assert from 'node:assert/strict';
import {detailModel} from '../scenic-v30/neishi-detail-model.js';
import {makeNeishiCreek} from '../scenic-v30/neishi-creek-model.js';
import {geo,modelRoads,railwayPoints} from '../scenic-v30/county-geography.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
test('detail stage preserves surveyed alignments and separates the two spans',()=>{
 const stage=detailModel(geo,()=>true,()=>.2,modelRoads.find(r=>r.name.startsWith('台1')).points,railwayPoints,makeNeishiCreek(geo));
 const {roadCross,railCross,road,rail,creeks}=stage;
 assert(road.length>30&&rail.length>30&&creeks.length);
 assert(Math.hypot(roadCross[0]-railCross[0],roadCross[1]-railCross[1])>.9);
 assert(distanceToRoute(roadCross,road)<.035);assert(distanceToRoute(railCross,rail)<.035);
 assert(distanceToRoute(roadCross,rail)>.50);assert(distanceToRoute(railCross,road)>.50);
 const back=stage.toWorld(...railCross),expected=geo(120.6410801,22.3097217);
 assert(Math.hypot(back[0]-expected[0],back[1]-expected[1])<1e-9);
});
