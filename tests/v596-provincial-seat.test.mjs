import test from 'node:test';
import assert from 'node:assert/strict';
import {pavementHeight,provincialSeats} from '../scenic-v30/provincial-seat-v596.js';
import {expressways,elevatedPlan} from '../scenic-v30/expressway-model-v596.js';
import {geo} from '../scenic-v30/county-geography.js';
const triangle=(y=0)=>({name:'道路連續表面-asphalt',geometry:{attributes:{position:{array:[0,y,0,1,y,0,0,y,1]}},index:{array:[0,1,2]}}});
test('pavement interpolation rejects the unpaved part of a triangle bounding box',()=>{
 const mesh=triangle();mesh.geometry.attributes.position.array[4]=.2;
 assert.equal(pavementHeight([mesh],.5,.25),.1);
 assert.equal(pavementHeight([mesh],.8,.8),-Infinity);
 assert.equal(pavementHeight([mesh,triangle(.3)],.5,.25),.3);
});
test('ramp approach needs both corners on asphalt at compatible grade',()=>{
 const w={id:199680802,nodes:[742682185,1],route:'ramp',points:[[.2,.2],[.3,.2]],halfWidth:.012};
 const plan=(mesh,path=w)=>provincialSeats({children:[mesh]},[path],()=>0);
 assert.equal(plan(triangle(.0367)).size,1);
 assert.equal(plan(triangle(.2)).size,0);
 assert.equal(plan(triangle(.0367),{...w,points:[[.2,.005],[.3,.005]]}).size,0);
 assert.equal(plan({...triangle(.0367),name:'道路連續表面-shoulder'}).size,0);
 assert.equal(plan(triangle(.0367),{...w,id:1}).size,0);
});
test('Linbian tapers propagate the lower endpoint through the grade solver',()=>{
 const seats=new Map([742682175,742682215].map(id=>[id,{y:.042775}]));
 const {exits,nodes}=elevatedPlan(expressways(geo),()=>0,seats);
 assert.equal(exits.filter(n=>n.seat&&Math.abs(n.y-n.seat.y)<1e-7).length,2);
 for(const n of nodes)for(const [b,dy] of n.next)assert.ok(b.y>=n.y+dy-1e-7);
});
