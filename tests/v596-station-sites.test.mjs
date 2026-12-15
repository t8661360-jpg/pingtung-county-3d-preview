import assert from 'node:assert/strict';
import test from 'node:test';
import {geo,railwayPoints,railwayStations} from '../scenic-v30/county-geography.js';
import {segmentRingDistance,ringDistance} from '../scenic-v30/footprint-support-v566.js';
import {stationLayout,stationSites} from '../scenic-v30/civic-footprints-v596.js';
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
for(const site of stationSites)test(site.station+' uses translated source rings with clearance from the entire railway',()=>{
 const plan=stationLayout(site,geo,railwayPoints,segmentRingDistance,ringDistance);
 const anchor=railwayStations.find(s=>s.name===site.station).point;
 assert.ok(distance(anchor,plan.position)<.6);
 assert.equal(plan.parts.filter(p=>p.kind==='building').length,['南州','鎮安'].includes(site.station)?0:1);
 assert.equal(plan.parts.filter(p=>p.kind==='platform').length,site.station==='崁頂'?1:2);
 for(const [i,p] of plan.parts.entries()){
  const original=site.parts[i].ring.map(q=>geo(...q));
  assert.equal(p.ring.length,original.length);
  assert.ok(Math.abs(p.shift)<.081);
  for(const [j,v] of p.ring.entries()){
   assert.ok(Math.abs(distance(v,original[j])-Math.abs(p.shift))<1e-8);
   assert.ok(distance(v,plan.position)<=plan.radius+1e-8);
   for(let k=0;k<2;k++)assert.ok(Math.abs(v[k]-original[j][k]-p.ring[0][k]+original[0][k])<1e-8);
  }
  for(const [j,v] of railwayPoints.entries())if(j)assert.ok(segmentRingDistance(railwayPoints[j-1],v,p.ring)>=.078);
  for(const other of plan.parts.slice(i+1))assert.ok(ringDistance(other.ring,p.ring)>=.002);
 }
});
test('Nanzhou retains the platform pair spacing and Zhenan straddles the display track',()=>{
 for(const [station,ids,shifts] of [['南州',['1436786010','1436786011'],[-.044,-.044]],['鎮安',['530977654','797862668'],[.06,-.069]]]){
  const site=stationSites.find(s=>s.station===station);
  const {parts}=stationLayout(site,geo,railwayPoints,segmentRingDistance,ringDistance);
  assert.deepEqual(parts.map(p=>p.id),ids);
  for(const [i,p] of parts.entries()){
   assert.ok(Math.abs(p.shift-shifts[i])<1e-8);
   assert.equal(p.ring.length,station==='南州'?7:4);
  }
 }
});
test('Kanding keeps both translated footprints at the first safe thousandth',()=>{
 const site=stationSites.find(s=>s.station==='崁頂');
 const {parts:[platform,hall],normal}=stationLayout(site,geo,railwayPoints,segmentRingDistance,ringDistance);
 const inward=p=>p.ring.map(q=>q.map((v,i)=>v-.001*normal[i]));
 assert.ok(Math.abs(platform.shift-.067)<1e-10);
 assert.ok(Math.abs(hall.shift-.075)<1e-10);
 assert.ok(railwayPoints.some((q,i)=>i&&segmentRingDistance(railwayPoints[i-1],q,inward(platform))<.078));
 assert.ok(ringDistance(platform.ring,inward(hall))<.002);
});
