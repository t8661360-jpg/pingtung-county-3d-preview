import test from 'node:test';import assert from 'node:assert/strict';
import {validTreeMatrix,treeInstanceGroups,coalesceSingletonTreeGroups,affineBoxError} from '../scenic-v30/tree-instance-plan-v589.js';
const matrix=(x=0,z=0)=>[1,0,0,0,0,2,0,0,0,0,3,0,x,1,z,1],geometry={},material={},other={};
const part=(x,z,m=material)=>({geometry,material:m,matrix:matrix(x,z),castShadow:true,receiveShadow:true,layers:1,renderOrder:0});
test('same exact material and geometry in each tile, not across cells or materials',()=>{
 const p=[part(1,1),part(2,3),part(17,1),part(1,1,other),part(-.1,-.1)];const before=JSON.stringify(p),q=treeInstanceGroups(p);
 assert.deepEqual(q.groups.map(g=>g.parts.length),[2,1,1,1]);assert.deepEqual(q.groups.at(-1).anchor,[-16,0,-16]);assert.equal(q.retained.length,0);assert.equal(JSON.stringify(p),before);
 const shadow={...part(1,1),castShadow:false};assert.equal(treeInstanceGroups([p[0],shadow]).groups.length,2);
});
test('positive orthogonal nonuniform scale and rotation allowed; shear, reflection and invalid transforms rejected',()=>{
 const rot=[0,0,-1,0,0,2,0,0,3,0,0,0,1,1,1,1];assert.equal(validTreeMatrix(rot),true);
 for(const [i,v] of [[4,.2],[0,-1],[15,0],[12,NaN]]){const a=matrix();a[i]=v;assert.equal(validTreeMatrix(a),false);assert.equal(treeInstanceGroups([{...part(1,1),matrix:a}]).retained.length,1);}
 assert.equal(treeInstanceGroups([part(1,1,{transparent:true})]).retained.length,1);
});
test('actual Float32 anchor reconstruction retains affine box and rejects altered vertex transform',()=>{
 const a=matrix(125.123456789,-90.23456789),anchor=[112,0,-96],b=a.slice();b[12]-=anchor[0];b[14]-=anchor[2];
 const f=new Float32Array(b);assert.ok(affineBoxError(a,f,[-.5,-.5,-.5],[.5,.5,.5],anchor)<2e-6);
 f[12]+=.01;assert.ok(affineBoxError(a,f,[-.5,-.5,-.5],[.5,.5,.5],anchor)>.009);
 assert.equal(affineBoxError(a,f,[1,0,0],[0,0,0],anchor),Infinity);
});

test('secondary tiles combine only primary singletons, retaining material and state isolation',()=>{
 const p=[part(1,1),part(2,2),part(17,1),part(1,17),part(17,17,other),{...part(17,17),castShadow:false},part(33,1),part(-1,-1)];
 const before=JSON.stringify(p),primary=treeInstanceGroups(p),q=coalesceSingletonTreeGroups(primary);
 assert.equal(q.groups.length,6);assert.equal(q.groups[0],primary.groups[0]);
 const batch=q.groups.find(g=>g.secondary);assert.equal(batch.parts.length,2);assert.deepEqual(batch.anchor,[16,0,16]);
 for(const a of batch.parts){const b=a.matrix.slice();b[12]-=batch.anchor[0];b[14]-=batch.anchor[2];assert.ok(affineBoxError(a.matrix,new Float32Array(b),[-1,-1,-1],[1,1,1],batch.anchor)<=2e-6);}
 assert.equal(q.groups.reduce((n,g)=>n+g.parts.length,0)+q.retained.length,p.length);assert.equal(JSON.stringify(p),before);
 assert.equal(coalesceSingletonTreeGroups(treeInstanceGroups([part(-17,-17),part(-1,-1)])).groups[0].anchor[0],-16);
 assert.equal(coalesceSingletonTreeGroups(treeInstanceGroups([{...part(1,1),matrix:matrix(NaN,1)}])).retained.length,1);
});
