import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPPED_PONDS} from '../scenic-v30/mapped-ponds-v557.js';
import {geo} from '../scenic-v30/county-geography.js';
import {pondBankPlan,appendPondBank} from '../scenic-v30/pond-bank-v596.js';

test('pond banks keep water rings and join at terrain even over a mid-edge depression',()=>{
 const pond={ring:[[0,0],[.14,0],[.12,.08],[0,.1]],y:.018};
 const height=(x,z)=>z===0&&Math.abs(x-.07)<.001?-.06:0;
 const p=pondBankPlan(pond,height);
 assert.equal(p.feet[0][1],-.063);
 assert.equal(p.feet[1][1],-.063);
 assert.equal(p.feet[2][1],-.003);
 assert.throws(()=>pondBankPlan(pond,()=>NaN));
 assert.throws(()=>pondBankPlan(pond,()=>.02));
});

test('all source outlines support closed banks without changing any water indices',()=>{
 const g={positions:[0,0,0],colors:[0,0,0],visual:[0,0,0,0],indices:[]};
 for(const source of MAPPED_PONDS){
  const ring=source.ring.map(p=>geo(...p)),pond={ring,y:.04};
  const plan=pondBankPlan(pond,(x,z)=>Math.sin(x+z)*.02);
  const start=g.positions.length;
  appendPondBank(pond,plan,g);
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],a=start+12*i,b=start+12*((i+1)%ring.length);
   assert.deepEqual(g.positions.slice(a,a+3),[x,pond.y,z]);
   assert.deepEqual(g.positions.slice(a+3,a+6),g.positions.slice(b,b+3));
   assert.deepEqual(g.positions.slice(a+6,a+9),g.positions.slice(b+9,b+12));
   assert.ok(g.positions[a+10]<pond.y);
  }
 }
 assert.equal(g.indices.length,1503*6);
 assert.equal(g.colors.length,g.positions.length);
 assert.equal(g.visual.length/4,g.positions.length/3);
 assert.ok(g.indices.every(i=>i>=1&&i<g.positions.length/3&&g.visual[4*i+2]===-1));
});
