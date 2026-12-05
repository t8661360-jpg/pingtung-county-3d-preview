import assert from 'node:assert/strict';
import test from 'node:test';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
import {SOUTH_RAIL,HIGHWAY26} from '../scenic-v30/southern-transport-centerlines.js';
import {worldToMap,railwayPoints,railwayStations,modelRoads,geo} from '../scenic-v30/county-geography.js';
const names=['佳冬','東海','枋寮','加祿','內獅','枋山'];
const on=(p,ring)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const [x,y]=ring[i],[a,b]=ring[j];if((y>p[1])!==(b>p[1])&&p[0]<(a-x)*(p[1]-y)/(b-y)+x)hit=!hit;
 }return hit;};
function outside(line){
 let rise=0,max=0,total=0;
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],dist=Math.hypot(b[0]-a[0],b[1]-a[1]),len=Math.max(1,Math.ceil(dist/.08));
  for(let j=0;j<len;j++){const t=(j+.5)/len,p=worldToMap(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]));
   if(!COUNTY_SHORES.some(r=>on(p,r))){rise+=dist/len;total+=dist/len;max=Math.max(max,rise)}else rise=0;
  }
 }
 return [max,total];
}
test('mainline pins the source station order and no longer crosses open water at Jialu–Neishi',()=>{
 const at=names.map(n=>railwayPoints.findIndex(p=>p.join(',')===geo(...SOUTH_RAIL.anchors[n]).join(',')));
 assert(at.every((v,i)=>v>=0&&(!i||v>at[i-1])));
 assert.deepEqual(['加祿','內獅','枋山'].map(n=>railwayStations.find(s=>s.name===n).town),['T25','T25','T32']);
 const [max,total]=outside(railwayPoints.slice(at[0]));
 assert(max<.7&&total<1.4,`southern rail exposed: ${max} / ${total}`);
});
test('Fenggang to Eluanbi entrance follows the official national road instead of coastal chords',()=>{
 const road26=modelRoads.find(r=>r.name.startsWith('台26線')).points;
 const road1=modelRoads.find(r=>r.name.startsWith('台1線')).points;
 assert(HIGHWAY26.length>80);
 assert.deepEqual(road1.at(-1),road26[0]);
 const [max,total]=outside(road26);assert(max<.7&&total<2,`highway exposed: ${max} / ${total}`);
 const end=HIGHWAY26.at(-1);assert(end[0]>120.85&&end[1]>21.903&&end[1]<21.910);
});
