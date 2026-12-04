import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,mapToWorld,worldToMap,countyTowns,modelFerry,modelRoads,railwayPoints} from '../scenic-v30/county-geography.js';
import {fangliaoHarbor,HARBOR_GPS,portCountyEdge,portTownOutline} from '../scenic-v30/fangliao-harbor-model.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
const h=fangliaoHarbor(geo),world=p=>geo(...HARBOR_GPS(p));
test('northwest port mouth is open and connected to long inner basin',()=>{
 assert.ok(h.water(...h.mouth));
 for(const p of [[598,277],[624,290],[644,308],[674,318],[707,366],[734,399]])assert.ok(h.water(...world(p)),JSON.stringify(p));
 for(const p of [[730,308],[688,252],[807,399],[755,434]])assert.ok(!h.water(...world(p)),JSON.stringify(p));
 assert.ok(h.outer[0][0]<h.center[0]);assert.ok(h.outer.at(-1)[1]>h.center[1]);
});
test('harbor geometry does not intersect rail, major roads or ferry waypoint routes',()=>{
 assert.ok(modelRoads.every(r=>r.points.every(p=>!h.water(...p))));
 assert.ok(railwayPoints.every(p=>!h.water(...p)));
 assert.ok(modelFerry.every(p=>!h.water(...p)));
 assert.ok(h.boats.filter(([a,b])=>h.water((a[0]+b[0])/2,(a[1]+b[1])/2)).length>=4);
});

const hits=(ring,[x,z])=>{let found=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])found=!found;
}return found;};
test('shared coast removes the visual sea barrier without changing the rest of the county',()=>{
 const old=COUNTY_SHORES[0],r=portCountyEdge(old,geo,worldToMap);
 assert.notEqual(r,old);assert.deepEqual(r.slice(0,52),old.slice(0,52));
 assert.deepEqual(r.slice(-old.length+57),old.slice(57));
 const t=countyTowns.find(t=>t.id==='T16');const mapped=portTownOutline(t.shape,geo,worldToMap);
 assert.notEqual(mapped,t.shape);
 assert.equal(portCountyEdge(COUNTY_SHORES[1],geo,worldToMap),COUNTY_SHORES[1]);
 for(const p of [[580,260],[598,277],[620,263],[645,309],[674,318],[707,366],[734,399]])assert.ok(!hits(r,worldToMap(...world(p))),JSON.stringify(p));
 for(const p of [[738,313],[788,384]])assert.ok(hits(r,worldToMap(...world(p))),JSON.stringify(p));
});
