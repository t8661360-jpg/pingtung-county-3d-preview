import test from 'node:test';import a from 'node:assert/strict';
import {geo,modelRoads,railwayPoints,NORTH_RAIL_TRACK,DONGGANG_PROVINCE1_BRIDGE} from '../scenic-v30/county-geography.js';
import {makeDonggangMidRiver,DONGGANG_RAIL_CROSSING} from '../scenic-v30/donggang-mid-river-model.js';
import {densifyRoute,projectedBridgeElevation} from '../scenic-v30/route-rounded-corners.js';
import {measureRoute} from '../scenic-v30/county-world-model.js';
import {makeNorthRailProfile} from '../scenic-v30/pingtung-north-rail-profile.js';
test('the sample uses the sourced alignment and carries the corrected Tai 1 road on its bridge',()=>{
 const m=makeDonggangMidRiver(geo);
 a.deepEqual(m.center,geo(...DONGGANG_RAIL_CROSSING)); a(m.sample(...m.center)); a(m.points.length>34);
 let onDeck=0; for(const road of modelRoads)for(const pt of densifyRoute(road.points,.06))if(m.sample(...pt)){a.match(road.name,/^台1線/);a(projectedBridgeElevation(pt,DONGGANG_PROVINCE1_BRIDGE,.57)>.18);onDeck++;}
 a(onDeck>8);a(m.lengths.at(-1)>30);
 const chao=NORTH_RAIL_TRACK.anchors['潮州']; a(!m.sample(...chao));
});
test('a true local river crossing is under the raised line, without changing rail position',()=>{
 const m=makeDonggangMidRiver(geo),rail=measureRoute(railwayPoints),profile=makeNorthRailProfile(rail,NORTH_RAIL_TRACK);
 const samples=densifyRoute(railwayPoints,.06),wet=samples.filter(p=>m.sample(...p));
 a(wet.length>3);a(wet.length<26);
 a(profile.chao>profile.zhutian);a(profile.height((profile.chao+profile.zhutian)/2)>1.2);
 a(m.halfWidth(0)<.001);a(m.halfWidth(m.lengths.at(-1))<.001);
});
test('Tai 1 playable bridge deck stays dry without permitting other parts of the river',()=>{
 const m=makeDonggangMidRiver(geo),path=modelRoads.find(x=>x.name.startsWith('台1線'));
 const isDeck=(x,z)=>projectedBridgeElevation([x,z],DONGGANG_PROVINCE1_BRIDGE,.54)>.15;
 const walkable=(x,z)=>!m.sample(x,z)||isDeck(x,z);
 const samples=densifyRoute(path.points,.05);
 a(samples.every(p=>walkable(...p)));
 a(samples.some(p=>m.sample(...p)&&isDeck(...p)));
 a(!isDeck(...m.center));a(!walkable(...m.center),'non-deck channel must remain excluded');
});
