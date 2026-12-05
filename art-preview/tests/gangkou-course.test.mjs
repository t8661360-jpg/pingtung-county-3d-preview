import test from 'node:test';
import assert from 'node:assert/strict';
import {GANGKOU_MIDDLE_LOWER,GANGKOU_CONTINUOUS,makeGangkouRiver} from '../scenic-v30/gangkou-river-model.js';
import {geo,SCALE} from '../scenic-v30/county-geography.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
test('two official windows stitch without a jump; distinct main-course river turns reach the coast',()=>{
 const i=GANGKOU_MIDDLE_LOWER.length;
 assert.ok(dist(GANGKOU_CONTINUOUS[i-1],GANGKOU_CONTINUOUS[i])<.00015);
 assert.ok(GANGKOU_CONTINUOUS[0][0]>120.847&&GANGKOU_CONTINUOUS[0][1]<21.989);
 assert.ok(GANGKOU_CONTINUOUS.at(-1)[1]>22.11);
 assert.ok(GANGKOU_CONTINUOUS.slice(0,-1).every((p,i)=>dist(p,GANGKOU_CONTINUOUS[i+1])<.0043));
 for(const step of [.11,.17]){
  const data=makeGangkouRiver(geo),s=data.profile(step);
  const normalizedLength=data.route.length*.39/SCALE; assert.ok(normalizedLength>95&&normalizedLength<101,'original surveyed river length in baseline map units');assert.ok(s.length>540);
  for(let j=1;j<s.length;j++){assert.ok(dist(s[j].p,s[j-1].p)<=step+.00001);assert.ok(s[j].width>0);}
 }
});
