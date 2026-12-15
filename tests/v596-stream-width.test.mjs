import test from 'node:test';
import assert from 'node:assert/strict';
import {crossingWater,crossingStrips} from '../scenic-v30/junction-streets-v596.js';
import {shashe} from '../scenic-v30/liucuo-v596.js';
import {geo} from '../scenic-v30/county-geography.js';

const ways=[...crossingWater,shashe];
test('both banks keep perpendicular offset along every bridge stream segment',()=>{
 for(const w of ways){
  const line=w.points.map(p=>geo(...p));
  const {positions:v}=crossingStrips([w],geo,(x,z)=>x+z);
  let old=0,current=0;
  for(const [i,[x,z]] of line.entries()){
   const a=line[i-1]??line[i],b=line[i+1]??line[i];
   const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
   for(const [u,t] of [line[i-1],line[i+1]].filter(Boolean)){
    const offset=(X,Z)=>Math.abs((X-x)*(t-z)-(Z-z)*(u-x))/Math.hypot(u-x,t-z);
    old=Math.max(old,1-offset(x-w.halfWidth*dz/d,z+w.halfWidth*dx/d)/w.halfWidth);
    for(const j of [12*i,12*i+9]){
     assert.equal(v[j+1],x+z+.006);
     current=Math.max(current,Math.abs(1-offset(v[j],v[j+2])/w.halfWidth));
    }
   }
  }
  console.log(w.way,{old,current});
  assert.ok(current<1e-10);
 }
});
test('independent channels have no cross-strip faces, folds or filler when disabled',()=>{
 assert.deepEqual(crossingStrips([],geo,()=>0).indices,[]);
 const {positions,indices,receipts}=crossingStrips(ways,geo,()=>0);
 const v=new Float32Array(positions);
 let cursor=0;
 for(const {points,firstVertex,vertices} of receipts){
  for(let i=0;i<6*(points-1);i++){
   const tri=indices.slice(cursor,cursor+3);cursor+=3;
   assert.ok(tri.every(j=>j>=firstVertex&&j<firstVertex+vertices));
   const [a,b,c]=tri.map(j=>3*j);
   assert.ok((v[b]-v[a])*(v[c+2]-v[a+2])-(v[b+2]-v[a+2])*(v[c]-v[a])<0);
  }
 }
 assert.equal(cursor,indices.length);
});
