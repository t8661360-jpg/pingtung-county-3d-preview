import test from 'node:test';import assert from 'node:assert/strict';
import {TOWNS,COAST} from '../scenic-v30/county-geometry.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
const shared=[[376.4,375.1],[376.1102,375.5193],[375.9645,375.9033],[375.8055,376.0798],[375.7281,376.2351],[375.7271,376.3653],[375.9217,376.8833],[375.9162,377.0574],[375.846,377.1343],[375.7372,377.0608],[375.5661,376.6775],[375.4926,376.601],[375.2579,376.6458],[375.0649,376.9414],[374.8918,376.9477],[375.1081,376.5871],[375.2097,376.2537],[375.3648,376.0497],[375.4,375.9]],checheng=[[449.5,830.7],[450.0728,830.1207],[450.1671,829.9793],[449.2662,829.6537],[449.2861,829.594],[450.214,829.9089],[450.6226,829.2961],[451.5,828.4]];
const text=p=>p.map(v=>v.join(',')).join('L');
const shape=id=>TOWNS.find(t=>t[0]===id)[2];
test('Wanluan and Taiwu share the same corrected source vertices in reverse order',()=>{
 assert.ok(shape('T12').includes(text(shared)));
 assert.ok(shape('T29').includes(text([...shared].reverse())));
 assert.ok(!shape('T12').includes('376.4,375.1L375.7,376.4L375.4,375.9'));
 assert.equal(TOWNS.length,33);
});
test('Checheng administrative and exterior display outlines retain identical source vertices',()=>{
 assert.ok(shape('T23').includes(text(checheng)));
 assert.ok(COAST.includes(text(checheng)));
 const ring=COUNTY_SHORES[0],i=ring.findIndex(p=>p[0]===451.5&&p[1]===828.4);
 assert.deepEqual(ring.slice(i,i+checheng.length),[...checheng].reverse());
 assert.equal(COUNTY_SHORES.length,2);
});
