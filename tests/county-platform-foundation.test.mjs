import test from 'node:test';
import assert from 'node:assert/strict';
import {fitCountyPlatform} from '../scenic-v30/county-platform-foundation.js';
const d={position:[15,-10],heading:.90,width:.53,length:1.72};
test('a station foundation follows a side slope without scaling the original platform or extending the footprint',()=>{
 const h=(x,z)=>.42+(x-15)*.10+(z+10)*.12;
 const p=fitCountyPlatform(d,h,.42);assert.ok(p?.top>.42);
 assert.ok(p.top<.74);
 for(const [x,y,z] of p.ring){
  const c=Math.cos(d.heading),s=Math.sin(d.heading),surface=h(15+x*c+z*s,-10-x*s+z*c);
  assert.ok(Math.abs(x)<=d.width/2&&Math.abs(z)<=d.length/2);
  assert.ok(y<0&&Math.abs(y+p.top+.028-surface)<1e-9);
 }
 assert.ok(fitCountyPlatform(d,(x,z)=>x,.42)===null);
});
