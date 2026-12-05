import test from 'node:test';
import a from 'node:assert/strict';
import {fangliaoFrontage} from '../scenic-v30/fangliao-station-layout.js';
import {stationPlatformLayout} from '../scenic-v30/county-station-clearance.js';
import {railwayPoints,modelRoads,railwayStations} from '../scenic-v30/county-geography.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
const p=railwayStations.find(x=>x.name==='枋寮'),roads=modelRoads.map(r=>({points:r.points,halfWidth:.69,buffer:.55}));
const rail={points:railwayPoints,halfWidth:.48,buffer:.55};
const plat=stationPlatformLayout(p.point,railwayPoints,roads,()=>true,{length:2.15,width:.64});
test('Fangliao frontage lies west of the correct official track pin, with all surfaces clear',()=>{
 const f=fangliaoFrontage(plat,[rail,...roads],()=>true);
 a(f);a(f.pos[0]<plat.anchor[0]);a(f.camera[0]<f.pos[0]);
 a(f.probes.every(q=>distanceToRoute(q,railwayPoints)>1.03&&roads.every(r=>distanceToRoute(q,r.points)>1.24)));
 a(f.probes.every(q=>(q[0]-plat.position[0])*f.n[0]+(q[1]-plat.position[1])*f.n[1]>plat.width*.5));
});
test('never relocates a station across an unsafe bankside or hangs a slab over a steep slope',()=>{
 a.equal(fangliaoFrontage(plat,[rail,...roads],()=>false),null);
 a.equal(fangliaoFrontage(plat,[rail,...roads],()=>true,(x)=>x),null);
});

test('a tight county shoreline uses the verified platform footprint instead of inventing ground',()=>{
 const rel=(q,axis)=>(q[0]-plat.position[0])*axis[0]+(q[1]-plat.position[1])*axis[1];
 const dry=q=>Math.abs(rel(q,plat.along))<=plat.length*.5&&Math.abs(rel(q,plat.across))<=plat.width*.5;
 const fit=fangliaoFrontage(plat,[rail,...roads],dry);
 a.equal(fit?.onPlatform,true);
 a.deepEqual(fit.pos,plat.position);
 a(fit.probes.every(q=>dry(q)&&distanceToRoute(q,railwayPoints)>.59));
});
