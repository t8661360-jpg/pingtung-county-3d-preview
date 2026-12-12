import test from 'node:test';
import assert from 'node:assert/strict';
import {streetContacts,rampSeat} from '../scenic-v30/ramp-contact-v596.js';
const path={name:'test',points:[[0,0],[1,0],[2,0]],nodes:[7,8,9]};
const contacts=streetContacts([path],[{name:'test',result:{segments:[{p:[0,0],q:[1,0]}]}}]);
const node={p:[1,0],ground:0,y:.052},section=(u,h=0)=>[1,h+.052,u*.012];
test('only accepted pavement at a shared OSM node counts',()=>{
 assert.deepEqual([...contacts.keys()],[7,8]);
 assert.equal(rampSeat(node,9,contacts,section,()=>0),null);
 assert.equal(rampSeat(node,7,contacts,section,()=>0),null);
});
test('ramp edge seats preserve center and side wall depth on cross slopes',()=>{
 const fit=rampSeat(node,8,contacts,section,(x,z)=>z*.3);
 for(const u of [-1,0,1])for(const h of [0,-.032])
  assert.ok(Math.abs(fit.section(u,h)[1]-(.052+u*.0036+h))<1e-8);
});
test('reject unsupported, steep and elevated ramp ends',()=>{
 for(const h of [NaN,Infinity,.02])assert.equal(rampSeat(node,8,contacts,section,()=>h),null);
 assert.equal(rampSeat({...node,y:.2},8,contacts,section,()=>0),null);
});
