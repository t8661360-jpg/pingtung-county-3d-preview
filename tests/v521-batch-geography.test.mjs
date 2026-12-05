import test from 'node:test';
import assert from 'node:assert/strict';
import {southCorridorWidths} from '../scenic-v30/south-corridor-widths.js';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
import {DEM_GRID} from '../scenic-v30/mainland-ridge-data.js';
import {geo} from '../scenic-v30/county-geography.js';

test('corridor width uses real segments even if both source endpoints are outside the review band',()=>{
 const project=(lon,lat)=>[lon*100,-lat*100];
 const n=project(120.62,22.338)[1],s=project(120.65,22.255)[1],z=(n+s)/2;
 const road=[[0,n-10],[0,s+10]],rail=[[.2,n-10],[.2,s+10]];
 const width=southCorridorWidths(project,rail,road);
 assert.ok(Math.abs(width.road([0,z])-.12)<1e-9);
 assert.ok(Math.abs(width.rail([.2,z])-.128)<1e-9);
 assert.equal(width.road([0,n-1]),1);
});
test('re-entry into the band must not create a false road chord',()=>{
 const project=(lon,lat)=>[lon*100,-lat*100],n=project(120.62,22.338)[1];
 const rail=[[-20,n+3],[-20,n-10],[20,n-10],[20,n+3]];
 const width=southCorridorWidths(project,rail,[[0,n],[0,n+8]]);
 assert.equal(width.road([0,n+3]),1);
});
test('visible subdivided terrain boundary uses the identical retained coarse edge heights and opacity',()=>{
 const terrain=pilotSurface(geo,()=> 'main',[]);
 const coarseCount=DEM_GRID.size[0]*DEM_GRID.size[1],coarseEdges=new Set(),used=new Set();
 const key=(a,b)=>Math.min(a,b)+','+Math.max(a,b);
 for(let k=0;k<terrain.faces.length;k+=3){
  const a=terrain.faces[k],b=terrain.faces[k+1],c=terrain.faces[k+2];used.add(a);used.add(b);used.add(c);
  if(a<coarseCount&&b<coarseCount&&c<coarseCount){coarseEdges.add(key(a,b));coarseEdges.add(key(b,c));coarseEdges.add(key(c,a));}
 }
 let verified=0;
 for(const [i,a,b,t] of terrain.normalSeam){
  if(t<=0||!used.has(i)||!coarseEdges.has(key(a,b)))continue;
  const want=terrain.verts[3*a+1]*(1-t)+terrain.verts[3*b+1]*t;
  const opacity=terrain.opacity[a]*(1-t)+terrain.opacity[b]*t;
  assert.ok(Math.abs(terrain.verts[3*i+1]-want)<.0001,'shared terrain edge height');
  assert.ok(Math.abs(terrain.opacity[i]-opacity)<.0001,'shared terrain edge opacity');
  verified++;
 }
 assert.ok(verified>30,'enough visible coarse-to-fine edge samples');
});
