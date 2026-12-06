import test from 'node:test';
import assert from 'node:assert/strict';
import {PLACES,placeMiniature,riverBoundarySegments} from '../scenic-v30/v541-place-model.js';
import {projectStation,makeCountyShuttle} from '../scenic-v30/v541-train-motion.js';
const spec={at:[0,0],town:'T01',radius:1};
const options={geo:(x,z)=>[x,z],townAt:()=> 'T01',landAt:()=> 'main',heightAt:()=>0,clear:()=>true};
test('unique place IDs; four conceptual gateways',()=>{assert.equal(new Set(PLACES.map(x=>x.id)).size,9);assert.equal(PLACES.filter(x=>x.kind==='welcome').length,4)});
test('no unsafe water or blocked site placement',()=>{assert.equal(placeMiniature(spec,{...options,landAt:()=>null}),null);assert.equal(placeMiniature(spec,{...options,clear:()=>false}),null);assert.deepEqual(placeMiniature(spec,options).point,[0,0])});
test('no cliff platform or wrong township',()=>{assert.equal(placeMiniature(spec,{...options,heightAt:x=>x*4}),null);assert.equal(placeMiniature(spec,{...options,townAt:()=> 'T02'}),null)});
test('boundary uses only original edge fragments',()=>{assert.deepEqual(riverBoundarySegments([[0,0],[0,1],[0,2],[0,3]],{nearWater:(x,z)=>z<1,minZ:0,maxZ:3}),[[[0,0],[0,1]]])});
test('station arc-length is not point index; timing smooth with dwell and bounded speed',()=>{
 const route={points:[[0,0],[1,0],[10,0]],prefix:[0,1,10],length:10};
 assert.equal(projectStation(route,[5,0]).at,5);
 const s=makeCountyShuttle(route,[{point:[5,0],name:'站'},{point:[5,9],name:'離軌'}],{start:0,end:10});
 assert.equal(s.stops.length,1);let last=s.pose(0).at,stopped=false;
 for(let t=.01;t<s.duration;t+=.01){const p=s.pose(t);assert.ok(p.at>=0&&p.at<=10);assert.ok(Math.abs(p.at-last)<=.027);last=p.at;if(p.station==='站')stopped=true}
 assert.ok(stopped);assert.ok(Math.abs(s.pose(s.duration-.001).at-s.pose(0).at)<.01);
});
