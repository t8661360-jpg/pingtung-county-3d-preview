import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,railwayPoints,railwayStations,modelRoads,FANGSHAN_PORTAL_WORLD} from '../scenic-v30/county-geography.js';
import {distanceToRoute,sampleRoute} from '../scenic-v30/county-world-model.js';
import {hillsideRail} from '../scenic-v30/south-hillside-rail.js';
import {southCorridorWidths} from '../scenic-v30/south-corridor-widths.js';
const h=hillsideRail(geo,railwayPoints,()=> 'main'),rd=modelRoads.find(r=>r.name.startsWith('台1線')).points;
const w=southCorridorWidths(geo,h.points,rd);
test('art resolves the tight coastal rail, retains stationary geographic anchors and the original tunnel',()=>{
 assert.ok(h.points.some(p=>p[0]>26&&p[1]>35&&distanceToRoute(p,railwayPoints)>.8));
 const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9;
 assert.ok(h.points.some(p=>same(p,FANGSHAN_PORTAL_WORLD)));
 for(const [x,z] of railwayPoints.filter(p=>p[1]<h.north||p[1]>h.south))assert.ok(h.points.some(p=>same(p,[x,z])));
 for(const name of ['加祿','內獅','枋山']){
  const q=railwayStations.find(r=>r.name===name).point;
  assert.ok(distanceToRoute(q,h.points)<1.0);
 }
 let prev=null,count=0,strong=0;
 for(let d=0;d<h.route.length;d+=.075){
  const q=sampleRoute(h.route,d),p=[q.x,q.z],y=h.grade(...p);
  if(prev)assert.ok(Math.abs(y-prev[1])/Math.hypot(p[0]-prev[0][0],p[1]-prev[0][1])<.17);
  if(y>.15){
   count++;
   const distance=distanceToRoute(p,rd);
   assert.ok(distance>=.66);
   // The road's game shoulder still uses the existing smaller style only
   // where necessary; the illuminated rails retain original gauge.
   assert.ok(distance - .455 > .58*w.road(p)*.90);
   if(y>.25){strong++;assert.ok(h.terrainUnder(...p,(x,z)=>distanceToRoute([x,z],rd))>=y-.015);}
  }
  prev=[p,y];
 }
 assert.ok(count>190&&strong>170);
});
test('never move the railway into water when the alternate bed is unavailable',()=>{
 const wet=hillsideRail(geo,railwayPoints,()=>null);
 assert.ok(wet.points.every(p=>distanceToRoute(p,railwayPoints)<1e-8));
});

test('real shoreline keeps the inland route continuous, avoiding alternating lateral jumps',async()=>{
 const {COUNTY_SHORES}=await import('../scenic-v30/county-v48-shore.js');
 const {mapToWorld,worldToMap}=await import('../scenic-v30/county-geography.js');
 const {portCountyEdge}=await import('../scenic-v30/fangliao-harbor-model.js');
 const {insideSurveyShore}=await import('../scenic-v30/south-hillside-rail.js');
 const polygon=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap).map(p=>mapToWorld(...p));
 const real=hillsideRail(geo,railwayPoints,(x,z)=>insideSurveyShore([x,z],polygon)?'main':null);
 let count=0,previous=null;
 for(let d=0;d<real.route.length;d+=.075){
  const p=sampleRoute(real.route,d),q=[p.x,p.z];
  if(p.z>real.north+.6&&p.z<real.south-.6&&Math.abs(p.x-(real.pointAt(p.z)?.[0]??Infinity))<.02){
   assert.ok([-.47,0,.47].every(n=>insideSurveyShore([p.x+n,p.z],polygon)));
   if(previous)assert.ok(Math.abs(p.x-previous.x)<.084);
   previous=p;count++;
  }else previous=null;
 }
 assert.ok(count>240&&real.points.some(p=>real.grade(...p)>.40));
});
