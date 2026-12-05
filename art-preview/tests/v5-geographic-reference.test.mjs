import test from 'node:test';
import assert from 'node:assert/strict';
import {countyTowns,railwayStations,modelRoads,geo} from '../scenic-v30/county-geography.js';
import {STATIONS} from '../scenic-v30/county-content.js';
import {SOUTH_RAIL,HIGHWAY26} from '../scenic-v30/southern-transport-centerlines.js';
import {FENGGANG_ROADS} from '../scenic-v30/fenggang-official-roads.js';
import {roadRibbon} from '../scenic-v30/road-ribbon-topology.js';
import {densifyRoute} from '../scenic-v30/route-rounded-corners.js';
test('all 33 town IDs are distinct, and south railway station administrative records agree with TRA',()=>{
 assert.equal(countyTowns.length,33);assert.equal(new Set(countyTowns.map(t=>t.id)).size,33);
 const towns=Object.fromEntries(countyTowns.map(t=>[t.id,t.name]));
 for(const [name,town] of [['加祿','枋山鄉'],['內獅','枋山鄉'],['枋山','獅子鄉']]){
  const raw=STATIONS.find(s=>s[0]===name),model=railwayStations.find(s=>s.name===name);
  assert.equal(towns[raw[3]],town);assert.equal(towns[model.town],town);
  assert.ok(model.point.every(Number.isFinite));
 }
});
test('retained official-derived southern road excerpts and model centerlines produce finite nonfolded ribbon faces',()=>{
 for(const line of [HIGHWAY26,FENGGANG_ROADS.nine].map(p=>p.map(v=>geo(...v))).concat(modelRoads.map(r=>r.points))){
  const dense=densifyRoute(line,.32).filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.008);
  const r=roadRibbon(dense,1.16);assert.ok(r.faces.length>0);
  const points=r.pairs.flat();assert.ok(points.flat().every(Number.isFinite));
  for(let i=0;i<r.faces.length;i+=3){const [a,b,c]=r.faces.slice(i,i+3).map(k=>points[k]);assert.ok((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])< -1e-10);}
 }
 assert.ok(SOUTH_RAIL.centerline.length>20);
});

test('V5.12 and V5.13 shared administrative boundary edits retain exact reversed vertices and signed pair area',()=>{
 const rings=shape=>[...shape.matchAll(/M([^Z]+)Z/gi)].map(m=>m[1].split('L').map(p=>p.split(',').map(Number)));
 const town=id=>countyTowns.find(t=>t.id===id);
 const eq=(p,q)=>p[0]===q[0]&&p[1]===q[1];
 const chain=(id,a,b)=>{
  for(const r of rings(town(id).shape)){const i=r.findIndex(p=>eq(p,a)),j=r.findIndex(p=>eq(p,b));if(i>=0&&j>=0)return i<=j?r.slice(i,j+1):r.slice(i).concat(r.slice(0,j+1));}
  throw Error('missing shared-boundary anchors: '+id);
 };
 const signedArea=id=>rings(town(id).shape).reduce((total,r)=>total+r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2,0);
 for(const [a,b,p,q,n,oldArea] of [['T25','T32',[435.2,762.8],[436.7,770.6],27,23936.425],['T16','T31',[367.1,571.4],[371.2,574.1],39,15616.51]]){
  const forward=chain(a,p,q),reverse=chain(b,q,p).reverse();
  assert.equal(forward.length,n);assert.deepEqual(forward,reverse);
  assert.ok(forward.flat().every(Number.isFinite));
  assert.ok(Math.abs(signedArea(a)+signedArea(b)-oldArea)<1e-5,'combined signed area must remain unchanged');
 }
});
