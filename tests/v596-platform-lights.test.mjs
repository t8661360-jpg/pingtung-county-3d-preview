import {geo,railwayPoints as rail} from '../scenic-v30/county-geography.js';
import {segmentRingDistance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
import {stationSites,stationLayout} from '../scenic-v30/civic-footprints-v596.js';
import {platformLenses} from '../scenic-v30/platform-lights-v596.js';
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
