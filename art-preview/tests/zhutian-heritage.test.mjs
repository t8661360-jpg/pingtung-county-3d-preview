import assert from 'node:assert/strict';
import test from 'node:test';
import {ZHUTIAN_HERITAGE,placeZhutianHeritage,zhutianFootprint} from '../scenic-v30/zhutian-heritage-layout.js';
import {geo,railwayPoints,modelRoads,NORTH_RAIL_TRACK} from '../scenic-v30/county-geography.js';
import {measureRoute,distanceToRoute,hasClearFootprint} from '../scenic-v30/county-world-model.js';
import {makeNorthRailProfile} from '../scenic-v30/pingtung-north-rail-profile.js';
const profile=makeNorthRailProfile(measureRoute(railwayPoints),NORTH_RAIL_TRACK);
const section=profile.section(profile.zhutian), current=[section.x,section.z];
const anchor=geo(...ZHUTIAN_HERITAGE.at);
test('wooden heritage property remains on its historic side, outside modern track and roadway buffers',()=>{
 const routes=[{points:railwayPoints,halfWidth:.48,buffer:.55},...modelRoads.map(r=>({points:r.points,halfWidth:.69,buffer:.55}))];
 const lot=placeZhutianHeritage(anchor,current,section.heading,points=>points.every(point=>hasClearFootprint(point,0,routes)));
 assert.ok(lot);
 assert.ok((lot.x-current[0])*(anchor[0]-current[0])+(lot.z-current[1])*(anchor[1]-current[1])>0);
 assert.ok(zhutianFootprint(lot.x,lot.z,section.heading).every(p=>distanceToRoute(p,railwayPoints)>=1.03));
 assert.ok(lot.placementDisplacement<4.2);
});
test('does not invent an opposite-side property when drawing on this side is infeasible',()=>{
 assert.equal(placeZhutianHeritage(anchor,current,section.heading,()=>false),null);
 assert.equal(placeZhutianHeritage(current,current,section.heading,()=>true),null);
});
