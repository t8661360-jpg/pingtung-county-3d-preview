import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {createStaticRenderPlan} from '../scenic-v30/static-render-v596.js';
test('static batch keeps triangle count, parent picking, and transforms',()=>{
 const s=new T.Scene(),g=new T.Group();g.position.set(20,2,-11);g.rotation.y=.31;s.add(g);
 const plan=createStaticRenderPlan(s,{enabled:true}),mat=new T.MeshStandardMaterial({color:'#d8c4a0'}),geo=new T.BoxGeometry(1,2,3);
 for(let i=0;i<5;i++){const m=new T.Mesh(i<3?geo:new T.BoxGeometry(1+i,2,3),i%2?mat.clone():mat);m.position.set(1+i*.3,1,2);m.userData.venueId='test';m.castShadow=true;g.add(m);}
 plan.addRoots('test',[g],g);const r=plan.finish();assert.equal(r.eligible,5);assert.equal(r.removedDrawObjects,3);assert.equal(r.unchangedTriangles,60);assert.ok(r.maxVertexError<=2e-6);assert.ok(r.maxNormalError<=2e-6);
 assert.equal(g.children.length,2);assert.ok(g.children.every(m=>m.castShadow&&m.userData.venueId==='test'));assert.ok(g.children.some(m=>m.isInstancedMesh));
});
test('unregistered, transparent and named objects are retained',()=>{
 const s=new T.Scene(),g=new T.Group();s.add(g);const plan=createStaticRenderPlan(s,{enabled:true});
 const a=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({transparent:true})),b=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()),c=b.clone();b.name='source anchor';g.add(a,b);s.add(c);
 plan.addRoots('static',[g]);plan.finish();assert.equal(g.children.length,2);assert.equal(c.parent,s);
});
test('instance tiles preserve instance count and switch only local/overview',()=>{
 const s=new T.Scene(),m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),144),mat=new T.Matrix4();s.add(m);
 for(let i=0;i<m.count;i++)m.setMatrixAt(i,mat.makeTranslation(i*.5,0,0));
 const plan=createStaticRenderPlan(s,{enabled:true});plan.addRoots('tiles',[m]);const r=plan.finish();assert.equal(r.partitionedSets,1);assert.equal(r.partitionedInstances,144);
 const cam=new T.PerspectiveCamera(),renderer={domElement:{height:800}};
 plan.update(cam,renderer,{overview:false});assert.equal(m.visible,false);assert.equal(s.children.filter(x=>x.visible).reduce((n,x)=>n+x.count,0),144);
 plan.update(cam,renderer,{overview:true});assert.equal(m.visible,true);assert.equal(s.children.filter(x=>x.visible).length,1);
});
