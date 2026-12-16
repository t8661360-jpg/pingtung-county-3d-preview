import {geo,railwayPoints as rail} from '../scenic-v30/county-geography.js';
import {segmentRingDistance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
import {stationSites,stationLayout} from '../scenic-v30/civic-footprints-v596.js';
import {platformLenses,showPlatformLights} from '../scenic-v30/platform-lights-v596.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {inRing,pointSegmentDistance} from '../scenic-v30/footprint-support-v566.js';
import {lightStations} from '../scenic-v30/platform-lights-v596.js';
test('illustrative TRA 44081 lenses stay within nine shifted footprints and clear track',()=>{
 const counts=[];
 for(const site of stationSites){
  assert.ok(lightStations.includes(site.station));
  const {parts,normal}=stationLayout(site,geo,rail,segmentRingDistance,ringDistance);
  for(const {ring,kind} of parts){
   if(kind!=='platform')continue;
   const lamps=platformLenses(ring,normal,rail);
   counts.push(lamps.length);
   for(const {base,lens} of lamps){
    const vertices=[...base,...lens].map(p=>p.map(Math.fround));
    for(const [x,z] of vertices)for(const [u,v] of vertices)
     assert.ok(Math.hypot(x-u,z-v,.00016)<=.0072);
    for(const p of lens)assert.ok(inRing(p,base));
    for(const p of base){
     assert.ok(inRing(p,ring));
     assert.ok(rail.slice(1).every((b,j)=>pointSegmentDistance(p,rail[j],b)>=.078));
    }
   }
  }
 }
 assert.deepEqual(counts,[12,22,22,18,18,22,23,23,23]);
});
test('narrow platform is left untouched',()=>{
 assert.deepEqual(platformLenses([[0,0],[1,0],[1,.006],[0,.006]],[0,1],[[0,-1],[1,-1]]),[]);
});

test('platform LOD respects buffer resolution, zoom and hysteresis',()=>{
 const sphere={center:{},radius:40},canvas={width:1000,height:1000};
 let distance=200;
 const elements={0:2,5:2,8:0,9:0};
 const camera={isPerspectiveCamera:true,position:{distanceTo:()=>distance},near:.2,projectionMatrix:{elements}};
 const show=visible=>showPlatformLights(camera,sphere,canvas,visible);
 assert.equal(show(true),false);
 assert.equal(showPlatformLights(camera,sphere,{width:4000,height:4000},false),true);
 elements[0]=elements[5]=10;
 assert.equal(show(false),true);
 elements[0]=elements[5]=2;
 distance=120;
 assert.equal(show(true),true);
 assert.equal(show(false),false);
 distance=50;
 assert.equal(show(false),true);
 distance=30;
 assert.equal(show(false),true);
 distance=200;
 elements[8]=.2;
 assert.equal(show(false),true);
 elements[8]=0;
 camera.isPerspectiveCamera=false;
 assert.equal(show(false),true);
});
