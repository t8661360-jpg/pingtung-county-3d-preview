import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {EAST_WAYS,FANGSHAN_MAPPED_EAST,portalFrame,SECOND_EXIT} from '../scenic-v30/fangshan-rail-continuation.js';
import {geo,railwayPoints,FANGSHAN_PORTAL_WORLD} from '../scenic-v30/county-geography.js';
import {measureRoute,sampleRoute} from '../scenic-v30/county-world-model.js';
const frame=portalFrame(geo);
const track=measureRoute(railwayPoints);
const start=track.prefix[railwayPoints.findIndex(p=>p.every((v,i)=>v===FANGSHAN_PORTAL_WORLD[i]))];
test('17 connected OSM ways continue through the four Fangshan bores in order',()=>{
 const ways=EAST_WAYS.map(id=>sourceLayers.rail.find(w=>w.id===id));
 assert.equal(ways.length,17);
 assert.deepEqual(ways.filter(w=>w.kind==='tunnel').map(w=>w.name),['枋山二號隧道','枋山三號隧道','枋山四號隧道','枋山五號隧道']);
 assert.deepEqual(FANGSHAN_MAPPED_EAST,ways.flatMap((w,i)=>w.points.slice().reverse().slice(i?1:0)));
 assert.ok(track.length-start>frame.length+1+4*1.82);
});
test('front rim and tunnel axis coincide with the two mapped portal coordinates',()=>{
 const at=d=>[frame.x+Math.sin(frame.heading)*d,frame.z+Math.cos(frame.heading)*d];
 for(const [d,p] of [[frame.front,FANGSHAN_PORTAL_WORLD],[frame.front+frame.length,geo(...SECOND_EXIT)]])
  assert.ok(at(d).every((v,i)=>Math.abs(p[i]-v)<1e-8));
});
test('the rounded railway stays within the arched opening throughout the bore',()=>{
 for(let i=0;i<=256;i++){
  const q=sampleRoute(track,start+frame.length*i/256);
  const side=Math.abs((q.x-frame.x)*Math.cos(frame.heading)-(q.z-frame.z)*Math.sin(frame.heading));
  assert.ok(side<.025);
  const edge=side+.55*.62;
  assert.ok((.94+.82*Math.sqrt(1-(edge/(.78*.98))**2))*.99>(2.05*1.015+.26)*.62);
 }
});
