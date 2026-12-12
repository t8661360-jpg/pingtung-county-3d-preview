import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,mapToWorld,modelRoads} from '../scenic-v30/county-geography.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
import {fangshanMouth} from '../scenic-v30/fangshan-mouth-model-v596.js';
const road=modelRoads.find(w=>w.name.startsWith('台1線')).points;
const base=COUNTY_SHORES[0].map(p=>mapToWorld(...p));
const m=fangshanMouth(geo,road,base);
test('Fangshan channel retains both source endpoints and a continuous center',()=>{
 assert.deepEqual(m.line.at(-1),geo(120.6501849,22.2529631));
 assert.deepEqual(m.line[0],geo(120.6646371,22.2631092));
 assert.ok(m.shore.error<.1&&m.edge.error<.02);
 assert.ok(m.rows.every(({x,z,half})=>distanceToRoute([x,z],m.line)<1e-7&&half>0));
});
test('the deck crosses the actual modeled road and channel',()=>{
 const {x,z,yaw}=m.bridge;
 assert.ok(distanceToRoute([x,z],road)<1e-7&&distanceToRoute([x,z],m.line)<1e-7);
 for(const side of [-1,1]){
  const at=d=>m.rise(x+side*d*Math.sin(yaw),z+side*d*Math.cos(yaw));
  assert.equal(at(.39),.25);assert.ok(at(.8)>at(1));assert.equal(at(1.5),0);
 }
 assert.equal(m.rise(x+.2*Math.cos(yaw),z-.2*Math.sin(yaw)),0);
});
test('inconsistent coast or missing crossing cannot generate a detached reach',()=>{
 assert.throws(()=>fangshanMouth(geo,[],base),/crossing/);
 assert.throws(()=>fangshanMouth(geo,road,[[0,0],[1,1]]),/alignment/);
});
