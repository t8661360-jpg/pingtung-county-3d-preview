import test from 'node:test';
import a from 'node:assert/strict';
import {NORTH_RAIL_TRACK,railwayStations,railwayPoints,LINBIAN_TRACK} from '../scenic-v30/county-geography.js';
import {distanceToRoute} from '../scenic-v30/county-world-model.js';
test('northern mainline retains TRA station order and the original Linbian anchors',()=>{
 const same=(p,q)=>p.join(',')===q.join(',');
 let previous=-1;
 for(const n of ['六塊厝','屏東','歸來','麟洛']){
  const i=railwayPoints.findIndex(u=>same(u,NORTH_RAIL_TRACK.anchors[n]));
  a(i>previous);previous=i;
  const station=railwayStations.find(s=>s.name===n);a(station);
  a(Math.hypot(station.point[0]-railwayPoints[i][0],station.point[1]-railwayPoints[i][1])<.09);
 }
 const first=railwayPoints.findIndex(p=>same(p,NORTH_RAIL_TRACK.anchors['六塊厝']));
 a(first>0);
 a(railwayPoints.slice(first,previous+1).every(p=>distanceToRoute(p,NORTH_RAIL_TRACK.centerline)<.16));
 for(const p of [LINBIAN_TRACK.station,...LINBIAN_TRACK.river])a(railwayPoints.some(q=>same(p,q)));
});
import {makeNorthRailProfile} from '../scenic-v30/pingtung-north-rail-profile.js';
import {measureRoute} from '../scenic-v30/county-world-model.js';
test('existing station Six-Block is grounded while Pingtung, Guilai and Linluo are raised',()=>{
 const line=measureRoute(railwayPoints),p=makeNorthRailProfile(line,NORTH_RAIL_TRACK);
 a.equal(p.height(p.start),0);
 a.equal(p.height(1+4*1.82),0);
 a(p.town>1+4*1.82);
 for(const d of [p.town,p.gui,p.lin])a(p.height(d)>1);
 a.equal(p.height(p.releaseEnd),0);
 for(let d=p.start;d<p.releaseEnd-.04;d+=.04)a(Math.abs(p.height(d+.04)-p.height(d))<.04);
});

test('no artificial descent at Linluo; continuous higher platform through Chaozhou',()=>{
 const line=measureRoute(railwayPoints),r=makeNorthRailProfile(line,NORTH_RAIL_TRACK);
 for(const n of ['lin','xishi','zhutian','chao'])a(r.height(r[n])>1);
 a(r.height((r.lin+r.chao)/2)>1);a.equal(r.height(r.kanding),0);
 for(const n of ['麟洛','西勢','竹田','潮州','崁頂'])a(railwayPoints.some(p=>p.join(',')===NORTH_RAIL_TRACK.anchors[n].join(',')));
});
