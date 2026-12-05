import test from 'node:test';
import assert from 'node:assert/strict';
import {makeLinbianRiver} from '../scenic-v30/linbian-river-model.js';
import {geo,LINBIAN_TRACK,LINBIAN_ROAD_BRIDGE} from '../scenic-v30/county-geography.js';
const r=makeLinbianRiver(geo),middle=line=>line[0].map((x,i)=>(x+line.at(-1)[i])/2);
test('the mapped main reach is continuous from tidal outlet to the mapped Varus Creek reach',()=>{
 assert.ok(r.route.length>300&&r.length>80);
 const at=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 for(let i=1;i<r.route.length;i++){assert.ok(at(r.route[i],r.route[i-1])<.45);assert.ok(r.route[i].d>r.route[i-1].d);}
 assert.ok(r.route[0].w>.5&&r.route.at(-1).tail<.15);
});
test('channel goes under both independently sourced bridges, with usable dry ends',()=>{
 const rail=r.sample(...middle(LINBIAN_TRACK.river));
 const road=r.sample(...middle(LINBIAN_ROAD_BRIDGE));
 assert.ok(rail&&road&&rail.delta<.08&&road.delta<.22);
 assert.ok(road.d>rail.d);
 assert.ok(!r.sample(...LINBIAN_TRACK.river.at(-1)));
 assert.ok(!r.sample(...LINBIAN_ROAD_BRIDGE.at(-1)));
});

test('Lai-She branch starts on the mapped main stem, not across a dry gap',async()=>{
 const {makeLaisheRiver}=await import('../scenic-v30/linbian-river-model.js');
 const b=makeLaisheRiver(geo,r),p=b.route[0];
 assert.ok(b.route.length>150);
 assert.ok(r.sample(p.x,p.z).delta<.00001);
 assert.ok(b.route.at(-1).tail<.15);
 for(let i=1;i<b.route.length;i++)assert.ok(Math.hypot(b.route[i].x-b.route[i-1].x,b.route[i].z-b.route[i-1].z)<.42);
});
