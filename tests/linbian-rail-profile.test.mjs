import test from 'node:test';
import assert from 'node:assert/strict';
import {LINBIAN_TRACK,railwayPoints,railwayStations} from '../scenic-v30/county-geography.js';
import {measureRoute} from '../scenic-v30/county-world-model.js';
import {buildLinbianRailProfile} from '../scenic-v30/linbian-rail-profile.js';
const route=measureRoute(railwayPoints),p=buildLinbianRailProfile(route,LINBIAN_TRACK);
test('source-backed Linbian segment is consecutive and ordered',()=>{
 const i=railwayPoints.findIndex(u=>u.join(',')===LINBIAN_TRACK.centerline[0].join(','));
 assert(i>0);assert.deepEqual(railwayPoints.slice(i,i+LINBIAN_TRACK.centerline.length),LINBIAN_TRACK.centerline);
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
