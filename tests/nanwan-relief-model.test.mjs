import assert from 'node:assert/strict';
import test from 'node:test';
import {makeNanwanRelief} from '../scenic-v30/nanwan-relief-model.js';
const m=makeNanwanRelief();
test('continuous survey fit, with sand bounded by rocky and developed shore',()=>{
 let min=Infinity;
 for(let x=m.u;x<m.v;x+=.055){
  const z=m.coastZ(x);
  assert.ok(Number.isFinite(z));
  assert.ok(m.height(x,z-.2)>0);assert.ok(m.height(x,z+.2)<0);
  assert.ok(Math.abs(z-m.coastZ(x+.055))<.18);
  min=Math.min(min,z);
 }
 assert.ok(min<-1&&min>-2);
 assert.ok(m.sandFactor(1)>.95);
 assert.equal(m.sandFactor(-19),0);assert.equal(m.sandFactor(18),0);
 assert.ok(m.height(1,m.coastZ(1)+.7)>m.height(1,m.coastZ(1)+2.8));
});
test('the separately traced road stays inland and runs continuously',()=>{
 const road=m.road;
 assert.ok(road.length>=15);
 for(let i=0;i<road.length-1;i++){
  const [x,z]=road[i],[u,v]=road[i+1];
  for(let k=0;k<=10;k++){
   const a=x+(u-x)*k/10,b=z+(v-z)*k/10;
   assert.ok(m.coastZ(a)-b>.65, 'road crosses water or sand boundary near '+a);
   assert.ok(m.height(a,b)>.03);
  }
 }
});
