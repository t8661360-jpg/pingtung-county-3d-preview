import test from 'node:test';
import assert from 'node:assert/strict';
import {geo,modelRoads,railwayPoints,FANG_LIAO_OVERPASS_W} from '../scenic-v30/county-geography.js';
import {FANG_LIAO_PROVINCE1,FANG_LIAO_PROVINCE1_SOURCE} from '../scenic-v30/fangliao-province1-centerline.js';
import {makeFangliaoOverpass,OVERPASS_RAMP,OVERPASS_DECK_RISE} from '../scenic-v30/fangliao-overpass-profile.js';
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1]];
function intersect(a,b,c,d) {
 const e=minus(b,a),f=minus(d,c),g=minus(c,a),den=cross(e,f);
 if(Math.abs(den)<1e-12)return null;
 const t=cross(g,f)/den,u=cross(g,e)/den;
 return t>=0&&t<=1&&u>=0&&u<=1?[a[0]+t*e[0],a[1]+t*e[1]]:null;
}
test('official coastal 台1 replaces schematic shortcuts; the remaining near-sea crossing is on 枋寮陸橋',()=>{
 assert.equal(FANG_LIAO_PROVINCE1_SOURCE,'https://data.gov.tw/dataset/73232');
 const a=geo(120.53513,22.50173),b=geo(120.632763,22.318885);
 const dist=(a,b)=>Math.hypot(...minus(a,b));
 assert(dist(a,geo(...FANG_LIAO_PROVINCE1[0]))<.001);
 assert(dist(b,geo(...FANG_LIAO_PROVINCE1.at(-1)))<.06);
 const road=modelRoads.find(r=>r.name.startsWith('台1線')).points;
 const y0=geo(120.63,22.37)[1],y1=geo(120.63,22.32)[1],hits=[];
 for(let i=1;i<road.length;i++)for(let j=1;j<railwayPoints.length;j++){
  const hit=intersect(road[i-1],road[i],railwayPoints[j-1],railwayPoints[j]);if(hit&&hit[1]>=y0&&hit[1]<=y1)hits.push(hit);
 }
 assert.equal(hits.length,1);
 assert(dist(hits[0],geo(120.60808,22.36))<.12);
 assert.equal(makeFangliaoOverpass(FANG_LIAO_OVERPASS_W).height(hits[0]),OVERPASS_DECK_RISE);
});
test('ramps join the horizontal deck continuously and do not lift adjacent corridors',()=>{
 const span=makeFangliaoOverpass(FANG_LIAO_OVERPASS_W);
 assert.equal(span.at(-OVERPASS_RAMP),0);assert.equal(span.at(span.length+OVERPASS_RAMP),0);
 assert.equal(span.at(0),OVERPASS_DECK_RISE);assert.equal(span.at(span.length),OVERPASS_DECK_RISE);
 assert(span.at(-.01)>span.at(-.2));
 assert.equal(span.height(span.point(span.length/2,.9)),0);
 assert(OVERPASS_DECK_RISE-.056>.26+1.02*2.05);
});
