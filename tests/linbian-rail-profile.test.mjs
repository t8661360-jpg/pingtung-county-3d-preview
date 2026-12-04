import test from 'node:test';
import assert from 'node:assert/strict';
import {LINBIAN_TRACK,LINBIAN_ROAD_BRIDGE,modelRoads,railwayPoints,railwayStations} from '../scenic-v30/county-geography.js';
import {projectedBridgeElevation} from '../scenic-v30/route-rounded-corners.js';
import {measureRoute,distanceToRoute} from '../scenic-v30/county-world-model.js';
import {buildLinbianRailProfile} from '../scenic-v30/linbian-rail-profile.js';
const route=measureRoute(railwayPoints),p=buildLinbianRailProfile(route,LINBIAN_TRACK);
test('source-backed Linbian segment is consecutive and ordered',()=>{
 const i=railwayPoints.findIndex(u=>u.join(',')===LINBIAN_TRACK.centerline[0].join(','));
 const end=railwayPoints.findIndex(u=>u.join(',')===LINBIAN_TRACK.centerline.at(-1).join(','));
 const rounded=railwayPoints.slice(i,end+1);
 assert(i>0&&rounded.length>LINBIAN_TRACK.centerline.length);
 assert(rounded.every(u=>distanceToRoute(u,LINBIAN_TRACK.centerline)<.14));
 for(const t of [LINBIAN_TRACK.centerline[0],LINBIAN_TRACK.station,...LINBIAN_TRACK.river,LINBIAN_TRACK.centerline.at(-1)])assert(rounded.some(u=>u.join(',')===t.join(',')));
 const straight=[LINBIAN_TRACK.centerline[0],...LINBIAN_TRACK.centerline.slice(1,-1),LINBIAN_TRACK.centerline.at(-1)];
 const maxTurn=line=>Math.max(...line.slice(1,-1).map((v,j)=>{
  const a=line[j],b=line[j+2],x=v[0]-a[0],z=v[1]-a[1],u=b[0]-v[0],w=b[1]-v[1];
  return Math.abs(Math.atan2(x*w-u*z,x*u+z*w));
 }));
 assert(maxTurn(rounded)<maxTurn(straight)*.56);

 assert(p.from<p.station&&p.station<p.riverStart&&p.riverStart<p.riverEnd&&p.riverEnd<p.to);
 for(const n of ['鎮安','林邊','佳冬'])assert(railwayStations.some(s=>s.name===n));
});
test('ground track, graded approaches and continuous raised river span',()=>{
 assert.equal(p.height(0),0);assert.equal(p.height(route.length),0);
 assert(p.height(p.station)>1);
 for(const d of [p.riverStart,(p.riverStart+p.riverEnd)/2,p.riverEnd])assert(p.section(d).rise>1);
 for(let d=0;d<route.length-.05;d+=.05)assert(Math.abs(p.height(d+.05)-p.height(d))<.037);
 assert.equal(p.height(p.rampEnd),0);
});

test('road bridge is distinct from the railway and raised only at mapped span and approaches',()=>{
 const road=modelRoads.find(r=>r.name.startsWith('台17線')).points;
 for(const ep of [LINBIAN_ROAD_BRIDGE[0],LINBIAN_ROAD_BRIDGE.at(-1)])assert(road.some(q=>q.join(',')===ep.join(',')));
 const mid=LINBIAN_ROAD_BRIDGE[2];
 assert(projectedBridgeElevation(mid,LINBIAN_ROAD_BRIDGE)>.45);
 assert.equal(projectedBridgeElevation([mid[0],mid[1]+2],LINBIAN_ROAD_BRIDGE),0);
 assert.equal(projectedBridgeElevation(LINBIAN_TRACK.river[0],LINBIAN_ROAD_BRIDGE),0);
});
